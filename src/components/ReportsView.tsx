/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { 
  ArrowLeft, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Download,
  Filter,
  CheckCircle2,
  FileText,
  Clock,
  ChevronRight,
  PieChart as PieChartIcon
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { Transaction, BudgetDetails } from '../types';
import { formatCurrency, formatDateTime } from '../utils';

interface ReportsViewProps {
  transactions: Transaction[];
  budgetDetails: BudgetDetails;
  onBack: () => void;
}

export default function ReportsView({ transactions, budgetDetails, onBack }: ReportsViewProps) {
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0]
  );
  const [activeFilter, setActiveFilter] = useState<'custom' | 'daily' | 'weekly' | 'monthly'>('monthly');

  const setPresetFilter = (type: 'daily' | 'weekly' | 'monthly') => {
    const today = new Date();
    let start = new Date();
    let end = new Date();

    if (type === 'daily') {
      start = new Date(today.setHours(0,0,0,0));
      end = new Date(today.setHours(23,59,59,999));
    } else if (type === 'weekly') {
      const day = today.getDay();
      const diff = today.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
      start = new Date(today.setDate(diff));
      end = new Date();
    } else if (type === 'monthly') {
      start = new Date(today.getFullYear(), today.getMonth(), 1);
      end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    }

    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
    setActiveFilter(type);
  };

  const filteredData = useMemo(() => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const filteredTransactions = transactions.filter(tx => {
      const d = new Date(tx.date);
      return d >= start && d <= end;
    });

    const incomeItems = budgetDetails.monthlyIncome.items.filter(item => {
      const d = new Date(item.date);
      return d >= start && d <= end;
    });

    const totalExpenses = filteredTransactions
      .filter(tx => tx.type === 'expense')
      .reduce((acc, tx) => acc + tx.amount, 0);
    
    const totalIncome = filteredTransactions
      .filter(tx => tx.type === 'income')
      .reduce((acc, tx) => acc + tx.amount, 0);

    // Grouping by date for behavior chart
    const dateGroups: Record<string, { income: number; expense: number }> = {};
    filteredTransactions.forEach(tx => {
      const dateKey = tx.date.split('T')[0];
      if (!dateGroups[dateKey]) dateGroups[dateKey] = { income: 0, expense: 0 };
      if (tx.type === 'income') dateGroups[dateKey].income += tx.amount;
      else dateGroups[dateKey].expense += tx.amount;
    });

    const behaviorData = Object.entries(dateGroups)
      .map(([date, values]) => ({ date, ...values }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Grouping by category
    const categoryTotals: Record<string, number> = {};
    filteredTransactions.filter(tx => tx.type === 'expense').forEach(tx => {
      categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
    });

    const chartData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value }));

    return {
      totalExpenses,
      totalIncome,
      netSavings: totalIncome - totalExpenses,
      transactions: filteredTransactions,
      chartData,
      behaviorData
    };
  }, [transactions, budgetDetails, startDate, endDate]);

  const exportPDF = () => {
    const doc = new jsPDF();
    const title = "Reporte Financiero Plexus";
    const dateRange = `Periodo: ${startDate} al ${endDate}`;
    
    doc.setFontSize(22);
    doc.setTextColor(99, 102, 241); // Indigo-600
    doc.text(title, 14, 22);
    
    doc.setFontSize(10);
    doc.setTextColor(156, 163, 175);
    doc.text(dateRange, 14, 30);
    
    // Summary
    doc.setFontSize(14);
    doc.setTextColor(17, 24, 39);
    doc.text("Resumen General", 14, 45);
    
    const summaryData = [
      ["Concepto", "Monto"],
      ["Total Ingresos", formatCurrency(filteredData.totalIncome)],
      ["Total Gastos", formatCurrency(filteredData.totalExpenses)],
      ["Ahorro Neto", formatCurrency(filteredData.netSavings)]
    ];

    (doc as any).autoTable({
      startY: 50,
      head: [summaryData[0]],
      body: summaryData.slice(1),
      theme: 'grid',
      headStyles: { fillStyle: [99, 102, 241] }
    });

    // Transactions Table
    doc.text("Detalle de Movimientos", 14, (doc as any).lastAutoTable.finalY + 15);
    
    const tableData = filteredData.transactions.map(tx => [
      tx.date.split('T')[0],
      tx.description,
      tx.category,
      tx.type === 'income' ? 'Ingreso' : 'Gasto',
      formatCurrency(tx.amount)
    ]);

    (doc as any).autoTable({
      startY: (doc as any).lastAutoTable.finalY + 20,
      head: [["Fecha", "Descripción", "Categoría", "Tipo", "Monto"]],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [99, 102, 241] }
    });

    doc.save(`reporte_plexus_${startDate}_${endDate}.pdf`);
  };

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto pb-12 px-4"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-3 bg-white border border-gray-100 rounded-2xl shadow-sm text-gray-500 hover:text-indigo-600 transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <FileText className="text-indigo-600" />
              Centro de Reportes
            </h2>
            <p className="text-sm text-gray-400 font-medium">Visualiza el comportamiento de tus finanzas</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => setPresetFilter('daily')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              activeFilter === 'daily' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "bg-white text-gray-400 border border-gray-100"
            )}
          >
            Hoy
          </button>
          <button 
            onClick={() => setPresetFilter('weekly')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              activeFilter === 'weekly' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "bg-white text-gray-400 border border-gray-100"
            )}
          >
            Semana
          </button>
          <button 
            onClick={() => setPresetFilter('monthly')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              activeFilter === 'monthly' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "bg-white text-gray-400 border border-gray-100"
            )}
          >
            Mes
          </button>
          <button 
            onClick={exportPDF}
            className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-emerald-100 hover:shadow-xl transition-all"
          >
            <Download size={16} />
            PDF
          </button>
        </div>
      </div>

      {/* Date Filters */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm mb-8">
        <div className="flex flex-col lg:flex-row items-end gap-6">
          <div className="flex-1 w-full space-y-2">
            <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest flex items-center gap-2 px-1">
              <Clock size={12} />
              Fecha de Inicio de Consulta
            </label>
            <input 
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setActiveFilter('custom');
              }}
              className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold text-gray-700 focus:ring-2 focus:ring-indigo-600 transition-all shadow-inner"
            />
          </div>
          <div className="flex-1 w-full space-y-2">
            <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest flex items-center gap-2 px-1">
              <Calendar size={12} />
              Fecha de Finalización de Consulta
            </label>
            <input 
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setActiveFilter('custom');
              }}
              className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold text-gray-700 focus:ring-2 focus:ring-indigo-600 transition-all shadow-inner"
            />
          </div>
        </div>
      </div>

      {/* General Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500" />
          <div className="relative">
            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
              <TrendingUp size={14} />
              Ingresos Totales
            </p>
            <h3 className="text-3xl font-black text-gray-900 tracking-tight">
              {formatCurrency(filteredData.totalIncome)}
            </h3>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-red-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500" />
          <div className="relative">
            <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
              <TrendingDown size={14} />
              Gastos Totales
            </p>
            <h3 className="text-3xl font-black text-gray-900 tracking-tight">
              {formatCurrency(filteredData.totalExpenses)}
            </h3>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500" />
          <div className="relative">
            <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
              <CheckCircle2 size={14} />
              Ahorro Neto
            </p>
            <h3 className="text-3xl font-black text-gray-900 tracking-tight">
              {formatCurrency(filteredData.netSavings)}
            </h3>
          </div>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-gray-900">Comportamiento Financiero</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                <span className="text-[10px] font-bold text-gray-400 uppercase">Ingresos</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full" />
                <span className="text-[10px] font-bold text-gray-400 uppercase">Gastos</span>
              </div>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredData.behaviorData}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#9CA3AF' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#9CA3AF' }}
                  tickFormatter={(value) => `$${value / 1000}k`}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '24px', 
                    border: 'none', 
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                    padding: '16px'
                  }}
                />
                <Area type="monotone" dataKey="income" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={3} />
                <Area type="monotone" dataKey="expense" stroke="#ef4444" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-gray-900">Distribución de Gastos</h3>
            <PieChartIcon className="text-indigo-600" size={24} />
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={filteredData.chartData}
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={8}
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={1000}
                >
                  {filteredData.chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {filteredData.chartData.slice(0, 4).map((item, index) => (
              <div key={item.name} className="flex items-center gap-2 p-2 rounded-xl bg-gray-50">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-[10px] font-bold text-gray-600 truncate">{item.name}</span>
                <span className="text-[10px] font-black text-gray-900 ml-auto">{Math.round((item.value / filteredData.totalExpenses) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Historical List */}
      <div className="bg-white rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-black text-gray-900">Historial de Consulta</h3>
          <span className="px-4 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest">
            {filteredData.transactions.length} Movimientos
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Fecha</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Concepto</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Categoría</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredData.transactions.slice(0, 10).map((tx) => (
                <tr key={tx.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-8 py-5">
                    <span className="text-sm font-bold text-gray-400">{tx.date.split('T')[0]}</span>
                  </td>
                  <td className="px-8 py-5">
                    <p className="text-sm font-black text-gray-900">{tx.description}</p>
                  </td>
                  <td className="px-8 py-5">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter",
                      tx.type === 'income' ? "bg-emerald-50 text-emerald-600" : "bg-gray-100 text-gray-600"
                    )}>
                      {tx.category}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <span className={cn(
                      "text-sm font-black",
                      tx.type === 'income' ? "text-emerald-600" : "text-gray-900"
                    )}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredData.transactions.length > 10 && (
            <div className="p-6 text-center border-t border-gray-50">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Mostrando los primeros 10 movimientos de {filteredData.transactions.length}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
