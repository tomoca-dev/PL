
import React, { useState } from 'react';
import { 
  Sparkles, 
  X, 
  Plus, 
  ChevronDown, 
  Clock, 
  User, 
  Mic, 
  Send,
  ArrowRight,
  TrendingUp,
  LayoutGrid
} from 'lucide-react';
import { ProductData } from '../types';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

interface FuseAISidebarProps {
  product: ProductData;
}

const FuseAISidebar: React.FC<FuseAISidebarProps> = ({ product }) => {
  const [isOpen, setIsOpen] = useState(true);

  if (!isOpen) return (
    <button 
      onClick={() => setIsOpen(true)}
      className="fixed right-6 bottom-6 w-14 h-14 bg-indigo-600 rounded-2xl shadow-2xl flex items-center justify-center text-white hover:scale-110 transition-all z-50"
    >
      <Sparkles size={24} />
    </button>
  );

  return (
    <div className="w-[380px] h-full flex flex-col glass-panel ml-6 rounded-l-3xl border-l border-white/10 shadow-[-20px_0_40px_rgba(0,0,0,0.4)] animate-in slide-in-from-right duration-500 overflow-hidden relative">
      {/* Header */}
      <div className="p-6 flex items-center justify-between border-b border-white/5 bg-white/2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Sparkles size={18} className="text-white fill-white" />
          </div>
          <span className="font-bold text-lg tracking-tight text-white">Fuse AI</span>
          <div className="flex bg-slate-800/50 p-0.5 rounded-lg ml-2">
             <button className="px-1.5 py-0.5 text-slate-400"><LayoutGrid size={12} /></button>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-1.5 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all"><Plus size={18} /></button>
          <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all"><X size={18} /></button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
        {/* Chat History Snippet */}
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold border border-white/10">RR</div>
            <div className="flex-1 text-sm text-slate-300 leading-relaxed italic opacity-80">
              Readability, deeper insights, and enhanced user experience for the {product.name} dashboard...
            </div>
          </div>
          <div className="p-4 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl space-y-3">
             <div className="flex justify-between items-start">
               <span className="text-xs font-bold text-indigo-400">Demographics: The 65% male skew</span>
               <Clock size={12} className="text-slate-600" />
             </div>
             <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase text-white">Summary</span>
                <ChevronDown size={14} className="text-slate-500" />
             </div>
          </div>
        </div>

        {/* Deep Analysis Visual Card */}
        <div className="bg-slate-900/50 border border-white/10 rounded-2xl overflow-hidden shadow-xl">
           <div className="p-4 border-b border-white/5 flex justify-between items-center">
             <span className="text-xs font-bold text-white">Complex Analytical Shifts</span>
             <button className="text-slate-500 hover:text-white"><X size={14} /></button>
           </div>
           <div className="p-5 space-y-4">
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Modify the margin drivers or adjust its visualization settings to see predictive growth across Q3.
              </p>
              
              <div className="bg-slate-950/80 rounded-xl p-4 border border-white/5">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 text-center">Variance and Sensitivity</h4>
                <div className="space-y-2">
                   <MiniHeatRow label="Materials" data={[1,0,1,1,0]} />
                   <MiniHeatRow label="Labor" data={[0,1,0,0,1]} />
                   <MiniHeatRow label="Logistics" data={[1,1,1,0,1]} />
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                 <p className="text-[10px] text-slate-500 italic">Switch to a waterfall chart to visualize the 5.4% margin compression over time.</p>
                 <button className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                    Generate Analysis
                 </button>
              </div>
           </div>
           <div className="px-4 py-2 bg-slate-800/40 flex justify-between items-center">
              <div className="flex gap-2">
                <span className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-[10px] font-bold">1</span>
                <span className="w-6 h-6 rounded-lg bg-slate-700 flex items-center justify-center text-[10px] font-bold">2</span>
                <span className="w-6 h-6 rounded-lg bg-slate-700 flex items-center justify-center text-[10px] font-bold">3</span>
              </div>
              <ArrowRight size={14} className="text-slate-500" />
           </div>
        </div>

        {/* AI Disclaimer */}
        <div className="px-4 py-3 bg-white/2 border border-white/5 rounded-xl">
           <p className="text-[10px] text-slate-500 leading-relaxed text-center">
            ProfitLens AI can make mistakes. Please double-check critical financial responses.
           </p>
        </div>
      </div>

      {/* Input Area */}
      <div className="p-6 bg-slate-900/60 backdrop-blur-xl border-t border-white/5 space-y-4">
        <div className="space-y-2">
           <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Suggested prompts</span>
           <div className="flex flex-wrap gap-2">
              <PromptBadge label="Recommended Charts" />
              <PromptBadge label="Net Margin Sensitivity" />
              <div className="px-2 py-1 border border-white/5 bg-slate-800/50 rounded-lg text-[10px] font-bold text-slate-400">+3</div>
           </div>
        </div>

        <div className="relative group">
           <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
              <Sparkles size={16} />
           </div>
           <input 
              type="text" 
              placeholder="Ask a strategic question..."
              className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-10 pr-24 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all"
           />
           <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-3">
              <button className="text-slate-500 hover:text-white transition-colors"><Mic size={18} /></button>
              <div className="h-6 w-px bg-white/10" />
              <button className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white hover:bg-indigo-500 transition-all">
                 <Send size={14} />
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

const PromptBadge: React.FC<{ label: string }> = ({ label }) => (
  <div className="px-3 py-1.5 border border-white/10 bg-white/2 rounded-xl text-[10px] font-bold text-white hover:bg-white/5 cursor-pointer transition-all">
    {label}
  </div>
);

const MiniHeatRow: React.FC<{ label: string; data: number[] }> = ({ label, data }) => (
  <div className="flex items-center gap-3">
    <span className="text-[8px] font-bold text-slate-500 w-16">{label}</span>
    <div className="flex-1 flex gap-1">
      {data.map((d, i) => (
        <div key={i} className={`h-4 flex-1 rounded-sm ${d === 1 ? 'bg-indigo-500' : 'bg-slate-800'}`} style={{ opacity: 0.3 + (i * 0.15) }} />
      ))}
    </div>
  </div>
);

export default FuseAISidebar;
