/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ChevronRight, Plus } from 'lucide-react';
import { ALL_CATEGORIES, CATEGORY_ICONS } from '../data';

interface CategoriesViewProps {
  onBack: () => void;
  onSelectCategory: (categoryName: string) => void;
}

export default function CategoriesView({ onBack, onSelectCategory }: CategoriesViewProps) {
  const expenses = ALL_CATEGORIES.filter(c => c.type === 'expense');
  const incomes = ALL_CATEGORIES.filter(c => c.type === 'income');

  const groupByCategoryType = (cats: typeof ALL_CATEGORIES) => {
    return cats.reduce((acc, cat) => {
      if (!acc[cat.group]) acc[cat.group] = [];
      acc[cat.group].push(cat);
      return acc;
    }, {} as Record<string, typeof ALL_CATEGORIES>);
  };

  const groupedExpenses = groupByCategoryType(expenses);
  const groupedIncomes = groupByCategoryType(incomes);

  const renderGroup = (title: string, grouped: Record<string, typeof ALL_CATEGORIES>, typeColor: string) => (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <div className={`h-8 w-1.5 ${typeColor} rounded-full`} />
        <h3 className="text-xl font-black text-gray-900 uppercase tracking-widest">{title}</h3>
      </div>
      
      {Object.entries(grouped).map(([group, cats]) => (
        <div key={group} className="space-y-4">
          <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] px-2">{group}</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {cats.map((cat, index) => {
              const Icon = CATEGORY_ICONS[cat.icon] || Plus;
              return (
                <motion.button
                  key={cat.id + cat.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                  onClick={() => onSelectCategory(cat.name)}
                  className="group bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:shadow-indigo-50 hover:border-indigo-100 transition-all text-left flex items-center gap-4"
                >
                  <div className={`w-12 h-12 ${cat.bg} rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 group-hover:rotate-3`}>
                    <Icon size={24} className={cat.color} />
                  </div>
                  
                  <div className="min-w-0">
                    <h3 className="font-black text-gray-900 text-xs group-hover:text-indigo-600 transition-colors leading-tight line-clamp-2">
                      {cat.name}
                    </h3>
                  </div>

                  <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                    <Plus size={16} className="text-indigo-600" />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-6xl mx-auto pb-12"
    >
      <div className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-white rounded-xl transition-colors border border-transparent hover:border-gray-100 shadow-sm"
          >
            <ArrowLeft size={20} className="text-gray-900" />
          </button>
          <div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Módulo de Categorías</h2>
            <p className="text-sm text-gray-400 font-medium">Gestiona y selecciona las categorías para tus movimientos</p>
          </div>
        </div>
      </div>

      <div className="space-y-16">
        {renderGroup('Gastos', groupedExpenses, 'bg-red-500')}
        {renderGroup('Ingresos', groupedIncomes, 'bg-emerald-500')}
      </div>
    </motion.div>
  );
}
