/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Goal } from '../types';
import { Palmtree, ShieldCheck } from 'lucide-react';
import { formatCurrency } from '../utils';

interface SavingsGoalsProps {
  goals: Goal[];
}

const iconMap: Record<string, any> = {
  Palmtree: { icon: Palmtree, color: 'text-amber-600', bg: 'bg-amber-50' },
  ShieldCheck: { icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
};

export default function SavingsGoals({ goals }: SavingsGoalsProps) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-base font-bold text-gray-900">Metas de ahorro</h3>
        <button className="text-xs font-bold text-indigo-600 hover:underline">Ver todas</button>
      </div>

      <div className="space-y-8 flex-1">
        {goals.map((goal) => {
          const config = iconMap[goal.icon];
          const progress = (goal.current / goal.target) * 100;
          return (
            <div key={goal.id} className="space-y-3">
              <div className="flex items-center gap-4">
                <div className={`p-2.5 ${config.bg} rounded-xl`}>
                  <config.icon size={20} className={config.color} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-900">{goal.title}</p>
                  <p className="text-[10px] text-gray-400 font-medium">
                    {formatCurrency(goal.current).replace(' COP', '')} / {formatCurrency(goal.target).replace(' COP', '')}
                  </p>
                </div>
                <span className="text-xs font-bold text-gray-400">{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-1000" 
                  style={{ width: `${progress}%` }} 
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
