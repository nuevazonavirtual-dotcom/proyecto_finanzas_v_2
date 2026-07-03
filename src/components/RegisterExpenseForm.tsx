/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ChevronDown, 
  Plus,
  Edit3,
  CreditCard,
  Search
} from 'lucide-react';
import { ALL_CATEGORIES, CATEGORY_ICONS } from '../data';
import { formatCurrency } from '../utils';
import { Transaction } from '../types';

interface RegisterExpenseFormProps {
  onSave: (data: any) => void;
  onCancel: () => void;
  initialCategoryName?: string;
  editTransaction?: Transaction;
  isSaving?: boolean;
  error?: string | null;
}

export default function RegisterExpenseForm({ onSave, onCancel, initialCategoryName, editTransaction, isSaving, error }: RegisterExpenseFormProps) {
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  
  const filteredCategories = ALL_CATEGORIES.filter(c => c.type === type);
  const [category, setCategory] = useState(filteredCategories[0]);
  const [categorySearch, setCategorySearch] = useState('');
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);
  const [showPaymentMenu, setShowPaymentMenu] = useState(false);

  const searchFilteredCategories = filteredCategories.filter(c => 
    c.name.toLowerCase().includes(categorySearch.toLowerCase()) ||
    c.group.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const expenseMethods = ['Efectivo', 'Transferencia bancaria'];
  const incomeMethods = ['Efectivo', 'Transferencia bancaria'];
  const currentMethods = type === 'expense' ? expenseMethods : incomeMethods;

  useEffect(() => {
    // Reset category and payment method when type changes
    setCategory(filteredCategories[0]);
    setPaymentMethod('');
  }, [type]);

  useEffect(() => {
    if (editTransaction) {
      setType(editTransaction.type);
      setAmount(new Intl.NumberFormat('es-CO').format(editTransaction.amount));
      setDescription(editTransaction.description);
      setPaymentMethod(editTransaction.paymentMethod);
      const found = ALL_CATEGORIES.find(c => c.name === editTransaction.category);
      if (found) {
        setCategory(found);
      }
    } else if (initialCategoryName) {
      const found = ALL_CATEGORIES.find(c => c.name === initialCategoryName);
      if (found) {
        setCategory(found);
        setType(found.type);
      }
    }
  }, [initialCategoryName, editTransaction]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value === '') {
      setAmount('');
      return;
    }
    const numValue = parseInt(value);
    setAmount(new Intl.NumberFormat('es-CO').format(numValue));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rawAmount = parseInt(amount.replace(/\D/g, ''));
    
    if (!rawAmount || rawAmount <= 0) return;
    if (!paymentMethod || isSaving) return;

    onSave({
      amount: rawAmount,
      description: description || category.name,
      category: category.name,
      icon: category.id,
      date: editTransaction ? editTransaction.date : new Date().toISOString(),
      type: type,
      paymentMethod,
    });
  };

  const groupedCategories = searchFilteredCategories.reduce((acc, cat) => {
    if (!acc[cat.group]) acc[cat.group] = [];
    acc[cat.group].push(cat);
    return acc;
  }, {} as Record<string, typeof ALL_CATEGORIES>);

  const CategoryIcon = CATEGORY_ICONS[category.icon] || Plus;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/20 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 100 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[95vh] flex flex-col"
      >
        <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between shrink-0">
          <div className="w-12 h-1 bg-gray-200 rounded-full absolute top-2 left-1/2 -translate-x-1/2 sm:hidden" />
          <h3 className="text-lg sm:text-xl font-black text-gray-900">
            {editTransaction ? 'Editar Registro' : (type === 'expense' ? 'Registrar Gasto' : 'Registrar Ingreso')}
          </h3>
          <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6 overflow-y-auto">
          <div className="flex bg-gray-50 p-1 rounded-2xl border border-gray-100">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`flex-1 py-2.5 sm:py-3 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all ${
                type === 'expense' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              Gasto
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`flex-1 py-2.5 sm:py-3 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all ${
                type === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              Ingreso
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest">Monto (COP)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-black text-gray-400">$</span>
              <input
                autoFocus
                disabled={isSaving}
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={amount}
                onChange={handleAmountChange}
                className={`w-full bg-gray-50 border-none rounded-2xl py-3 sm:py-4 pl-10 pr-4 text-2xl sm:text-3xl font-black transition-all placeholder:text-gray-200 disabled:opacity-50 ${
                  type === 'income' ? 'text-emerald-600 focus:ring-emerald-600' : 'text-gray-900 focus:ring-indigo-600'
                }`}
              />
            </div>
            {amount && parseInt(amount.replace(/\D/g, '')) <= 0 && (
              <p className="text-[10px] font-bold text-red-500 mt-1 uppercase tracking-widest">El monto debe ser mayor a cero</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest">
              {type === 'expense' ? 'Método de pago utilizado' : 'Método de pago recibido'}
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowPaymentMenu(!showPaymentMenu)}
                className="w-full bg-gray-50 border-none rounded-2xl py-3 sm:py-4 px-4 flex items-center justify-between text-gray-700 font-bold focus:ring-2 focus:ring-indigo-600 transition-all shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm shrink-0">
                    <CreditCard size={18} className="text-indigo-600" />
                  </div>
                  <span className={`text-sm sm:text-base ${paymentMethod ? 'text-gray-900' : 'text-gray-300'}`}>
                    {paymentMethod || 'Selecciona un medio'}
                  </span>
                </div>
                <ChevronDown size={20} className="text-gray-400 shrink-0" />
              </button>

              <AnimatePresence>
                {showPaymentMenu && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl z-30 overflow-hidden"
                  >
                    {currentMethods.map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(method);
                          setShowPaymentMenu(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left font-bold text-gray-700 text-sm"
                      >
                        {method}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest">Categoría</label>
            <div className="relative">
              <div className="relative">
                <div className={`absolute left-4 top-1/2 -translate-y-1/2 p-1.5 ${category.bg} rounded-lg z-10 shrink-0`}>
                  <CategoryIcon size={16} className={category.color} />
                </div>
                <input
                  type="text"
                  placeholder="Buscar categoría..."
                  value={showCategoryMenu ? categorySearch : category.name}
                  onFocus={() => {
                    setShowCategoryMenu(true);
                    setCategorySearch('');
                  }}
                  onChange={(e) => {
                    setCategorySearch(e.target.value);
                    setShowCategoryMenu(true);
                  }}
                  className="w-full bg-gray-50 border-none rounded-2xl py-3 sm:py-4 pl-14 pr-10 text-sm sm:text-base text-gray-900 font-bold focus:ring-2 focus:ring-indigo-600 transition-all shadow-sm placeholder:text-gray-300"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                  {categorySearch && showCategoryMenu && (
                    <button 
                      type="button"
                      onClick={() => setCategorySearch('')}
                      className="p-1 hover:bg-gray-200 rounded-full transition-colors"
                    >
                      <X size={14} className="text-gray-400" />
                    </button>
                  )}
                  <ChevronDown 
                    size={20} 
                    className={`text-gray-400 transition-transform duration-200 ${showCategoryMenu ? 'rotate-180' : ''}`} 
                  />
                </div>
              </div>

              <AnimatePresence>
                {showCategoryMenu && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl z-30 overflow-hidden max-h-60 sm:max-h-80 overflow-y-auto custom-scrollbar"
                  >
                    {Object.keys(groupedCategories).length > 0 ? (
                      Object.entries(groupedCategories).map(([group, cats]) => (
                        <div key={group} className="border-b border-gray-50 last:border-none">
                          <div className="px-4 py-2 bg-gray-50/50">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{group}</span>
                          </div>
                          {cats.map((cat) => {
                            const Icon = CATEGORY_ICONS[cat.icon] || Plus;
                            return (
                              <button
                                key={cat.id + cat.name}
                                type="button"
                                onClick={() => {
                                  setCategory(cat);
                                  setShowCategoryMenu(false);
                                  setCategorySearch('');
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                              >
                                <div className={`p-2 ${cat.bg} rounded-lg shrink-0`}>
                                  <Icon size={16} className={cat.color} />
                                </div>
                                <span className="font-bold text-gray-700 text-left text-xs">{cat.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center">
                        <Search size={32} className="mx-auto text-gray-200 mb-2" />
                        <p className="text-xs font-bold text-gray-400">No se encontraron categorías</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
              
              {showCategoryMenu && (
                <div 
                  className="fixed inset-0 z-20" 
                  onClick={() => {
                    setShowCategoryMenu(false);
                    setCategorySearch('');
                  }}
                />
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest">Descripción (Opcional)</label>
            <input
              type="text"
              disabled={isSaving}
              placeholder="¿En qué gastaste?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-gray-50 border-none rounded-2xl py-3 sm:py-4 px-4 font-bold text-sm sm:text-base text-gray-900 focus:ring-2 focus:ring-indigo-600 transition-all disabled:opacity-50"
            />
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-2xl">
              <p className="text-xs font-bold text-red-600 text-center">{error}</p>
            </div>
          )}

          <div className="pt-2 sm:pt-4 flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className="hidden sm:block flex-1 py-4 text-gray-500 font-bold hover:bg-gray-50 rounded-2xl transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!amount || isSaving}
              className="flex-[2] sm:flex-1 bg-indigo-600 text-white py-3.5 sm:py-4 rounded-2xl font-black shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none flex items-center justify-center gap-2"
            >
              {isSaving ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                editTransaction ? <Edit3 size={20} /> : <Plus size={20} />
              )}
              {isSaving ? 'Guardando...' : editTransaction ? 'Actualizar' : (type === 'expense' ? 'Guardar Gasto' : 'Guardar Ingreso')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
