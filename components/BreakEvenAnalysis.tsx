
import React from 'react';
import { Target, Activity, ShieldCheck } from 'lucide-react';
import { PnLBreakdown } from '../types';

interface BreakEvenAnalysisProps {
  data: PnLBreakdown;
  unitsSold: number;
  isDark?: boolean;
}

const BreakEvenAnalysis: React.FC<BreakEvenAnalysisProps> = ({ data, unitsSold, isDark }) => {
  const { units, revenue, contributionMargin } = data.breakEven;
  
  const isProfitable = unitsSold >= units;
  const progress = Math.min((unitsSold / units) * 100, 100);

  return (
    <div className={`p-6 rounded-[32px] border shadow-sm space-y-6 transition-colors ${
      isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className={`text-xs font-black uppercase tracking-widest flex items-center gap-2 ${
          isDark ? 'text-slate-400' : 'text-slate-800'
        }`}>
          Break-even Analysis
          <Target size={16} className="text-slate-400 dark:text-slate-600" />
        </h3>
        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${
          isProfitable ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
        }`}>
          {isProfitable ? 'Target Achieved' : 'Below Target'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-white/2 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
          <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">BE Units</p>
          <p className={`text-lg font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>{units === Infinity ? 'N/A' : units.toLocaleString()}</p>
        </div>
        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-white/2 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
          <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">BE Revenue</p>
          <p className={`text-lg font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>{revenue === Infinity ? 'N/A' : `$${revenue.toLocaleString()}`}</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
          <span className="text-slate-400 dark:text-slate-500">Sales vs. Break-even Target</span>
          <span className={isProfitable ? 'text-emerald-500' : (isDark ? 'text-slate-400' : 'text-slate-600')}>
            {unitsSold.toLocaleString()} / {units.toLocaleString()} units
          </span>
        </div>
        <div className={`h-2.5 rounded-full overflow-hidden flex ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}>
          <div 
            className={`h-full transition-all duration-1000 ease-out shadow-sm ${isProfitable ? 'bg-emerald-500' : 'bg-slate-400'}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed italic font-medium">
          {isProfitable 
            ? `Portfolio is operating ${unitsSold - units} units above institutional break-even.` 
            : `System identifies a shortfall of ${units - unitsSold} units to reach net profitability.`}
        </p>
      </div>

      <div className={`pt-6 border-t flex items-center gap-8 ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isDark ? 'bg-emerald-500/10 text-emerald-500' : 'bg-emerald-50 text-emerald-600'}`}>
            <Activity size={16} />
          </div>
          <div>
            <p className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Cont. Margin</p>
            <p className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-700'}`}>{contributionMargin.toFixed(1)}%</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isDark ? 'bg-indigo-500/10 text-indigo-500' : 'bg-indigo-50 text-indigo-600'}`}>
            <ShieldCheck size={16} />
          </div>
          <div>
            <p className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Risk Profile</p>
            <p className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-700'}`}>{unitsSold > units * 2 ? 'Low' : unitsSold > units ? 'Stable' : 'High'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BreakEvenAnalysis;
