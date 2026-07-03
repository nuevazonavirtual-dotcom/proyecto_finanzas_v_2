/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

export default function FinancialHealth({ score, percentage }: { score: number, percentage: number }) {
  const isHealthy = percentage <= 100;
  const data = [
    { value: Math.min(percentage, 100) },
    { value: Math.max(0, 100 - percentage) },
  ];

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col h-full">
      <h3 className="text-base font-bold text-gray-900 mb-8">Salud financiera</h3>
      
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="w-32 h-32 relative mb-6">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={60}
                startAngle={225}
                endAngle={-45}
                paddingAngle={0}
                dataKey="value"
                stroke="none"
              >
                <Cell fill={isHealthy ? '#10B981' : '#EF4444'} />
                <Cell fill="#F3F4F6" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl font-black ${isHealthy ? 'text-gray-900' : 'text-red-600'}`}>
              {isHealthy ? score : Math.max(0, score - (percentage - 100))}
            </span>
            <span className={`text-[8px] font-bold ${isHealthy ? 'text-emerald-500' : 'text-red-500'} uppercase tracking-tighter`}>
              {isHealthy ? 'Excelente' : 'Crítico'}
            </span>
          </div>
        </div>

        <div className="text-center">
          <p className="text-sm font-bold text-gray-900 mb-1">
            {isHealthy ? '¡Vas por buen camino!' : '¡Presupuesto excedido!'}
          </p>
          <p className="text-[10px] text-gray-400 leading-relaxed px-4">
            Llevas un <span className={`${isHealthy ? 'text-emerald-500' : 'text-red-500'} font-bold`}>{percentage}%</span> de tu presupuesto mensual.
          </p>
        </div>
      </div>
    </div>
  );
}
