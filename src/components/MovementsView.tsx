/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search,
  Filter,
  ChevronRight,
  ArrowLeft,
  Plus,
  X,
  RotateCcw,
  SlidersHorizontal,
  TrendingUp,
  TrendingDown,
  ArrowUpDown,
  Download
} from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency, cn, formatDateTime, exportToCSV } from '../utils';
import { CATEGORY_ICONS, getCategoryConfig } from '../data';

interface MovementsViewProps {
  transactions: Transaction[];
  onBack: () => void;
  onSelect: (tx: Transaction) => void;
  onNewRegister?: () => void;
}

type SortOption = 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';

export default function MovementsView({ transactions, onBack, onSelect, onNewRegister }: MovementsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date_desc');

  // Obtener categorías y métodos de pago únicos presentes en las transacciones para ofrecer filtros inteligentes
  const uniqueCategories = useMemo(() => {
    const categories = transactions.map(tx => tx.category);
    return Array.from(new Set(categories)).sort();
  }, [transactions]);

  const uniquePaymentMethods = useMemo(() => {
    const methods = transactions.map(tx => tx.paymentMethod).filter(Boolean);
    return Array.from(new Set(methods)).sort();
  }, [transactions]);

  // Verificar si hay algún filtro activo
  const hasActiveFilters = useMemo(() => {
    return selectedType !== 'all' || selectedCategory !== 'all' || selectedPaymentMethod !== 'all' || searchQuery !== '';
  }, [selectedType, selectedCategory, selectedPaymentMethod, searchQuery]);

  // Función para restablecer los filtros
  const handleResetFilters = () => {
    setSelectedType('all');
    setSelectedCategory('all');
    setSelectedPaymentMethod('all');
    setSortBy('date_desc');
    setSearchQuery('');
  };

  // Filtrar y ordenar transacciones
  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    // Filtro por búsqueda de texto
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(tx => 
        tx.description.toLowerCase().includes(query) ||
        tx.category.toLowerCase().includes(query) ||
        (tx.paymentMethod && tx.paymentMethod.toLowerCase().includes(query)) ||
        tx.amount.toString().includes(query)
      );
    }

    // Filtro por tipo
    if (selectedType !== 'all') {
      result = result.filter(tx => tx.type === selectedType);
    }

    // Filtro por categoría
    if (selectedCategory !== 'all') {
      result = result.filter(tx => tx.category === selectedCategory);
    }

    // Filtro por método de pago
    if (selectedPaymentMethod !== 'all') {
      result = result.filter(tx => tx.paymentMethod === selectedPaymentMethod);
    }

    // Ordenamiento
    result.sort((a, b) => {
      if (sortBy === 'date_desc') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      } else if (sortBy === 'date_asc') {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortBy === 'amount_desc') {
        return b.amount - a.amount;
      } else if (sortBy === 'amount_asc') {
        return a.amount - b.amount;
      }
      return 0;
    });

    return result;
  }, [transactions, searchQuery, selectedType, selectedCategory, selectedPaymentMethod, sortBy]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-4xl mx-auto pb-12"
    >
      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-white rounded-xl transition-colors border border-transparent hover:border-gray-100 shadow-sm animate-none"
          >
            <ArrowLeft size={20} className="text-gray-900" />
          </button>
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Movimientos</h2>
            <p className="text-sm text-gray-400 font-medium">Lista cronológica de tus ingresos y gastos</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={() => exportToCSV(filteredTransactions, `movimientos_plexus_${new Date().toISOString().split('T')[0]}`)}
            className="p-3 bg-white text-gray-600 rounded-2xl font-bold border border-gray-100 shadow-sm hover:bg-gray-50 transition-all flex items-center justify-center gap-2 text-sm"
            title="Exportar a CSV"
          >
            <Download size={18} />
            <span className="hidden md:inline">Exportar</span>
          </button>
          {onNewRegister && (
            <button 
              id="btn-inner-new-register"
              onClick={onNewRegister}
              className="bg-indigo-600 text-white px-5 py-3 rounded-2xl font-black shadow-lg shadow-indigo-100 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 text-sm pointer-events-auto"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">Nuevo Registro</span>
              <span className="sm:hidden">Nuevo</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-white p-3 sm:p-4 rounded-2xl sm:rounded-3xl border border-gray-100 shadow-sm mb-4 flex flex-col sm:flex-row gap-3 sm:gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
          <input 
            type="text" 
            placeholder="Buscar por descripción, categoría, valor o método..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-50 border-none rounded-xl sm:rounded-2xl py-2.5 sm:py-3 pl-12 pr-10 text-sm font-medium focus:ring-2 focus:ring-indigo-600 transition-all text-gray-950 placeholder-gray-400"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-150 rounded-full transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <button 
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className={cn(
            "flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl text-sm font-bold transition-all border",
            isFilterOpen || hasActiveFilters
              ? "bg-indigo-50 border-indigo-200 text-indigo-600 hover:bg-indigo-100/70"
              : "bg-gray-50 border-transparent text-gray-500 hover:bg-gray-100"
          )}
        >
          <Filter size={18} className={cn(isFilterOpen && "animate-pulse")} />
          <span>Filtrar</span>
          {hasActiveFilters && (
            <span className="ml-1 w-2 h-2 rounded-full bg-indigo-600"></span>
          )}
        </button>
      </div>

      {/* Panel de Filtros Colapsable */}
      <AnimatePresence>
        {isFilterOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-200/60 pb-3">
                <div className="flex items-center gap-2 text-gray-700 font-bold text-sm">
                  <SlidersHorizontal size={16} className="text-gray-500" />
                  <span>Opciones de Filtrado y Orden</span>
                </div>
                {(hasActiveFilters || sortBy !== 'date_desc') && (
                  <button
                    onClick={handleResetFilters}
                    className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors bg-white px-2.5 py-1.5 rounded-lg border border-gray-100 shadow-xs"
                  >
                    <RotateCcw size={12} />
                    <span>Restablecer</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Tipo de Movimiento */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Tipo de Movimiento</label>
                  <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-xl border border-gray-200">
                    <button
                      onClick={() => setSelectedType('all')}
                      className={cn(
                        "py-1.5 rounded-lg text-xs font-bold transition-all text-center",
                        selectedType === 'all'
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                      )}
                    >
                      Todos
                    </button>
                    <button
                      onClick={() => setSelectedType('income')}
                      className={cn(
                        "py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1",
                        selectedType === 'income'
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "text-gray-500 hover:text-emerald-600 hover:bg-emerald-50"
                      )}
                    >
                      <TrendingUp size={12} />
                      <span>Ingreso</span>
                    </button>
                    <button
                      onClick={() => setSelectedType('expense')}
                      className={cn(
                        "py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1",
                        selectedType === 'expense'
                          ? "bg-red-600 text-white shadow-xs"
                          : "text-gray-500 hover:text-red-600 hover:bg-red-50"
                      )}
                    >
                      <TrendingDown size={12} />
                      <span>Gasto</span>
                    </button>
                  </div>
                </div>

                {/* Categorías */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Categoría</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="all">Todas las categorías</option>
                    {uniqueCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Métodos de Pago */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Método de Pago</label>
                  <select
                    value={selectedPaymentMethod}
                    onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="all">Todos los métodos</option>
                    {uniquePaymentMethods.map(method => (
                      <option key={method} value={method}>{method}</option>
                    ))}
                  </select>
                </div>

                {/* Ordenamiento */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Ordenar por</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="date_desc">Fecha: Más reciente</option>
                    <option value="date_asc">Fecha: Más antiguo</option>
                    <option value="amount_desc">Valor: Mayor primero</option>
                    <option value="amount_asc">Valor: Menor primero</option>
                  </select>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gray-100">
              <SlidersHorizontal className="text-gray-300" size={24} />
            </div>
            <p className="text-sm font-bold text-gray-500">No se encontraron movimientos con los filtros aplicados</p>
            <p className="text-xs text-gray-400 mt-1">Prueba cambiando la búsqueda o restableciendo los filtros</p>
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="mt-4 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-xs font-bold transition-all border border-indigo-100"
              >
                Limpiar todos los filtros
              </button>
            )}
          </div>
        ) : (
          filteredTransactions.map((tx, index) => {
            const config = getCategoryConfig(tx.category);
            const Icon = CATEGORY_ICONS[config.icon] || Plus;
            return (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.03, 0.4) }}
                onClick={() => onSelect(tx)}
                className="group bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-gray-50 hover:border-indigo-100 hover:shadow-md hover:shadow-indigo-50/50 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <div className={`p-2.5 sm:p-3 ${config.bg} rounded-lg sm:rounded-xl transition-transform group-hover:scale-110 shrink-0`}>
                    <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${config.color}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors truncate text-sm sm:text-base">{tx.description}</p>
                    <p className="text-[10px] sm:text-[11px] text-gray-400 font-medium uppercase tracking-wider truncate">
                      {tx.category} • {formatDateTime(tx.date)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 sm:gap-6 shrink-0 ml-2">
                  <div className="text-right">
                    <p className={cn(
                      "text-base sm:text-lg font-black leading-none mb-1",
                      tx.type === 'income' ? "text-emerald-500" : "text-red-500"
                    )}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount).replace(' COP', '')}
                    </p>
                    <p className="text-[9px] sm:text-[10px] text-gray-300 font-black tracking-widest uppercase">COP</p>
                  </div>
                  <ChevronRight size={18} className="text-gray-200 group-hover:text-indigo-300 group-hover:translate-x-1 transition-all" />
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}

