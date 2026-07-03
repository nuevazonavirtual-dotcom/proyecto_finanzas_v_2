/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import config from '../../firebase-applet-config.json';

const firebaseConfig = {
  apiKey: config.apiKey,
  authDomain: config.authDomain,
  projectId: config.projectId,
  storageBucket: config.storageBucket,
  messagingSenderId: config.messagingSenderId,
  appId: config.appId,
  measurementId: config.measurementId
};

function initializeFirebase() {
  try {
    if (getApps().length > 0) {
      return getApp();
    }
    return initializeApp(firebaseConfig);
  } catch (error) {
    console.error('Error initializing Firebase:', error);
    return null;
  }
}

const app = initializeFirebase();

export const auth = app ? getAuth(app) : { 
  onAuthStateChanged: (cb: any) => {
    // Trigger with null immediately if no firebase
    setTimeout(() => cb(null), 0);
    return () => {};
  },
  currentUser: null 
} as any;
export const db = app ? (config.firestoreDatabaseId && config.firestoreDatabaseId !== '(default)' 
  ? getFirestore(app, config.firestoreDatabaseId) 
  : getFirestore(app)) : null;
export const googleProvider = new GoogleAuthProvider();
