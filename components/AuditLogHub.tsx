
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  History, 
  User, 
  Package, 
  ShieldCheck, 
  ChevronDown, 
  ChevronUp, 
  ArrowRight, 
  Clock, 
  Globe, 
  Activity, 
  Lock, 
  AlertCircle,
  Key,
  ExternalLink,
  FilterX,
  FileText,
  Terminal,
  Database
} from 'lucide-react';
import { AuditLog, AuditLogCategory } from '../types';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

const MOCK_LOGS: AuditLog[] = [
  {
    id: 'ev-9921',
    timestamp: Date.now() - 1200000,
    user: 'Arthur Sterling',
    action: 'Manual Price Override',
    productName: 'Artisan Roasted Coffee',
    category: 'Data',
    changeDetails: [{ field: 'sellingPrice', before: 22.00, after: 24.50 }],
    metadata: { ip: '192.168.1.1', browser: 'Chrome 122.0', sessionId: 'sess_9921_ax' }
  },
  {
    id: 'ev-9922',
    timestamp: Date.now() - 3600000,
    user: 'Sarah Miller',
    action: 'New API Connector Configured',
    productName: 'Oracle NetSuite',
    category: 'Access',
    changeDetails: [{ field: 'auth_type', before: 'None', after: 'OAuth 2.0' }],
    metadata: { ip: '10.0.0.42', browser: 'Safari 17.1', sessionId: 'sess_1120_bq' }
  },
  {
    id: 'ev-9923',
    timestamp: Date.now() - 14400000,
    user: 'John Doe',
    action: 'Security Policy Update',
    productName: 'Global Organization',
    category: 'Security',
    changeDetails: [{ field: 'enforce_mfa', before: false, after: true }],
    metadata: { ip: '172.16.2.8', browser: 'Edge 121.0', sessionId: 'sess_4401_zc' }
  },
  {
    id: 'ev-9924',
    timestamp: Date.now() - 86400000,
    user: 'Mike Chen',
    action: 'Baseline Scenario Published',
    productName: 'Artisan Dark Chocolate',
    category: 'Data',
    changeDetails: [{ field: 'netMargin', before: 12.4, after: 15.2 }],
    metadata: { ip: '192.168.1.104', browser: 'Chrome 122.0', sessionId: 'sess_0032_pp' }
  },
  {
    id: 'ev-9925',
    timestamp: Date.now() - 172800000,
    user: 'System Agent',
    action: 'Auto-retrain Model',
    productName: 'Revenue Prophet v4',
    category: 'System',
    changeDetails: [{ field: 'accuracy', before: 0.94, after: 0.96 }],
    metadata: { ip: '127.0.0.1', browser: 'Node/20.x', sessionId: 'sys_cron_881' }
  }
];

const AuditLogHub: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AuditLogCategory | 'All'>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredLogs = useMemo(() => {
    return MOCK_LOGS.filter(log => {
      const matchesSearch = log.user.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            log.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            log.action.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || log.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  const handleExportCSV = () => {
    const headers = "ID,Timestamp,User,Action,Target,Category,IP Address\n";
    const rows = filteredLogs.map(l => 
      `${l.id},${new Date(l.timestamp).toISOString()},"${l.user}","${l.action}","${l.productName}",${l.category},${l.metadata?.ip}`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `ProfitLens_Audit_Slice_${Date.now()}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      
      {/* Forensic Header */}
      <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
         <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-slate-900 rounded-[24px] flex items-center justify-center text-white shadow-xl shadow-slate-900/20">
               <History size={32} />
            </div>
            <div>
               <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Audit Repository</h2>
               <p className="text-sm text-slate-500 font-medium">Immutable state-change ledger for institutional accountability.</p>
            </div>
         </div>
         <div className="flex gap-3">
            <Button variant="outline" size="sm" icon={<Terminal size={16} />}>Log Streaming</Button>
            <Button variant="primary" size="sm" icon={<Download size={16} />} onClick={handleExportCSV}>Export Slice</Button>
         </div>
      </div>

      {/* Control Matrix */}
      <div className="flex flex-col xl:flex-row gap-6">
         <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
            <input 
               type="text" 
               placeholder="Search by User, Action, or Target..."
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-[20px] focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm font-bold"
            />
         </div>
         <div className="flex gap-2 bg-slate-100 p-1.5 rounded-[20px] border border-slate-200 overflow-x-auto no-scrollbar">
            {(['All', 'Data', 'Security', 'Access', 'System'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${selectedCategory === cat ? 'bg-white text-slate-900 shadow-md ring-1 ring-slate-900/5' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {cat}
              </button>
            ))}
         </div>
      </div>

      {/* Audit Table */}
      <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
         <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
               <tr>
                  <th className="p-6 w-12"></th>
                  <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Event Identity</th>
                  <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Objective</th>
                  <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Timestamp</th>
                  <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Category</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
               {filteredLogs.map(log => (
                 <React.Fragment key={log.id}>
                    <tr 
                      className={`group transition-all hover:bg-slate-50/50 cursor-pointer ${expandedId === log.id ? 'bg-indigo-50/30' : ''}`}
                      onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
                    >
                       <td className="p-6 text-slate-300">
                          {expandedId === log.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                       </td>
                       <td className="p-6">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-500 border border-slate-200">
                                {log.user.split(' ').map(n => n[0]).join('')}
                             </div>
                             <div>
                                <p className="text-sm font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{log.action}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                   <User size={10} className="text-slate-400" />
                                   <span className="text-[10px] font-bold text-slate-500 uppercase">{log.user}</span>
                                </div>
                             </div>
                          </div>
                       </td>
                       <td className="p-6">
                          <div className="flex items-center gap-2">
                             <Package size={14} className="text-slate-300" />
                             <span className="text-xs font-bold text-slate-600">{log.productName}</span>
                          </div>
                       </td>
                       <td className="p-6">
                          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                             <Clock size={14} />
                             {new Date(log.timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                          </div>
                       </td>
                       <td className="p-6 text-right">
                          <Badge color={log.category === 'Security' ? 'rose' : log.category === 'Data' ? 'indigo' : 'slate'}>
                             {log.category}
                          </Badge>
                       </td>
                    </tr>
                    
                    {/* Expanded Diff Details */}
                    {expandedId === log.id && (
                       <tr>
                          <td colSpan={5} className="p-0 border-b border-indigo-100 bg-indigo-50/10">
                             <div className="p-10 animate-in slide-in-from-top-2 duration-300">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                                   
                                   {/* Change Set */}
                                   <div className="lg:col-span-2 space-y-6">
                                      <h4 className="text-[10px] font-black text-indigo-900 uppercase tracking-widest flex items-center gap-2">
                                         <Activity size={14} /> State Change Set
                                      </h4>
                                      <div className="space-y-3">
                                         {log.changeDetails.map((detail, idx) => (
                                           <div key={idx} className="bg-white rounded-2xl border border-indigo-100 p-5 flex items-center justify-between shadow-sm">
                                              <div className="space-y-1">
                                                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Field Attribute</span>
                                                 <p className="text-sm font-black text-slate-900">{detail.field}</p>
                                              </div>
                                              <div className="flex items-center gap-6">
                                                 <div className="text-right">
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase block">Previous</span>
                                                    <span className="text-xs font-mono font-bold text-rose-500 line-through bg-rose-50 px-2 py-0.5 rounded">{detail.before.toString()}</span>
                                                 </div>
                                                 <ArrowRight size={16} className="text-slate-300" />
                                                 <div className="text-left">
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase block">Published</span>
                                                    <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">{detail.after.toString()}</span>
                                                 </div>
                                              </div>
                                           </div>
                                         ))}
                                      </div>
                                   </div>

                                   {/* Contextual Metadata */}
                                   <div className="space-y-6">
                                      <h4 className="text-[10px] font-black text-indigo-900 uppercase tracking-widest flex items-center gap-2">
                                         <Lock size={14} /> System Context
                                      </h4>
                                      <div className="bg-white rounded-2xl border border-indigo-100 p-6 space-y-4 shadow-sm">
                                         <MetadataItem label="IP Address Origin" value={log.metadata?.ip || 'Internal'} icon={<Globe size={12} />} />
                                         <MetadataItem label="Access Method" value={log.metadata?.browser || 'System Call'} icon={<Terminal size={12} />} />
                                         <MetadataItem label="Internal Trace ID" value={log.metadata?.sessionId || 'N/A'} icon={<Key size={12} />} />
                                         <div className="pt-4 mt-4 border-t border-slate-50">
                                            <button className="text-[10px] font-black text-indigo-600 uppercase hover:underline flex items-center gap-1.5">
                                               Download Forensic Report <ExternalLink size={10} />
                                            </button>
                                         </div>
                                      </div>
                                   </div>

                                </div>
                             </div>
                          </td>
                       </tr>
                    )}
                 </React.Fragment>
               ))}
            </tbody>
         </table>

         {filteredLogs.length === 0 && (
            <div className="py-32 text-center space-y-4">
               <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto border border-slate-100">
                  <FilterX className="text-slate-200" size={40} />
               </div>
               <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase">No Matching Records</h3>
                  <p className="text-sm font-medium text-slate-400 max-w-xs mx-auto leading-relaxed">We couldn't find any audit events matching your current filter set.</p>
               </div>
               <button 
                 onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline"
               >
                  Reset All Filters
               </button>
            </div>
         )}
      </div>

      {/* Compliance Information */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         <ComplianceCard 
           icon={<ShieldCheck size={24} className="text-emerald-500" />}
           title="Immutable Ledger"
           description="Events are cryptographically signed and stored in our write-once audit cluster."
         />
         <ComplianceCard 
           icon={<Activity size={24} className="text-indigo-500" />}
           title="Real-time Streaming"
           description="Changes are pushed to your corporate SIEM endpoints (Splunk/Datadog) instantly."
         />
         <ComplianceCard 
           icon={<Database size={24} className="text-amber-500" />}
           title="Retention Policy"
           description="Institutional data is retained for 7 years to meet regulatory compliance standards."
         />
      </div>

    </div>
  );
};

const MetadataItem: React.FC<{ label: string; value: string; icon: React.ReactNode }> = ({ label, value, icon }) => (
  <div className="flex items-center justify-between">
     <div className="flex items-center gap-2">
        <div className="text-indigo-400">{icon}</div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{label}</span>
     </div>
     <span className="text-xs font-mono font-bold text-slate-700">{value}</span>
  </div>
);

const ComplianceCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
  <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm space-y-4">
     <div className="p-3 bg-slate-50 w-fit rounded-xl border border-slate-100">
        {icon}
     </div>
     <h4 className="text-lg font-black text-slate-900 tracking-tight">{title}</h4>
     <p className="text-xs text-slate-500 font-medium leading-relaxed">{description}</p>
  </div>
);

export default AuditLogHub;
