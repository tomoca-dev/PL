
import React, { useState } from 'react';
import { 
  FileBarChart, 
  FileText, 
  Download, 
  Printer, 
  ArrowRight, 
  Database, 
  CheckCircle2, 
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  CreditCard,
  Building
} from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

type ReportType = 'pnl' | 'ar' | 'ap' | 'trial_balance';

const ReportsCenter: React.FC = () => {
  const [activeReport, setActiveReport] = useState<ReportType>('pnl');
  const isDark = document.body.parentElement?.classList.contains('dark') || false;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      
      {/* Header */}
      <div className={`p-8 rounded-[40px] border flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 transition-colors ${
        isDark ? 'bg-[#0a0b14] border-white/5 text-white' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-6">
           <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center shadow-xl transition-colors ${
             isDark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white'
           }`}>
              <FileBarChart size={32} />
           </div>
           <div>
              <h2 className="text-3xl font-black tracking-tighter uppercase">Institutional Reports</h2>
              <p className="text-sm text-slate-500 font-medium">Verified financial statements and exportable ledger artifacts.</p>
           </div>
        </div>

        <div className="flex gap-3">
           <Button variant="outline" size="sm" icon={<Printer size={16} />}>Print Statement</Button>
           <Button variant="primary" size="sm" icon={<Download size={16} />}>Batch Export</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
         
         {/* Sidebar: Report Selection */}
         <div className="space-y-3">
            <ReportTab active={activeReport === 'pnl'} onClick={() => setActiveReport('pnl')} label="P&L Statement" icon={<FileText size={18} />} isDark={isDark} />
            <ReportTab active={activeReport === 'ar'} onClick={() => setActiveReport('ar')} label="Accounts Receivable" icon={<TrendingUp size={18} />} isDark={isDark} />
            <ReportTab active={activeReport === 'ap'} onClick={() => setActiveReport('ap')} label="Accounts Payable" icon={<CreditCard size={18} />} isDark={isDark} />
            <ReportTab active={activeReport === 'trial_balance'} onClick={() => setActiveReport('trial_balance')} label="Trial Balance" icon={<Building size={18} />} isDark={isDark} />
            
            <div className={`p-6 rounded-[32px] border mt-8 ${isDark ? 'bg-indigo-950/20 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'}`}>
               <div className="flex items-center gap-2 mb-4">
                  <Database size={16} className="text-indigo-600" />
                  <span className="text-[10px] font-black uppercase text-indigo-900">Direct Connect</span>
               </div>
               <p className="text-[11px] font-bold text-indigo-700/80 leading-relaxed">
                 Sage 50 (Peachtree) templates are ready for batch transmission.
               </p>
               <button className="text-[10px] font-black text-indigo-600 uppercase mt-4 hover:underline flex items-center gap-1">
                 Setup ERP Link <ExternalLink size={10} />
               </button>
            </div>
         </div>

         {/* Main: Report Preview */}
         <div className="xl:col-span-3">
            <div className={`rounded-[48px] border shadow-xl overflow-hidden ${
              isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'
            }`}>
               <div className="p-8 border-b border-current/10 bg-slate-50/50 dark:bg-white/2 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                     <ShieldCheck size={24} className="text-emerald-500" />
                     <div>
                        <h3 className="text-lg font-black uppercase tracking-tight">{activeReport === 'pnl' ? 'Income Statement (P&L)' : activeReport === 'ar' ? 'A/R Ledger' : activeReport === 'ap' ? 'A/P Ledger' : 'Institutional Trial Balance'}</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Snapshot Date: {new Date().toLocaleDateString()} • Verified Engine v1.2</p>
                     </div>
                  </div>
                  <Badge color="emerald">Audited</Badge>
               </div>
               
               <div className="p-10 min-h-[500px] flex flex-col items-center justify-center text-center space-y-6">
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-4 ${isDark ? 'bg-white/5' : 'bg-slate-50'}`}>
                     <FileText size={48} className="text-slate-300" />
                  </div>
                  <div className="space-y-2">
                     <h4 className="text-xl font-black tracking-tight text-slate-900 dark:text-white">Previewing Large Ledger</h4>
                     <p className="text-sm text-slate-500 font-medium max-w-sm mx-auto">
                        This institutional document contains sensitive financial drivers. Download the full PDF or Excel pack for complete line-item visibility.
                     </p>
                  </div>
                  <div className="flex gap-4">
                     <Button variant="outline" size="sm" icon={<Download size={16} />}>Export PDF</Button>
                     <Button variant="primary" size="sm" className="bg-brand-gold hover:bg-brand-amber text-slate-900 border-none" icon={<Download size={16} />}>Sage 50 Template</Button>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

const ReportTab: React.FC<{ active: boolean; onClick: () => void; label: string; icon: React.ReactNode; isDark: boolean }> = ({ active, onClick, label, icon, isDark }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 p-5 rounded-[24px] border transition-all ${
      active 
        ? (isDark ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-900 text-white shadow-lg') 
        : (isDark ? 'bg-white/2 border-white/5 text-slate-500 hover:bg-white/5' : 'bg-slate-50 border-slate-100 text-slate-400 hover:bg-white')
    }`}
  >
    <div className={`p-2 rounded-xl ${active ? 'bg-white/10' : ''}`}>{icon}</div>
    <span className={`text-xs font-black uppercase tracking-widest`}>{label}</span>
  </button>
);

export default ReportsCenter;
