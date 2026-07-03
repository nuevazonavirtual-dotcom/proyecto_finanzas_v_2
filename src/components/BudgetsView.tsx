/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  List, 
  Save, 
  ArrowLeft, 
  AlertCircle, 
  CheckCircle2, 
  Wallet, 
  ShieldCheck, 
  TrendingDown, 
  PiggyBank, 
  CreditCard,
  Plus,
  Trash2,
  ChevronRight
} from 'lucide-react';
import { BudgetDetails, BudgetItem } from '../types';
import { formatCurrency } from '../utils';

interface BudgetsViewProps {
  details: BudgetDetails;
  onDetailsChange: (details: BudgetDetails) => void;
  onBack: () => void;
}

export default function BudgetsView({ details, onDetailsChange, onBack }: BudgetsViewProps) {
  const [tempDetails, setTempDetails] = useState(details);
  const [selectedCategoryId, setSelectedCategoryId] = useState<keyof BudgetDetails | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const categories = [
    { id: 'monthlyIncome' as keyof BudgetDetails, label: 'Ingreso Mensual', icon: Wallet, color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { id: 'fixedExpenses' as keyof BudgetDetails, label: 'Gastos Fijos', icon: ShieldCheck, color: 'text-blue-500', bg: 'bg-blue-50' },
    { id: 'savings' as keyof BudgetDetails, label: 'Ahorros', icon: PiggyBank, color: 'text-indigo-500', bg: 'bg-indigo-50' },
    { id: 'debts' as keyof BudgetDetails, label: 'Deudas', icon: TrendingDown, color: 'text-red-500', bg: 'bg-red-50' },
  ];

  const handleSave = () => {
    onDetailsChange(tempDetails);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const addItem = (categoryId: keyof BudgetDetails) => {
    const newItem: BudgetItem = {
      id: Math.random().toString(36).substr(2, 9),
      description: '',
      amount: 0,
      date: new Date().toISOString()
    };
    const category = tempDetails[categoryId];
    setTempDetails({
      ...tempDetails,
      [categoryId]: {
        ...category,
        items: [...category.items, newItem]
      }
    });
  };

  const removeItem = (categoryId: keyof BudgetDetails, itemId: string) => {
    const category = tempDetails[categoryId];
    const newItems = category.items.filter(i => i.id !== itemId);
    const newTotal = newItems.reduce((acc, i) => acc + i.amount, 0);
    setTempDetails({
      ...tempDetails,
      [categoryId]: {
        items: newItems,
        total: newTotal
      }
    });
  };

  const updateItem = (categoryId: keyof BudgetDetails, itemId: string, updates: Partial<BudgetItem>) => {
    const category = tempDetails[categoryId];
    const newItems = category.items.map(i => i.id === itemId ? { ...i, ...updates } : i);
    const newTotal = newItems.reduce((acc, i) => acc + i.amount, 0);
    setTempDetails({
      ...tempDetails,
      [categoryId]: {
        items: newItems,
        total: newTotal
      }
    });
  };

  const selectedCategory = selectedCategoryId ? categories.find(c => c.id === selectedCategoryId) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={selectedCategoryId ? () => setSelectedCategoryId(null) : onBack}
          className="p-2 hover:bg-white rounded-xl transition-colors border border-transparent hover:border-gray-100 shadow-sm"
        >
          <ArrowLeft size={20} className="text-gray-900" />
        </button>
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">
            {selectedCategory ? selectedCategory.label : 'Presupuestos'}
          </h2>
          <p className="text-sm text-gray-400 font-medium">
            {selectedCategory ? 'Detalla los elementos que integran esta función' : 'Planifica tus finanzas detalladamente'}
          </p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!selectedCategoryId ? (
          <motion.div
            key="list"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {categories.map((cat) => (
                <button 
                  key={cat.id} 
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-left group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 ${cat.bg} rounded-xl group-hover:scale-110 transition-transform`}>
                        <cat.icon size={24} className={cat.color} />
                      </div>
                      <h3 className="font-bold text-gray-900">{cat.label}</h3>
                    </div>
                    <ChevronRight size={20} className="text-gray-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                  </div>
                  
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Total</p>
                      <p className="text-2xl font-black text-gray-900">{formatCurrency(tempDetails[cat.id].total)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Items</p>
                      <p className="text-sm font-bold text-gray-500">{tempDetails[cat.id].items.length}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl shadow-indigo-50/20">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-indigo-50 rounded-2xl">
                    <List size={32} className="text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-gray-900">Resumen del Plan</h3>
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">Balance Mensual Estimado</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-gray-300 uppercase tracking-widest mb-1">Disponible Estimado</p>
                  <p className={`text-2xl font-black ${tempDetails.monthlyIncome.total - tempDetails.fixedExpenses.total - tempDetails.debts.total - tempDetails.savings.total > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                    {formatCurrency(tempDetails.monthlyIncome.total - tempDetails.fixedExpenses.total - tempDetails.savings.total - tempDetails.debts.total)}
                  </p>
                </div>
              </div>

              <button 
                onClick={handleSave}
                className={`w-full py-5 rounded-2xl font-black text-lg shadow-lg transition-all flex items-center justify-center gap-3 ${
                  isSaved 
                  ? 'bg-emerald-500 text-white shadow-emerald-100' 
                  : 'bg-indigo-600 text-white shadow-indigo-100 hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98]'
                }`}
              >
                {isSaved ? (
                  <>
                    <CheckCircle2 size={24} />
                    ¡Plan Actualizado!
                  </>
                ) : (
                  <>
                    <Save size={24} />
                    Guardar Todos los Cambios
                  </>
                )}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="details"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className={`p-4 ${selectedCategory?.bg} rounded-2xl`}>
                    {selectedCategory && <selectedCategory.icon size={32} className={selectedCategory.color} />}
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-gray-900">{selectedCategory?.label}</h3>
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">Desglose de componentes</p>
                  </div>
                </div>
                <button 
                  onClick={() => addItem(selectedCategoryId)}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                >
                  <Plus size={18} />
                  Agregar Item
                </button>
              </div>

              <div className="space-y-4">
                {tempDetails[selectedCategoryId].items.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
                    <p className="text-gray-400 font-bold">No hay items registrados aún</p>
                    <p className="text-xs text-gray-300 mt-1 uppercase tracking-widest">Presiona "Agregar Item" para comenzar</p>
                  </div>
                ) : (
                  tempDetails[selectedCategoryId].items.map((item) => (
                    <div key={item.id} className="flex gap-4 items-center bg-gray-50 p-4 rounded-2xl group transition-all hover:bg-white hover:shadow-md hover:shadow-indigo-50/50 border border-transparent hover:border-indigo-100">
                      <div className="flex-1">
                        <input 
                          type="text"
                          placeholder="Descripción (ej. Venta de accesorios)"
                          value={item.description}
                          onChange={(e) => updateItem(selectedCategoryId, item.id, { description: e.target.value })}
                          className="w-full bg-transparent border-none p-0 font-bold text-gray-900 placeholder:text-gray-300 focus:ring-0 text-sm"
                        />
                      </div>
                      <div className="w-32 relative">
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-300 font-black">$</span>
                        <input 
                          type="number"
                          placeholder="0"
                          value={item.amount || ''}
                          onChange={(e) => updateItem(selectedCategoryId, item.id, { amount: Number(e.target.value) })}
                          className="w-full bg-transparent border-none pl-4 pr-0 py-0 font-black text-indigo-600 text-right focus:ring-0 text-base"
                        />
                      </div>
                      <button 
                        onClick={() => removeItem(selectedCategoryId, item.id)}
                        className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-8 pt-8 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Total {selectedCategory?.label}</p>
                  <p className="text-3xl font-black text-indigo-600">{formatCurrency(tempDetails[selectedCategoryId].total)}</p>
                </div>
                <button 
                  onClick={() => setSelectedCategoryId(null)}
                  className="bg-gray-900 text-white px-8 py-4 rounded-2xl font-black hover:bg-gray-800 transition-all"
                >
                  Confirmar y Volver
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
