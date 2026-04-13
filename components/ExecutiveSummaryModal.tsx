
import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Crown, 
  Download, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ShieldCheck, 
  Printer,
  ChevronRight,
  TrendingDown,
  BarChart3,
  Calendar,
  FileText
} from 'lucide-react';
import { ProductData, ExecutiveSummary } from '../types';
import { generateExecutiveBriefing } from '../services/gemini';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Logo from './Logo';

interface ExecutiveSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  productList: ProductData[];
}

const ExecutiveSummaryModal: React.FC<ExecutiveSummaryModalProps> = ({ isOpen, onClose, productList }) => {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<ExecutiveSummary | null>(null);

  const fetchBriefing = async () => {
    setLoading(true);
    try {
      const data = await generateExecutiveBriefing(productList);
      setSummary(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchBriefing();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[200] bg-slate-950/80 backdrop-blur-xl flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
      <div className="bg-white rounded-[48px] shadow-2xl w-full max-w-5xl h-full flex flex-col overflow-hidden animate-in zoom-in-95 duration-500 border border-white/20 print:m-0 print:rounded-none print:shadow-none print:border-none">
        
        {/* Document Header (Non-Print only for actions) */}
        <div className="bg-slate-900 p-8 text-white flex justify-between items-center relative print:hidden">
          <div className="flex items-center gap-4">
             <Logo size="sm" />
             <div>
                <h2 className="text-xl font-black tracking-tight uppercase">Executive Intelligence Briefing</h2>
                <p className="text-brand-gold text-[10px] font-bold uppercase tracking-[0.2em]">Confidential • Official Strategic Journal</p>
             </div>
          </div>
          <div className="flex items-center gap-4">
             <button 
               onClick={handlePrint}
               className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all text-brand-gold"
               title="Export as PDF (Print)"
             >
                <Printer size={20} />
             </button>
             <button onClick={onClose} className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all">
                <X size={20} />
             </button>
          </div>
          <div className="absolute -bottom-8 -right-8 w-48 h-48 bg-brand-gold/10 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* Briefing Canvas */}
        <div className="flex-1 overflow-y-auto p-12 bg-slate-50 print:bg-white print:p-0">
           {loading ? (
             <div className="h-full flex flex-col items-center justify-center space-y-8">
                <div className="relative">
                   <div className="w-24 h-24 rounded-full border-4 border-slate-100 border-t-brand-gold animate-spin" />
                   <div className="absolute inset-0 flex items-center justify-center">
                      <Logo size="sm" className="animate-pulse" />
                   </div>
                </div>
                <div className="text-center space-y-2">
                   <h3 className="text-xl font-black uppercase tracking-[0.4em] text-slate-900">Synthesizing Briefing</h3>
                   <p className="text-sm text-slate-400 font-medium uppercase tracking-widest italic">Aggregating portfolio velocity and predictive risk metrics...</p>
                </div>
             </div>
           ) : summary && (
             <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 print:max-w-none">
                
                {/* Briefing Identity */}
                <div className="flex justify-between items-end border-b-4 border-brand-gold pb-8">
                   <div className="space-y-4">
                      <Logo size="md" />
                      <h1 className="text-5xl font-black text-slate-900 tracking-tighter leading-tight">{summary.headline}</h1>
                      <div className="flex items-center gap-6">
                         <div className="flex items-center gap-2">
                            <Calendar size={14} className="text-slate-400" />
                            <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Report Date: {summary.generatedDate}</span>
                         </div>
                         <div className="flex items-center gap-2 text-brand-gold">
                            <ShieldCheck size={14} />
                            <span className="text-[10px] font-black uppercase tracking-widest">Enterprise Verified</span>
                         </div>
                      </div>
                   </div>
                   <div className="text-right hidden sm:block print:block">
                      <p className="text-sm font-black text-slate-900 uppercase tracking-tighter">ProfitLens<span className="text-brand-gold">.</span> v2.0</p>
                      <p className="text-[10px] font-bold text-slate-400">Briefing ID: BRIEF-{Date.now().toString(36).toUpperCase()}</p>
                   </div>
                </div>

                {/* Main Content Sections */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 print:grid-cols-2">
                   
                   <div className="space-y-4">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-brand-gold flex items-center gap-2">
                         <TrendingUp size={16} /> Revenue & Growth Velocity
                      </h4>
                      <p className="text-lg font-medium leading-relaxed text-slate-700">{summary.revenueSummary}</p>
                   </div>

                   <div className="space-y-4">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-brand-gold flex items-center gap-2">
                         <BarChart3 size={16} /> Expense & Efficiency Audit
                      </h4>
                      <p className="text-lg font-medium leading-relaxed text-slate-700">{summary.expenseInsights}</p>
                   </div>

                   <div className="col-span-full bg-slate-950 rounded-[32px] p-10 text-white relative overflow-hidden print:bg-white print:text-slate-900 print:border-2 print:border-slate-100">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-brand-gold mb-6 flex items-center gap-2">
                         <Crown size={16} /> Portfolio Highlights
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative z-10">
                         <div className="space-y-2">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Top Performer</span>
                            <p className="text-2xl font-black text-white print:text-slate-900">{summary.productPerformance.topPerformer}</p>
                         </div>
                         <div className="space-y-2">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Critical Target</span>
                            <p className="text-2xl font-black text-rose-400">{summary.productPerformance.underperformer}</p>
                         </div>
                         <div className="space-y-2">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Strategic Assessment</span>
                            <p className="text-sm font-medium opacity-80 leading-relaxed italic">"{summary.productPerformance.analysis}"</p>
                         </div>
                      </div>
                      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-gold/10 blur-3xl rounded-full print:hidden" />
                   </div>

                   <div className="space-y-6">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-rose-600 flex items-center gap-2">
                         <AlertCircle size={16} /> Operational Risk Alerts
                      </h4>
                      <div className="space-y-3">
                         {summary.riskAlerts.map((risk, i) => (
                           <div key={i} className="flex gap-4 p-4 bg-white border border-slate-200 rounded-2xl shadow-sm print:shadow-none">
                              <div className="w-8 h-8 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600 shrink-0 font-black text-xs">
                                 {i + 1}
                              </div>
                              <p className="text-sm font-bold text-slate-800 leading-tight">{risk}</p>
                           </div>
                         ))}
                      </div>
                   </div>

                   <div className="space-y-6">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-brand-gold flex items-center gap-2">
                         <ShieldCheck size={16} /> Strategic Outlook
                      </h4>
                      <div className="p-6 bg-slate-50 border-l-4 border-brand-gold rounded-r-3xl print:bg-white print:border-slate-100">
                         <p className="text-lg font-medium text-slate-800 leading-relaxed italic">
                            "{summary.strategicOutlook}"
                         </p>
                      </div>
                   </div>

                </div>

                {/* Footer Legal/Privacy */}
                <div className="pt-12 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left print:border-slate-100">
                   <div className="space-y-1">
                      <Logo size="sm" className="mb-2 grayscale" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ProfitLens Intelligence Network</p>
                      <p className="text-[9px] text-slate-400 leading-none italic">Verified via Gemini 3.0 Pro Forecasting Node</p>
                   </div>
                   <div className="flex gap-8">
                      <div className="text-center">
                         <span className="block text-[8px] font-black text-slate-400 uppercase mb-1">Authorization</span>
                         <span className="text-[10px] font-bold text-slate-900 uppercase">Owner Only</span>
                      </div>
                      <div className="text-center">
                         <span className="block text-[8px] font-black text-slate-400 uppercase mb-1">Security Tier</span>
                         <span className="text-[10px] font-bold text-slate-900 uppercase">Restricted</span>
                      </div>
                   </div>
                </div>

             </div>
           )}
        </div>

        {/* Action Bar (Non-Print) */}
        {!loading && (
          <div className="bg-white border-t border-slate-100 p-8 flex justify-center gap-4 print:hidden">
             <Button variant="outline" size="md" className="rounded-2xl px-10" onClick={onClose}>Archive Briefing</Button>
             <Button variant="primary" size="md" className="rounded-2xl px-10 bg-brand-gold hover:bg-brand-amber border-none text-slate-900" icon={<Download size={18} />} onClick={handlePrint}>Commit to PDF</Button>
          </div>
        )}

      </div>
    </div>
  );
};

export default ExecutiveSummaryModal;
