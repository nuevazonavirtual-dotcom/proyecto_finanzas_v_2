/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Settings, 
  Download, 
  User, 
  Shield, 
  Bell, 
  HelpCircle,
  Database
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';

interface SettingsViewProps {
  user: FirebaseUser;
  onExport: () => void;
  onClearTransactions: () => void;
  onResetData: () => void;
  onBack: () => void;
}

export default function SettingsView({ user, onExport, onClearTransactions, onResetData, onBack }: SettingsViewProps) {
  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
            <Settings className="text-indigo-600" />
            Configuración
          </h1>
          <p className="text-gray-500 font-medium mt-1">Gestiona tu cuenta y preferencias del sistema</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="md:col-span-1">
          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm text-center">
            <div className="w-24 h-24 bg-indigo-50 rounded-full mx-auto flex items-center justify-center text-indigo-600 font-black text-3xl border-4 border-white shadow-md mb-4 overflow-hidden">
              {user.photoURL ? (
                <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
              ) : (
                (user.displayName || user.email || '?')[0].toUpperCase()
              )}
            </div>
            <h2 className="text-xl font-black text-gray-900 truncate">{user.displayName || 'Usuario'}</h2>
            <p className="text-sm text-gray-400 font-medium truncate mb-6">{user.email}</p>
            
            <button className="w-full py-3 bg-gray-50 text-gray-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-gray-100 transition-all">
              Editar Perfil
            </button>
          </div>
        </div>

        {/* Settings Sections */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 sm:p-8">
              <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2">
                <Database size={20} className="text-indigo-600" />
                Datos y Backup
              </h3>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4 p-4 rounded-3xl bg-indigo-50/50 border border-indigo-100/50">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm shrink-0">
                    <Download size={20} />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-gray-900">Exportar todos los datos</h4>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      Descarga una copia de seguridad completa de tus movimientos y presupuestos en formato JSON.
                    </p>
                    <button 
                      onClick={onExport}
                      className="mt-4 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
                    >
                      <Download size={14} />
                      Descargar Backup
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 rounded-3xl hover:bg-gray-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-white group-hover:text-red-600 transition-all">
                      <Database size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">Limpiar Movimientos</p>
                      <p className="text-xs text-gray-400">Elimina todo el historial de transacciones</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      if (window.confirm('¿Estás seguro de que deseas eliminar TODOS los movimientos? Esta acción no se puede deshacer.')) {
                        onClearTransactions();
                      }
                    }}
                    className="text-xs font-bold text-red-600 hover:underline"
                  >
                    Borrar Movimientos
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-3xl hover:bg-gray-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-white group-hover:text-red-600 transition-all">
                      <Shield size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">Reiniciar Aplicación</p>
                      <p className="text-xs text-gray-400">Borra movimientos y configuración de presupuesto</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      if (window.confirm('¿Estás seguro de que deseas REINICIAR TODO? Se borrarán movimientos y presupuestos. Esta acción es irreversible.')) {
                        onResetData();
                      }
                    }}
                    className="text-xs font-bold text-red-600 hover:underline"
                  >
                    Reiniciar Todo
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-3xl hover:bg-gray-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-white group-hover:text-indigo-600 transition-all">
                      <Bell size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">Notificaciones</p>
                      <p className="text-xs text-gray-400">Alertas de gastos y presupuestos</p>
                    </div>
                  </div>
                  <button className="text-xs font-bold text-indigo-600 hover:underline">Configurar</button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-red-50/50 p-6 rounded-[2rem] border border-red-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <HelpCircle className="text-red-400" size={24} />
              <div>
                <p className="text-sm font-bold text-red-900">Zona de Peligro</p>
                <p className="text-xs text-red-500">Eliminar cuenta permanentemente</p>
              </div>
            </div>
            <button className="px-4 py-2 bg-white text-red-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-red-100 hover:bg-red-50 transition-colors">
              Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
