/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './lib/firebase';
import LoginView from './components/LoginView';
import Sidebar from './components/Sidebar';
import BudgetSummary from './components/BudgetSummary';
import SpendingChart from './components/SpendingChart';
import RecentTransactions from './components/RecentTransactions';
import CategoryDistribution from './components/CategoryDistribution';
import SavingsGoals from './components/SavingsGoals';
import FinancialHealth from './components/FinancialHealth';
import UpcomingPayments from './components/UpcomingPayments';
import RegisterExpenseForm from './components/RegisterExpenseForm';
import AssistantDrawer from './components/AssistantDrawer';
import MovementsView from './components/MovementsView';
import DetailView from './components/DetailView';
import BudgetsView from './components/BudgetsView';
import CategoriesView from './components/CategoriesView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';
import { mockBudgetData } from './data';
import { Sun, Moon, ChevronDown, Calendar, Plus, LogOut, Bot } from 'lucide-react';
import { Transaction, BudgetDetails } from './types';
import { 
  syncUserProfile, 
  saveBudget, 
  getBudget, 
  addTransaction, 
  updateTransaction,
  deleteTransaction,
  subscribeToTransactions,
  exportAllData,
  clearAllTransactions,
  resetUserData
} from './lib/db';

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    // Initial guest user to allow immediate entry
    return {
      uid: localStorage.getItem('plexus_guest_id') || 'guest_default',
      displayName: 'Usuario Plexus',
      email: 'admin@plexus.com',
      photoURL: null
    } as any as User;
  });
  const [authLoading, setAuthLoading] = useState(false); // Set to false to avoid loading screen
  const [currentView, setCurrentView] = useState('dashboard');
  const [previousView, setPreviousView] = useState('dashboard');

  const [budgetDetails, setBudgetDetails] = useState<BudgetDetails>({
    monthlyIncome: { total: 0, items: [] },
    fixedExpenses: { total: 0, items: [] },
    savings: { total: 0, items: [] },
    debts: { total: 0, items: [] },
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [showRegister, setShowRegister] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [initialCategory, setInitialCategory] = useState<string | undefined>(undefined);
  const [showAssistant, setShowAssistant] = useState(false);

  useEffect(() => {
    const handleAuth = async (firebaseUser: User | null) => {
      let activeUser = firebaseUser;
      
      if (!activeUser) {
        // Implement auto-guest if no firebase user is logged in
        let guestId = localStorage.getItem('plexus_guest_id');
        if (!guestId) {
          guestId = 'guest_' + Math.random().toString(36).substr(2, 9);
          localStorage.setItem('plexus_guest_id', guestId);
        }
        
        activeUser = {
          uid: guestId,
          displayName: 'Usuario Plexus',
          email: 'admin@plexus.com',
          photoURL: null
        } as any as User;
      }

      setUser(activeUser);
      setAuthLoading(false);
      
      if (activeUser) {
        // Sync profile (only if it's a real user or we want to track guests in DB)
        await syncUserProfile(activeUser);
        
        // Load budget
        const savedBudget = await getBudget(activeUser.uid);
        if (savedBudget) {
          setBudgetDetails(savedBudget);
        } else {
          const defaultBudget: BudgetDetails = {
            monthlyIncome: { total: 3500000, items: [{ id: '1', description: 'Salario Base', amount: 3500000, date: new Date().toISOString() }] },
            fixedExpenses: { total: 1200000, items: [{ id: '1', description: 'Arriendo', amount: 1200000, date: new Date().toISOString() }] },
            savings: { total: 500000, items: [{ id: '1', description: 'Fondo Emergencia', amount: 500000, date: new Date().toISOString() }] },
            debts: { total: 300000, items: [{ id: '1', description: 'Tarjeta Crédito', amount: 300000, date: new Date().toISOString() }] },
          };
          setBudgetDetails(defaultBudget);
          await saveBudget(activeUser.uid, defaultBudget);
        }
      }
    };

    const unsubscribeAuth = onAuthStateChanged(auth, handleAuth);
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      return;
    }

    const unsubscribeTransactions = subscribeToTransactions(user.uid, (txs) => {
      const sortedTxs = [...txs].sort((a, b) => {
        const timeA = new Date(a.date).getTime();
        const timeB = new Date(b.date).getTime();
        if (timeA !== timeB) {
          return timeB - timeA;
        }
        
        const getMillis = (val: any) => {
          if (!val) return 0;
          if (typeof val.toDate === 'function') return val.toDate().getTime();
          if (val.seconds) return val.seconds * 1000 + Math.floor(val.nanoseconds / 1000000);
          return new Date(val).getTime() || 0;
        };
        
        return getMillis(b.createdAt) - getMillis(a.createdAt);
      });
      setTransactions(sortedTxs);
    });

    return () => unsubscribeTransactions();
  }, [user]);

  // handleLogout removed as authentication is now automatic
  const navigateTo = (view: string) => {
    setPreviousView(currentView);
    setCurrentView(view);
  };

  const openRegister = (category?: string) => {
    setInitialCategory(category);
    setShowRegister(true);
  };

  const totalSpent = useMemo(() => {
    return transactions
      .filter(tx => tx.type === 'expense')
      .reduce((acc, tx) => acc + tx.amount, 0);
  }, [transactions]);

  const totalIncome = useMemo(() => {
    return transactions
      .filter(tx => tx.type === 'income')
      .reduce((acc, tx) => acc + tx.amount, 0);
  }, [transactions]);

  const monthlyBudget = budgetDetails.monthlyIncome.total + totalIncome;
  const fixedTotal = budgetDetails.fixedExpenses.total + budgetDetails.debts.total + budgetDetails.savings.total;
  const availableBalance = monthlyBudget - fixedTotal - totalSpent;
  const spendingPercentage = (monthlyBudget - fixedTotal) > 0 ? Math.round((totalSpent / (monthlyBudget - fixedTotal)) * 100) : 0;

  const [savingTransaction, setSavingTransaction] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSaveTransaction = async (newTx: Omit<Transaction, 'id'>) => {
    if (!user) return;
    setSavingTransaction(true);
    setSaveError(null);
    try {
      if (editingTx) {
        await updateTransaction(user.uid, editingTx.id, newTx);
      } else {
        await addTransaction(user.uid, newTx);
      }
      setShowRegister(false);
      setEditingTx(null);
    } catch (error: any) {
      console.error('Error saving transaction:', error);
      setSaveError('No se pudo guardar el movimiento. Por favor intenta de nuevo.');
    } finally {
      setSavingTransaction(false);
    }
  };

  const handleDeleteTransaction = async (transactionId: string) => {
    if (!user) return;
    if (window.confirm('¿Estás seguro de que deseas eliminar este movimiento?')) {
      try {
        await deleteTransaction(user.uid, transactionId);
        setSelectedTx(null);
        navigateTo('dashboard'); // Always return to dashboard after delete for safety
      } catch (error) {
        console.error('Error deleting transaction:', error);
        alert('No se pudo eliminar el movimiento.');
      }
    }
  };

  const handleBudgetChange = async (newDetails: BudgetDetails) => {
    if (!user) return;
    setBudgetDetails(newDetails);
    try {
      await saveBudget(user.uid, newDetails);
    } catch (error) {
      console.error('Error saving budget:', error);
    }
  };

  const handleQuickAction = (type: string) => {
    if (type === 'income' || type === 'balance' || type === 'savings') {
      navigateTo('budgets');
    } else if (type === 'expense') {
      openRegister();
    } else if (type === 'fixed' || type === 'debts') {
      navigateTo('settings');
    }
  };

  const handleExport = async () => {
    if (!user) return;
    try {
      await exportAllData(user.uid);
    } catch (error) {
      console.error('Error exporting data:', error);
      alert('Error al exportar los datos.');
    }
  };

  const handleClearTransactions = async () => {
    if (!user) return;
    try {
      setTransactions([]); // Immediate UI feedback
      await clearAllTransactions(user.uid);
      alert('Todos los movimientos han sido eliminados correctamente.');
    } catch (error) {
      console.error('Error clearing transactions:', error);
      alert('Error al limpiar los movimientos.');
    }
  };

  const handleResetData = async () => {
    if (!user) return;
    try {
      setTransactions([]);
      setBudgetDetails({
        monthlyIncome: { total: 0, items: [] },
        fixedExpenses: { total: 0, items: [] },
        savings: { total: 0, items: [] },
        debts: { total: 0, items: [] },
      });
      await resetUserData(user.uid);
      alert('Sistema reiniciado. Toda la información ha sido eliminada.');
      navigateTo('dashboard');
    } catch (error) {
      console.error('Error resetting data:', error);
      alert('Error al reiniciar los datos.');
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'movements':
        return (
          <MovementsView 
            transactions={transactions} 
            onBack={() => navigateTo('dashboard')}
            onSelect={(tx) => {
              setSelectedTx(tx);
              navigateTo('detail');
            }}
            onNewRegister={() => openRegister()}
          />
        );
      case 'detail':
        return selectedTx ? (
          <DetailView 
            transaction={selectedTx} 
            onBack={() => navigateTo(previousView)} 
            onEdit={() => {
              setEditingTx(selectedTx);
              setShowRegister(true);
            }}
            onDelete={() => handleDeleteTransaction(selectedTx.id)}
          />
        ) : null;
      case 'budgets':
        return (
          <BudgetsView 
            details={budgetDetails}
            onDetailsChange={handleBudgetChange}
            onBack={() => navigateTo('dashboard')}
          />
        );
      case 'categories':
        return (
          <CategoriesView 
            onBack={() => navigateTo('dashboard')}
            onSelectCategory={(categoryName) => openRegister(categoryName)}
          />
        );
      case 'reports':
        return (
          <ReportsView 
            transactions={transactions}
            budgetDetails={budgetDetails}
            onBack={() => navigateTo('dashboard')}
          />
        );
      case 'settings':
        return user ? (
          <SettingsView 
            user={user}
            onExport={handleExport}
            onClearTransactions={handleClearTransactions}
            onResetData={handleResetData}
            onBack={() => navigateTo('dashboard')}
          />
        ) : null;
      default:
        return (
          <>
            <BudgetSummary 
              monthlyBudget={monthlyBudget}
              totalSpent={totalSpent}
              availableBalance={availableBalance}
              daysRemaining={mockBudgetData.daysRemaining}
              spendingPercentage={spendingPercentage}
              details={budgetDetails}
              onQuickAction={handleQuickAction}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              <div className="lg:col-span-2">
                <SpendingChart 
                  transactions={transactions} 
                  onDetailClick={() => navigateTo('reports')}
                />
              </div>
              <div className="lg:col-span-1">
                <RecentTransactions 
                  transactions={transactions} 
                  onSelect={(tx) => {
                    setSelectedTx(tx);
                    navigateTo('detail');
                  }}
                  onViewAll={() => navigateTo('movements')}
                />
              </div>
            </div>
          </>
        );
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FD] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Cargando...</p>
        </div>
      </div>
    );
  }

  // Removed login gate to enter directly

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#F8F9FD] text-gray-900 font-sans selection:bg-indigo-100">
      <Sidebar 
        currentView={currentView} 
        onViewChange={navigateTo} 
        user={user}
      />
      
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 overflow-y-auto pb-24 lg:pb-8">
        {!['movements', 'detail', 'budgets', 'categories', 'reports'].includes(currentView) && (
          <header className="flex flex-col gap-6 mb-8">
            <div className="flex items-center justify-between lg:hidden">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                  <span className="font-black text-xl">P</span>
                </div>
                <div>
                  <h1 className="text-xl font-black text-gray-900 tracking-tighter uppercase">Plexus</h1>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none">Finanzas Pro</p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-4">
                <button className="sm:hidden p-2 text-gray-400 hover:text-indigo-600 transition-colors">
                  <Bot size={22} onClick={() => setShowAssistant(true)} />
                </button>
                <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 font-bold text-xs">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="User" className="w-full h-full rounded-lg object-cover" />
                  ) : (
                    (user.displayName || user.email || '?')[0].toUpperCase()
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                  {currentView === 'dashboard' ? 'Resumen General' : 
                   currentView === 'movements' ? 'Movimientos' : 
                   currentView === 'budgets' ? 'Presupuestos' :
                   currentView === 'categories' ? 'Categorías' :
                   currentView === 'reports' ? 'Reportes' :
                   currentView === 'settings' ? 'Configuración' :
                   'Detalle de Gasto'}
                </h2>
                <p className="text-xs sm:text-sm text-gray-400 font-medium mt-1">
                  {currentView === 'dashboard' ? 'Análisis de ingresos y gastos' : 
                   currentView === 'budgets' ? 'Gestiona tu presupuesto' :
                   currentView === 'categories' ? 'Selecciona una categoría' :
                   currentView === 'reports' ? 'Análisis detallado' :
                   currentView === 'settings' ? 'Ajustes de tu cuenta' :
                   'Gestión de transacciones'}
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                {(currentView === 'dashboard' || currentView === 'movements') && (
                  <button 
                    id="btn-new-register"
                    onClick={() => openRegister()}
                    className="flex-1 sm:flex-none bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-indigo-100 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 text-sm pointer-events-auto"
                  >
                    <Plus size={18} />
                    <span>Nuevo Registro</span>
                  </button>
                )}
              </div>
            </div>
          </header>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>

        <AnimatePresence>
          {showRegister && (
            <RegisterExpenseForm 
              onSave={handleSaveTransaction}
              onCancel={() => {
                setShowRegister(false);
                setSaveError(null);
                setEditingTx(null);
              }}
              initialCategoryName={initialCategory}
              editTransaction={editingTx || undefined}
              isSaving={savingTransaction}
              error={saveError}
            />
          )}
        </AnimatePresence>

        <footer className="mt-12 text-center pb-4">
          <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">
            PLEXUS • Finanzas Inteligentes 2026
          </p>
        </footer>

        {/* Floating AI Assistant Button */}
        <button
          onClick={() => setShowAssistant(true)}
          className="fixed bottom-24 lg:bottom-8 right-6 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-2xl shadow-indigo-200 flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 group"
        >
          <div className="absolute -top-12 right-0 bg-white text-indigo-600 px-3 py-1.5 rounded-xl shadow-lg text-xs font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-indigo-50">
            ¿Necesitas ayuda?
          </div>
          <Bot size={28} />
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full" />
        </button>

        <AssistantDrawer 
          isOpen={showAssistant}
          onClose={() => setShowAssistant(false)}
          onRegisterExpense={handleSaveTransaction}
          userName={user?.displayName || 'Usuario'}
          budgetSummary={{
            availableBalance,
            totalSpent,
            monthlyBudget
          }}
        />
      </main>
    </div>
  );
}
