/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { Transaction, BudgetDetails } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

// LocalStorage Fallback Helpers
const LS_KEYS = {
  USER_PROFILE: (uid: string) => `plexus_user_${uid}`,
  BUDGET: (uid: string) => `plexus_budget_${uid}`,
  TRANSACTIONS: (uid: string) => `plexus_txs_${uid}`,
};

function saveToLS(key: string, data: any) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('LocalStorage Save Error:', e);
  }
}

function getFromLS(key: string) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error('LocalStorage Get Error:', e);
    return null;
  }
}

// Data Portability (Export)
export async function exportAllData(userId: string) {
  const budget = await getBudget(userId);
  const transactions = getFromLS(LS_KEYS.TRANSACTIONS(userId)) || [];
  const profile = getFromLS(LS_KEYS.USER_PROFILE(userId));

  const fullData = {
    exportDate: new Date().toISOString(),
    userId,
    profile,
    budget,
    transactions,
    app: 'Plexus Financial'
  };

  const blob = new Blob([JSON.stringify(fullData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `plexus_backup_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  }
  console.warn('Firestore Warning (Falling back to LocalStorage): ', JSON.stringify(errInfo));
  // We don't throw anymore to allow fallback logic to proceed in caller functions
}

// User Profile
export async function syncUserProfile(user: any) {
  saveToLS(LS_KEYS.USER_PROFILE(user.uid), {
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
    updatedAt: new Date().toISOString()
  });

  if (!db) return;
  const userRef = doc(db, 'users', user.uid);
  try {
    const userDoc = await getDoc(userRef);
    if (!userDoc.exists()) {
      await setDoc(userRef, {
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        createdAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

// Budget
export async function saveBudget(userId: string, budget: BudgetDetails) {
  saveToLS(LS_KEYS.BUDGET(userId), budget);

  if (!db) return;
  const budgetRef = doc(db, 'users', userId, 'budget', 'config');
  try {
    await setDoc(budgetRef, {
      ...budget,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${userId}/budget/config`);
  }
}

export async function getBudget(userId: string): Promise<BudgetDetails | null> {
  // Try Firestore first
  if (db) {
    const budgetRef = doc(db, 'users', userId, 'budget', 'config');
    try {
      const budgetDoc = await getDoc(budgetRef);
      if (budgetDoc.exists()) {
        const data = budgetDoc.data() as BudgetDetails;
        saveToLS(LS_KEYS.BUDGET(userId), data);
        return data;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${userId}/budget/config`);
    }
  }

  // Fallback to LS
  return getFromLS(LS_KEYS.BUDGET(userId));
}

// Transactions
export async function clearAllTransactions(userId: string) {
  // 1. Clear LocalStorage immediately
  saveToLS(LS_KEYS.TRANSACTIONS(userId), []);

  // 2. Clear Firestore if available
  if (db) {
    const transactionsRef = collection(db, 'users', userId, 'transactions');
    try {
      // Get all documents in the collection
      const snapshot = await getDocs(transactionsRef);
      
      if (snapshot.empty) return;

      // Delete each document
      const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      
      // Force one last sync to LS to ensure it's empty
      saveToLS(LS_KEYS.TRANSACTIONS(userId), []);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${userId}/transactions`);
    }
  }
}

export async function resetUserData(userId: string) {
  // 1. Clear LocalStorage
  saveToLS(LS_KEYS.TRANSACTIONS(userId), []);
  saveToLS(LS_KEYS.BUDGET(userId), null);

  // 2. Clear Firestore
  if (db) {
    try {
      // Clear Transactions
      const transactionsRef = collection(db, 'users', userId, 'transactions');
      const txSnapshot = await getDocs(transactionsRef);
      const txDeletes = txSnapshot.docs.map(doc => deleteDoc(doc.ref));
      
      // Clear Budget
      const budgetRef = doc(db, 'users', userId, 'budget', 'current');
      
      await Promise.all([...txDeletes, deleteDoc(budgetRef)]);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${userId}/all_data`);
    }
  }
}

export async function addTransaction(userId: string, transaction: Omit<Transaction, 'id'>) {
  const txId = 'local_' + Math.random().toString(36).substr(2, 9);
  const currentTxs = getFromLS(LS_KEYS.TRANSACTIONS(userId)) || [];
  const newTx = { ...transaction, id: txId };
  saveToLS(LS_KEYS.TRANSACTIONS(userId), [newTx, ...currentTxs]);

  if (!db) return txId;
  const transactionsRef = collection(db, 'users', userId, 'transactions');
  try {
    const docRef = await addDoc(transactionsRef, {
      ...transaction,
      userId,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${userId}/transactions`);
    return txId;
  }
}

export async function updateTransaction(userId: string, transactionId: string, updates: Partial<Transaction>) {
  const currentTxs = getFromLS(LS_KEYS.TRANSACTIONS(userId)) || [];
  const updatedTxs = currentTxs.map((tx: any) => tx.id === transactionId ? { ...tx, ...updates } : tx);
  saveToLS(LS_KEYS.TRANSACTIONS(userId), updatedTxs);

  if (!db || transactionId.startsWith('local_')) return;
  const transactionRef = doc(db, 'users', userId, 'transactions', transactionId);
  try {
    await updateDoc(transactionRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}/transactions/${transactionId}`);
  }
}

export async function deleteTransaction(userId: string, transactionId: string) {
  const currentTxs = getFromLS(LS_KEYS.TRANSACTIONS(userId)) || [];
  const filteredTxs = currentTxs.filter((tx: any) => tx.id !== transactionId);
  saveToLS(LS_KEYS.TRANSACTIONS(userId), filteredTxs);

  if (!db || transactionId.startsWith('local_')) return;
  const transactionRef = doc(db, 'users', userId, 'transactions', transactionId);
  try {
    await deleteDoc(transactionRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${userId}/transactions/${transactionId}`);
  }
}

export function subscribeToTransactions(userId: string, callback: (transactions: Transaction[]) => void) {
  // Initial load from LS
  const localTxs = getFromLS(LS_KEYS.TRANSACTIONS(userId)) || [];
  callback(localTxs);

  // If DB is available, use Firestore snapshot
  if (db) {
    const transactionsRef = collection(db, 'users', userId, 'transactions');
    const q = query(transactionsRef, orderBy('date', 'desc'));
    
    try {
      return onSnapshot(q, (snapshot) => {
        const transactions = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Transaction));
        
        // Update LS with latest from cloud
        saveToLS(LS_KEYS.TRANSACTIONS(userId), transactions);
        callback(transactions);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${userId}/transactions`);
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${userId}/transactions`);
    }
  }

  // If no DB or as a fallback, listen for storage events (useful for multi-tab, but also manual triggers)
  const handleStorageChange = (e: StorageEvent) => {
    if (e.key === LS_KEYS.TRANSACTIONS(userId)) {
      const updatedTxs = getFromLS(LS_KEYS.TRANSACTIONS(userId)) || [];
      callback(updatedTxs);
    }
  };

  window.addEventListener('storage', handleStorageChange);
  
  // Custom polling/check interval as fallback for single-tab reactivity without DB
  const interval = setInterval(() => {
    const latestTxs = getFromLS(LS_KEYS.TRANSACTIONS(userId)) || [];
    // Only callback if changed? For simplicity, just callback
    callback(latestTxs);
  }, 1000);

  return () => {
    window.removeEventListener('storage', handleStorageChange);
    clearInterval(interval);
  };
}
