
import React from 'react';
import { Info, TrendingUp, TrendingDown } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { getCurrencySymbol } from '../services/currencyService';

interface KPICardProps {
  label: string;
  value: string | number;
  suffix?: string;
  trend?: number; // percentage
  tooltip?: string;
  isDark?: boolean;
  onClick?: () => void;
  currency?: string;
}

const generateSparkData = (trend: number = 0) => {
  const base = 50;
  return Array.from({ length: 10 }, (_, i) => ({
    value: base + (i * (trend / 5)) + (Math.random() * 10 - 5)
  }));
};

const KPICard: React.FC<KPICardProps> = ({ label, value, suffix, trend, tooltip, isDark, onClick, currency = 'USD' }) => {
  const isPositive = trend !== undefined && trend > 0;
  const sparkData = React.useMemo(() => generateSparkData(trend), [trend]);

  const currencySymbol = getCurrencySymbol(currency);

  const displayValue = typeof value === 'number' 
    ? (label.toLowerCase().includes('margin') || label.toLowerCase().includes('score') ? value.toLocaleString() : `${currencySymbol}${value.toLocaleString()}`)
    : value;

  return (
    <div 
      onClick={onClick}
      className={`p-5 rounded-2xl border transition-all relative overflow-hidden group ${onClick ? 'cursor-pointer' : ''} hover:shadow-xl hover:-translate-y-1 ${
      isDark 
        ? 'bg-[#0a0b14] border-white/5 hover:border-indigo-500/30' 
        : 'bg-white border-slate-200 hover:border-indigo-100 shadow-sm'
    }`}>
      {/* Subtle Background Sparkline */}
      <div className={`absolute inset-x-0 bottom-0 h-12 transition-opacity ${isDark ? 'opacity-20 group-hover:opacity-40' : 'opacity-10 group-hover:opacity-20'}`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={sparkData}>
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke={isPositive ? '#10b981' : '#f43f5e'} 
              fill={isPositive ? '#10b981' : '#f43f5e'} 
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-3">
          <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.1em]">{label}</span>
          {tooltip && (
            <div className="group/tip relative">
              <Info size={14} className="text-slate-300 dark:text-slate-600 cursor-help hover:text-indigo-500 transition-colors" />
              <div className={`absolute right-0 bottom-full mb-2 w-48 p-2 text-[10px] rounded-lg opacity-0 group-hover/tip:opacity-100 transition-all z-20 pointer-events-none transform translate-y-1 group-hover/tip:translate-y-0 ${
                isDark ? 'bg-slate-800 text-slate-200' : 'bg-slate-900 text-white'
              }`}>
                {tooltip}
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-baseline gap-1">
          <span className={`text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {displayValue}
          </span>
          {suffix && <span className="text-slate-400 dark:text-slate-500 font-bold text-sm">{suffix}</span>}
        </div>

        {trend !== undefined && (
          <div className="mt-2 flex items-center gap-1.5">
            <div className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-tight ${isPositive ? (isDark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600') : (isDark ? 'bg-rose-500/10 text-rose-400' : 'bg-rose-50 text-rose-600')}`}>
              {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {Math.abs(trend)}%
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">vs prev</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default KPICard;
