/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User } from 'firebase/auth';
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  PieChart, 
  List, 
  Target, 
  BarChart2, 
  Calendar, 
  Settings, 
  HelpCircle, 
  LogOut,
  Moon,
  Package
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../utils';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
  user: User;
}

export default function Sidebar({ currentView, onViewChange, user }: SidebarProps) {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' },
    { icon: ArrowLeftRight, label: 'Movimientos', id: 'movements' },
    { icon: List, label: 'Presupuestos', id: 'budgets' },
    { icon: PieChart, label: 'Categorías', id: 'categories' },
    { icon: Target, label: 'Metas', id: 'goals' },
    { icon: BarChart2, label: 'Reportes', id: 'reports' },
    { icon: Calendar, label: 'Calendario', id: 'calendar' },
  ];

  const bottomItems = [
    { icon: Settings, label: 'Configuración', id: 'settings' },
    { icon: HelpCircle, label: 'Ayuda y soporte', id: 'help' },
  ];

  const mobileNavItems = [
    { icon: LayoutDashboard, label: 'Inicio', id: 'dashboard' },
    { icon: ArrowLeftRight, label: 'Movs', id: 'movements' },
    { icon: List, label: 'Presp', id: 'budgets' },
    { icon: Settings, label: 'Más', id: 'settings' },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-gray-100 flex-col h-screen sticky top-0 shrink-0">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
            <LayoutDashboard size={24} />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-xl text-gray-900 tracking-tighter leading-none">PLEXUS</span>
            <span className="text-[9px] text-gray-400 font-bold uppercase tracking-tight mt-0.5 leading-tight">
              Control financiero total
            </span>
          </div>
        </div>

        <div className="px-4 py-2 overflow-y-auto flex-1">
          <div className="bg-gray-50/50 rounded-2xl p-4 flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 font-bold border-2 border-white shadow-sm overflow-hidden shrink-0">
              {user.photoURL ? (
                <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
              ) : (
                (user.displayName || user.email || '?')[0].toUpperCase()
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">
                {user.displayName || 'Usuario'}
              </p>
              <p className="text-[10px] text-gray-400 truncate">{user.email}</p>
            </div>
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group",
                  currentView === item.id 
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-100" 
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto px-4 pb-6 space-y-1">
          {bottomItems.map((item) => (
            <button
              key={item.label}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 flex items-center justify-between z-50 safe-area-bottom">
        {mobileNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={cn(
              "flex flex-col items-center gap-1 transition-all",
              currentView === item.id ? "text-indigo-600" : "text-gray-400"
            )}
          >
            <div className={cn(
              "p-2 rounded-xl transition-all",
              currentView === item.id ? "bg-indigo-50" : ""
            )}>
              <item.icon size={20} strokeWidth={currentView === item.id ? 2.5 : 2} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-tight">{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
