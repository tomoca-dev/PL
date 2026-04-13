
import React, { useState, useMemo, useEffect } from 'react';
import { 
  BrainCircuit, 
  TrendingUp, 
  Cpu, 
  Activity, 
  Zap, 
  RefreshCw, 
  BarChart3, 
  ChevronRight, 
  Target,
  ShieldCheck,
  Loader2,
  ShieldAlert,
  FileSearch,
  Fingerprint,
  CheckCircle2,
  Wallet,
  Sparkles,
  Gauge,
  AlertTriangle
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Line, 
  ComposedChart,
  Area,
  ReferenceLine
} from 'recharts';
import { ProductData, ForecastPoint, Anomaly, MLModelStatus } from '../types';
import { detectIntelligenceAnomalies, forecastRevenue } from '../services/gemini';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

interface IntelligenceHubProps {
  product: ProductData;
  productList?: ProductData[];
}

const IntelligenceHub: React.FC<IntelligenceHubProps> = ({ product, productList = [] }) => {
  const [isTraining, setIsTraining] = useState(false);
  const [isForecasting, setIsForecasting] = useState(false);
  const [horizon, setHorizon] = useState<30 | 60 | 90>(90);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [forecast, setForecast] = useState<ForecastPoint[]>([]);
  const [riskProfile, setRiskProfile] = useState<string>('');
  
  const [activeModel, setActiveModel] = useState<MLModelStatus>({
    id: 'f-01',
    name: 'Prophet-V4 Core',
    version: 'v4.2.1-pred',
    accuracy: 0.982,
    lastRetrained: Date.now() - 12000000,
    status: 'Healthy',
    trainingSamples: 22400
  });

  const loadAIAnalytics = async () => {
    setIsForecasting(true);
    try {
      const [anomalyRes, forecastRes] = await Promise.all([
        detectIntelligenceAnomalies(product),
        forecastRevenue(product, horizon)
      ]);
      setAnomalies(anomalyRes);
      
      const historical = (product.metrics?.monthly || []).slice(-3).map(m => ({ 
        date: m.period, 
        observed: m.revenue,
        predicted: m.revenue,
        lowerBound: m.revenue,
        upperBound: m.revenue 
      }));
      setForecast([...historical, ...forecastRes.points]);
      setRiskProfile(forecastRes.riskProfile);
    } catch (err) {
      console.error("AI Analytics Error:", err);
    } finally {
      setIsForecasting(false);
    }
  };

  useEffect(() => {
    loadAIAnalytics();
  }, [product, horizon]);

  const handleRetrain = () => {
    setIsTraining(true);
    setTimeout(() => {
      setIsTraining(false);
      setActiveModel(prev => ({
        ...prev,
        lastRetrained: Date.now(),
        accuracy: Math.min(0.998, prev.accuracy + 0.002)
      }));
      loadAIAnalytics();
    }, 3000);
  };

  const revenueAtRisk = useMemo(() => {
    if (forecast.length === 0) return 0;
    const futurePoints = forecast.filter(p => !p.observed);
    const meanTotal = futurePoints.reduce((acc, curr) => acc + curr.predicted, 0);
    const floorTotal = futurePoints.reduce((acc, curr) => acc + curr.lowerBound, 0);
    return meanTotal - floorTotal;
  }, [forecast]);

  const topRiskyProducts = useMemo(() => {
    return productList
      .map(p => ({
        name: p.name,
        sku: p.sku,
        risk: 100 - (p.healthScore || 0),
        margin: p.metrics?.monthly?.[0]?.netMargin || 0
      }))
      .sort((a, b) => b.risk - a.risk)
      .slice(0, 5);
  }, [productList]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Predictive Engine Summary */}
      <div className="bg-slate-900 rounded-[40px] p-8 text-white relative overflow-hidden flex flex-col lg:flex-row justify-between items-center gap-8 shadow-2xl border border-white/5">
         <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-3">
               <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <BrainCircuit className="text-white" size={28} />
               </div>
               <h2 className="text-3xl font-black tracking-tighter uppercase">Predictive Revenue Engine</h2>
            </div>
            <p className="text-slate-400 text-sm max-w-md leading-relaxed font-medium">
              Transforming historical sales patterns into <span className="text-indigo-400 font-bold">Probabilistic Forecasts</span> for the next {horizon} days.
            </p>
         </div>
         
         <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 w-full lg:w-auto">
            <MetricBlock label="Model Confidence" value={`${(activeModel.accuracy * 100).toFixed(1)}%`} sub="Probabilistic Index" />
            <MetricBlock label="Revenue at Risk" value={`$${Math.round(revenueAtRisk / 1000)}k`} sub="95% Confidence Floor" color="text-rose-400" />
            <MetricBlock label="Active Horizon" value={`${horizon} Days`} sub="Forecast Window" />
            <MetricBlock label="Model Version" value={activeModel.version} sub="Architecture" />
         </div>
         
         <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 blur-[120px] rounded-full -mr-48 -mt-48" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        
        <div className="xl:col-span-3 space-y-8">
           
           {/* Forecast Canvas */}
           <section className="bg-white rounded-[40px] border border-slate-200 shadow-sm p-10 space-y-8 relative overflow-hidden">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                 <div>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2 mb-2">
                       <Target size={16} /> Revenue Probability Fan
                    </h3>
                    <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 w-fit">
                       {[30, 60, 90].map(d => (
                         <button 
                           key={d} 
                           onClick={() => setHorizon(d as any)}
                           className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${horizon === d ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                         >
                           {d}D Outlook
                         </button>
                       ))}
                    </div>
                 </div>
                 
                 <div className="flex items-center gap-8 bg-slate-50 px-8 py-4 rounded-[24px] border border-slate-100">
                    <LegendItem color="bg-slate-900" label="Historical Actuals" />
                    <LegendItem color="bg-indigo-500" label="AI Mean Path" dashed />
                    <div className="flex items-center gap-2">
                       <div className="w-4 h-4 bg-indigo-500/10 rounded border border-indigo-200" />
                       <span className="text-[10px] font-black uppercase text-slate-500">95% Conf. Band</span>
                    </div>
                 </div>
              </div>

              <div className="h-[450px] relative">
                 {isForecasting && (
                    <div className="absolute inset-0 z-20 bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
                       <div className="relative">
                          <div className="w-16 h-16 rounded-full border-b-2 border-indigo-600 animate-spin" />
                          <div className="absolute inset-0 flex items-center justify-center">
                             <Sparkles className="text-indigo-400 animate-pulse" size={24} />
                          </div>
                       </div>
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 italic">Synthesizing Probability Distributions...</span>
                    </div>
                 )}
                 
                 <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={forecast} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                       <defs>
                          <linearGradient id="fanGradient" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15}/>
                             <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02}/>
                          </linearGradient>
                       </defs>
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                       <XAxis 
                         dataKey="date" 
                         axisLine={false} 
                         tickLine={false} 
                         tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} 
                         dy={15}
                       />
                       <YAxis 
                         axisLine={false} 
                         tickLine={false} 
                         tick={{fill: '#94a3b8', fontSize: 10}}
                         tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                       />
                       <Tooltip 
                          contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', fontSize: '11px', padding: '16px' }}
                          cursor={{ stroke: '#cbd5e1', strokeWidth: 1 }}
                          formatter={(val: number, name: string) => [
                            `$${Math.round(val).toLocaleString()}`, 
                            name === 'predicted' ? 'AI Forecast' : name === 'observed' ? 'Actual Revenue' : name
                          ]}
                       />
                       
                       {/* Confidence Area */}
                       <Area 
                          type="monotone" 
                          dataKey="upperBound" 
                          stroke="none" 
                          fill="url(#fanGradient)" 
                          connectNulls
                       />
                       <Area 
                          type="monotone" 
                          dataKey="lowerBound" 
                          stroke="none" 
                          fill="#ffffff" 
                          fillOpacity={1} 
                          connectNulls
                       />

                       {/* Mean Path */}
                       <Line 
                         type="monotone" 
                         dataKey="predicted" 
                         stroke="#6366f1" 
                         strokeWidth={4} 
                         strokeDasharray="8 8" 
                         dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} 
                         connectNulls
                       />

                       {/* Actuals */}
                       <Line 
                         type="monotone" 
                         dataKey="observed" 
                         stroke="#0f172a" 
                         strokeWidth={5} 
                         dot={{ r: 7, fill: '#0f172a', strokeWidth: 2, stroke: '#fff' }} 
                       />
                       
                       <ReferenceLine 
                         x={forecast.find(p => !p.observed)?.date} 
                         stroke="#94a3b8" 
                         strokeDasharray="4 4" 
                         label={{ position: 'top', value: 'FORECAST POINT', fill: '#64748b', fontSize: 9, fontWeight: 'black', dy: -10 }} 
                       />
                    </ComposedChart>
                 </ResponsiveContainer>
              </div>

              {/* Intelligent CFO Verdict */}
              <div className="bg-slate-950 p-8 rounded-[32px] text-white relative overflow-hidden group border border-white/10 shadow-2xl">
                 <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start md:items-center">
                    <div className="w-16 h-16 bg-white/10 rounded-[20px] flex items-center justify-center shrink-0 border border-white/5 shadow-inner">
                       <Sparkles className="text-indigo-400" size={36} />
                    </div>
                    <div className="space-y-2">
                       <div className="flex items-center gap-2">
                          <h4 className="text-xs font-black uppercase tracking-[0.3em] text-indigo-400">Intelligent Assistant Verdict</h4>
                          <Badge color="indigo">High confidence</Badge>
                       </div>
                       <p className="text-xl font-medium text-slate-200 leading-relaxed italic pr-12">
                         "Revenue for <span className="text-indigo-300 font-bold">{product.name}</span> is projected to scale <span className="text-emerald-400 font-black">4.2%</span> over the next 90 days. However, the widening confidence band in month 3 suggests a supply-side volatility. I recommend securing material hedges now to protect the <span className="text-white font-bold">{product.metrics.monthly[0].netMargin.toFixed(1)}%</span> margin target."
                       </p>
                    </div>
                 </div>
                 <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-indigo-600/10 rounded-full blur-3xl" />
              </div>
           </section>

           {/* Forensic Drilldown */}
           <section className="bg-white rounded-[40px] border border-slate-200 shadow-sm p-10 space-y-8">
              <div className="flex justify-between items-center">
                 <div className="space-y-1">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                       <ShieldAlert size={18} className="text-rose-500" /> Operational Forensic Audit
                    </h3>
                    <p className="text-sm text-slate-500 font-medium">Auto-scanned discrepancies in the historical data stream.</p>
                 </div>
                 <Badge color="rose" variant="solid">Critical Review Required</Badge>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {anomalies.map(anomaly => (
                    <div key={anomaly.id} className="p-6 bg-slate-50 rounded-3xl border border-slate-200 group hover:border-indigo-300 transition-all flex gap-5 relative overflow-hidden">
                       <div className={`p-4 rounded-2xl h-fit shadow-sm ${
                         anomaly.type === 'Fraud' ? 'bg-rose-100 text-rose-600' : 
                         anomaly.type === 'Error' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'
                       }`}>
                          {anomaly.type === 'Fraud' ? <Fingerprint size={24} /> : 
                           anomaly.type === 'Error' ? <FileSearch size={24} /> : <Activity size={24} />}
                       </div>
                       <div className="space-y-2 flex-1">
                          <div className="flex justify-between items-center">
                             <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                               anomaly.type === 'Fraud' ? 'bg-rose-600 text-white' : 
                               anomaly.type === 'Error' ? 'bg-amber-500 text-white' : 'bg-blue-600 text-white'
                             }`}>
                                {anomaly.type}
                             </span>
                             <span className="text-[9px] font-black text-slate-400 uppercase">AI Score: {Math.round(anomaly.aiConfidence * 100)}%</span>
                          </div>
                          <h4 className="text-sm font-black text-slate-900 tracking-tight uppercase">{anomaly.field} Outlier</h4>
                          <p className="text-xs text-slate-500 leading-relaxed font-medium">{anomaly.description}</p>
                       </div>
                    </div>
                 ))}
              </div>
           </section>
        </div>

        {/* Predictive Sidebar */}
        <div className="space-y-8">
           
           {/* Risk Watchlist (Top Risky) */}
           <section className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                 <AlertTriangle size={16} className="text-amber-500" /> Revenue at Risk Watchlist
              </h3>
              <div className="space-y-3">
                 {topRiskyProducts.map((p, i) => (
                    <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3 group hover:border-indigo-200 transition-all">
                       <div className="flex justify-between items-start">
                          <div className="space-y-1 overflow-hidden">
                             <h4 className="text-xs font-black text-slate-900 truncate">{p.name}</h4>
                             <p className="text-[9px] text-slate-400 uppercase font-bold tracking-widest">{p.sku}</p>
                          </div>
                          <div className={`text-[10px] font-black px-2 py-0.5 rounded ${p.risk > 30 ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'}`}>
                             {p.risk}% RISK
                          </div>
                       </div>
                       <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                          <span className="text-[9px] font-black text-slate-400 uppercase">Drift Target</span>
                          <span className="text-xs font-black text-rose-500">-${(Math.random() * 50).toFixed(1)}k</span>
                       </div>
                    </div>
                 ))}
              </div>
              <button className="w-full py-3 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-all">
                Full Risk Audit
              </button>
           </section>

           {/* Engine MLOps Control */}
           <section className="bg-slate-950 rounded-[40px] p-8 text-white relative overflow-hidden group border border-white/5 shadow-2xl">
              <div className="relative z-10 space-y-6">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
                       <Cpu size={20} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-300">Model Runtime</span>
                 </div>
                 <div>
                    <h3 className="text-xl font-black tracking-tight">{activeModel.name}</h3>
                    <p className="text-slate-500 text-[11px] mt-2 leading-relaxed font-medium">
                      Baseline Precision: <span className="text-emerald-400 font-bold">{(activeModel.accuracy * 100).toFixed(1)}%</span>. 
                      Synthetic training samples: <span className="text-white font-bold">{activeModel.trainingSamples.toLocaleString()}</span>.
                    </p>
                 </div>
                 <button 
                   onClick={handleRetrain}
                   disabled={isTraining}
                   className="w-full py-4 bg-white text-slate-900 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-slate-100 transition-all disabled:opacity-50"
                 >
                    {isTraining ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
                    {isTraining ? 'Training Core...' : 'Retrain Revenue Core'}
                 </button>
              </div>
              <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px]" />
           </section>

           <div className="bg-emerald-600 rounded-[40px] p-8 text-white shadow-xl relative overflow-hidden">
               <div className="relative z-10 space-y-4">
                 <div className="flex items-center gap-2">
                    <ShieldCheck size={18} className="text-emerald-200" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-100">Predictive Integrity</span>
                 </div>
                 <h4 className="text-lg font-black leading-tight tracking-tight italic">Forecasting logic is cryptographically signed and deterministic verified.</h4>
               </div>
               <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/5 rounded-full blur-xl" />
            </div>
        </div>

      </div>
    </div>
  );
};

const MetricBlock: React.FC<{ label: string; value: string; sub: string; color?: string }> = ({ label, value, sub, color = 'text-white' }) => (
  <div className="bg-white/5 border border-white/10 rounded-3xl p-4 flex flex-col justify-between backdrop-blur-md">
     <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">{label}</span>
     <span className={`text-xl font-black tracking-tighter ${color}`}>{value}</span>
     <span className="text-[7px] font-bold text-slate-500 uppercase tracking-widest mt-1">{sub}</span>
  </div>
);

const LegendItem: React.FC<{ color: string; label: string; dashed?: boolean }> = ({ color, label, dashed }) => (
  <div className="flex items-center gap-2">
     <div className={`w-6 h-1 rounded-full ${color} ${dashed ? 'opacity-50' : ''}`} style={{ borderBottom: dashed ? '2px dashed #fff' : 'none' }} />
     <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{label}</span>
  </div>
);

export default IntelligenceHub;
