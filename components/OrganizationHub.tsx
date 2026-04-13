
import React from 'react';
import { 
  Building2, 
  Users, 
  Globe, 
  ShieldCheck, 
  Settings2, 
  ChevronRight, 
  LayoutGrid, 
  Key, 
  ArrowUpRight,
  Database,
  Lock,
  Plus
} from 'lucide-react';
import { UserAccount, Organization } from '../types';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

const DEMO_ORGS: Organization[] = [
  { id: 'org-global', name: 'Sterling Global Corp', slug: 'sterling-global', tier: 'Enterprise', ssoEnabled: true, domainWhitelist: ['sterling-global.com'] },
  { id: 'org-emea', name: 'Sterling EMEA', slug: 'sterling-emea', tier: 'Scale', ssoEnabled: false, domainWhitelist: ['emea.sterling.com'] },
];

const OrganizationHub: React.FC<{ user: UserAccount }> = ({ user }) => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Hero Header */}
      <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl border border-slate-800">
         <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <Building2 className="text-white" size={24} />
               </div>
               <h2 className="text-2xl font-black tracking-tight uppercase tracking-widest">Organization Hub</h2>
            </div>
            <p className="text-slate-400 text-sm max-w-md leading-relaxed">
              Manage enterprise tenants, business units, and global authentication policies.
            </p>
         </div>
         <div className="relative z-10 flex gap-4">
            <OrgStat label="Reporting Units" value="12" />
            <OrgStat label="Global Seats" value="450/1k" />
            <OrgStat label="Cluster Health" value="Stable" />
         </div>
         <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 blur-[120px] rounded-full -mr-48 -mt-48" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        <div className="xl:col-span-2 space-y-8">
           
           {/* Business Unit Explorer */}
           <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                 <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <LayoutGrid size={14} /> Active Business Units
                 </h3>
                 <Button variant="outline" size="xs" icon={<Plus size={10} />}>Provision Tenant</Button>
              </div>
              <div className="divide-y divide-slate-100">
                 {DEMO_ORGS.map(org => (
                    <div key={org.id} className="p-6 hover:bg-slate-50/50 transition-all group flex justify-between items-center">
                       <div className="flex gap-4 items-center">
                          <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center border border-slate-200 text-slate-500 group-hover:text-indigo-600 group-hover:bg-indigo-50 transition-colors">
                             <Building2 size={20} />
                          </div>
                          <div>
                             <div className="flex items-center gap-2">
                                <h4 className="text-sm font-bold text-slate-900">{org.name}</h4>
                                <Badge color={org.tier === 'Enterprise' ? 'indigo' : 'emerald'}>{org.tier}</Badge>
                             </div>
                             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Slug: {org.slug} • ID: {org.id}</p>
                          </div>
                       </div>
                       <div className="flex items-center gap-6">
                          <div className="text-right hidden sm:block">
                             <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest">Auth Protocol</span>
                             <span className="text-[10px] font-bold text-slate-600">{org.ssoEnabled ? 'SAML 2.0 / OIDC' : 'Credentials Only'}</span>
                          </div>
                          <button className="p-2 text-slate-300 hover:text-slate-900 transition-colors">
                             <ChevronRight size={20} />
                          </button>
                       </div>
                    </div>
                 ))}
              </div>
           </section>

           {/* Global SSO Configuration */}
           <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 space-y-8 relative overflow-hidden">
              <div className="flex justify-between items-center">
                 <div className="space-y-1">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                       <Lock size={18} className="text-indigo-600" /> SSO Provider Configuration
                    </h3>
                    <p className="text-sm text-slate-500">Configure corporate Single Sign-On for unified identity management.</p>
                 </div>
                 <div className="flex gap-2">
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-100">Okta Verified</span>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Metadata URL</label>
                       <div className="relative">
                          <Globe className="absolute left-3 top-2.5 text-slate-400" size={14} />
                          <input 
                            type="text" 
                            readOnly 
                            value="https://okta.com/sterling-global/metadata.xml" 
                            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-500"
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Client ID</label>
                       <input 
                          type="text" 
                          readOnly 
                          value="00uj92k39slX92Z..." 
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-500"
                       />
                    </div>
                 </div>
                 <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col justify-between">
                    <div className="space-y-2">
                       <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                          <Settings2 size={14} className="text-indigo-500" /> JIT Provisioning
                       </div>
                       <p className="text-[10px] text-slate-500 leading-relaxed">Automatically create user profiles upon their first successful SSO login based on group mapping.</p>
                    </div>
                    <Button variant="outline" size="sm" className="mt-4">Edit Advanced Scopes</Button>
                 </div>
              </div>
           </section>
        </div>

        {/* Sidebar Insights */}
        <div className="space-y-8">
           
           <section className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group">
              <div className="relative z-10 space-y-6">
                 <div className="flex justify-between items-start">
                    <div className="p-2 bg-indigo-500 rounded-lg">
                       <Database size={20} />
                    </div>
                    <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded uppercase tracking-widest">Active Cluster</span>
                 </div>
                 <div>
                    <h3 className="text-lg font-bold tracking-tight">Postgres-Multi-1</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Tenant Isolation: Virtual Schema</p>
                 </div>
                 <div className="space-y-2">
                    <div className="flex justify-between text-[9px] font-black uppercase text-slate-500">
                       <span>Database Load</span>
                       <span>12%</span>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                       <div className="w-[12%] h-full bg-indigo-500" />
                    </div>
                 </div>
              </div>
              <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
           </section>

           <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                 <Users size={14} /> Usage by Business Unit
              </h3>
              <div className="space-y-4">
                 <UsageItem label="Global Corp" value={284} total={500} />
                 <UsageItem label="EMEA Unit" value={92} total={250} />
                 <UsageItem label="APAC Unit" value={41} total={250} />
              </div>
           </section>

           <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-indigo-600/20 relative overflow-hidden">
               <div className="relative z-10">
                 <div className="flex items-center gap-2 mb-4">
                    <ShieldCheck size={18} className="text-indigo-300" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-200">SaaS Compliance</span>
                 </div>
                 <div className="text-3xl font-black mb-1 tracking-tighter italic">ENT-READY</div>
                 <p className="text-[11px] text-indigo-100 opacity-80 leading-relaxed font-medium">Data resides in isolated shards. Audit log exports are SOC2 compliant for all reporting units.</p>
               </div>
               <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/5 rounded-full blur-xl" />
            </div>
        </div>

      </div>
    </div>
  );
};

const OrgStat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="px-5 py-3 bg-white/5 border border-white/10 rounded-2xl text-center min-w-[100px] backdrop-blur-sm">
     <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">{label}</span>
     <span className={`text-lg font-black text-white tracking-tighter`}>{value}</span>
  </div>
);

const UsageItem: React.FC<{ label: string; value: number; total: number }> = ({ label, value, total }) => {
  const percent = (value / total) * 100;
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[9px] font-black uppercase text-slate-500">
         <span>{label}</span>
         <span>{value} / {total} Seats</span>
      </div>
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
         <div className="h-full bg-slate-900 transition-all duration-1000" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
};

export default OrganizationHub;
