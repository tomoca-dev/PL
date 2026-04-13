
import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  LabelList
} from 'recharts';
import { PnLBreakdown } from '../types';

interface WaterfallChartProps {
  data: PnLBreakdown;
  isDark?: boolean;
}

const WaterfallChart: React.FC<WaterfallChartProps> = ({ data, isDark }) => {
  const waterfallData = useMemo(() => {
    const totalCogs = data.rows.find(r => r.label === 'Cost of Goods Sold (COGS)')?.value || 0;
    const totalOpex = data.rows.find(r => r.label === 'Operating Expenses (OPEX)')?.value || 0;
    const totalFin = data.rows.find(r => r.label === 'Finance & One-offs')?.value || 0;
    
    // Waterfall steps
    const steps = [
      { name: 'Revenue', value: data.netRevenue, start: 0, display: data.netRevenue },
      { name: 'COGS', value: totalCogs, start: data.netRevenue + totalCogs, display: totalCogs },
      { name: 'Gross Profit', value: data.grossProfit, start: 0, display: data.grossProfit, isTotal: true },
      { name: 'OPEX', value: totalOpex, start: data.grossProfit + totalOpex, display: totalOpex },
      { name: 'Finance', value: totalFin, start: data.ebit + totalFin, display: totalFin },
      { name: 'Net Profit', value: data.netProfit, start: 0, display: data.netProfit, isTotal: true },
    ];

    return steps.map(s => ({
      ...s,
      plot: [s.isTotal ? 0 : s.start, s.isTotal ? s.display : s.start + s.display]
    }));
  }, [data]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className={`p-4 rounded-2xl shadow-2xl border text-[10px] ${
          isDark ? 'bg-slate-900 text-white border-white/10' : 'bg-slate-900 text-white border-none'
        }`}>
          <p className="font-black uppercase tracking-widest mb-1">{item.name}</p>
          <p className="font-mono text-indigo-300 text-sm">${Math.abs(item.display).toLocaleString()}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={waterfallData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#ffffff05' : '#f1f5f9'} />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 10, fontWeight: 'bold' }} 
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 10 }}
            tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? '#ffffff05' : 'transparent' }} />
          <Bar dataKey="plot" radius={[4, 4, 4, 4]}>
            {waterfallData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.isTotal ? (isDark ? '#6366f1' : '#0f172a') : entry.display < 0 ? '#f43f5e' : '#10b981'} 
                fillOpacity={entry.isTotal ? 1 : 0.8}
              />
            ))}
            <LabelList 
              dataKey="display" 
              position="top" 
              content={(props: any) => {
                const { x, y, width, value } = props;
                return (
                  <text 
                    x={x + width / 2} 
                    y={y - 12} 
                    fill={isDark ? '#cbd5e1' : '#64748b'} 
                    textAnchor="middle" 
                    className="text-[9px] font-black"
                  >
                    {value < 0 ? '-' : ''}${Math.abs(Math.round(value / 1000))}k
                  </text>
                );
              }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default WaterfallChart;
