
import React, { useState, useMemo } from 'react';
import { 
  Download, 
  ChevronLeft, 
  ChevronRight, 
  FileText, 
  Sparkles, 
  History, 
  CheckCircle2, 
  Calendar, 
  Zap,
  Lock,
  Palette,
  Layout,
  Share2,
  MoreHorizontal,
  Printer,
  ShieldCheck,
  FileBadge,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import { ProductData, MetricSnapshot, PnLBreakdown, AIInsight, ExportJob, AuditLog, ProfitLensSettings, ExchangeRates } from '../types';
import { convertValue, getCurrencySymbol } from '../services/currencyService';
import KPICard from './KPICard';
import PnLTable from './PnLTable';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

interface PresentationDeckProps {
  product: ProductData;
  snapshot: MetricSnapshot;
  pnlData: PnLBreakdown;
  aiInsight: AIInsight | null;
  settings: ProfitLensSettings;
  exchangeRates: ExchangeRates;
}

type ReportTheme = 'sterling' | 'dark' | 'classic';

const PresentationDeck: React.FC<PresentationDeckProps> = ({ product, snapshot, pnlData, aiInsight, settings, exchangeRates }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [exportQueue, setExportQueue] = useState<ExportJob[]>([]);
  const [reportTheme, setReportTheme] = useState<ReportTheme>('sterling');
  const [isExporting, setIsExporting] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const slides = [
    { id: 'summary', title: 'Executive Summary', description: 'Consolidated performance overview and key drivers.' },
    { id: 'pnl', title: 'P&L Architecture', description: 'Detailed breakdown of direct and operating margins.' },
    { id: 'strategy', title: 'AI Strategy & Yield', description: 'Machine learning derived pricing and cost optimizations.' },
    { id: 'compliance', title: 'Audit & Governance', description: 'Data provenance and reconciliation trail.' },
  ];

  const handleExport = (format: ExportJob['format']) => {
    setIsExporting(true);
    const newJob: ExportJob = {
      id: `job-${Date.now()}`,
      name: `${product.name} Strategic Board Pack`,
      format,
      status: 'queued',
      progress: 0,
      timestamp: Date.now()
    };
    setExportQueue([newJob, ...exportQueue]);

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 20) + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setIsExporting(false);
        setExportQueue(prev => prev.map(j => j.id === newJob.id ? { ...j, status: 'completed', progress: 100 } : j));
      } else {
        setExportQueue(prev => prev.map(j => j.id === newJob.id ? { ...j, status: 'processing', progress } : j));
      }
    }, 400);
  };

  const currentThemeStyles = useMemo(() => {
    switch (reportTheme) {
      case 'dark': return 'bg-slate-950 border-slate-800 text-white';
      case 'classic': return 'bg-white border-slate-200 text-slate-900';
      default: return 'bg-slate-900 border-slate-800 text-white';
    }
  }, [reportTheme]);

  const currency = settings.currency;
  const convert = (val: number) => convertValue(val, 'USD', currency, exchangeRates);
  const symbol = getCurrencySymbol(currency);

  const convertedPnL = useMemo(() => {
    if (!pnlData) return null;
    const recursiveConvert = (row: any): any => ({
      ...row,
      value: convert(row.value),
      children: row.children ? row.children.map(recursiveConvert) : undefined
    });
    return {
      ...pnlData,
      netRevenue: convert(pnlData.netRevenue),
      grossProfit: convert(pnlData.grossProfit),
      ebitda: convert(pnlData.ebitda),
      ebit: convert(pnlData.ebit),
      netProfit: convert(pnlData.netProfit),
      rows: pnlData.rows.map(recursiveConvert)
    };
  }, [pnlData, currency, exchangeRates]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      
      {/* Reporting Control Center */}
      <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm flex flex-col xl:flex-row justify-between items-start xl:items-center gap-8">
        <div className="flex items-center gap-5">
           <div className="w-14 h-14 bg-indigo-600 rounded-[20px] flex items-center justify-center text-white shadow-xl shadow-indigo-600/20">
              <FileBadge size={32} />
           </div>
           <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Board Reporting Suite</h2>
              <p className="text-sm text-slate-500 font-medium">Assembling executive artifacts for <span className="text-indigo-600 font-bold">{product.name}</span></p>
           </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
           <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
              <ThemeButton active={reportTheme === 'sterling'} onClick={() => setReportTheme('sterling')} label="Sterling" />
              <ThemeButton active={reportTheme === 'dark'} onClick={() => setReportTheme('dark')} label="Investor" />
              <ThemeButton active={reportTheme === 'classic'} onClick={() => setReportTheme('classic')} label="Print" />
           </div>
           <div className="h-8 w-px bg-slate-200 mx-2 hidden xl:block" />
           <Button variant="primary" onClick={() => handleExport('PDF')} loading={isExporting} icon={<Download size={18} />}>
              Generate Pack
           </Button>
           <button 
             onClick={() => setShowHistory(!showHistory)}
             className={`p-3 rounded-2xl transition-all border ${showHistory ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50'}`}
           >
              <History size={20} />
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 items-start">
        
        {/* Left Sidebar: Export Status & Logs */}
        <div className="space-y-6">
           {showHistory ? (
             <section className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm animate-in slide-in-from-left-4 duration-500">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Export Audit Log</h3>
                   <Badge color="slate" variant="outline">Enterprise</Badge>
                </div>
                <div className="space-y-3">
                   {exportQueue.length === 0 && <p className="text-[10px] text-slate-400 italic text-center py-8">No exports generated in this session.</p>}
                   {exportQueue.map(job => (
                     <div key={job.id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white transition-all group">
                        <div className="flex justify-between items-start mb-2">
                           <span className="text-[10px] font-black text-slate-900 truncate pr-4">{job.name}</span>
                           <Badge color={job.status === 'completed' ? 'emerald' : 'indigo'} variant="soft">{job.format}</Badge>
                        </div>
                        <div className="h-1 bg-slate-200 rounded-full overflow-hidden mb-3">
                           <div className={`h-full transition-all duration-300 ${job.status === 'completed' ? 'bg-emerald-500' : 'bg-indigo-600'}`} style={{ width: `${job.progress}%` }} />
                        </div>
                        <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase">
                           <span>{new Date(job.timestamp).toLocaleTimeString()}</span>
                           {job.status === 'completed' && <button className="text-indigo-600 hover:underline">Download Link</button>}
                        </div>
                     </div>
                   ))}
                </div>
             </section>
           ) : (
             <section className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Presentation Flow</h3>
                <div className="space-y-3">
                   {slides.map((slide, idx) => (
                     <button 
                       key={slide.id}
                       onClick={() => setCurrentSlide(idx)}
                       className={`w-full text-left p-5 rounded-[24px] border transition-all relative overflow-hidden group ${currentSlide === idx ? 'bg-white border-slate-900 shadow-xl ring-2 ring-slate-900/5' : 'bg-slate-50 border-slate-100 hover:bg-white opacity-70 hover:opacity-100'}`}
                     >
                        <div className="flex items-center gap-4 relative z-10">
                           <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-[11px] font-black ${currentSlide === idx ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-500'}`}>
                              0{idx + 1}
                           </div>
                           <div>
                              <h4 className="text-sm font-black text-slate-900">{slide.title}</h4>
                              <p className="text-[10px] text-slate-500 font-medium line-clamp-1">{slide.description}</p>
                           </div>
                        </div>
                        {currentSlide === idx && <div className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-600"><ChevronRight size={18} /></div>}
                     </button>
                   ))}
                </div>
             </section>
           )}

           <div className="bg-indigo-600 rounded-[32px] p-8 text-white shadow-2xl relative overflow-hidden group">
              <div className="relative z-10 space-y-4">
                 <div className="flex items-center gap-2">
                    <Zap className="text-indigo-200" size={18} />
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-100">Smart Assembly</span>
                 </div>
                 <h4 className="text-lg font-black leading-tight">One-Click Rapid Pack</h4>
                 <p className="text-xs text-indigo-100/70 leading-relaxed font-medium">Capture all dashboards, AI insights, and P&L ledgers into a single board-ready PDF automatically.</p>
                 <button onClick={() => handleExport('PDF')} className="w-full py-3 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-50 transition-all flex items-center justify-center gap-2">
                    Deploy Auto-Pack <ArrowRight size={14} />
                 </button>
              </div>
              <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
           </div>
        </div>

        {/* Main Presentation Stage */}
        <div className="xl:col-span-3 space-y-8">
           
           {/* Slide Canvas */}
           <div className={`${currentThemeStyles} rounded-[48px] shadow-2xl aspect-[16/10] flex flex-col relative overflow-hidden transition-all duration-700 border-[12px] group/slide`}>
              {/* Branding Overlays */}
              <div className="absolute top-12 right-12 z-20 flex items-center gap-3">
                 <div className={`px-4 py-2 rounded-xl border flex items-center gap-2 ${reportTheme === 'classic' ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'} backdrop-blur-md`}>
                    <ShieldCheck size={14} className="text-emerald-400" />
                    <span className={`text-[10px] font-black uppercase tracking-widest ${reportTheme === 'classic' ? 'text-slate-500' : 'text-slate-400'}`}>Financial Cluster Verified</span>
                 </div>
              </div>

              <div className="p-16 flex-1 flex flex-col relative z-10">
                 {/* Header Content */}
                 <div className={`mb-12 pb-12 border-b ${reportTheme === 'classic' ? 'border-slate-100' : 'border-white/5'}`}>
                    <div className="flex justify-between items-end">
                       <div>
                          <span className={`text-[10px] font-black uppercase tracking-[0.4em] mb-3 block ${reportTheme === 'classic' ? 'text-indigo-600' : 'text-indigo-400'}`}>Board Strategic Review</span>
                          <h2 className={`text-6xl font-black tracking-tighter ${reportTheme === 'classic' ? 'text-slate-900' : 'text-white'}`}>{slides[currentSlide].title}</h2>
                       </div>
                       <div className="text-right">
                          <p className={`text-xs font-bold uppercase tracking-widest ${reportTheme === 'classic' ? 'text-slate-400' : 'text-slate-500'}`}>{product.name}</p>
                          <p className={`text-[10px] font-medium mt-1 ${reportTheme === 'classic' ? 'text-slate-300' : 'text-slate-600'}`}>INTERNAL USE ONLY • {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                       </div>
                    </div>
                 </div>

                 {/* Slide Specific Content */}
                 <div className="flex-1 overflow-hidden">
                    {currentSlide === 0 && (
                       <div className="grid grid-cols-12 gap-10 h-full animate-in fade-in duration-700">
                          <div className="col-span-7 space-y-10">
                             <div className="grid grid-cols-2 gap-6">
                                <SummaryBlock label="Net Revenue" value={`${symbol}${convertedPnL?.netRevenue.toLocaleString()}`} trend="+12.4%" positive theme={reportTheme} />
                                <SummaryBlock label="Gross Margin" value={`${convertedPnL?.grossMargin.toFixed(1)}%`} trend="+2.1pt" positive theme={reportTheme} />
                                <SummaryBlock label="Net Profit" value={`${symbol}${convertedPnL?.netProfit.toLocaleString()}`} trend="-4.2%" positive={false} theme={reportTheme} />
                                <SummaryBlock label="Net Margin" value={`${convertedPnL?.netMargin.toFixed(1)}%`} trend="-1.8pt" positive={false} theme={reportTheme} />
                             </div>
                             <div className={`p-8 rounded-[32px] border ${reportTheme === 'classic' ? 'bg-indigo-50/30 border-indigo-100' : 'bg-white/5 border-white/10'}`}>
                                <h4 className={`text-[10px] font-black uppercase tracking-widest mb-4 flex items-center gap-2 ${reportTheme === 'classic' ? 'text-indigo-600' : 'text-indigo-400'}`}>
                                   <Sparkles size={16} /> Key Strategic Takeaways
                                </h4>
                                <ul className={`space-y-3 text-lg font-medium leading-relaxed ${reportTheme === 'classic' ? 'text-slate-700' : 'text-slate-200'}`}>
                                   <li className="flex gap-4"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2.5 shrink-0" /> Unit economics remain robust despite a 5% increase in direct material costs.</li>
                                   <li className="flex gap-4"><div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2.5 shrink-0" /> Marketing spend efficiency has peaked; reallocation to retention channels suggested.</li>
                                   <li className="flex gap-4"><div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2.5 shrink-0" /> Q3 Forecast indicates a break-even risk if volume drops below 1200 units.</li>
                                </ul>
                             </div>
                          </div>
                          <div className="col-span-5 h-full">
                             <div className={`h-full rounded-[32px] p-8 border ${reportTheme === 'classic' ? 'bg-slate-50 border-slate-100' : 'bg-white/2 border-white/5'}`}>
                                <h4 className={`text-[10px] font-black uppercase tracking-widest mb-10 ${reportTheme === 'classic' ? 'text-slate-400' : 'text-slate-500'}`}>Historical Variance Trend</h4>
                                <div className="h-[300px]">
                                   <ResponsiveContainer width="100%" height="100%">
                                      <AreaChart data={[
                                        {m: 'Oct', r: 90, p: 15}, {m: 'Nov', r: 110, p: 25}, {m: 'Dec', r: 145, p: 40}, 
                                        {m: 'Jan', r: 120, p: 20}, {m: 'Feb', r: 135, p: 30}, {m: 'Mar', r: (convertedPnL?.netRevenue || 0)/1000, p: (convertedPnL?.netProfit || 0)/1000}
                                      ]}>
                                         <defs>
                                            <linearGradient id="reportGrad" x1="0" y1="0" x2="0" y2="1">
                                               <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                                               <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                            </linearGradient>
                                         </defs>
                                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={reportTheme === 'classic' ? '#e2e8f0' : '#1e293b'} />
                                         <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 'bold'}} />
                                         <Area type="monotone" dataKey="r" stroke="#6366f1" strokeWidth={3} fill="url(#reportGrad)" />
                                         <Bar dataKey="p" fill="#10b981" radius={[4,4,0,0]} barSize={20} />
                                      </AreaChart>
                                   </ResponsiveContainer>
                                </div>
                             </div>
                          </div>
                       </div>
                    )}

                    {currentSlide === 1 && (
                       <div className="h-full overflow-y-auto pr-4 custom-scrollbar animate-in slide-in-from-right-8 duration-700">
                          {convertedPnL && <PnLTable data={convertedPnL} />}
                       </div>
                    )}

                    {currentSlide === 2 && (
                       <div className="grid grid-cols-2 gap-10 h-full animate-in zoom-in-95 duration-700">
                          <div className={`p-10 rounded-[40px] border flex flex-col justify-between ${reportTheme === 'classic' ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                             <div>
                                <Badge color="indigo" variant="solid">Optimization Case A</Badge>
                                <h3 className={`text-4xl font-black mt-4 ${reportTheme === 'classic' ? 'text-slate-900' : 'text-white'}`}>Volume Maximization</h3>
                                <p className={`mt-4 text-lg font-medium leading-relaxed ${reportTheme === 'classic' ? 'text-slate-500' : 'text-slate-400'}`}>By reducing unit price by 8%, we project a 22% volume lift, capturing market share and reducing wastage by 14%.</p>
                             </div>
                             <div className="flex gap-10">
                                <div>
                                   <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Impact on EBITDA</span>
                                   <span className="text-3xl font-black text-emerald-500">+{symbol}{convert(12400).toLocaleString()}</span>
                                </div>
                                <div>
                                   <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Elasticity Confidence</span>
                                   <span className="text-3xl font-black text-indigo-400">92%</span>
                                </div>
                             </div>
                          </div>
                          <div className={`p-10 rounded-[40px] border flex flex-col justify-between ${reportTheme === 'classic' ? 'bg-indigo-900 border-indigo-800' : 'bg-white/5 border-white/10'}`}>
                             <div className={reportTheme === 'classic' ? 'text-white' : ''}>
                                <Badge color="emerald" variant="solid">Optimization Case B</Badge>
                                <h3 className="text-4xl font-black mt-4">Margin Preservation</h3>
                                <p className="mt-4 text-lg font-medium leading-relaxed opacity-70">Slight price increase (+4%) to offset raw material inflation. Volume sensitivity is low in this SKU category.</p>
                             </div>
                             <div className="flex gap-10">
                                <div>
                                   <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-1">Impact on Net Margin</span>
                                   <span className="text-3xl font-black text-emerald-400">+3.4pt</span>
                                </div>
                                <div>
                                   <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-1">Risk Profile</span>
                                   <span className="text-3xl font-black text-amber-400">Moderate</span>
                                </div>
                             </div>
                          </div>
                       </div>
                    )}
                    
                    {currentSlide === 3 && (
                       <div className="flex flex-col items-center justify-center h-full text-center space-y-8 animate-in fade-in duration-1000">
                          <div className="w-32 h-32 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-500">
                             <ShieldCheck size={80} strokeWidth={1} />
                          </div>
                          <div className="space-y-2">
                             <h3 className={`text-4xl font-black ${reportTheme === 'classic' ? 'text-slate-900' : 'text-white'}`}>Verified Financial Snapshot</h3>
                             <p className={`text-xl font-medium ${reportTheme === 'classic' ? 'text-slate-500' : 'text-slate-400'}`}>Engine Version 1.0.0-stable | Snapshot ID: {Math.random().toString(36).substring(7).toUpperCase()}</p>
                          </div>
                          <div className={`max-w-2xl p-8 rounded-3xl border border-dashed ${reportTheme === 'classic' ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-white/5 border-white/20 text-slate-400'} italic font-medium leading-relaxed`}>
                             This report contains confidential financial data verified against corporate ERP records. Any variance between local simulation and system of record is logged in the immutable audit trail.
                          </div>
                       </div>
                    )}
                 </div>
              </div>

              {/* Footer Slide Metadata */}
              <div className={`p-12 border-t flex justify-between items-center relative z-10 ${reportTheme === 'classic' ? 'bg-slate-50 border-slate-100' : 'bg-white/2 border-white/5'}`}>
                 <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${reportTheme === 'classic' ? 'bg-indigo-600 text-white' : 'bg-white/10 text-white'}`}>PL</div>
                    <div>
                       <p className={`text-[10px] font-black uppercase tracking-widest ${reportTheme === 'classic' ? 'text-slate-900' : 'text-slate-400'}`}>ProfitLens Engine</p>
                       <p className={`text-[9px] font-bold ${reportTheme === 'classic' ? 'text-slate-400' : 'text-slate-600'}`}>Generated for Sterling Global Executive Board</p>
                    </div>
                 </div>
                 <div className={`text-[10px] font-black uppercase tracking-[0.2em] ${reportTheme === 'classic' ? 'text-slate-300' : 'text-slate-700'}`}>
                    Slide 0{currentSlide + 1} of 04
                 </div>
              </div>

              {/* Decorative Theme Elements */}
              {reportTheme !== 'classic' && (
                <div className="absolute -bottom-20 -left-20 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[160px] pointer-events-none" />
              )}
           </div>

           {/* Slide Navigation Overlay */}
           <div className="flex justify-center items-center gap-8 py-4">
              <button 
                onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
                className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-slate-900 hover:border-slate-900 transition-all disabled:opacity-30"
                disabled={currentSlide === 0}
              >
                 <ChevronLeft size={24} />
              </button>
              <div className="flex gap-2">
                 {slides.map((_, i) => (
                   <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${currentSlide === i ? 'w-12 bg-slate-900' : 'w-3 bg-slate-200'}`} />
                 ))}
              </div>
              <button 
                onClick={() => setCurrentSlide(prev => Math.min(slides.length - 1, prev + 1))}
                className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-slate-900 hover:border-slate-900 transition-all disabled:opacity-30"
                disabled={currentSlide === slides.length - 1}
              >
                 <ChevronRight size={24} />
              </button>
           </div>

        </div>
      </div>
    </div>
  );
};

const ThemeButton: React.FC<{ active: boolean; onClick: () => void; label: string }> = ({ active, onClick, label }) => (
  <button 
    onClick={onClick}
    className={`px-5 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${active ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
  >
    {label}
  </button>
);

const SummaryBlock: React.FC<{ label: string; value: string; trend: string; positive: boolean; theme: ReportTheme }> = ({ label, value, trend, positive, theme }) => (
  <div className={`p-6 rounded-3xl border flex flex-col justify-between ${theme === 'classic' ? 'bg-white border-slate-100 shadow-sm' : 'bg-white/5 border-white/10'}`}>
     <span className={`text-[10px] font-black uppercase tracking-widest ${theme === 'classic' ? 'text-slate-400' : 'text-slate-500'}`}>{label}</span>
     <div className="flex items-baseline justify-between mt-4">
        <span className={`text-4xl font-black tracking-tighter ${theme === 'classic' ? 'text-slate-900' : 'text-white'}`}>{value}</span>
        <div className={`flex items-center gap-1 text-xs font-black ${positive ? 'text-emerald-500' : 'text-rose-500'}`}>
           <TrendingUp size={14} className={positive ? '' : 'rotate-180'} />
           {trend}
        </div>
     </div>
  </div>
);

export default PresentationDeck;
