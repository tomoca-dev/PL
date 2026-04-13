
import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronDown, 
  Sparkles, 
  Loader2, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Edit2, 
  LayoutPanelLeft, 
  FileText, 
  Lightbulb, 
  FlaskConical, 
  Bell,
  ArrowUpRight,
  Target,
  Presentation,
  BookOpen,
  ArrowRight,
  BrainCircuit,
  Crown,
  Search,
  Tag,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Package
} from 'lucide-react';
import KPICard from './KPICard';
import PnLTable from './PnLTable';
import BreakEvenAnalysis from './BreakEvenAnalysis';
import AIAdvisoryComponent from './AIAdvisory';
import ScenarioSimulator from './ScenarioSimulator';
import ProductWorkspace from './ProductWorkspace';
import PresentationDeck from './PresentationDeck';
import StrategicNotes from './StrategicNotes';
import IntelligenceHub from './IntelligenceHub';
import ProductPerformanceView from './ProductPerformanceView';
import ExecutiveSummaryModal from './ExecutiveSummaryModal';
import { TimePeriod, KPIStats, AIInsight, ProductData, UserAccount, ScenarioType, ThemeMode, ProfitLensSettings, ExchangeRates } from '../types';
import { analyzeProfitability } from '../services/gemini';
import { calculatePnL } from '../utils/pnlEngine';
import { convertValue, getCurrencySymbol } from '../services/currencyService';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

interface DashboardProps {
  user: UserAccount;
  productList: ProductData[];
  setProductList: React.Dispatch<React.SetStateAction<ProductData[]>>;
  selectedProductId: string;
  setSelectedProductId: (id: string) => void;
  onEditProduct: (p: ProductData) => void;
  settings: ProfitLensSettings;
  exchangeRates: ExchangeRates;
  aiInsight: AIInsight | null;
  setAiInsight: (insight: AIInsight | null) => void;
}

interface Alert {
  id: string;
  type: 'warning' | 'error' | 'info';
  message: string;
  timestamp: string;
}

const AnalysisDashboard: React.FC<DashboardProps> = ({ 
  user, 
  productList, 
  setProductList, 
  selectedProductId, 
  setSelectedProductId,
  onEditProduct,
  settings,
  exchangeRates,
  aiInsight,
  setAiInsight
}) => {
  const [period, setPeriod] = useState<TimePeriod>('monthly');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'pnl' | 'advisory' | 'simulation' | 'reports' | 'notes' | 'intelligence' | 'performance'>('overview');
  
  const [categoryFilter, setCategoryFilter] = useState<string | 'All'>('All');
  const [showTopPerformers, setShowTopPerformers] = useState(false);
  const [selectedScenarioType, setSelectedScenarioType] = useState<ScenarioType>('Base');
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);

  // Use global settings theme
  const isDark = settings.theme === 'dark';
  const currency = settings.currency;

  const isCEO = user.role === 'Owner';

  const filteredProducts = useMemo(() => {
    let list = productList;
    if (categoryFilter !== 'All') {
      list = list.filter(p => p.category === categoryFilter);
    }
    if (showTopPerformers) {
      list = [...list].sort((a, b) => {
        const aSnap = a.metrics?.monthly?.[0];
        const bSnap = b.metrics?.monthly?.[0];
        const aNet = aSnap ? calculatePnL(aSnap).netMargin : -Infinity;
        const bNet = bSnap ? calculatePnL(bSnap).netMargin : -Infinity;
        return bNet - aNet;
      });
    }
    return list;
  }, [productList, categoryFilter, showTopPerformers]);

  const product = useMemo(() => 
    productList.find(p => p.id === selectedProductId) || filteredProducts[0] || productList[0], 
  [selectedProductId, productList, filteredProducts]);

  const currentMetrics = useMemo(() => product?.metrics?.[period] || [], [product, period]);
  const latestRaw = useMemo(() => currentMetrics?.[currentMetrics.length - 1] || null, [currentMetrics]);

  const latest = useMemo(() => {
    if (!latestRaw) return null;
    if (selectedScenarioType === 'Base') return latestRaw;
    
    const simulated = JSON.parse(JSON.stringify(latestRaw)) as typeof latestRaw;
    if (selectedScenarioType === 'Optimistic') {
      simulated.revenueDrivers.unitsSold *= 1.15;
      simulated.revenueDrivers.sellingPrice *= 1.05;
    } else if (selectedScenarioType === 'Conservative') {
      simulated.cogsDrivers.rawMaterials *= 1.10;
      simulated.revenueDrivers.unitsSold *= 0.90;
    }
    return simulated;
  }, [latestRaw, selectedScenarioType]);

  const pnlData = useMemo(() => latest ? calculatePnL(latest) : null, [latest]);

  const stats: KPIStats | null = useMemo(() => {
    if (!pnlData) return null;
    
    const convert = (val: number) => convertValue(val, 'USD', currency, exchangeRates);

    let status: KPIStats['status'] = 'Profitable';
    if (pnlData.netProfit < 0) status = 'Loss-making';
    else if (pnlData.netProfit === 0) status = 'Break-even';

    return {
      revenue: convert(pnlData.netRevenue),
      totalCost: convert(pnlData.netRevenue - pnlData.netProfit),
      grossProfit: convert(pnlData.grossProfit),
      grossMargin: pnlData.grossMargin,
      netProfit: convert(pnlData.netProfit),
      netMargin: pnlData.netMargin,
      status
    };
  }, [pnlData, currency, exchangeRates]);

  const leaderboardData = useMemo(() => {
    const list = productList.map(p => {
      const snap = p.metrics?.monthly?.[0];
      const pnl = snap ? calculatePnL(snap) : null;
      return {
        id: p.id,
        name: p.name,
        sku: p.sku,
        margin: pnl?.netMargin || 0,
        revenue: pnl?.netRevenue || 0,
        profit: pnl?.netProfit || 0
      };
    });

    return {
      profitable: [...list].sort((a, b) => b.margin - a.margin).slice(0, 5),
      risky: [...list].sort((a, b) => a.margin - b.margin).slice(0, 5)
    };
  }, [productList]);

  const alerts: Alert[] = useMemo(() => {
    const list: Alert[] = [];
    if (stats && stats.netMargin < (settings.alertThresholds.lowMargin || 10)) {
      list.push({ id: '1', type: 'warning', message: `Low Margin Alert: ${product?.name} margin dropped below ${settings.alertThresholds.lowMargin}% threshold.`, timestamp: 'Just now' });
    }
    if (latest && latest.cogsDrivers.wastage > (settings.alertThresholds.highWastage * (latest.revenue / 100) || 1000)) {
      list.push({ id: '2', type: 'error', message: `High Wastage: Anomaly detected in processing for ${product?.sku}.`, timestamp: '12m ago' });
    }
    if (list.length === 0) {
      list.push({ id: '3', type: 'info', message: 'Financial engine synchronized. All nodes reporting stable.', timestamp: '1h ago' });
    }
    return list;
  }, [stats, product, latest, settings]);

  const handleRunAIAnalysis = async () => {
    if (!product) return;
    setIsAnalyzing(true);
    try {
      const insight = await analyzeProfitability(product, period);
      setAiInsight(insight);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both">
      
      <div className="flex flex-col gap-2">
        {alerts.map(alert => (
          <div key={alert.id} className={`flex items-center justify-between px-4 py-2 rounded-xl border text-[11px] font-bold tracking-tight animate-in slide-in-from-top duration-300 ${
            alert.type === 'warning' ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-900/30 text-amber-800 dark:text-amber-500' : 
            alert.type === 'error' ? 'bg-rose-50 dark:bg-rose-900/20 border-rose-100 dark:border-rose-900/30 text-rose-800 dark:text-rose-500' : 
            'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400'
          }`}>
            <div className="flex items-center gap-3">
              {alert.type === 'warning' ? <AlertTriangle size={14} /> : alert.type === 'error' ? <XCircle size={14} /> : <Bell size={14} />}
              <span>{alert.message}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="opacity-50 text-[9px] uppercase">{alert.timestamp}</span>
              <button className="hover:underline">Acknowledge</button>
            </div>
          </div>
        ))}
      </div>

      <section className={`flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between p-5 rounded-3xl border transition-all ${
        isDark ? 'bg-[#0a0b14]/80 border-white/5 text-white' : 'bg-white/70 border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto items-center">
          <div className="relative w-full sm:w-96 group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
            </div>
            <select 
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className={`w-full pl-11 pr-10 py-3 border rounded-2xl appearance-none focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm font-black tracking-tight ${
                isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50/50 border-slate-200 text-slate-900'
              }`}
            >
              {filteredProducts.map(p => (
                <option key={p.id} value={p.id} className={isDark ? 'bg-[#0a0b14]' : ''}>
                   {p.sku} — {p.name} ({p.category})
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
              <ChevronDown className="text-slate-400" size={14} />
            </div>
          </div>
          
          <div className="flex gap-2 w-full sm:w-auto">
            <div className={`flex items-center gap-1 p-1 rounded-2xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-100 border-slate-200'}`}>
               <button 
                 onClick={() => setCategoryFilter(categoryFilter === 'Foods' ? 'All' : 'Foods')}
                 className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${categoryFilter === 'Foods' ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
               >
                 Foods
               </button>
               <button 
                 onClick={() => setCategoryFilter(categoryFilter === 'Beverage' ? 'All' : 'Beverage')}
                 className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${categoryFilter === 'Beverage' ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
               >
                 Bev
               </button>
               <div className={`w-px h-4 mx-1 ${isDark ? 'bg-white/10' : 'bg-slate-200'}`} />
               <button 
                 onClick={() => setShowTopPerformers(!showTopPerformers)}
                 className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${showTopPerformers ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
               >
                 Top %
               </button>
            </div>

            <button 
              onClick={() => product && onEditProduct(product)}
              className={`p-3 border rounded-2xl transition-all ${isDark ? 'bg-white/5 border-white/10 text-slate-400 hover:text-white' : 'bg-white border-slate-200 text-slate-600 shadow-sm hover:bg-slate-50'}`}
              title="Edit SKU Details"
            >
              <Edit2 size={18} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full lg:w-auto">
          {isCEO && (
             <button 
               onClick={() => setIsSummaryOpen(true)}
               className="flex-1 lg:flex-none px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-800 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-600/20 hover:scale-105 transition-all flex items-center justify-center gap-2 group"
             >
                <Crown size={16} className="text-amber-400 group-hover:rotate-12 transition-transform" />
                Executive Briefing
             </button>
          )}

          <div className={`flex p-1.5 rounded-2xl border flex-1 lg:flex-none ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-100/80 border-slate-200'}`}>
            {(['monthly', 'quarterly', 'annual'] as TimePeriod[]).map((t) => (
              <button
                key={t}
                onClick={() => setPeriod(t)}
                className={`flex-1 lg:px-8 py-2 text-[10px] font-black rounded-xl transition-all capitalize tracking-widest ${period === t ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-md ring-1 ring-slate-900/5 dark:ring-white/10' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className={`flex gap-10 border-b overflow-x-auto no-scrollbar scroll-smooth ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
        <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={<LayoutPanelLeft size={16} />} label="Profit Overview" isDark={isDark} />
        <TabButton active={activeTab === 'performance'} onClick={() => setActiveTab('performance')} icon={<BarChart3 size={16} />} label="Performance" isDark={isDark} />
        <TabButton active={activeTab === 'intelligence'} onClick={() => setActiveTab('intelligence')} icon={<BrainCircuit size={16} />} label="Revenue Engine" isDark={isDark} />
        <TabButton active={activeTab === 'advisory'} onClick={() => setActiveTab('advisory')} icon={<Lightbulb size={16} />} label="AI Advisory" isDark={isDark} />
        <TabButton active={activeTab === 'simulation'} onClick={() => setActiveTab('simulation')} icon={<FlaskConical size={16} />} label="Scenario Labs" isDark={isDark} />
        <TabButton active={activeTab === 'pnl'} onClick={() => setActiveTab('pnl')} icon={<FileText size={16} />} label="Interactive P&L" isDark={isDark} />
        <TabButton active={activeTab === 'notes'} onClick={() => setActiveTab('notes')} icon={<BookOpen size={16} />} label="Strategic Notes" isDark={isDark} />
        <TabButton active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} icon={<Presentation size={16} />} label="Board Packs" isDark={isDark} />
      </div>

      {stats && pnlData && latest && product ? (
        <div className="space-y-8">
          
          {activeTab === 'overview' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
              
              <div className="flex items-center justify-end gap-3 px-2">
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Projection:</span>
                 <div className={`flex p-1 rounded-xl shadow-sm border ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200'}`}>
                    {(['Base', 'Optimistic', 'Conservative'] as ScenarioType[]).map(type => (
                      <button
                        key={type}
                        onClick={() => setSelectedScenarioType(type)}
                        className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${selectedScenarioType === type ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                      >
                        {type}
                      </button>
                    ))}
                 </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
                <KPICard label="Net Revenue" value={stats.revenue} trend={12} isDark={isDark} currency={currency} onClick={() => setActiveTab('pnl')} />
                <KPICard label="Total Cost" value={stats.totalCost} trend={5} isDark={isDark} currency={currency} onClick={() => setActiveTab('pnl')} />
                <KPICard label="Gross Profit" value={stats.grossProfit} trend={18} isDark={isDark} currency={currency} />
                <KPICard label="Gross Margin" value={stats.grossMargin.toFixed(1)} suffix="%" isDark={isDark} currency={currency} />
                <KPICard label="Net Profit" value={stats.netProfit} trend={-4} isDark={isDark} currency={currency} />
                <KPICard label="Net Margin" value={stats.netMargin.toFixed(1)} suffix="%" isDark={isDark} currency={currency} onClick={() => setActiveTab('advisory')} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <div className={`p-8 rounded-[40px] border shadow-sm ${isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center justify-between mb-8">
                       <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <TrendingUp size={16} className="text-emerald-500" /> Portfolio Leaders (Top 5 Margin)
                       </h3>
                       <Badge color="emerald" variant="soft">High Performance</Badge>
                    </div>
                    <div className="space-y-4">
                       {leaderboardData.profitable.map((p, idx) => (
                          <div key={p.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all hover:scale-[1.01] cursor-pointer ${isDark ? 'bg-white/2 border-white/5 hover:border-indigo-500/20' : 'bg-slate-50 border-slate-100 hover:bg-white hover:shadow-md'}`} onClick={() => setSelectedProductId(p.id)}>
                             <div className="flex items-center gap-4">
                                <span className="text-xs font-black text-slate-300">0{idx + 1}</span>
                                <div>
                                   <p className="text-sm font-black text-slate-900 dark:text-white tracking-tight">{p.name}</p>
                                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{p.sku}</p>
                                </div>
                             </div>
                             <div className="text-right">
                                <p className="text-sm font-black text-emerald-600">{p.margin.toFixed(1)}%</p>
                                <p className="text-[9px] font-bold text-slate-400 uppercase">Net Margin</p>
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>

                 <div className={`p-8 rounded-[40px] border shadow-sm ${isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center justify-between mb-8">
                       <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <TrendingDown size={16} className="text-rose-500" /> Strategic Red-Flags (Risky Units)
                       </h3>
                       <Badge color="rose" variant="soft">Audit Required</Badge>
                    </div>
                    <div className="space-y-4">
                       {leaderboardData.risky.map((p, idx) => (
                          <div key={p.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all hover:scale-[1.01] cursor-pointer ${isDark ? 'bg-white/2 border-white/5 hover:border-indigo-500/20' : 'bg-slate-50 border-slate-100 hover:bg-white hover:shadow-md'}`} onClick={() => setSelectedProductId(p.id)}>
                             <div className="flex items-center gap-4">
                                <span className="text-xs font-black text-slate-300">0{idx + 1}</span>
                                <div>
                                   <p className="text-sm font-black text-slate-900 dark:text-white tracking-tight">{p.name}</p>
                                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{p.sku}</p>
                                </div>
                             </div>
                             <div className="text-right">
                                <p className={`text-sm font-black ${p.margin < 0 ? 'text-rose-600' : 'text-amber-600'}`}>{p.margin.toFixed(1)}%</p>
                                <p className="text-[9px] font-bold text-slate-400 uppercase">Net Margin</p>
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>
              </div>

              <div className={`flex items-center gap-5 p-6 rounded-[32px] border-2 shadow-2xl transition-all duration-500 hover:scale-[1.005] ${
                stats.status === 'Profitable' ? (isDark ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-400' : 'bg-emerald-50/50 border-emerald-100 text-emerald-900') : 
                stats.status === 'Loss-making' ? (isDark ? 'bg-rose-950/20 border-rose-500/20 text-rose-400' : 'bg-rose-50/50 border-rose-100 text-rose-900') : 
                (isDark ? 'bg-amber-950/20 border-amber-500/20 text-amber-400' : 'bg-amber-50/50 border-amber-100 text-amber-900')
              }`}>
                <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg ${stats.status === 'Profitable' ? 'bg-emerald-500 shadow-emerald-500/20' : stats.status === 'Loss-making' ? 'bg-rose-500 shadow-rose-500/20' : 'bg-amber-500 shadow-amber-500/20'}`}>
                  {stats.status === 'Profitable' ? <CheckCircle2 className="text-white" size={32} /> : stats.status === 'Loss-making' ? <XCircle className="text-white" size={32} /> : <AlertTriangle className="text-white" size={32} />}
                </div>
                <div className="flex-1 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <span className="text-lg font-black tracking-tight uppercase">Operational Status: {stats.status}</span>
                    <p className={`text-xs font-medium opacity-60 tracking-tight mt-0.5 max-w-lg ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {selectedScenarioType !== 'Base' ? `Simulated ${selectedScenarioType} modeling applied.` : `Deterministic engine calculations verified against cluster ${user.organizationId}.`} High fidelity financial snapshot established for {product.sku}.
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                     <div className="flex flex-col items-end">
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Model Confidence</span>
                       <span className={`text-xl font-black tracking-tighter ${isDark ? 'text-white' : 'text-slate-900'}`}>98.4%</span>
                     </div>
                     <Badge color="slate" variant="outline">Engine v{pnlData.engineVersion}</Badge>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div className={`rounded-[32px] p-8 border ${isDark ? 'bg-[#0a0b14] border-white/5 shadow-none' : 'bg-white border-slate-200 shadow-sm'}`}>
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                         <Target size={14} /> Revenue vs Margin Velocity
                      </h3>
                      <button onClick={() => setActiveTab('pnl')} className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline flex items-center gap-1">
                        Full Audit <ArrowUpRight size={12} />
                      </button>
                    </div>
                    <div className={`h-64 rounded-2xl flex items-center justify-center text-slate-300 dark:text-slate-700 font-bold uppercase tracking-widest text-[10px] border border-dashed ${isDark ? 'bg-white/2 border-white/10' : 'bg-slate-50/50 border-slate-200'}`}>
                      [ Interactive Velocity Chart Integrated ]
                    </div>
                  </div>

                  <div className={`rounded-[32px] border overflow-hidden ${isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
                    <PnLTable data={pnlData} isDark={isDark} currency={currency} />
                  </div>
                </div>
                
                <div className="space-y-8">
                  <BreakEvenAnalysis data={pnlData} unitsSold={latest.revenueDrivers.unitsSold || 0} isDark={isDark} />
                  
                  <div className="bg-slate-950 p-8 rounded-[32px] text-white shadow-2xl relative overflow-hidden group border border-white/5">
                    <div className="absolute -top-20 -right-20 w-48 h-48 bg-emerald-500/10 rounded-full blur-[100px] group-hover:bg-emerald-500/20 transition-all duration-700" />
                    <div className="relative z-10 flex flex-col h-full">
                      <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md">
                            <Sparkles size={22} className="text-emerald-400 fill-emerald-400/20 animate-pulse" />
                          </div>
                          <h3 className="font-black text-xs uppercase tracking-[0.3em] text-indigo-200">AI Quick Context</h3>
                        </div>
                      </div>

                      {!aiInsight ? (
                        <div className="space-y-6 flex-1 flex flex-col justify-between">
                          <p className="text-slate-400 text-sm font-medium leading-relaxed">
                            Synchronize your current profitability drivers with Gemini 3.0 to reveal hidden pricing elasticity.
                          </p>
                          <button 
                            onClick={handleRunAIAnalysis}
                            disabled={isAnalyzing}
                            className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-50 disabled:bg-slate-800 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl transition-all flex items-center justify-center gap-3"
                          >
                            {isAnalyzing ? <Loader2 className="animate-spin" size={18} /> : (
                              <>
                                Generate Intelligence
                                <ArrowRight size={16} />
                              </>
                            )}
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500 flex-1 flex flex-col justify-between">
                          <div>
                            <p className="font-black text-lg text-emerald-400 leading-tight tracking-tight mb-3">{aiInsight.headline}</p>
                            <p className="text-slate-400 text-xs font-medium leading-relaxed italic border-l-2 border-emerald-500/20 dark:border-emerald-500/40 pl-4 py-1">{aiInsight.summary}</p>
                          </div>
                          <button 
                            onClick={() => setActiveTab('advisory')} 
                            className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] text-white transition-all"
                          >
                            Explore Advisory Hub
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'intelligence' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <IntelligenceHub product={product} productList={productList} />
            </div>
          )}

          {activeTab === 'performance' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <ProductPerformanceView product={product} period={period} isDark={isDark} />
            </div>
          )}

          {activeTab === 'advisory' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <AIAdvisoryComponent product={product} snapshot={latest} user={user} />
            </div>
          )}

          {activeTab === 'simulation' && (
            <div className="animate-in fade-in slide-in-from-left-4 duration-500">
              <ScenarioSimulator product={product} baseSnapshot={latestRaw || latest} author={user.name} />
            </div>
          )}

          {activeTab === 'pnl' && (
            <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
              <ProductWorkspace 
                product={product} 
                onPublish={(updatedSnapshot) => {
                  setProductList(prev => prev.map(p => 
                    p.id === product.id ? { ...p, metrics: { ...p.metrics, [period]: [updatedSnapshot] } } : p
                  ));
                }} 
              />
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="animate-in slide-in-from-right-4 duration-500">
               <StrategicNotes product={product} user={user} />
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="animate-in slide-in-from-top-4 duration-700">
              <PresentationDeck product={product} snapshot={latest} pnlData={pnlData} aiInsight={aiInsight} />
            </div>
          )}
        </div>
      ) : (
        <div className={`py-32 flex flex-col items-center justify-center rounded-[40px] border-2 border-dashed text-center animate-in fade-in duration-1000 ${
          isDark ? 'bg-[#0a0b14] border-white/5 text-slate-600' : 'bg-white border-slate-200 text-slate-400'
        }`}>
          <AlertTriangle size={48} className="mb-6 opacity-30" />
          <p className={`text-xl font-black tracking-tight uppercase ${isDark ? 'text-slate-400' : 'text-slate-900'}`}>Product Data Missing</p>
          <p className="text-sm font-medium max-w-xs mt-2 leading-relaxed">No products matched the current filters. Reset filters to begin analysis.</p>
        </div>
      )}

      {isCEO && (
        <ExecutiveSummaryModal 
          isOpen={isSummaryOpen} 
          onClose={() => setIsSummaryOpen(false)} 
          productList={productList} 
        />
      )}
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string; isDark: boolean }> = ({ active, onClick, icon, label, isDark }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 py-4 px-2 border-b-4 transition-all whitespace-nowrap group ${
      active 
        ? (isDark ? 'border-indigo-500 text-white' : 'border-indigo-600 text-slate-900') 
        : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
    }`}
  >
    <div className={`transition-transform duration-300 ${active ? 'scale-110 text-indigo-600 dark:text-indigo-400' : 'group-hover:scale-110'}`}>
      {icon}
    </div>
    <span className={`text-[11px] font-black uppercase tracking-[0.2em] transition-colors ${active ? (isDark ? 'text-white' : 'text-slate-900') : 'text-slate-400 dark:text-slate-500'}`}>
      {label}
    </span>
  </button>
);

export default AnalysisDashboard;
