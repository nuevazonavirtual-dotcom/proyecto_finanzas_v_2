/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UpcomingPayment } from '../types';
import { Tv, Home, Heart, Calendar } from 'lucide-react';
import { formatCurrency } from '../utils';

interface UpcomingPaymentsProps {
  payments: UpcomingPayment[];
}

const iconMap: Record<string, any> = {
  Tv: { icon: Tv, color: 'text-red-500', bg: 'bg-red-50' },
  Home: { icon: Home, color: 'text-blue-500', bg: 'bg-blue-50' },
  Heart: { icon: Heart, color: 'text-pink-500', bg: 'bg-pink-50' },
};

export default function UpcomingPayments({ payments }: UpcomingPaymentsProps) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-base font-bold text-gray-900">Próximos pagos</h3>
        <button className="text-xs font-bold text-indigo-600 hover:underline">Ver calendario</button>
      </div>

      <div className="space-y-6 flex-1">
        {payments.map((payment) => {
          const config = iconMap[payment.icon];
          return (
            <div key={payment.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 bg-gray-50 rounded-lg`}>
                  <config.icon size={16} className={config.color} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-900">{payment.title}</p>
                  <p className="text-[10px] text-gray-400 font-medium">{payment.category}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-gray-400 font-bold mb-0.5">{payment.date}</p>
                <p className="text-xs font-bold text-red-500">-{formatCurrency(payment.amount).replace(' COP', '')}</p>
              </div>
            </div>
          );
        })}
      </div>

      <button className="mt-8 w-full py-2.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-100 transition-colors">
        <Calendar size={14} />
        Ir al calendario
      </button>
    </div>
  );
}
