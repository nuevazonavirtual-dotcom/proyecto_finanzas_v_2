/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Utensils, 
  Plane, 
  PiggyBank, 
  Home, 
  HeartPulse, 
  MoreHorizontal, 
  Film, 
  Zap, 
  Bus, 
  GraduationCap, 
  TrendingUp, 
  ShieldAlert,
  Key,
  Wifi,
  Brush,
  ShoppingCart,
  Coffee,
  Car,
  Fuel,
  Settings,
  Tv,
  Ticket,
  Book,
  FileText,
  Stethoscope,
  ShoppingBag,
  DollarSign,
  CreditCard,
  Briefcase,
  Banknote,
  FileSignature,
  UserCheck,
  Store,
  Package,
  Wrench as Tool,
  Percent,
  Globe,
  ShieldCheck,
  Youtube,
  LineChart,
  Sparkles,
  Monitor,
  Gift,
  RotateCcw,
  Plus,
  Candy
} from 'lucide-react';
import { BudgetData, Category } from './types';

export const ALL_CATEGORIES: Category[] = [
  // GASTOS
  { id: 'Key', name: 'Arriendo / Alquiler', group: 'Vivienda y Servicios Públicos', type: 'expense', icon: 'Key', color: 'text-amber-600', bg: 'bg-amber-50' },
  { id: 'Zap', name: 'Servicios Públicos (Agua, Luz, Gas)', group: 'Vivienda y Servicios Públicos', type: 'expense', icon: 'Zap', color: 'text-yellow-600', bg: 'bg-yellow-50' },
  { id: 'Wifi', name: 'Internet, Cable y Telefonía', group: 'Vivienda y Servicios Públicos', type: 'expense', icon: 'Wifi', color: 'text-blue-500', bg: 'bg-blue-50' },
  { id: 'Brush', name: 'Mantenimiento y Aseo del Hogar', group: 'Vivienda y Servicios Públicos', type: 'expense', icon: 'Brush', color: 'text-orange-500', bg: 'bg-orange-50' },
  
  { id: 'ShoppingCart', name: 'Mercado / Canasta Básica', group: 'Alimentación', type: 'expense', icon: 'ShoppingCart', color: 'text-red-500', bg: 'bg-red-50' },
  { id: 'Coffee', name: 'Restaurantes, Cafés y Domicilios', group: 'Alimentación', type: 'expense', icon: 'Coffee', color: 'text-rose-500', bg: 'bg-rose-50' },
  { id: 'Candy', name: 'Dulces, Snacks y Bebidas', group: 'Alimentación', type: 'expense', icon: 'Candy', color: 'text-pink-600', bg: 'bg-pink-50' },
  
  { id: 'Fuel', name: 'Combustible (Gasolina)', group: 'Transporte y Movilidad', type: 'expense', icon: 'Fuel', color: 'text-zinc-600', bg: 'bg-zinc-50' },
  { id: 'Bus', name: 'Transporte Público, Taxis y Plataformas', group: 'Transporte y Movilidad', type: 'expense', icon: 'Bus', color: 'text-cyan-500', bg: 'bg-cyan-50' },
  { id: 'Settings', name: 'Mantenimiento Vehicular (Repuestos, Lavado, SOAT)', group: 'Transporte y Movilidad', type: 'expense', icon: 'Settings', color: 'text-slate-500', bg: 'bg-slate-50' },
  
  { id: 'Tv', name: 'Suscripciones Digitales (Streaming, Música)', group: 'Entretenimiento y Estilo de Vida', type: 'expense', icon: 'Tv', color: 'text-indigo-500', bg: 'bg-indigo-50' },
  { id: 'Ticket', name: 'Salidas, Cine y Ocio', group: 'Entretenimiento y Estilo de Vida', type: 'expense', icon: 'Ticket', color: 'text-pink-500', bg: 'bg-pink-50' },
  { id: 'Plane', name: 'Viajes y Vacaciones', group: 'Entretenimiento y Estilo de Vida', type: 'expense', icon: 'Plane', color: 'text-sky-500', bg: 'bg-sky-50' },
  
  { id: 'Book', name: 'Matrículas, Cursos y Libros', group: 'Educación y Negocios', type: 'expense', icon: 'Book', color: 'text-purple-500', bg: 'bg-purple-50' },
  { id: 'FileText', name: 'Papelería, Copias y Suministros de Oficina', group: 'Educación y Negocios', type: 'expense', icon: 'FileText', color: 'text-violet-500', bg: 'bg-violet-50' },
  
  { id: 'Stethoscope', name: 'Medicamentos y Citas Médicas', group: 'Salud y Cuidado Personal', type: 'expense', icon: 'Stethoscope', color: 'text-rose-500', bg: 'bg-rose-50' },
  { id: 'ShoppingBag', name: 'Ropa, Calzado y Peluquería', group: 'Salud y Cuidado Personal', type: 'expense', icon: 'ShoppingBag', color: 'text-emerald-500', bg: 'bg-emerald-50' },
  
  { id: 'CreditCard', name: 'Pago de Deudas y Créditos', group: 'Finanzas e Imprevistos', type: 'expense', icon: 'CreditCard', color: 'text-red-600', bg: 'bg-red-50' },
  { id: 'ShieldAlert', name: 'Gastos de Emergencia / Imprevistos', group: 'Finanzas e Imprevistos', type: 'expense', icon: 'ShieldAlert', color: 'text-orange-600', bg: 'bg-orange-50' },
  { id: 'MoreHorizontal', name: 'Gastos Varios / Otros', group: 'Finanzas e Imprevistos', type: 'expense', icon: 'MoreHorizontal', color: 'text-gray-500', bg: 'bg-gray-50' },

  // INGRESOS
  { id: 'Banknote', name: 'Salario / Sueldo Mensual', group: 'Ingresos Fijos y Laborales', type: 'income', icon: 'Banknote', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { id: 'FileSignature', name: 'Honorarios', group: 'Ingresos Fijos y Laborales', type: 'income', icon: 'FileSignature', color: 'text-blue-600', bg: 'bg-blue-50' },
  { id: 'UserCheck', name: 'Pensiones o Subsidios', group: 'Ingresos Fijos y Laborales', type: 'income', icon: 'UserCheck', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  
  { id: 'Package', name: 'Venta de Productos', group: 'Ventas y Comercialización', type: 'income', icon: 'Package', color: 'text-orange-500', bg: 'bg-orange-50' },
  { id: 'Tool', name: 'Prestación de Servicios', group: 'Ventas y Comercialización', type: 'income', icon: 'Tool', color: 'text-gray-600', bg: 'bg-gray-50' },
  { id: 'Percent', name: 'Comisiones por Ventas', group: 'Ventas y Comercialización', type: 'income', icon: 'Percent', color: 'text-rose-500', bg: 'bg-rose-50' },
  
  { id: 'ShieldCheck', name: 'Venta de Licencias o Cuentas Digitales', group: 'Ingresos Digitales y Plataformas', type: 'income', icon: 'ShieldCheck', color: 'text-cyan-600', bg: 'bg-cyan-50' },
  { id: 'Youtube', name: 'Monetización de Plataformas', group: 'Ingresos Digitales y Plataformas', type: 'income', icon: 'Youtube', color: 'text-red-600', bg: 'bg-red-50' },
  
  { id: 'PiggyBank', name: 'Intereses de Cuentas de Ahorro / CDT', group: 'Rendimientos e Inversiones', type: 'income', icon: 'PiggyBank', color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { id: 'LineChart', name: 'Rendimientos de Inversiones / Acciones', group: 'Rendimientos e Inversiones', type: 'income', icon: 'LineChart', color: 'text-green-600', bg: 'bg-green-50' },
  { id: 'Home', name: 'Arriendos Recibidos', group: 'Rendimientos e Inversiones', type: 'income', icon: 'Home', color: 'text-amber-500', bg: 'bg-amber-50' },
  
  { id: 'Monitor', name: 'Trabajos Independientes (Freelance / "Camellos")', group: 'Ingresos Ocasionales e Imprevistos', type: 'income', icon: 'Monitor', color: 'text-blue-500', bg: 'bg-blue-50' },
  { id: 'Gift', name: 'Regalos, Premios o Donaciones', group: 'Ingresos Ocasionales e Imprevistos', type: 'income', icon: 'Gift', color: 'text-pink-500', bg: 'bg-pink-50' },
  { id: 'RotateCcw', name: 'Devoluciones o Reembolsos', group: 'Ingresos Ocasionales e Imprevistos', type: 'income', icon: 'RotateCcw', color: 'text-gray-400', bg: 'bg-gray-50' },
  { id: 'Plus', name: 'Otros Ingresos', group: 'Ingresos Ocasionales e Imprevistos', type: 'income', icon: 'Plus', color: 'text-slate-600', bg: 'bg-slate-50' },
];

export const CATEGORY_ICONS: Record<string, any> = {
  Utensils, Plane, PiggyBank, Home, HeartPulse, MoreHorizontal, Film, Zap, Bus, GraduationCap, TrendingUp, ShieldAlert,
  Key, Wifi, Brush, ShoppingCart, Coffee, Car, Fuel, Settings, Tv, Ticket, Book, FileText, Stethoscope, ShoppingBag,
  DollarSign, CreditCard, Briefcase, Banknote, FileSignature, UserCheck, Store, Package, Tool, Percent, Globe,
  ShieldCheck, Youtube, LineChart, Sparkles, Monitor, Gift, RotateCcw, Plus, Candy
};

export const getCategoryConfig = (categoryName: string) => {
  return ALL_CATEGORIES.find(c => c.name === categoryName) || ALL_CATEGORIES[ALL_CATEGORIES.length - 1];
};

export const mockBudgetData: BudgetData = {
  monthlyBudget: 3500000,
  totalSpent: 2145500,
  availableBalance: 1354500,
  daysRemaining: 10,
  spendingPercentage: 61.3,
  dailySpending: [
    { day: 1, amount: 45000 }, { day: 3, amount: 120000 }, { day: 5, amount: 35000 },
    { day: 7, amount: 150000 }, { day: 9, amount: 85000 }, { day: 11, amount: 200000 },
    { day: 13, amount: 110000 }, { day: 15, amount: 280000 }, { day: 17, amount: 150000 },
    { day: 19, amount: 65000 }, { day: 21, amount: 110000 }, { day: 23, amount: 145000 },
    { day: 25, amount: 185000 }, { day: 27, amount: 55000 }, { day: 29, amount: 40500 }
  ],
  recentTransactions: [
    { id: '1', amount: 40500, category: 'Restaurantes, Cafés y Domicilios', description: 'Cena Restaurante El Corral', date: '2026-06-23T20:30:00Z', icon: 'Coffee', type: 'expense', paymentMethod: 'Nequi' },
    { id: '2', amount: 15000, category: 'Transporte Público, Taxis y Plataformas', description: 'Recarga Transmilenio', date: '2026-06-23T14:15:00Z', icon: 'Bus', type: 'expense', paymentMethod: 'Efectivo' },
    { id: '3', amount: 185000, category: 'Ropa, Calzado y Peluquería', description: 'Zapatos Deportivos Nike', date: '2026-06-20T11:00:00Z', icon: 'ShoppingBag', type: 'expense', paymentMethod: 'Cuenta bancaria' },
    { id: '4', amount: 125000, category: 'Internet, Cable y Telefonía', description: 'Pago Internet Movistar', date: '2026-06-18T09:45:00Z', icon: 'Wifi', type: 'expense', paymentMethod: 'Daviplata' },
    { id: '5', amount: 3500000, category: 'Salario / Sueldo Mensual', description: 'Pago Nómina Junio', date: '2026-06-01T08:00:00Z', icon: 'Banknote', type: 'income', paymentMethod: 'Trasferencia bancaria' },
  ],
  categoryDistribution: [
    { name: 'Alimentación', value: 35, color: '#FF4D8D', percentage: 35, amount: 751000 },
    { name: 'Transporte', value: 20, color: '#3B82F6', percentage: 20, amount: 429000 },
    { name: 'Servicios', value: 15, color: '#FCD34D', percentage: 15, amount: 321000 },
    { name: 'Ropa', value: 13, color: '#A78BFA', percentage: 13, amount: 278000 },
    { name: 'Ocio', value: 9, color: '#F87171', percentage: 9, amount: 193500 },
    { name: 'Otros', value: 8, color: '#94A3B8', percentage: 8, amount: 172000 },
  ],
  savingsGoals: [
    { id: 'g1', title: 'Viaje a Cartagena', current: 1200000, target: 2000000, icon: 'Palmtree' },
    { id: 'g2', title: 'Fondo de emergencia', current: 950000, target: 5000000, icon: 'ShieldCheck' },
  ],
  upcomingPayments: [
    { id: 'p1', title: 'Netflix', category: 'Entretenimiento', amount: 45900, date: '28 Jun', icon: 'Tv' },
    { id: 'p2', title: 'Arriendo', category: 'Vivienda', amount: 800000, date: '30 Jun', icon: 'Home' },
    { id: 'p3', title: 'Seguro de vida', category: 'Servicios', amount: 65000, date: '05 Jul', icon: 'Heart' },
  ],
  financialHealthScore: 82,
};
