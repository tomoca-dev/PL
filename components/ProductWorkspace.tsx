
import React, { useState, useMemo } from 'react';
import { 
  BarChart3, 
  Save, 
  CheckCircle2, 
  AlertTriangle, 
  Zap, 
  History, 
  ArrowUpRight, 
  Maximize2,
  Minimize2,
  Target,
  FlaskConical,
  Scale,
  RefreshCcw,
  CloudUpload,
  Layers,
  ArrowRight
} from 'lucide-react';
import { ProductData, MetricSnapshot, PnLBreakdown } from '../types';
import { calculatePnL } from '../utils/pnlEngine';
import WaterfallChart from './WaterfallChart';
import PnLTable from './PnLTable';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

interface ProductWorkspaceProps {
  product: ProductData;
  onPublish: (snapshot: MetricSnapshot) => void;
}

const ProductWorkspace: React.FC<ProductWorkspaceProps> = ({ product, onPublish }) => {
  const baseSnapshot = product.metrics.monthly[0];
  const [snapshot, setSnapshot] = useState<MetricSnapshot>(JSON.parse(JSON.stringify(baseSnapshot)));
  const [isMaximized, setIsMaximized] = useState(false);
  
  const isDark = document.body.parentElement?.classList.contains('dark') || false;

  const [volumeSens, setVolumeSens] = useState(0);
  const [priceSens, setPriceSens] = useState(0);
  const [cogsSens, setCogsSens] = useState(0);
  const [opexSens, setOpexSens] = useState(0);

  const pnlData = useMemo(() => {
    const simulated = JSON.parse(JSON.stringify(snapshot)) as MetricSnapshot;
    simulated.revenueDrivers.unitsSold *= (1 + volumeSens / 100);
    simulated.revenueDrivers.sellingPrice *= (1 + priceSens / 100);
    
    Object.keys(simulated.cogsDrivers).forEach(key => {
      (simulated.cogsDrivers as any)[key] *= (1 + cogsSens / 100);
    });
    Object.keys(simulated.opexDrivers).forEach(key => {
      (simulated.opexDrivers as any)[key] *= (1 + opexSens / 100);
    });

    return calculatePnL(simulated);
  }, [snapshot, volumeSens, priceSens, cogsSens, opexSens]);

  const handleUpdateLineItem = (label: string, newValue: number) => {
    const next = JSON.parse(JSON.stringify(snapshot)) as MetricSnapshot;
    const formatLabel = (k: string) => k.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    
    const cogsKeys = Object.keys(next.cogsDrivers);
    const opexKeys = Object.keys(next.opexDrivers);
    const finKeys = Object.keys(next.financialDrivers);

    const cKey = cogsKeys.find(k => formatLabel(k) === label);
    const oKey = opexKeys.find(k => formatLabel(k) === label);
    const fKey = finKeys.find(k => formatLabel(k) === label);

    if (cKey) (next.cogsDrivers as any)[cKey] = newValue;
    else if (oKey) (next.opexDrivers as any)[oKey] = newValue;
    else if (fKey) (next.financialDrivers as any)[fKey] = newValue;
    else if (label === 'Gross Sales') {
      next.revenueDrivers.sellingPrice = newValue / next.revenueDrivers.unitsSold;
    } else if (label === 'Discounts & Returns') {
       next.revenueDrivers.discounts = Math.abs(newValue);
    }

    const rev = next.revenueDrivers;
    const cogs = next.cogsDrivers;
    const opex = next.opexDrivers;
    const fin = next.financialDrivers;
    
    next.revenue = (rev.sellingPrice * rev.unitsSold) - rev.discounts;
    next.cogs = Object.values(cogs).reduce((a: any, b: any) => a + b, 0) as number;
    next.opex = Object.values(opex).reduce((a: any, b: any) => a + b, 0) as number;
    const totalFin = Object.values(fin).reduce((a: any, b: any) => a + b, 0) as number;
    
    const grossProfit = next.revenue - next.cogs;
    next.netProfit = grossProfit - next.opex - totalFin;
    next.grossMargin = next.revenue > 0 ? (grossProfit / next.revenue) * 100 : 0;
    next.netMargin = next.revenue > 0 ? (next.netProfit / next.revenue) * 100 : 0;

    setSnapshot(next);
  };

  const handleCommit = () => {
    onPublish(snapshot);
    alert('Strategic Baseline Published. Model sync complete.');
  };

  const resetSensitivity = () => {
    setVolumeSens(0);
    setPriceSens(0);
    setCogsSens(0);
    setOpexSens(0);
  };

  return (
    <div className={`space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ${isMaximized ? 'fixed inset-0 z-[100] bg-slate-50 dark:bg-[#0f111a] p-8 overflow-y-auto' : ''}`}>
      
      {/* Workspace Header */}
      <div className={`flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 p-6 rounded-[32px] border transition-colors ${
        isDark ? 'bg-[#0a0b14]/50 border-white/5 shadow-none' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-4">
           <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white">
              <FlaskConical size={24} />
           </div>
           <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                 Financial Sandbox <Badge color="indigo" variant="outline">Interactive</Badge>
              </h2>
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">Operational ID: {product.sku} • {product.category}</p>
           </div>
        </div>

        <div className="flex gap-3">
           <Button variant="outline" size="sm" icon={isMaximized ? <Minimize2 size={16} /> : <Maximize2 size={16} />} onClick={() => setIsMaximized(!isMaximized)} />
           <Button variant="primary" size="sm" icon={<CloudUpload size={16} />} onClick={handleCommit}>Publish Baseline</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
         
         <div className="xl:col-span-3 space-y-8">
            
            {/* Sensitivity Control Center */}
            <section className="bg-slate-900 dark:bg-black rounded-[32px] p-10 text-white relative overflow-hidden shadow-2xl border border-white/5">
               <div className="relative z-10 space-y-10">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <Zap size={20} className="text-amber-400" />
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-indigo-300">Micro-Sensitivity Engine</h3>
                     </div>
                     <button onClick={resetSensitivity} className="text-[10px] font-black text-slate-500 hover:text-white uppercase tracking-widest flex items-center gap-2 transition-colors">
                        <RefreshCcw size={12} /> Sync to Base
                     </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                     <SensSlider label="Sales Volume" value={volumeSens} onChange={setVolumeSens} color="bg-indigo-500" isDark={isDark} />
                     <SensSlider label="Unit Price" value={priceSens} onChange={setPriceSens} color="bg-emerald-500" isDark={isDark} />
                     <SensSlider label="Variable COGS" value={cogsSens} onChange={setCogsSens} color="bg-rose-500" isDark={isDark} />
                     <SensSlider label="Fixed OPEX" value={opexSens} onChange={setOpexSens} color="bg-amber-500" isDark={isDark} />
                  </div>

                  <div className="pt-10 border-t border-white/5 grid grid-cols-2 lg:grid-cols-4 gap-8">
                     <DeltaMetric label="Simulated Revenue" value={pnlData.netRevenue} base={snapshot.revenue} />
                     <DeltaMetric label="Simulated Gross Profit" value={pnlData.grossProfit} base={snapshot.revenue - snapshot.cogs} />
                     <DeltaMetric label="Simulated Net Margin" value={pnlData.netMargin} base={snapshot.netMargin} isPercent />
                     <DeltaMetric label="Simulated Net Profit" value={pnlData.netProfit} base={snapshot.netProfit} />
                  </div>
               </div>
               <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-indigo-500/5 rounded-full blur-[100px]" />
            </section>

            {/* Visuals Area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               <section className={`p-8 rounded-[40px] border shadow-sm ${isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'}`}>
                  <div className="flex items-center justify-between mb-8">
                     <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <Target size={14} /> Revenue Erosion Waterfall
                     </h3>
                  </div>
                  <div className="h-72">
                     <WaterfallChart data={pnlData} isDark={isDark} />
                  </div>
               </section>

               <section className={`p-8 rounded-[40px] border shadow-sm flex flex-col justify-center ${isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'}`}>
                  <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-8">Unit Contribution Bridge</h3>
                  <div className="space-y-6">
                     <ContributionBar label="Net Unit Revenue" value={snapshot.revenueDrivers.sellingPrice * (1 + priceSens/100)} max={snapshot.revenueDrivers.sellingPrice * 1.5} color="bg-indigo-600" isDark={isDark} />
                     <ContributionBar label="Variable Cost/Unit" value={((pnlData.netRevenue - pnlData.grossProfit) / (snapshot.revenueDrivers.unitsSold * (1 + volumeSens/100))) || 0} max={snapshot.revenueDrivers.sellingPrice * 1.5} color="bg-rose-500" isDark={isDark} />
                     <div className="pt-4 border-t border-slate-100 dark:border-white/5">
                        <ContributionBar label="Contribution Margin/Unit" value={(pnlData.grossProfit / (snapshot.revenueDrivers.unitsSold * (1 + volumeSens/100))) || 0} max={snapshot.revenueDrivers.sellingPrice * 1.5} color="bg-emerald-500" isDark={isDark} />
                     </div>
                  </div>
               </section>
            </div>

            <section>
               <PnLTable data={pnlData} isEditable onUpdateValue={handleUpdateLineItem} isDark={isDark} />
            </section>
         </div>

         <div className="space-y-8">
            <section className={`rounded-[32px] border shadow-sm p-8 space-y-8 transition-colors ${isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'}`}>
               <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <History size={14} /> Active Snapshots
               </h3>
               <div className="space-y-4">
                  <SnapshotItem label="Draft Sandbox" status="Modified" date="Just now" active isDark={isDark} />
                  <SnapshotItem label="Baseline Plan" status="Official" date="Mar 12, 2024" isDark={isDark} />
                  <SnapshotItem label="Q4 Forecast v2" status="Forecast" date="Jan 05, 2024" isDark={isDark} />
               </div>
               <button className="w-full py-4 border border-slate-200 dark:border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-white/5 transition-all flex items-center justify-center gap-2 text-slate-600 dark:text-slate-400">
                  <Layers size={14} /> Version History
               </button>
            </section>

            <div className={`p-8 rounded-[32px] border relative overflow-hidden group ${isDark ? 'bg-indigo-950/20 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'}`}>
               <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-2">
                     <Scale size={16} className="text-indigo-600 dark:text-indigo-400" />
                     <span className="text-[10px] font-black uppercase tracking-widest text-indigo-900 dark:text-indigo-300">Governance Guard</span>
                  </div>
                  <p className="text-xs font-medium text-indigo-900/70 dark:text-indigo-300/70 leading-relaxed">
                     Direct driver modification for <span className="font-black">Inventory Valuation</span> requires secondary audit by the Supply team.
                  </p>
                  <button className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase flex items-center gap-1 hover:underline">
                     Policy Reference <ArrowRight size={10} />
                  </button>
               </div>
            </div>
         </div>

      </div>
    </div>
  );
};

const SensSlider: React.FC<{ label: string; value: number; onChange: (v: number) => void, color: string; isDark: boolean }> = ({ label, value, onChange, color, isDark }) => (
  <div className="space-y-4">
    <div className="flex justify-between items-end">
       <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] leading-none">{label}</span>
       <span className={`text-xs font-mono font-black ${value > 0 ? 'text-emerald-400' : value < 0 ? 'text-rose-400' : 'text-slate-500'}`}>
          {value > 0 ? '+' : ''}{value}%
       </span>
    </div>
    <input 
       type="range" min="-25" max="25" step="1" 
       value={value} 
       onChange={(e) => onChange(parseInt(e.target.value))}
       className="w-full h-1.5 bg-white/10 dark:bg-white/5 rounded-full appearance-none accent-white cursor-pointer"
    />
  </div>
);

const DeltaMetric: React.FC<{ label: string; value: number; base: number; isPercent?: boolean }> = ({ label, value, base, isPercent }) => {
  const delta = value - base;
  const isPos = delta > 0;
  return (
    <div className="space-y-1">
       <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">{label}</span>
       <div className="flex items-baseline gap-2">
          <span className="text-sm font-black text-white">
            {isPercent ? `${value.toFixed(1)}%` : `$${Math.round(value/1000)}k`}
          </span>
          {Math.abs(delta) > 0.05 && (
             <span className={`text-[10px] font-black ${isPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isPos ? '↑' : '↓'}
                {isPercent ? `${Math.abs(delta).toFixed(1)}pt` : `$${Math.abs(Math.round(delta/1000))}k`}
             </span>
          )}
       </div>
    </div>
  );
};

const ContributionBar: React.FC<{ label: string; value: number; max: number; color: string; isDark: boolean }> = ({ label, value, max, color, isDark }) => (
   <div className="space-y-2">
      <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
         <span>{label}</span>
         <span className={isDark ? 'text-white' : 'text-slate-900'}>${value.toFixed(2)}</span>
      </div>
      <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}>
         <div className={`h-full ${color} transition-all duration-700 shadow-sm`} style={{ width: `${Math.max(0, Math.min(100, (value/max) * 100))}%` }} />
      </div>
   </div>
);

const SnapshotItem: React.FC<{ label: string; status: string; date: string; active?: boolean; isDark?: boolean }> = ({ label, status, date, active, isDark }) => (
  <div className={`p-4 rounded-2xl border transition-all ${active ? (isDark ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-indigo-50 border-indigo-200') : (isDark ? 'bg-white/2 border-white/5 hover:bg-white/5' : 'bg-slate-50 border-slate-100 hover:bg-white')}`}>
     <div className="flex justify-between items-start mb-1">
        <span className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>{label}</span>
        <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${active ? 'bg-indigo-600 text-white' : (isDark ? 'bg-white/5 text-slate-500' : 'bg-slate-200 text-slate-500')}`}>{status}</span>
     </div>
     <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tight">Last Commit: {date}</span>
  </div>
);

export default ProductWorkspace;
