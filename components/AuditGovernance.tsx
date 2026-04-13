
import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, 
  History, 
  User, 
  Calendar, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Clock,
  ArrowRight,
  Upload,
  Paperclip,
  Search,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  FileCheck,
  AlertCircle,
  ShieldAlert,
  Key
} from 'lucide-react';
import { ProductData, MetricSnapshot, AuditLog, Scenario } from '../types';

interface AuditGovernanceProps {
  product: ProductData;
}

const AuditGovernance: React.FC<AuditGovernanceProps> = ({ product }) => {
  const [activeScenarios, setActiveScenarios] = useState<Scenario[]>([
    {
      id: 's-1',
      name: 'Optimistic FY24',
      description: 'Based on projected lower shipping costs.',
      type: 'Optimistic',
      snapshot: product.metrics.monthly[0],
      createdAt: Date.now() - 172800000,
      status: 'draft',
      author: 'System' // Added missing required property
    },
    {
      id: 's-2',
      name: 'Q3 Conservative',
      description: 'Factoring in potential supply chain disruption.',
      type: 'Conservative',
      snapshot: product.metrics.monthly[0],
      createdAt: Date.now() - 345600000,
      status: 'draft',
      author: 'System' // Added missing required property
    }
  ]);

  const [narrative, setNarrative] = useState(
    "Standard operational assumptions applied. Raw material costs are based on Q4 supplier contracts. Marketing budget includes a 15% buffer for seasonal spikes in CAC."
  );

  const [evidence, setEvidence] = useState([
    { name: 'Supplier_Contract_2024.pdf', size: '2.4 MB', date: '2024-03-12' },
    { name: 'Marketing_Budget_v2.xlsx', size: '1.1 MB', date: '2024-03-15' }
  ]);

  const handleApproval = (id: string, approve: boolean) => {
    setActiveScenarios(prev => prev.map(s => 
      s.id === id ? { ...s, status: approve ? 'approved' : 'draft' } : s
    ));
  };

  const logs = useMemo((): AuditLog[] => [
    {
      id: 'log-1',
      timestamp: Date.now() - 3600000,
      user: 'John Doe',
      action: 'Driver Update: Price Elasticity',
      productName: product.name,
      changeDetails: [
        { field: 'Selling Price', before: 150, after: 155 },
        { field: 'Units Sold', before: 320, after: 310 }
      ],
      category: 'Data'
    },
    {
      id: 'log-sec-1',
      timestamp: Date.now() - 7200000,
      user: 'System Worker',
      action: 'Security Policy Applied: TLS 1.3 enforced',
      productName: 'Global',
      changeDetails: [],
      category: 'Security'
    },
    {
      id: 'log-2',
      timestamp: Date.now() - 14400000,
      user: 'Sarah Miller',
      action: 'Cost Re-allocation',
      productName: product.name,
      changeDetails: [
        { field: 'Rent Allocation', before: 1000, after: 1200 },
        { field: 'Staff Allocation', before: 3000, after: 2800 }
      ],
      category: 'Data'
    }
  ], [product]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Governance Hero Header */}
      <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl">
         <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <ShieldCheck className="text-white" size={24} />
               </div>
               <h2 className="text-2xl font-black tracking-tight uppercase">Audit & Governance</h2>
            </div>
            <p className="text-slate-400 text-sm max-w-md leading-relaxed">
              Maintain data integrity with immutable audit trails, version control, and formal approval workflows for the <span className="text-white font-bold">{product.name}</span> portfolio.
            </p>
         </div>
         <div className="relative z-10 flex gap-4">
            <StatsMiniCard label="Trust Score" value="98%" color="emerald" />
            <StatsMiniCard label="Versions" value="12" color="indigo" />
            <StatsMiniCard label="Flags" value="0" color="rose" />
         </div>
         <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 blur-[120px] rounded-full -mr-48 -mt-48" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
         
         <div className="xl:col-span-2 space-y-8">
            
            {/* Audit Logs Section */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
               <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                     <History size={14} className="text-slate-400" /> Immutable Audit Trail
                  </h3>
                  <div className="flex items-center gap-2">
                    <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline px-3 py-1 rounded bg-indigo-50">Export Log</button>
                  </div>
               </div>
               <div className="divide-y divide-slate-100">
                  {logs.map(log => (
                    <div key={log.id} className="p-6 hover:bg-slate-50/50 transition-all">
                       <div className="flex justify-between items-start mb-4">
                          <div className="flex gap-4">
                             <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${log.category === 'Security' ? 'bg-indigo-50 text-indigo-500 border-indigo-100' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                                {log.category === 'Security' ? <ShieldAlert size={18} /> : <User size={18} />}
                             </div>
                             <div>
                                <h4 className="text-sm font-bold text-slate-900">{log.action}</h4>
                                <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                                   <span className="text-slate-600">{log.user}</span>
                                   <div className="w-1 h-1 rounded-full bg-slate-300" />
                                   <span className="flex items-center gap-1"><Clock size={10} /> {new Date(log.timestamp).toLocaleString()}</span>
                                </div>
                             </div>
                          </div>
                          <div className={`px-3 py-1 rounded text-[9px] font-black uppercase tracking-tighter ${log.category === 'Security' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                            {log.category || 'Data'}
                          </div>
                       </div>
                       {log.changeDetails.length > 0 && (
                          <div className="ml-14 space-y-2">
                            {log.changeDetails.map((detail, idx) => (
                               <div key={idx} className="flex items-center gap-3 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100 w-fit">
                                  <span className="font-bold text-slate-500 min-w-[100px]">{detail.field}</span>
                                  <div className="flex items-center gap-2">
                                    <span className="text-rose-500 line-through bg-rose-50 px-1.5 py-0.5 rounded opacity-60">${detail.before.toLocaleString()}</span>
                                    <ArrowRight size={12} className="text-slate-300" />
                                    <span className="text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">${detail.after.toLocaleString()}</span>
                                  </div>
                               </div>
                            ))}
                          </div>
                       )}
                    </div>
                  ))}
               </div>
            </section>

            {/* Narrative Context Section */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
               <div className="flex justify-between items-center">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                     <MessageSquare size={14} className="text-slate-400" /> Narrative & Strategic Context
                  </h3>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Last Updated: 2h ago</span>
               </div>
               <div className="space-y-4">
                  <div className="relative">
                    <textarea 
                       value={narrative}
                       onChange={(e) => setNarrative(e.target.value)}
                       className="w-full h-32 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/5 leading-relaxed text-slate-700"
                       placeholder="Enter narrative assumptions..."
                    />
                    <div className="absolute bottom-3 right-3 text-[10px] font-bold text-slate-300">
                      {narrative.length} characters
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Supporting Evidence</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {evidence.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 group hover:border-indigo-300 transition-all">
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div className="p-2 bg-white rounded-lg border border-slate-100 text-indigo-500">
                              <Paperclip size={14} />
                            </div>
                            <div className="truncate">
                              <p className="text-xs font-bold text-slate-700 truncate">{file.name}</p>
                              <p className="text-[9px] text-slate-400">{file.size} • {file.date}</p>
                            </div>
                          </div>
                          <button className="p-1.5 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all">
                            <XCircle size={14} />
                          </button>
                        </div>
                      ))}
                      <button className="border-2 border-dashed border-slate-100 rounded-xl p-3 flex items-center justify-center gap-2 text-slate-400 hover:border-indigo-200 hover:text-indigo-500 transition-all">
                        <Upload size={14} />
                        <span className="text-xs font-bold">Attach Evidence</span>
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex justify-end pt-2">
                     <button className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-lg hover:bg-slate-800 transition-all">Update Product Narrative</button>
                  </div>
               </div>
            </section>
         </div>

         {/* Sidebar Governance */}
         <div className="space-y-8">
            
            {/* Approval Workflow */}
            <section className="space-y-4">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2 flex items-center justify-between">
                  <span>Approval Workflows</span>
                  <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-[9px]">{activeScenarios.length} Pending</span>
               </h3>
               <div className="space-y-4">
                  {activeScenarios.map(s => (
                     <div key={s.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 relative overflow-hidden">
                        {s.status === 'approved' && (
                          <div className="absolute top-0 right-0 p-2">
                            <CheckCircle2 className="text-emerald-500" size={16} />
                          </div>
                        )}
                        <div className="flex justify-between items-start">
                           <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${s.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                              {s.status === 'approved' ? 'Approved' : 'Pending Review'}
                           </div>
                           <span className="text-[10px] font-bold text-slate-400">{new Date(s.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div>
                           <h4 className="text-sm font-bold text-slate-900">{s.name}</h4>
                           <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{s.description}</p>
                        </div>
                        <div className="pt-4 border-t border-slate-100 flex gap-2">
                           {s.status !== 'approved' ? (
                             <>
                               <button 
                                 onClick={() => handleApproval(s.id, true)}
                                 className="flex-1 py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 flex items-center justify-center gap-1.5 transition-all"
                               >
                                  <CheckCircle2 size={12} /> Approve
                               </button>
                               <button 
                                 onClick={() => handleApproval(s.id, false)}
                                 className="px-4 py-2 border border-slate-200 text-slate-400 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 flex items-center justify-center gap-1.5 transition-all"
                               >
                                  <XCircle size={12} />
                               </button>
                             </>
                           ) : (
                             <button className="w-full py-2 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-default">
                                <FileCheck size={12} /> Published to Dashboard
                             </button>
                           )}
                        </div>
                     </div>
                  ))}
               </div>
            </section>

            {/* Version History Timeline */}
            <section className="space-y-4">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Snapshot Timeline</h3>
              <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
                <TimelineItem title="Current State" date="Today" active user="JD" />
                <TimelineItem title="Post-Advisory Adjustment" date="Mar 14, 2024" user="JD" />
                <TimelineItem title="Quarterly Batch Import" date="Mar 01, 2024" user="SM" />
                <TimelineItem title="FY24 Initial Plan" date="Jan 05, 2024" user="FinanceBot" />
              </div>
            </section>

            {/* Governance Badge */}
            <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-indigo-600/20 relative overflow-hidden">
               <div className="relative z-10">
                 <div className="flex items-center gap-2 mb-4">
                    <ShieldCheck size={18} className="text-indigo-300" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-200">System Integrity</span>
                 </div>
                 <div className="text-3xl font-black mb-1 tracking-tighter">TIER 1</div>
                 <p className="text-[11px] text-indigo-100 opacity-80 leading-relaxed font-medium">All financial data points are verified. Deterministic Engine calculation audit: <span className="text-white font-bold">PASSED</span>.</p>
               </div>
               <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/5 rounded-full blur-xl" />
            </div>
         </div>
      </div>
    </div>
  );
};

const StatsMiniCard: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => (
  <div className="px-5 py-3 bg-white/5 border border-white/10 rounded-2xl text-center min-w-[100px] backdrop-blur-sm">
     <span className="block text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">{label}</span>
     <span className={`text-xl font-black text-${color}-400 tracking-tighter`}>{value}</span>
  </div>
);

const TimelineItem: React.FC<{ title: string; date: string; active?: boolean; user: string }> = ({ title, date, active, user }) => (
  <div className="relative">
    <div className={`absolute -left-[23px] w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm transition-all ${active ? 'bg-indigo-600 ring-4 ring-indigo-50' : 'bg-slate-300'}`} />
    <div>
      <h5 className={`text-xs font-bold leading-none ${active ? 'text-slate-900' : 'text-slate-500'}`}>{title}</h5>
      <div className="flex items-center gap-2 mt-1.5">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{date}</span>
        <span className="text-[10px] font-black text-slate-300">BY {user}</span>
      </div>
    </div>
  </div>
);

export default AuditGovernance;
