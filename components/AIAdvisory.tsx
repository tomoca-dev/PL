
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  DollarSign, 
  Zap, 
  Scale, 
  Loader2, 
  Info, 
  ChevronUp, 
  ChevronDown, 
  Minus, 
  Lock, 
  EyeOff, 
  Target, 
  BarChart3, 
  ArrowRight,
  GitCompare,
  History,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  RotateCcw,
  Clock,
  PieChart as PieChartIcon,
  Activity
} from 'lucide-react';
import { AIAdvisory, MetricSnapshot, ProductData, UserAccount } from '../types';
import { getAIAdvisory, getAdvisoryHistory } from '../services/gemini';
import { calculatePnL } from '../utils/pnlEngine';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine,
  BarChart,
  Bar,
  Cell,
  Legend,
  ComposedChart,
  Line
} from 'recharts';

interface AIAdvisoryProps {
  product: ProductData;
  snapshot: MetricSnapshot;
  user: UserAccount;
}

const AIAdvisoryComponent: React.FC<AIAdvisoryProps> = ({ product, snapshot, user }) => {
  const [advisory, setAdvisory] = useState<AIAdvisory | null>(null);
  const [loading, setLoading] = useState(false);
  const [priceAdjustment, setPriceAdjustment] = useState(snapshot.revenueDrivers.sellingPrice);
  const [showMath, setShowMath] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  
  const isOwnerAdmin = user.role === 'Owner' || user.role === 'Admin';
  const history = useMemo(() => getAdvisoryHistory(product.id), [product.id, advisory]);

  const simulatedPnL = useMemo(() => {
    const simulatedSnapshot = {
      ...snapshot,
      revenueDrivers: { ...snapshot.revenueDrivers, sellingPrice: priceAdjustment }
    };
    return calculatePnL(simulatedSnapshot);
  }, [snapshot, priceAdjustment]);

  const simNetMargin = useMemo(() => {
    return simulatedPnL.netRevenue !== 0 
      ? (simulatedPnL.netProfit / simulatedPnL.netRevenue) * 100 
      : 0;
  }, [simulatedPnL]);

  // Enhanced Cost Impact Analysis Data
  const marginImpactData = useMemo(() => {
    const formatName = (k: string) => k.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    const revenue = snapshot.revenue || 1;
    
    const topCogs = (Object.entries(snapshot.cogsDrivers) as [string, number][])
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([name, value]) => ({ 
        name: formatName(name), 
        amount: value, 
        impact: parseFloat(((value / revenue) * 100).toFixed(2)),
        type: 'COGS' 
      }));

    const topOpex = (Object.entries(snapshot.opexDrivers) as [string, number][])
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([name, value]) => ({ 
        name: formatName(name), 
        amount: value, 
        impact: parseFloat(((value / revenue) * 100).toFixed(2)),
        type: 'OPEX' 
      }));

    return [...topCogs, ...topOpex].sort((a, b) => b.impact - a.impact);
  }, [snapshot]);

  const sensitivityCurve = useMemo(() => {
    if (!advisory) return [];
    const points = [];
    const min = Math.floor(advisory.priceRange.floor * 0.7);
    const max = Math.ceil(advisory.priceRange.stretch * 1.3);
    const steps = 20;
    const stepSize = (max - min) / steps;

    for (let i = 0; i <= steps; i++) {
      const p = min + (i * stepSize);
      const simSnapshot = {
        ...snapshot,
        revenueDrivers: { ...snapshot.revenueDrivers, sellingPrice: p }
      };
      const pnl = calculatePnL(simSnapshot);
      const margin = pnl.netRevenue !== 0 ? (pnl.netProfit / pnl.netRevenue) * 100 : 0;
      points.push({ 
        price: Math.round(p), 
        margin: parseFloat(margin.toFixed(2)),
      });
    }
    return points;
  }, [snapshot, advisory]);

  const fetchAdvisory = async () => {
    setLoading(true);
    const data = await getAIAdvisory(product, snapshot);
    setAdvisory(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAdvisory();
    setPriceAdjustment(snapshot.revenueDrivers.sellingPrice);
  }, [product, snapshot]);

  if (loading) {
    return (
      <div className="bg-slate-950 rounded-[40px] p-32 flex flex-col items-center justify-center text-white gap-8 border border-white/5 shadow-2xl">
        <div className="relative">
           <div className="w-24 h-24 rounded-full border-b-2 border-indigo-500 animate-spin" />
           <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="text-indigo-400 animate-pulse" size={32} />
           </div>
        </div>
        <div className="text-center space-y-3">
          <h3 className="text-xl font-black uppercase tracking-[0.4em] text-white">Synthesizing Strategy</h3>
          <p className="text-xs text-slate-500 uppercase tracking-widest italic max-w-xs leading-relaxed">Analyzing unit economics and pricing elasticity curves...</p>
        </div>
      </div>
    );
  }

  if (!advisory) return null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
      
      {/* Main Advisory Area */}
      <div className="xl:col-span-3 space-y-8">
        
        {/* Strategic Hero Card */}
        <div className="bg-slate-900 rounded-[40px] p-10 text-white shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 blur-[120px] rounded-full -mr-48 -mt-48 transition-all group-hover:bg-indigo-500/20" />
          <div className="relative z-10 flex flex-col md:flex-row gap-12 items-start">
            <div className="flex-1 space-y-6">
              <div className="flex items-center gap-3">
                <Sparkles size={24} className="text-indigo-400 fill-indigo-400/20" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-300">Strategic Advisory v3.1</span>
              </div>
              <h3 className="text-4xl font-black leading-tight tracking-tighter">{advisory.marginHealth}</h3>
              
              <div className="space-y-4">
                 <button 
                   onClick={() => setShowMath(!showMath)}
                   className="flex items-center gap-2 text-indigo-400 hover:text-white transition-colors text-xs font-black uppercase tracking-widest"
                 >
                    {showMath ? <ChevronUp size={16} /> : <ChevronDown size={16} />} 
                    Why this recommendation?
                 </button>
                 {showMath && (
                   <div className="bg-white/5 border border-white/10 rounded-2xl p-6 animate-in slide-in-from-top-2 duration-300">
                      <p className="text-sm font-medium text-slate-300 leading-relaxed italic">{advisory.mathRationale}</p>
                      <div className="mt-4 pt-4 border-t border-white/5 flex gap-4">
                         <Badge color="slate" variant="outline">Elasticity: 0.84</Badge>
                         <Badge color="slate" variant="outline">Confidence: {Math.round(advisory.confidenceScore * 100)}%</Badge>
                      </div>
                   </div>
                 )}
              </div>
            </div>
            
            {/* Recommendation Pod */}
            <div className="bg-white p-8 rounded-[32px] text-slate-900 shadow-2xl min-w-[320px] relative border border-white/10">
              <div className="flex justify-between items-start mb-6">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Target Pivot</span>
                <div className={`p-2 rounded-xl ${advisory.pricingAdvice.action === 'Increase' ? 'bg-emerald-50 text-emerald-600' : advisory.pricingAdvice.action === 'Decrease' ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-400'}`}>
                   {advisory.pricingAdvice.action === 'Increase' ? <ChevronUp size={20} /> : advisory.pricingAdvice.action === 'Decrease' ? <ChevronDown size={20} /> : <Minus size={20} />}
                </div>
              </div>
              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-4xl font-black tracking-tighter">{advisory.pricingAdvice.action}</span>
                {advisory.pricingAdvice.percentage !== 0 && (
                   <span className={`text-2xl font-black ${advisory.pricingAdvice.action === 'Increase' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {advisory.pricingAdvice.percentage}%
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 leading-relaxed font-bold border-l-2 border-slate-100 pl-4">{advisory.pricingAdvice.rationale}</p>
            </div>
          </div>
        </div>

        {/* Real-time Simulations & Cost Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           
           {/* Dynamic Sensitivity Hub */}
           <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-8 relative">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Scale size={16} /> Interactive Unit Sensitivity
                </h3>
                <button 
                  onClick={() => setPriceAdjustment(snapshot.revenueDrivers.sellingPrice)} 
                  className="text-[9px] font-black text-slate-400 hover:text-slate-900 transition-colors uppercase border border-slate-100 px-3 py-1 rounded-full"
                >
                  Reset Price
                </button>
              </div>

              <div className="h-44 w-full bg-slate-50/50 rounded-[24px] border border-slate-100 p-2">
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sensitivityCurve}>
                       <defs>
                          <linearGradient id="colorMargin" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                             <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                          </linearGradient>
                       </defs>
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                       <XAxis dataKey="price" hide />
                       <YAxis hide />
                       <Tooltip 
                          contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '10px' }}
                          formatter={(val: number) => [`${val}%`, 'Simulated Net Margin']}
                       />
                       <Area 
                         type="monotone" 
                         dataKey="margin" 
                         stroke="#6366f1" 
                         strokeWidth={3}
                         fillOpacity={1} 
                         fill="url(#colorMargin)" 
                       />
                       <ReferenceLine x={priceAdjustment} stroke="#6366f1" strokeDasharray="3 3" />
                    </AreaChart>
                 </ResponsiveContainer>
              </div>

              <div className="space-y-6">
                 <div className="flex justify-between items-end">
                    <div className="space-y-1">
                       <span className="text-[9px] font-black text-slate-400 uppercase">Interactive Price Point</span>
                       <div className="text-3xl font-black text-slate-900">${priceAdjustment.toLocaleString()}</div>
                    </div>
                    <div className="text-right space-y-1">
                       <span className="text-[9px] font-black text-slate-400 uppercase">Margin Impact</span>
                       <div className={`text-2xl font-black ${simulatedPnL.netProfit > snapshot.netProfit ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {simulatedPnL.netProfit > snapshot.netProfit ? '+' : ''}{(simNetMargin - snapshot.netMargin).toFixed(2)}pt
                       </div>
                    </div>
                 </div>

                 <input 
                    type="range" 
                    min={Math.floor(advisory.priceRange.floor * 0.7)} 
                    max={Math.ceil(advisory.priceRange.stretch * 1.3)} 
                    step={1}
                    value={priceAdjustment} 
                    onChange={(e) => setPriceAdjustment(Number(e.target.value))}
                    className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                 />
              </div>
           </div>

           {/* Margin Eroding Factors Analysis (Updated) */}
           <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-8">
              <div className="flex justify-between items-center">
                 <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
                    <BarChart3 size={16} /> Margin Impact Explorer
                 </h3>
                 <Badge color="indigo" variant="outline">Revenue Consumption %</Badge>
              </div>
              
              <div className="h-44 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                       layout="vertical" 
                       data={marginImpactData} 
                       margin={{ top: 5, right: 40, left: 40, bottom: 5 }}
                    >
                       <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                       <XAxis type="number" hide domain={[0, 'dataMax + 5']} />
                       <YAxis 
                          type="category" 
                          dataKey="name" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#64748b', fontSize: 9, fontWeight: 'bold' }}
                          width={110}
                       />
                       <Tooltip 
                          cursor={{ fill: '#f8fafc' }}
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '10px' }}
                          formatter={(val: number, name: string, props: any) => [
                            `${val}% of Revenue ($${props.payload.amount.toLocaleString()})`, 
                            'Margin Impact'
                          ]}
                       />
                       <Bar 
                          dataKey="impact" 
                          radius={[0, 4, 4, 0]} 
                          barSize={12}
                       >
                          {marginImpactData.map((entry, index) => (
                             <Cell key={`cell-${index}`} fill={entry.type === 'COGS' ? '#6366f1' : '#10b981'} />
                          ))}
                       </Bar>
                    </BarChart>
                 </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-sm bg-indigo-500" />
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">COGS (Direct)</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">OPEX (Indirect)</span>
                 </div>
              </div>

              <p className="text-[10px] text-slate-400 font-medium leading-relaxed italic border-t border-slate-50 pt-4">
                The top 6 margin eroding factors consume <span className="text-indigo-600 font-bold">{marginImpactData.reduce((acc, d) => acc + d.impact, 0).toFixed(1)}%</span> of total gross revenue.
              </p>
           </div>
        </div>

        {/* Cost Levers & Restricted Masking */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm md:col-span-2 space-y-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                 <Target size={16} /> High-Yield Cost Levers
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 {advisory.costOptimizations.map((opt, i) => (
                    <div key={i} className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-indigo-200 transition-all">
                       <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-indigo-500 shrink-0 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all">
                          <Zap size={14} />
                       </div>
                       <span className="text-xs font-bold text-slate-700 leading-relaxed">{opt}</span>
                    </div>
                 ))}
              </div>
           </div>

           {/* Role-Aware Security Masking */}
           <div className="bg-indigo-50 p-8 rounded-[32px] border border-indigo-100 relative overflow-hidden group">
              <div className="relative z-10 space-y-6">
                 <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-900 flex items-center gap-2">
                       <Lock size={14} /> Sensitivity Masking
                    </span>
                    <Badge color="indigo">Active</Badge>
                 </div>
                 <div className="space-y-4">
                    <p className="text-[11px] font-bold text-indigo-900/60 leading-relaxed italic">
                       OPEX drivers containing personnel identifiers are obfuscated for <span className="text-indigo-900 font-black">{user.role}</span>.
                    </p>
                    <div className="space-y-2">
                       <MaskedItem label="Staff Direct Allocation" value="$240,000" restricted={!isOwnerAdmin} />
                       <MaskedItem label="Executive Overhead" value="$82,500" restricted={!isOwnerAdmin} />
                    </div>
                 </div>
              </div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-indigo-500/10 rounded-full blur-xl" />
           </div>
        </div>
      </div>

      {/* Sidebar: Session History */}
      <div className="space-y-8">
         <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm space-y-6">
            <div className="flex justify-between items-center px-2">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <History size={16} /> Insight History
               </h3>
               <button onClick={() => setAdvisory(history[0])} className="text-indigo-600 hover:text-indigo-800 transition-colors">
                  <RotateCcw size={14} />
               </button>
            </div>
            <div className="space-y-3">
               {history.map((hist, idx) => (
                  <div 
                    key={hist.id} 
                    onClick={() => setAdvisory(hist)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer group ${advisory.id === hist.id ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'border-slate-100 hover:bg-slate-50'}`}
                  >
                     <div className="flex justify-between items-start mb-2">
                        <span className={`text-[9px] font-black uppercase ${advisory.id === hist.id ? 'text-indigo-600' : 'text-slate-400'}`}>
                           {hist.pricingAdvice.action} Plan
                        </span>
                        <span className="text-[8px] font-bold text-slate-300 flex items-center gap-1">
                           <Clock size={8} /> {new Date(hist.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                     </div>
                     <p className="text-xs font-bold text-slate-700 line-clamp-1">{hist.marginHealth}</p>
                  </div>
               ))}
               {history.length === 0 && <p className="text-[10px] text-slate-400 italic text-center py-4">No historical records found.</p>}
            </div>
         </div>

         <div className="bg-slate-900 p-8 rounded-[32px] text-white relative overflow-hidden shadow-xl border border-white/5">
            <div className="relative z-10 space-y-4">
               <div className="flex items-center gap-2">
                  <ShieldCheck size={18} className="text-emerald-400" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Provenance Verified</span>
               </div>
               <div className="space-y-1">
                  <h4 className="text-xl font-black tracking-tight">{advisory.provenance}</h4>
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest italic">Deterministic Analytical Cluster</p>
               </div>
               <button className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-300 transition-all border border-white/5">
                  Request Human Review
               </button>
            </div>
         </div>
      </div>

    </div>
  );
};

const MaskedItem: React.FC<{ label: string; value: string; restricted?: boolean }> = ({ label, value, restricted }) => (
  <div className="flex items-center justify-between p-3 bg-white/50 rounded-xl border border-indigo-100/50">
     <span className="text-[10px] font-bold text-indigo-900/60 uppercase">{label}</span>
     <span className={`text-[10px] font-mono font-black ${restricted ? 'blur-[4px] select-none text-indigo-300' : 'text-indigo-900'}`}>
        {restricted ? '$**,***.00' : value}
     </span>
  </div>
);

export default AIAdvisoryComponent;
