
import React, { useState } from 'react';
import { 
  HelpCircle, 
  Book, 
  Play, 
  LifeBuoy, 
  ChevronRight, 
  Search, 
  Sparkles, 
  Target, 
  TrendingUp, 
  AlertCircle,
  ExternalLink,
  MessageSquare,
  FileText,
  BadgeInfo,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { ProductData, NavigationPage } from '../types';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

interface HelpCenterProps {
  onImportDemo: (product: ProductData) => void;
  onNavigate: (page: NavigationPage) => void;
}

const GLOSSARY = [
  { term: 'EBITDA', definition: 'Earnings Before Interest, Taxes, Depreciation, and Amortization. A measure of operational cash flow.' },
  { term: 'Contribution Margin', definition: 'Net Sales Revenue minus Variable Costs. Shows how much each unit contributes to fixed costs.' },
  { term: 'Break-even Point', definition: 'The sales volume where Total Revenue equals Total Costs (Gross Profit = OPEX + Finance).' },
  { term: 'Unit Economics', definition: 'The direct revenues and costs associated with a single business unit (SKU).' },
  { term: 'Elasticity', definition: 'Measure of how demand for a product changes in response to price shifts.' },
];

const HelpCenter: React.FC<HelpCenterProps> = ({ onImportDemo, onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activePath, setActivePath] = useState<number | null>(0);

  const filteredGlossary = GLOSSARY.filter(g => 
    g.term.toLowerCase().includes(searchQuery.toLowerCase()) || 
    g.definition.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLaunchDemo = () => {
    const demoSKU: ProductData = {
      id: 'demo-sk-99',
      sku: 'DEMO-INV-001',
      name: 'Artisan Demo Unit (Investor Pack)',
      category: 'Foods',
      owner: 'Arthur Sterling',
      status: 'active',
      healthScore: 94,
      lastSyncStatus: 'healthy',
      metrics: {
        monthly: [
          {
            period: 'Apr',
            revenueDrivers: { sellingPrice: 45, unitsSold: 5000, discounts: 2500 },
            cogsDrivers: { rawMaterials: 45000, packaging: 5000, directLabor: 25000, manufacturing: 10000, wastage: 1200, importDuties: 500, inboundFreight: 2000, qualityControl: 1500 },
            opexDrivers: { marketing: 35000, commissions: 12000, distribution: 8000, storage: 4000, utilities: 1500, rentAllocation: 5000, staffAllocation: 25000, adminOverhead: 4000, depreciation: 2000, paymentFees: 6000, taxes: 0 },
            financialDrivers: { interestCosts: 1200, fxImpact: 0, oneOffCosts: 0 },
            revenue: 222500,
            cogs: 90200,
            opex: 127500,
            netProfit: 4800,
            grossMargin: 59.5,
            netMargin: 2.1,
            satisfactionScore: 88.5
          }
        ],
        quarterly: [],
        annual: []
      }
    };
    onImportDemo(demoSKU);
    onNavigate('dashboard');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      
      {/* Header */}
      <div className="bg-slate-950 p-12 rounded-[48px] text-white relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl">
         <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-3">
               <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <BadgeInfo className="text-white" size={28} />
               </div>
               <h2 className="text-3xl font-black tracking-tight uppercase">Knowledge Command</h2>
            </div>
            <p className="text-slate-400 text-lg max-w-lg leading-relaxed font-medium">
              Institutional intelligence and platform mastery. Master the ProfitLens deterministic engine.
            </p>
         </div>
         <div className="relative z-10 flex gap-4">
            <button className="px-8 py-4 bg-white text-slate-900 rounded-[24px] font-black text-xs uppercase tracking-widest shadow-xl hover:bg-slate-100 transition-all flex items-center gap-2">
               <LifeBuoy size={18} /> Support Desk
            </button>
            <button className="px-8 py-4 bg-indigo-600 text-white rounded-[24px] font-black text-xs uppercase tracking-widest shadow-xl hover:bg-indigo-50 transition-all flex items-center gap-2">
               <FileText size={18} /> API Reference
            </button>
         </div>
         <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-500/10 blur-[120px] rounded-full -mr-48 -mt-48" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
         
         <div className="xl:col-span-2 space-y-8">
            
            {/* Onboarding Steps */}
            <section className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-sm space-y-10">
               <SectionHeading title="Onboarding Path" icon={<Target size={20} />} />
               <div className="space-y-4">
                  <PathItem 
                    number={1} 
                    title="Initialize Product Cluster" 
                    desc="Connect your Shopify, ERP or CSV data sources to the ProfitLens master ledger." 
                    active={activePath === 0} 
                    onClick={() => setActivePath(0)}
                  />
                  <PathItem 
                    number={2} 
                    title="Baseline Review & Audit" 
                    desc="Verify deterministic calculations in the Governance tab before publishing baselines." 
                    active={activePath === 1} 
                    onClick={() => setActivePath(1)}
                  />
                  <PathItem 
                    number={3} 
                    title="Deploy Scenario Labs" 
                    desc="Create variance models to simulate price elasticity and margin preservation strategies." 
                    active={activePath === 2} 
                    onClick={() => setActivePath(2)}
                  />
                  <PathItem 
                    number={4} 
                    title="Generate Board Packs" 
                    desc="Capture high-fidelity reporting artifacts for executive performance reviews." 
                    active={activePath === 3} 
                    onClick={() => setActivePath(3)}
                  />
               </div>
            </section>

            {/* Glossary */}
            <section className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-sm space-y-8">
               <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <SectionHeading title="Financial Glossary" icon={<Book size={20} />} />
                  <div className="relative group w-full md:w-80">
                     <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
                     <input 
                        type="text" 
                        placeholder="Search concepts..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
                     />
                  </div>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredGlossary.map((item, idx) => (
                    <div key={idx} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:bg-white hover:border-indigo-100 hover:shadow-md transition-all group">
                       <h4 className="text-sm font-black text-slate-900 group-hover:text-indigo-600 transition-colors mb-2 uppercase tracking-widest">{item.term}</h4>
                       <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.definition}</p>
                    </div>
                  ))}
               </div>
            </section>
         </div>

         {/* Sidebar: Demo & Support */}
         <div className="space-y-8">
            
            {/* Demo Scenario Runner */}
            <div className="bg-indigo-600 p-8 rounded-[40px] text-white shadow-2xl relative overflow-hidden group">
               <div className="relative z-10 space-y-6">
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                        <Sparkles size={20} className="animate-pulse" />
                     </div>
                     <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-100">Live Demo Engine</span>
                  </div>
                  <div>
                     <h3 className="text-2xl font-black leading-tight tracking-tight">Scripted Investor Simulation</h3>
                     <p className="text-sm text-indigo-100/70 mt-2 font-medium leading-relaxed">Populate the hub with a pre-configured 'Artisan Coffee' scenario to demonstrate engine performance.</p>
                  </div>
                  <button 
                    onClick={handleLaunchDemo}
                    className="w-full py-4 bg-white text-indigo-600 rounded-[20px] font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:bg-indigo-50 transition-all flex items-center justify-center gap-2"
                  >
                     Launch Scripted Demo <Play size={14} fill="currentColor" />
                  </button>
               </div>
               <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl" />
            </div>

            {/* Quick Links */}
            <section className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm space-y-6">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2 flex items-center gap-2">
                  <MessageSquare size={14} /> Direct Assistance
               </h3>
               <div className="space-y-2">
                  <SupportLink label="Financial Concierge" status="Online" />
                  <SupportLink label="Developer Support" status="9m Wait" />
                  <SupportLink label="Audit Reconciliation" status="Email Only" />
               </div>
            </section>

            {/* System Status Integration */}
            <div className="bg-slate-900 p-8 rounded-[32px] text-white border border-white/5 relative overflow-hidden group">
               <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between">
                     <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Node Status</span>
                     <Badge color="emerald">Healthy</Badge>
                  </div>
                  <div className="space-y-1">
                     <h4 className="text-xl font-black tracking-tight">Deterministic Cluster Alpha</h4>
                     <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest italic">Computing 12.4M records/sec</p>
                  </div>
                  <div className="flex items-center gap-4 pt-4 border-t border-white/5">
                     <div className="flex -space-x-2">
                        {[1,2,3].map(i => <div key={i} className="w-6 h-6 rounded-full bg-slate-800 border-2 border-slate-900 flex items-center justify-center text-[8px] font-bold">U{i}</div>)}
                     </div>
                     <span className="text-[10px] font-bold text-slate-500 uppercase">+12 Connected Analysts</span>
                  </div>
               </div>
            </div>
         </div>

      </div>
    </div>
  );
};

const SectionHeading: React.FC<{ title: string; icon: React.ReactNode }> = ({ title, icon }) => (
  <div className="flex items-center gap-3">
    <div className="text-indigo-600">{icon}</div>
    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{title}</h3>
  </div>
);

const PathItem: React.FC<{ number: number; title: string; desc: string; active: boolean; onClick: () => void }> = ({ number, title, desc, active, onClick }) => (
  <div 
    onClick={onClick}
    className={`p-6 rounded-3xl border transition-all cursor-pointer flex gap-6 ${active ? 'bg-indigo-50 border-indigo-200 shadow-lg scale-[1.02]' : 'bg-slate-50 border-slate-100 opacity-60 hover:opacity-100 hover:bg-white'}`}
  >
    <div className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center font-black text-lg ${active ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-400'}`}>
       {active ? <CheckCircle2 size={24} /> : number}
    </div>
    <div className="space-y-1">
       <h4 className="text-lg font-black text-slate-900 tracking-tight">{title}</h4>
       <p className="text-sm text-slate-500 font-medium leading-relaxed">{desc}</p>
    </div>
  </div>
);

const SupportLink: React.FC<{ label: string; status: string }> = ({ label, status }) => (
  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-indigo-200 transition-all cursor-pointer">
     <span className="text-xs font-black text-slate-700 uppercase tracking-widest">{label}</span>
     <div className="flex items-center gap-2">
        <span className="text-[9px] font-bold text-slate-400 uppercase">{status}</span>
        <ChevronRight size={14} className="text-slate-300 group-hover:text-indigo-600 transition-all" />
     </div>
  </div>
);

export default HelpCenter;
