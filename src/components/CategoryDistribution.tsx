/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { CategoryData } from '../types';
import { formatCurrency } from '../utils';
import { ChevronDown } from 'lucide-react';

interface CategoryDistributionProps {
  data: CategoryData[];
  totalSpent: number;
}

export default function CategoryDistribution({ data, totalSpent }: CategoryDistributionProps) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-base font-bold text-gray-900">Distribución por categoría</h3>
        <button className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-xl text-[10px] font-bold text-gray-500">
          Este mes <ChevronDown size={14} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center flex-1">
        <div className="h-48 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xs font-bold text-gray-900">{formatCurrency(totalSpent).replace(' COP', '')}</span>
            <span className="text-[8px] text-gray-400 font-bold uppercase">Total</span>
          </div>
        </div>

        <div className="space-y-3">
          {data.map((item) => (
            <div key={item.name} className="flex items-center justify-between group">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs font-medium text-gray-500 group-hover:text-gray-900 transition-colors">{item.name}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-bold text-gray-400">{item.percentage}%</span>
                <span className="text-xs font-bold text-gray-900">{formatCurrency(item.amount).replace(' COP', '')}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
