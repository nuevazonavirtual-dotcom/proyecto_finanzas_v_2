/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency, cn, formatDateTime } from '../utils';
import { CATEGORY_ICONS, getCategoryConfig } from '../data';

interface RecentTransactionsProps {
  transactions: Transaction[];
  onSelect?: (tx: Transaction) => void;
  onViewAll?: () => void;
}

export default function RecentTransactions({ transactions, onSelect, onViewAll }: RecentTransactionsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col h-full"
    >
      <div className="mb-8 flex justify-between items-center">
        <h3 className="text-base font-bold text-gray-900">Últimos movimientos</h3>
        <button 
          onClick={onViewAll}
          className="text-xs font-bold text-indigo-600 hover:underline"
        >
          Ver todas
        </button>
      </div>
      
      <div className="space-y-6 flex-1">
        {transactions.slice(0, 5).map((tx) => {
          const config = getCategoryConfig(tx.category);
          const Icon = CATEGORY_ICONS[config.icon] || Plus;
          
          return (
            <div 
              key={tx.id} 
              onClick={() => onSelect?.(tx)}
              className="flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className={`p-3 ${config.bg} rounded-xl transition-transform group-hover:scale-110 shrink-0`}>
                  <Icon className={`w-5 h-5 ${config.color}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-gray-900 leading-none mb-1 group-hover:text-indigo-600 transition-colors truncate">{tx.description}</p>
                  <p className="text-[10px] text-gray-400 font-medium truncate">
                    {tx.category} • {formatDateTime(tx.date)}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0 ml-2">
                <p className={cn(
                  "text-sm font-bold",
                  tx.type === 'income' ? "text-emerald-600" : "text-red-600"
                )}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount).replace(' COP', '')}
                </p>
                <p className="text-[8px] text-gray-300 font-bold uppercase tracking-widest">COP</p>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
