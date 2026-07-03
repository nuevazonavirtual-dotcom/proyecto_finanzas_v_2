/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  Edit3, 
  Calendar, 
  Tag, 
  FileText, 
  CreditCard,
  Trash2,
  Plus
} from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency, cn, formatDateTime } from '../utils';
import { CATEGORY_ICONS, getCategoryConfig } from '../data';

interface DetailViewProps {
  transaction: Transaction;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function DetailView({ transaction, onBack, onEdit, onDelete }: DetailViewProps) {
  const config = getCategoryConfig(transaction.category);
  const Icon = CATEGORY_ICONS[config.icon] || Plus;
  const date = new Date(transaction.date);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto"
    >
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-900 hover:shadow-md transition-all group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Volver
        </button>
        <div className="flex gap-2">
          <button 
            onClick={onDelete}
            className="p-2.5 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-red-500 hover:border-red-100 transition-colors"
          >
            <Trash2 size={20} />
          </button>
          <button 
            onClick={onEdit}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
          >
            <Edit3 size={18} />
            Editar
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-indigo-50/20 overflow-hidden">
        <div className="p-10 text-center border-b border-gray-50 bg-gray-50/30">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`w-20 h-20 ${config.bg} rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm`}
          >
            <Icon size={36} className={config.color} />
          </motion.div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-2">{transaction.description}</h2>
          <p className="text-sm font-bold text-gray-400 uppercase tracking-[0.2em]">{transaction.category}</p>
          
          <div className="mt-8">
            <span className={cn(
              "text-5xl font-black tracking-tighter",
              transaction.type === 'income' ? "text-emerald-500" : "text-red-500"
            )}>
              {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount).replace(' COP', '')}
            </span>
            <span className="text-sm font-black text-gray-300 ml-2 uppercase tracking-widest">COP</span>
          </div>
        </div>

        <div className="p-10 space-y-8">
          <div className="grid grid-cols-2 gap-8">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-indigo-50 rounded-2xl">
                <Calendar size={20} className="text-indigo-600" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Fecha y hora</p>
                <p className="text-sm font-bold text-gray-700">
                  {formatDateTime(transaction.date)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-emerald-50 rounded-2xl">
                <CreditCard size={20} className="text-emerald-600" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Método de pago</p>
                <p className="text-sm font-bold text-gray-700">Efectivo / Personal</p>
                <p className="text-xs font-medium text-gray-400 mt-0.5">Saldo disponible</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-amber-50 rounded-2xl">
                <Tag size={20} className="text-amber-600" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Etiquetas</p>
                <div className="flex gap-2">
                  <span className="px-2 py-1 bg-gray-100 rounded-lg text-[10px] font-bold text-gray-500">Gasto diario</span>
                  <span className="px-2 py-1 bg-gray-100 rounded-lg text-[10px] font-bold text-gray-500">Junio</span>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-purple-50 rounded-2xl">
                <FileText size={20} className="text-purple-600" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Referencia</p>
                <p className="text-sm font-bold text-gray-700">TXN-{transaction.id.padStart(6, '0')}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-50 rounded-2xl">
                <CreditCard size={20} className="text-blue-600" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Medio de Pago</p>
                <p className="text-sm font-bold text-gray-700">{transaction.paymentMethod}</p>
              </div>
            </div>
          </div>
          
          <div className="pt-8 border-t border-gray-50">
            <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-3">Comprobante</p>
            <div className="aspect-video bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100 flex flex-col items-center justify-center text-gray-400 gap-2">
              <FileText size={32} strokeWidth={1} />
              <p className="text-xs font-bold">No se adjuntó recibo</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
