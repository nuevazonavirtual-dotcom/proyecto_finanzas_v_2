/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { Transaction } from '../types';
import { formatCurrency, cn } from '../utils';
import { Info, TrendingUp, TrendingDown, Eye, EyeOff, Calendar, ArrowUpRight } from 'lucide-react';

interface SpendingChartProps {
  transactions: Transaction[];
  onDetailClick?: () => void;
}

type TimeRange = 'Diario' | 'Semana' | 'Mes' | 'Trimestre' | 'Año' | 'Personalizado';

export default function SpendingChart({ transactions, onDetailClick }: SpendingChartProps) {
  const [range, setRange] = useState<TimeRange>('Mes');
  const [showIncome, setShowIncome] = useState(true);
  const [showExpenses, setShowExpenses] = useState(true);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const timeRanges: TimeRange[] = ['Diario', 'Semana', 'Mes', 'Trimestre', 'Año', 'Personalizado'];

  const processedData = useMemo(() => {
    const now = new Date();
    const data: any[] = [];

    const getWeekNumber = (d: Date) => {
      const firstDayOfYear = new Date(d.getFullYear(), 0, 1);
      const pastDaysOfYear = (d.getTime() - firstDayOfYear.getTime()) / 86400000;
      return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
    };

    if (range === 'Personalizado' && customStart && customEnd) {
      const start = new Date(customStart);
      const end = new Date(customEnd);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays <= 31) {
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const dateStr = d.toISOString().split('T')[0];
          const dayExpenses = transactions
            .filter(tx => tx.type === 'expense' && tx.date.split('T')[0] === dateStr)
            .reduce((acc, tx) => acc + tx.amount, 0);
          const dayIncome = transactions
            .filter(tx => tx.type === 'income' && tx.date.split('T')[0] === dateStr)
            .reduce((acc, tx) => acc + tx.amount, 0);

          data.push({
            name: d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
            gastos: dayExpenses,
            ingresos: dayIncome,
            fullDate: d.toLocaleDateString('es-ES', { dateStyle: 'long' })
          });
        }
      } else {
        const curr = new Date(start);
        while (curr <= end) {
          const month = curr.getMonth();
          const year = curr.getFullYear();
          const monthExpenses = transactions.filter(tx => {
            const txDate = new Date(tx.date);
            return tx.type === 'expense' && txDate.getMonth() === month && txDate.getFullYear() === year;
          }).reduce((acc, tx) => acc + tx.amount, 0);

          const monthIncome = transactions.filter(tx => {
            const txDate = new Date(tx.date);
            return tx.type === 'income' && txDate.getMonth() === month && txDate.getFullYear() === year;
          }).reduce((acc, tx) => acc + tx.amount, 0);

          data.push({
            name: curr.toLocaleDateString('es-ES', { month: 'short' }),
            gastos: monthExpenses,
            ingresos: monthIncome,
            fullDate: curr.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
          });
          curr.setMonth(curr.getMonth() + 1);
        }
      }
    } else if (range === 'Diario') {
      // Last 7 days
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        
        const dayExpenses = transactions
          .filter(tx => tx.type === 'expense' && tx.date.split('T')[0] === dateStr)
          .reduce((acc, tx) => acc + tx.amount, 0);
          
        const dayIncome = transactions
          .filter(tx => tx.type === 'income' && tx.date.split('T')[0] === dateStr)
          .reduce((acc, tx) => acc + tx.amount, 0);

        data.push({
          name: d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }),
          gastos: dayExpenses,
          ingresos: dayIncome,
          fullDate: d.toLocaleDateString('es-ES', { dateStyle: 'long' })
        });
      }
    } else if (range === 'Semana') {
      // Last 4 weeks
      for (let i = 3; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - (i * 7));
        const weekNum = getWeekNumber(d);
        
        const startOfWeek = new Date(d);
        startOfWeek.setDate(d.getDate() - d.getDay());
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);

        const weekExpenses = transactions.filter(tx => {
          const txDate = new Date(tx.date);
          return tx.type === 'expense' && txDate >= startOfWeek && txDate <= endOfWeek;
        }).reduce((acc, tx) => acc + tx.amount, 0);

        const weekIncome = transactions.filter(tx => {
          const txDate = new Date(tx.date);
          return tx.type === 'income' && txDate >= startOfWeek && txDate <= endOfWeek;
        }).reduce((acc, tx) => acc + tx.amount, 0);

        data.push({
          name: `Semana ${4-i}`,
          gastos: weekExpenses,
          ingresos: weekIncome,
          fullDate: `Sem. ${weekNum} (${startOfWeek.getDate()}/${startOfWeek.getMonth()+1} - ${endOfWeek.getDate()}/${endOfWeek.getMonth()+1})`
        });
      }
    } else if (range === 'Mes') {
      // Last 6 months
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(now.getMonth() - i);
        const month = d.getMonth();
        const year = d.getFullYear();

        const monthExpenses = transactions.filter(tx => {
          const txDate = new Date(tx.date);
          return tx.type === 'expense' && txDate.getMonth() === month && txDate.getFullYear() === year;
        }).reduce((acc, tx) => acc + tx.amount, 0);

        const monthIncome = transactions.filter(tx => {
          const txDate = new Date(tx.date);
          return tx.type === 'income' && txDate.getMonth() === month && txDate.getFullYear() === year;
        }).reduce((acc, tx) => acc + tx.amount, 0);

        data.push({
          name: d.toLocaleDateString('es-ES', { month: 'short' }),
          gastos: monthExpenses,
          ingresos: monthIncome,
          fullDate: d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
        });
      }
    } else if (range === 'Trimestre') {
      // Last 4 quarters
      for (let i = 3; i >= 0; i--) {
        const d = new Date();
        d.setMonth(now.getMonth() - (i * 3));
        const quarter = Math.floor(d.getMonth() / 3);
        const year = d.getFullYear();

        const qExpenses = transactions.filter(tx => {
          const txDate = new Date(tx.date);
          return tx.type === 'expense' && Math.floor(txDate.getMonth() / 3) === quarter && txDate.getFullYear() === year;
        }).reduce((acc, tx) => acc + tx.amount, 0);

        const qIncome = transactions.filter(tx => {
          const txDate = new Date(tx.date);
          return tx.type === 'income' && Math.floor(txDate.getMonth() / 3) === quarter && txDate.getFullYear() === year;
        }).reduce((acc, tx) => acc + tx.amount, 0);

        data.push({
          name: `T${quarter + 1}`,
          gastos: qExpenses,
          ingresos: qIncome,
          fullDate: `Trimestre ${quarter + 1} - ${year}`
        });
      }
    } else if (range === 'Año') {
      // Last 3 years
      for (let i = 2; i >= 0; i--) {
        const year = now.getFullYear() - i;

        const yearExpenses = transactions.filter(tx => {
          const txDate = new Date(tx.date);
          return tx.type === 'expense' && txDate.getFullYear() === year;
        }).reduce((acc, tx) => acc + tx.amount, 0);

        const yearIncome = transactions.filter(tx => {
          const txDate = new Date(tx.date);
          return tx.type === 'income' && txDate.getFullYear() === year;
        }).reduce((acc, tx) => acc + tx.amount, 0);

        data.push({
          name: `${year}`,
          gastos: yearExpenses,
          ingresos: yearIncome,
          fullDate: `Año ${year}`
        });
      }
    }

    return data;
  }, [transactions, range, customStart, customEnd]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col"
    >
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-black text-gray-900 tracking-tight">Trayectoria Financiera</h3>
            <button 
              onClick={onDetailClick}
              className="p-1 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors text-indigo-400 hover:text-indigo-600"
              title="Ver reportes detallados"
            >
              <ArrowUpRight size={14} />
            </button>
          </div>
          <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">Balance de ingresos vs gastos</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex bg-gray-50 p-1 rounded-2xl border border-gray-100">
            {timeRanges.map(t => (
              <button 
                key={t}
                onClick={() => setRange(t)}
                className={cn(
                  "px-4 py-2 text-[10px] font-black rounded-xl transition-all uppercase tracking-wider",
                  range === t ? "bg-white text-indigo-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button 
              onClick={() => setShowIncome(!showIncome)}
              className={cn(
                "p-2 rounded-xl border transition-all flex items-center gap-2",
                showIncome ? "bg-emerald-50 border-emerald-100 text-emerald-600" : "bg-gray-50 border-gray-100 text-gray-300"
              )}
            >
              {showIncome ? <Eye size={16} /> : <EyeOff size={16} />}
              <span className="text-[10px] font-black uppercase tracking-widest">Ingresos</span>
            </button>
            <button 
              onClick={() => setShowExpenses(!showExpenses)}
              className={cn(
                "p-2 rounded-xl border transition-all flex items-center gap-2",
                showExpenses ? "bg-red-50 border-red-100 text-red-600" : "bg-gray-50 border-gray-100 text-gray-300"
              )}
            >
              {showExpenses ? <Eye size={16} /> : <EyeOff size={16} />}
              <span className="text-[10px] font-black uppercase tracking-widest">Gastos</span>
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {range === 'Personalizado' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-4 mb-8 p-4 bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden"
          >
            <div className="flex-1 min-w-[150px]">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Desde</label>
              <div className="relative">
                <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input 
                  type="date" 
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="w-full bg-white border-none rounded-xl py-2 pl-9 pr-3 text-xs font-bold text-gray-700 focus:ring-2 focus:ring-indigo-600 transition-all shadow-sm"
                />
              </div>
            </div>
            <div className="flex-1 min-w-[150px]">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Hasta</label>
              <div className="relative">
                <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input 
                  type="date" 
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="w-full bg-white border-none rounded-xl py-2 pl-9 pr-3 text-xs font-bold text-gray-700 focus:ring-2 focus:ring-indigo-600 transition-all shadow-sm"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={14} className="text-emerald-500" />
            <p className="text-[10px] font-black text-emerald-600/70 uppercase tracking-widest">Total Ingresos Periodo</p>
          </div>
          <p className="text-xl font-black text-emerald-600">{formatCurrency(processedData.reduce((acc, d) => acc + d.ingresos, 0))}</p>
        </div>
        <div className="bg-red-50/50 p-4 rounded-2xl border border-red-100/50">
          <div className="flex items-center gap-2 mb-1">
            <TrendingDown size={14} className="text-red-500" />
            <p className="text-[10px] font-black text-red-600/70 uppercase tracking-widest">Total Gastos Periodo</p>
          </div>
          <p className="text-xl font-black text-red-600">{formatCurrency(processedData.reduce((acc, d) => acc + d.gastos, 0))}</p>
        </div>
      </div>

      <div className="h-[350px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={processedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorGastos" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 700 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 700 }}
              tickFormatter={(value) => `$${value >= 1000 ? (value / 1000).toFixed(0) + 'k' : value}`}
            />
            <Tooltip 
              cursor={{ stroke: '#6366f1', strokeWidth: 1, strokeDasharray: '4 4' }}
              contentStyle={{ 
                borderRadius: '16px', 
                border: 'none', 
                boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                padding: '12px 16px',
                background: '#fff'
              }}
              itemStyle={{ fontWeight: 'bold', fontSize: '12px' }}
              labelStyle={{ fontWeight: 'black', marginBottom: '8px', color: '#111827' }}
              labelFormatter={(label, payload) => payload[0]?.payload.fullDate || label}
            />
            <Legend 
              verticalAlign="top" 
              align="right" 
              height={36}
              content={({ payload }) => (
                <div className="flex gap-4 justify-end mb-4">
                  {payload?.map((entry: any, index: number) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{entry.value}</span>
                    </div>
                  ))}
                </div>
              )}
            />
            {showIncome && (
              <Area 
                type="monotone" 
                dataKey="ingresos" 
                stroke="#10b981" 
                strokeWidth={4}
                fillOpacity={1} 
                fill="url(#colorIngresos)" 
                dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 6, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                name="Ingresos"
              />
            )}
            {showExpenses && (
              <Area 
                type="monotone" 
                dataKey="gastos" 
                stroke="#ef4444" 
                strokeWidth={4}
                fillOpacity={1} 
                fill="url(#colorGastos)" 
                dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 6, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }}
                name="Gastos"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-8 pt-6 border-t border-gray-100">
        <div className="flex items-center gap-3 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
            <TrendingUp size={20} />
          </div>
          <div>
            <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-0.5">Análisis de Tendencia</p>
            <p className="text-xs text-indigo-900/70 font-medium">
              Tus {processedData.reduce((acc, d) => acc + d.ingresos, 0) > processedData.reduce((acc, d) => acc + d.gastos, 0) ? 'ingresos están superando' : 'gastos están igualando'} tus ingresos en este periodo.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
