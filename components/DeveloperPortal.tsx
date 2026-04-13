
import React, { useState } from 'react';
import { 
  Code2, 
  Terminal, 
  Database, 
  Play, 
  Activity, 
  GitBranch, 
  Settings2, 
  Copy, 
  Check, 
  Box, 
  Server, 
  Github, 
  Container,
  Wrench,
  ExternalLink,
  Cpu
} from 'lucide-react';
import { APIDoc, PipelineJob } from '../types';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

const API_DOCS: APIDoc[] = [
  { path: '/v1/profitability/analyze', method: 'POST', summary: 'Run Gemini AI analysis on product metrics.', params: ['product_id', 'period'] },
  { path: '/v1/forecast/revenue', method: 'GET', summary: 'Retrieve ML-predicted revenue for 6-month horizon.', params: ['sku', 'confidence'] },
  { path: '/v1/iam/users', method: 'GET', summary: 'List enterprise user accounts and roles.', params: ['limit', 'offset'] },
  { path: '/v1/system/retrain', method: 'POST', summary: 'Trigger MLOps retraining pipeline.', params: ['model_id'] },
];

const CI_JOBS: PipelineJob[] = [
  { id: '1', name: 'Lint & Type-Check', status: 'success', duration: '42s', timestamp: Date.now() - 3600000 },
  { id: '2', name: 'UI Components Test', status: 'success', duration: '1m 12s', timestamp: Date.now() - 3600000 },
  { id: '3', name: 'Build Production Bundle', status: 'running', duration: '2m 15s', timestamp: Date.now() },
  { id: '4', name: 'Deploy to Staging', status: 'pending', duration: '-', timestamp: Date.now() },
];

const DeveloperPortal: React.FC = () => {
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(true);

  const copyToClipboard = (path: string) => {
    navigator.clipboard.writeText(`https://api.profitlens.com${path}`);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Dev Header */}
      <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl border border-slate-800">
         <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center shadow-lg border border-slate-700">
                  <Terminal className="text-emerald-400" size={24} />
               </div>
               <h2 className="text-2xl font-black tracking-tight uppercase">Developer Intelligence Hub</h2>
            </div>
            <p className="text-slate-400 text-sm max-w-md leading-relaxed">
              System architecture, OpenAPI specifications, and environment orchestration for the ProfitLens platform.
            </p>
         </div>
         <div className="relative z-10 flex gap-4">
            <DevStat label="Env" value="Production" />
            <DevStat label="Branch" value="main" />
            <DevStat label="Version" value="v2.4.0-ent" />
         </div>
         <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 blur-[120px] rounded-full -mr-48 -mt-48" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
         
         <div className="xl:col-span-2 space-y-8">
            
            {/* OpenAPI / API Explorer */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
               <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                     <Code2 size={14} className="text-slate-400" /> OpenAPI v3 Specification
                  </h3>
                  <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline bg-indigo-50 px-3 py-1 rounded flex items-center gap-1">
                    <ExternalLink size={10} /> Swagger UI
                  </button>
               </div>
               <div className="divide-y divide-slate-100">
                  {API_DOCS.map((doc, idx) => (
                    <div key={idx} className="p-6 hover:bg-slate-50/50 transition-all group">
                       <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-3">
                             <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${doc.method === 'GET' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                {doc.method}
                             </span>
                             <span className="text-sm font-mono font-bold text-slate-900">{doc.path}</span>
                             <button 
                               onClick={() => copyToClipboard(doc.path)}
                               className="text-slate-300 hover:text-slate-900 transition-colors"
                             >
                               {copiedPath === doc.path ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                             </button>
                          </div>
                       </div>
                       <p className="text-xs text-slate-500 mb-4">{doc.summary}</p>
                       <div className="flex gap-2">
                          {doc.params.map(p => (
                             <span key={p} className="text-[9px] font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded border border-slate-200">
                                {p}
                             </span>
                          ))}
                       </div>
                    </div>
                  ))}
               </div>
            </section>

            {/* Docker / Infrastructure */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Container size={14} /> Service Orchestration
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <ServiceNode name="api-gateway" status="Running" cpu="0.8%" mem="128MB" />
                  <ServiceNode name="forecast-worker" status="Running" cpu="12.4%" mem="1.2GB" />
                  <ServiceNode name="db-postgres" status="Healthy" cpu="2.1%" mem="512MB" />
               </div>
            </section>
         </div>

         {/* Sidebar DX Tools */}
         <div className="space-y-8">
            
            {/* CI/CD Status */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Github size={14} /> GitHub Actions Pipeline
               </h3>
               <div className="space-y-4">
                  {CI_JOBS.map(job => (
                     <div key={job.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-3">
                           <div className={`w-2 h-2 rounded-full ${job.status === 'success' ? 'bg-emerald-500' : job.status === 'running' ? 'bg-blue-500 animate-pulse' : 'bg-slate-300'}`} />
                           <span className="text-xs font-bold text-slate-700">{job.name}</span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">{job.duration}</span>
                     </div>
                  ))}
               </div>
               <Button variant="outline" size="sm" className="w-full">Rerun Latest Workflow</Button>
            </section>

            {/* Demo & Seed Control */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
               <div className="flex justify-between items-center">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                     <Database size={14} /> Local Data Seeding
                  </h3>
                  <Badge color={isDemoMode ? 'emerald' : 'slate'}>{isDemoMode ? 'Demo Mode' : 'Live'}</Badge>
               </div>
               <div className="space-y-4">
                  <p className="text-[11px] text-slate-500 leading-relaxed italic">
                    Toggling demo mode replaces current state with high-fidelity investor snapshots and mock audit trails.
                  </p>
                  <Button 
                    variant={isDemoMode ? 'outline' : 'secondary'} 
                    className="w-full" 
                    icon={<Play size={14} />}
                    onClick={() => setIsDemoMode(!isDemoMode)}
                  >
                    {isDemoMode ? 'Exit Demo Mode' : 'Seed Investor Data'}
                  </Button>
                  <Button variant="ghost" size="sm" className="w-full" icon={<Wrench size={12} />}>Flush Cache (Redis)</Button>
               </div>
            </section>

            {/* Retrain Worker Status */}
            <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-indigo-600/20 relative overflow-hidden">
               <div className="relative z-10">
                 <div className="flex items-center gap-2 mb-4">
                    <Cpu size={18} className="text-indigo-300" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-200">MLRetrain Orchestrator</span>
                 </div>
                 <div className="text-3xl font-black mb-1 tracking-tighter italic">IDLE</div>
                 <p className="text-[11px] text-indigo-100 opacity-80 leading-relaxed font-medium">No active training jobs. Next scheduled window: <span className="text-white font-bold text-[10px] uppercase">02:00 UTC</span>.</p>
               </div>
               <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/5 rounded-full blur-xl" />
            </div>
         </div>
      </div>
    </div>
  );
};

const DevStat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-center backdrop-blur-sm">
     <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">{label}</span>
     <span className="text-xs font-bold text-white tracking-tight">{value}</span>
  </div>
);

const ServiceNode: React.FC<{ name: string; status: string; cpu: string; mem: string }> = ({ name, status, cpu, mem }) => (
  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
     <div className="flex justify-between items-center">
        <span className="text-[10px] font-bold text-slate-900 truncate">{name}</span>
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
     </div>
     <div className="grid grid-cols-2 gap-2">
        <div className="text-[9px] text-slate-400">CPU <span className="text-slate-900 font-bold">{cpu}</span></div>
        <div className="text-[9px] text-slate-400">MEM <span className="text-slate-900 font-bold">{mem}</span></div>
     </div>
  </div>
);

export default DeveloperPortal;
