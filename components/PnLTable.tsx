
import React, { useState } from 'react';
import { ChevronRight, ChevronDown, DollarSign, Percent, TrendingUp, Edit2, Info, ArrowRight, ExternalLink, Package, Truck, UserCheck } from 'lucide-react';
import { PnLRow, PnLBreakdown } from '../types';

interface PnLTableProps {
  data: PnLBreakdown;
  isEditable?: boolean;
  onUpdateValue?: (label: string, newValue: number) => void;
  isDark?: boolean;
  currency?: string;
}

const PnLTable: React.FC<PnLTableProps> = ({ data, isEditable = false, onUpdateValue, isDark, currency = 'USD' }) => {
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({
    'Cost of Goods Sold (COGS)': true,
    'Operating Expenses (OPEX)': true,
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [drilldownRow, setDrilldownRow] = useState<string | null>(null);

  const toggleRow = (label: string) => {
    setExpandedRows(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const handleStartEdit = (row: PnLRow) => {
    if (!isEditable || row.isTotal) return;
    setEditingId(row.label);
    setEditValue(Math.abs(row.value).toString());
  };

  const handleSaveEdit = (label: string) => {
    const val = parseFloat(editValue);
    if (!isNaN(val) && onUpdateValue) {
      onUpdateValue(label, val);
    }
    setEditingId(null);
  };

  const currencySymbol = currency === 'ETB' ? 'Br' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : currency === 'JPY' ? '¥' : '$';

  const formatCurrency = (val: number) => {
    const isNeg = val < 0;
    const absVal = Math.abs(val);
    return `${isNeg ? '-' : ''}${currencySymbol}${absVal.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  const renderRow = (row: PnLRow) => {
    const isExpanded = expandedRows[row.label];
    const hasChildren = row.children && row.children.length > 0;
    const isEditing = editingId === row.label;

    return (
      <React.Fragment key={row.label}>
        <tr 
          className={`group transition-colors ${
            row.isTotal 
              ? (isDark ? 'bg-white/2 font-bold border-y border-white/5' : 'bg-slate-50/80 font-bold border-y border-slate-200') 
              : `border-b ${isDark ? 'border-white/2 hover:bg-white/5' : 'border-slate-100 hover:bg-indigo-50/30'}`
          }`}
        >
          <td className="py-3.5 px-6">
            <div className="flex items-center gap-2" style={{ paddingLeft: `${(row.indent || 0) * 1.5}rem` }}>
              {hasChildren && (
                <button onClick={() => toggleRow(row.label)} className="p-0.5 hover:bg-white/5 rounded text-slate-400 transition-colors">
                  {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
              )}
              <div className="flex items-center gap-2">
                <span className={`text-sm ${row.isTotal ? (isDark ? 'text-white font-black' : 'text-slate-900 font-black') : (isDark ? 'text-slate-300 font-medium' : 'text-slate-600 font-medium')}`}>
                  {row.label}
                </span>
                {!row.isTotal && (
                  <button 
                    onClick={() => setDrilldownRow(drilldownRow === row.label ? null : row.label)}
                    className={`p-1 rounded-md transition-all opacity-0 group-hover:opacity-100 ${isDark ? 'hover:bg-white/10 text-slate-600 hover:text-indigo-400' : 'hover:bg-indigo-100 text-slate-300 hover:text-indigo-600'}`}
                  >
                    <Info size={12} />
                  </button>
                )}
              </div>
            </div>
          </td>
          <td className="py-3.5 px-6 text-right" onClick={() => handleStartEdit(row)}>
            {isEditing ? (
              <div className="flex items-center justify-end gap-2" onClick={e => e.stopPropagation()}>
                <span className="text-slate-400 text-xs">{currencySymbol}</span>
                <input 
                  autoFocus
                  className={`w-24 text-right border rounded px-1 text-sm font-mono focus:outline-none ring-2 ring-indigo-500/20 ${
                    isDark ? 'bg-slate-900 border-indigo-500 text-white' : 'bg-white border-indigo-500'
                  }`}
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={() => handleSaveEdit(row.label)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(row.label)}
                />
              </div>
            ) : (
              <div className="flex items-center justify-end gap-2 group/val">
                <span className={`text-sm font-mono font-bold ${row.value < 0 ? 'text-rose-500' : row.value > 0 && !row.isTotal ? 'text-emerald-500' : (isDark ? 'text-white' : 'text-slate-900')}`}>
                  {formatCurrency(row.value)}
                </span>
                {isEditable && !row.isTotal && <Edit2 size={12} className="text-indigo-400 opacity-0 group-hover/val:opacity-100 cursor-pointer" />}
              </div>
            )}
          </td>
          <td className="py-3.5 px-6 text-right">
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
              row.margin > 0 ? (isDark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-700') : 
              row.margin < 0 ? (isDark ? 'bg-rose-500/10 text-rose-400' : 'bg-rose-50 text-rose-700') : 
              (isDark ? 'bg-white/5 text-slate-500' : 'bg-slate-50 text-slate-400')
            }`}>
              {row.margin.toFixed(1)}%
            </span>
          </td>
          <td className="py-3.5 px-6 w-48">
            {row.weight > 0 && (
              <div className="flex items-center gap-3">
                <div className={`flex-1 h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}>
                  <div 
                    className={`h-full transition-all duration-500 ${row.isTotal ? (isDark ? 'bg-slate-600' : 'bg-slate-400') : 'bg-indigo-400 opacity-80'}`}
                    style={{ width: `${row.weight}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-black w-6 text-right">{Math.round(row.weight)}%</span>
              </div>
            )}
          </td>
        </tr>
        
        {/* Drilldown Detail View */}
        {drilldownRow === row.label && (
          <tr>
            <td colSpan={4} className={`p-0 border-b ${isDark ? 'border-white/5' : 'border-indigo-100'}`}>
              <div className={`p-6 animate-in slide-in-from-top-2 duration-300 ${isDark ? 'bg-indigo-950/20' : 'bg-indigo-50/50'}`}>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-3">
                       <h5 className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${isDark ? 'text-indigo-400' : 'text-indigo-900'}`}>
                          <Truck size={12} /> Strategic Sourcing
                       </h5>
                       <div className={`p-3 rounded-xl border shadow-sm ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-indigo-100'}`}>
                          <p className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Global Logistics Partners SA</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">Tier 1 Logistics Provider • Contracted</p>
                       </div>
                    </div>
                    <div className="space-y-3">
                       <h5 className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${isDark ? 'text-indigo-400' : 'text-indigo-900'}`}>
                          <DollarSign size={12} /> Last 3 Invoices
                       </h5>
                       <div className="space-y-1.5">
                          <InvoiceItem id="#INV-8821" date="Mar 12" amount={`${currencySymbol}4,200`} isDark={isDark} />
                          <InvoiceItem id="#INV-7712" date="Feb 15" amount={`${currencySymbol}3,850`} isDark={isDark} />
                          <InvoiceItem id="#INV-6601" date="Jan 20" amount={`${currencySymbol}4,120`} isDark={isDark} />
                       </div>
                    </div>
                    <div className="space-y-3">
                       <h5 className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${isDark ? 'text-indigo-400' : 'text-indigo-900'}`}>
                          <UserCheck size={12} /> Verifier
                       </h5>
                       <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-[10px] font-black ${isDark ? 'bg-white/5 border-white/10 text-indigo-400' : 'bg-white border-indigo-200 text-indigo-600'}`}>SM</div>
                          <div>
                            <p className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Sarah Miller</p>
                            <p className="text-[10px] text-slate-400">AP Controller</p>
                          </div>
                       </div>
                    </div>
                 </div>
                 <div className={`mt-4 pt-4 border-t flex justify-end ${isDark ? 'border-white/5' : 'border-indigo-100/50'}`}>
                    <button className="text-[10px] font-black text-indigo-600 uppercase flex items-center gap-1 hover:underline">
                       Audit All Raw Documentation <ExternalLink size={10} />
                    </button>
                 </div>
              </div>
            </td>
          </tr>
        )}
        
        {hasChildren && isExpanded && row.children!.map(child => renderRow(child))}
      </React.Fragment>
    );
  };

  return (
    <div className={`rounded-[24px] border transition-colors ${isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200 shadow-sm'} overflow-hidden`}>
      <div className={`px-6 py-4 border-b flex justify-between items-center ${isDark ? 'bg-white/2 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
        <div>
          <h3 className={`text-xs font-black uppercase tracking-[0.2em] ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>Operational Financial Ledger</h3>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Calculated in real-time from driver inputs</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5 text-[9px] font-black uppercase text-slate-400">
            <DollarSign size={12} className="text-slate-300" /> Net Amount
          </div>
          <div className="flex items-center gap-1.5 text-[9px] font-black uppercase text-slate-400">
            <Percent size={12} className="text-slate-300" /> Margin Cont.
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className={`text-left border-b ${isDark ? 'bg-white/2 border-white/5' : 'bg-slate-50/30 border-slate-200'}`}>
              <th className="py-3 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Revenue & Cost Architecture</th>
              <th className="py-3 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Period Totals</th>
              <th className="py-3 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Mgn %</th>
              <th className="py-3 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Cost Concentration</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDark ? 'divide-white/2' : 'divide-slate-100'}`}>
            {data.rows.map(row => renderRow(row))}
          </tbody>
        </table>
      </div>
      <div className={`p-6 border-t grid grid-cols-2 md:grid-cols-4 gap-8 relative overflow-hidden ${isDark ? 'bg-black border-white/5' : 'bg-slate-950 border-slate-800'} text-white`}>
        <SummaryMetric label="Gross Profit" value={formatCurrency(data.grossProfit)} color="text-indigo-400" />
        <SummaryMetric label="EBITDA" value={formatCurrency(data.ebitda)} color="text-slate-400" />
        <SummaryMetric label="Operating EBIT" value={formatCurrency(data.ebit)} color="text-slate-400" />
        <SummaryMetric label="Net Retained Profit" value={formatCurrency(data.netProfit)} highlight color="text-emerald-400" />
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 blur-3xl rounded-full -mr-16 -mt-16" />
      </div>
    </div>
  );
};

const InvoiceItem: React.FC<{ id: string, date: string, amount: string, isDark?: boolean }> = ({ id, date, amount, isDark }) => (
  <div className={`flex items-center justify-between px-3 py-1.5 rounded-lg border text-[10px] ${isDark ? 'bg-white/2 border-white/5' : 'bg-white border-indigo-100'}`}>
     <span className={`font-mono font-bold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{id}</span>
     <div className="flex items-center gap-3">
        <span className="text-slate-400 font-medium">{date}</span>
        <span className="font-black text-indigo-600">{amount}</span>
     </div>
  </div>
);

const SummaryMetric: React.FC<{ label: string; value: string; highlight?: boolean; color: string }> = ({ label, value, highlight, color }) => (
  <div className="flex flex-col relative z-10">
    <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">{label}</span>
    <span className={`text-xl font-black tracking-tighter ${color}`}>{value}</span>
  </div>
);

export default PnLTable;
