/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Wallet, TrendingUp, CreditCard, CalendarDays, ArrowUpRight, ShieldCheck, PiggyBank, TrendingDown } from 'lucide-react';
import { formatCurrency } from '../utils';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { BudgetDetails } from '../types';

interface BudgetSummaryProps {
  monthlyBudget: number;
  totalSpent: number;
  availableBalance: number;
  daysRemaining: number;
  spendingPercentage: number;
  details: BudgetDetails;
  onQuickAction?: (type: string) => void;
}

const sparklineData = [
  { v: 10 }, { v: 25 }, { v: 15 }, { v: 30 }, { v: 20 }, { v: 45 }, { v: 35 }
];

export default function BudgetSummary({
  monthlyBudget,
  totalSpent,
  availableBalance,
  daysRemaining,
  spendingPercentage,
  details,
  onQuickAction,
}: BudgetSummaryProps) {
  const isPositive = availableBalance >= 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card
          title="Ingreso Mensual"
          value={formatCurrency(details.monthlyIncome.total)}
          icon={Wallet}
          iconColor="text-emerald-600"
          bgColor="bg-emerald-50"
          trend="Presupuestado"
          trendUp={true}
          sparklineColor="#10b981"
          onAction={() => onQuickAction?.('income')}
        />
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden h-full">
          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 ${isPositive ? 'bg-emerald-50' : 'bg-red-50'} rounded-xl transition-colors`}>
                <CreditCard className={`w-5 h-5 ${isPositive ? 'text-emerald-600' : 'text-red-600'}`} />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400">Saldo Disponible</p>
                <h3 className={`text-lg font-bold ${isPositive ? 'text-gray-900' : 'text-red-600'} mt-0.5`}>
                  {formatCurrency(availableBalance)}
                </h3>
              </div>
            </div>
            <button 
              onClick={() => onQuickAction?.('balance')}
              className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
            >
              <ArrowUpRight size={16} />
            </button>
          </div>
          
          <div className="mt-4 relative z-10">
            <div className="flex justify-between text-[10px] mb-1.5 font-bold">
              <span className={isPositive ? 'text-emerald-500' : 'text-red-500'}>
                {isPositive ? 'Balance positivo' : 'Balance negativo'}
              </span>
              <span className="text-gray-400">{Math.abs(Math.round(100 - spendingPercentage))}% restante</span>
            </div>
            <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(spendingPercentage, 100)}%` }}
                className={`${isPositive ? 'bg-emerald-500' : 'bg-red-500'} h-full rounded-full transition-colors`}
              />
            </div>
          </div>
        </div>
        <Card
          title="Total Gastado"
          value={formatCurrency(totalSpent)}
          icon={TrendingUp}
          iconColor="text-red-600"
          bgColor="bg-red-50"
          trend={`${spendingPercentage}% del disponible`}
          trendUp={spendingPercentage > 80}
          sparklineColor="#ef4444"
          onAction={() => onQuickAction?.('expense')}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card
          title="Ahorros Planificados"
          value={formatCurrency(details.savings.total)}
          icon={PiggyBank}
          iconColor="text-indigo-600"
          bgColor="bg-indigo-50"
          trend="Meta del mes"
          trendUp={true}
          sparklineColor="#6366f1"
          onAction={() => onQuickAction?.('savings')}
        />
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between group">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-blue-50 group-hover:bg-blue-100 transition-colors rounded-lg">
              <ShieldCheck size={20} className="text-blue-600" />
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Gastos Fijos</p>
              <p className="text-sm font-bold text-gray-900">{formatCurrency(details.fixedExpenses.total)}</p>
            </div>
          </div>
          <button 
            onClick={() => onQuickAction?.('fixed')}
            className="p-1.5 text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
          >
            <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between group">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-red-50 group-hover:bg-red-100 transition-colors rounded-lg">
              <TrendingDown size={20} className="text-red-600" />
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Deudas</p>
              <p className="text-sm font-bold text-gray-900">{formatCurrency(details.debts.total)}</p>
            </div>
          </div>
          <button 
            onClick={() => onQuickAction?.('debts')}
            className="p-1.5 text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
          >
            <ArrowUpRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function Card({ 
  title, value, icon: Icon, iconColor, bgColor, trend, trendUp, sparklineColor, subtitle, dots, onAction 
}: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 ${bgColor} rounded-xl`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400">{title}</p>
            <h3 className="text-lg font-bold text-gray-900 mt-0.5">{value}</h3>
          </div>
        </div>
        {onAction && (
          <button 
            onClick={onAction}
            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
          >
            <ArrowUpRight size={16} />
          </button>
        )}
      </div>
      
      <div className="mt-3 flex items-center justify-between">
        {trend && (
          <div className={`flex items-center gap-1 text-[10px] font-bold ${trendUp ? 'text-emerald-500' : 'text-red-500'}`}>
            <ArrowUpRight size={10} />
            <span>{trend} vs mayo</span>
          </div>
        )}
        {subtitle && <p className="text-[10px] text-gray-400 font-medium">{subtitle}</p>}
        
        {sparklineColor && (
          <div className="w-20 h-8">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparklineData}>
                <Line type="monotone" dataKey="v" stroke={sparklineColor} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {dots && (
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className={`w-1 h-1 rounded-full ${i === 2 ? 'bg-indigo-600' : 'bg-gray-200'}`} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
