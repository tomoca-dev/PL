
import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Users, 
  Key, 
  Globe, 
  Cpu, 
  FileLock, 
  Zap, 
  AlertCircle, 
  CheckCircle2, 
  MoreVertical,
  ArrowUpRight,
  Fingerprint,
  RefreshCw,
  HardDrive
} from 'lucide-react';
import { UserAccount, UserRole } from '../types';

// Add missing trustedScore property to INITIAL_USERS to match UserAccount type definition.
const INITIAL_USERS: UserAccount[] = [
  { id: '1', name: 'John Doe', email: 'j.doe@enterprise.com', role: 'Owner', lastLogin: Date.now() - 3600000, mfaEnabled: true, organizationId: 'org-global', trustedScore: 98 },
  { id: '2', name: 'Sarah Miller', email: 's.miller@enterprise.com', role: 'Admin', lastLogin: Date.now() - 86400000, mfaEnabled: true, organizationId: 'org-global', trustedScore: 94 },
  { id: '3', name: 'Mike Chen', email: 'm.chen@enterprise.com', role: 'Analyst', lastLogin: Date.now() - 172800000, mfaEnabled: false, organizationId: 'org-emea', trustedScore: 72 },
];

const SecurityHub: React.FC = () => {
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [policies, setPolicies] = useState({
    enforceMFA: true,
    strictCSP: true,
    sessionTimeout: 30,
    ipWhitelist: false,
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Security Health Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SecurityCard label="Protection Score" value="94/100" icon={<ShieldCheck className="text-emerald-500" />} color="emerald" />
        <SecurityCard label="Active Sessions" value="12" icon={<Users className="text-indigo-500" />} color="indigo" />
        <SecurityCard label="Encryption" value="AES-256" icon={<Lock className="text-blue-500" />} color="blue" />
        <SecurityCard label="Pending Audits" value="0" icon={<FileLock className="text-slate-500" />} color="slate" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left Column: User Management & Access Control */}
        <div className="xl:col-span-2 space-y-8">
          
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Users size={14} /> Identity & Access Management
              </h3>
              <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline bg-indigo-50 px-3 py-1 rounded">Invite Member</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50">
                  <tr className="border-b border-slate-100">
                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">User</th>
                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Role</th>
                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">MFA Status</th>
                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Last Activity</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map(user => (
                    <tr key={user.id} className="hover:bg-slate-50/50 transition-all">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 border border-slate-200">
                            {user.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{user.name}</p>
                            <p className="text-[10px] text-slate-400">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase">
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className={`flex items-center gap-1.5 text-[10px] font-bold ${user.mfaEnabled ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {user.mfaEnabled ? <Fingerprint size={12} /> : <AlertCircle size={12} />}
                          {user.mfaEnabled ? 'Verified' : 'Disabled'}
                        </div>
                      </td>
                      <td className="p-4 text-[10px] font-bold text-slate-400 uppercase">
                        {new Date(user.lastLogin).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        <button className="text-slate-300 hover:text-slate-600">
                          <MoreVertical size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Infrastructure & Secrets */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Key size={14} /> Security Infrastructure (Vault)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <SecretItem label="Database RLS Policies" status="Active" date="Last checked: 4m ago" />
               <SecretItem label="API Key Encryption" status="AES-GCM" date="Rotated: 12 days ago" />
               <SecretItem label="SSL/TLS Certificate" status="Valid" date="Expires in 284 days" />
               <SecretItem label="Enterprise SSO" status="SAML 2.0" date="Configured: Microsoft Entra" />
            </div>
          </section>
        </div>

        {/* Right Column: Policies & Throttling */}
        <div className="space-y-8">
          
          {/* Policy Toggles */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <ShieldCheck size={14} /> Hardening Policies
            </h3>
            <div className="space-y-4">
              <PolicyToggle 
                label="Enforce MFA" 
                description="Require two-factor authentication for all roles."
                active={policies.enforceMFA}
                onToggle={() => setPolicies(p => ({ ...p, enforceMFA: !p.enforceMFA }))}
              />
              <PolicyToggle 
                label="Strict CSP Headers" 
                description="Blocks inline scripts and cross-origin frames."
                active={policies.strictCSP}
                onToggle={() => setPolicies(p => ({ ...p, strictCSP: !p.strictCSP }))}
              />
              <PolicyToggle 
                label="IP Whitelisting" 
                description="Restrict access to corporate VPN ranges only."
                active={policies.ipWhitelist}
                onToggle={() => setPolicies(p => ({ ...p, ipWhitelist: !p.ipWhitelist }))}
              />
            </div>
          </section>

          {/* Rate Limiting & Usage */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
             <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
               <Zap size={14} /> Resource Throttling
             </h3>
             <div className="space-y-6">
               <UsageBar label="AI Advisory Tokens" current={14200} total={50000} />
               <UsageBar label="PDF/Excel Exports" current={8} total={50} color="indigo" />
               <UsageBar label="API Ingress Calls" current={45000} total={1000000} color="emerald" />
             </div>
             <div className="pt-4 border-t border-slate-100 text-center">
                <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline flex items-center justify-center gap-2 mx-auto">
                  <RefreshCw size={12} /> Reset Monthly Quota
                </button>
             </div>
          </section>

          {/* Compliance Badge */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-950 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
             <div className="relative z-10 space-y-4">
               <div className="flex items-center gap-2">
                 <Globe size={18} className="text-emerald-400" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Compliance Portfolio</span>
               </div>
               <div className="grid grid-cols-2 gap-3">
                 <ComplianceTag label="SOC 2 Type II" />
                 <ComplianceTag label="ISO 27001" />
                 <ComplianceTag label="GDPR Ready" />
                 <ComplianceTag label="HIPAA BAA" />
               </div>
               <button className="w-full py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">
                 Download Audit Reports
               </button>
             </div>
             <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
};

const SecurityCard: React.FC<{ label: string; value: string; icon: React.ReactNode; color: string }> = ({ label, value, icon, color }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl bg-${color}-50`}>
        {icon}
      </div>
      <ArrowUpRight className="text-slate-300" size={16} />
    </div>
    <div>
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{label}</span>
      <span className="text-2xl font-black text-slate-900 tracking-tight">{value}</span>
    </div>
  </div>
);

const SecretItem: React.FC<{ label: string; status: string; date: string }> = ({ label, status, date }) => (
  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center group hover:border-indigo-200 transition-all">
    <div className="space-y-1">
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">{label}</span>
      <span className="text-xs font-bold text-slate-700">{status}</span>
    </div>
    <div className="text-right">
      <span className="text-[9px] text-slate-400 block">{date}</span>
      <button className="text-[9px] font-black text-indigo-600 uppercase hover:underline opacity-0 group-hover:opacity-100">Manage</button>
    </div>
  </div>
);

const PolicyToggle: React.FC<{ label: string; description: string; active: boolean; onToggle: () => void }> = ({ label, description, active, onToggle }) => (
  <div className="flex items-center justify-between gap-4 p-4 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-all">
    <div className="flex-1">
      <h4 className="text-xs font-bold text-slate-900">{label}</h4>
      <p className="text-[10px] text-slate-500 mt-0.5">{description}</p>
    </div>
    <button 
      onClick={onToggle}
      className={`relative w-10 h-5 rounded-full transition-all ${active ? 'bg-indigo-600' : 'bg-slate-200'}`}
    >
      <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${active ? 'left-6' : 'left-1'}`} />
    </button>
  </div>
);

const UsageBar: React.FC<{ label: string; current: number; total: number; color?: string }> = ({ label, current, total, color = 'indigo' }) => {
  const percent = Math.min((current / total) * 100, 100);
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end">
        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
        <span className="text-[10px] font-bold text-slate-600">
          {current.toLocaleString()} / {total.toLocaleString()}
        </span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div 
          className={`h-full bg-${color}-500 transition-all duration-1000`} 
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

const ComplianceTag: React.FC<{ label: string }> = ({ label }) => (
  <div className="px-2 py-1 bg-white/5 border border-white/10 rounded-lg text-[8px] font-bold text-slate-300 flex items-center gap-1.5">
    <div className="w-1 h-1 rounded-full bg-emerald-400" />
    {label}
  </div>
);

export default SecurityHub;
