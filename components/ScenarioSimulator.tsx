
import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Copy, 
  Trash2, 
  Download, 
  Upload, 
  ChevronRight, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle,
  CheckCircle2,
  BarChart3,
  Split,
  ShoppingBag,
  ShieldCheck,
  X,
  Layers,
  Tag,
  GitCompare,
  LineChart as LineChartIcon,
  CheckCircle,
  Edit3,
  Settings2,
  ChevronDown
} from 'lucide-react';
import { Scenario, MetricSnapshot, ProductData, ScenarioType, ProfitLensSettings, ExchangeRates } from '../types';
import { convertValue, getCurrencySymbol } from '../services/currencyService';
import { calculatePnL } from '../utils/pnlEngine';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ScatterChart,
  Scatter,
  ZAxis,
  Cell
} from 'recharts';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

interface ScenarioSimulatorProps {
  product: ProductData;
  baseSnapshot: MetricSnapshot;
  author: string;
  settings: ProfitLensSettings;
  exchangeRates: ExchangeRates;
}

const TEMPLATES = [
  { id: 't1', name: 'Q4 Holiday Spike', tags: ['Promo', 'Inventory'], shifts: { units: 1.4, price: 0.95, marketing: 2.0 }, icon: <Tag className="text-amber-500" /> },
  { id: 't2', name: 'Supply Inflation', tags: ['Risk', 'Macro'], shifts: { rawMaterials: 1.25, units: 0.9 }, icon: <AlertCircle className="text-rose-500" /> },
  { id: 't3', name: 'Operational Excellence', tags: ['Efficiency'], shifts: { wastage: 0.5, directLabor: 0.9 }, icon: <ShieldCheck className="text-emerald-500" /> },
];

const ScenarioSimulator: React.FC<ScenarioSimulatorProps> = ({ product, baseSnapshot, author, settings, exchangeRates }) => {
  const currency = settings.currency;
  const convert = (val: number) => convertValue(val, 'USD', currency, exchangeRates);
  const symbol = getCurrencySymbol(currency);

  const [scenarios, setScenarios] = useState<Scenario[]>([
    {
      id: 'base',
      name: 'Baseline Plan',
      description: 'The current approved operational snapshot.',
      type: 'Base',
      snapshot: { ...baseSnapshot },
      createdAt: Date.now() - 86400000 * 7,
      status: 'published',
      author: 'System',
      tags: ['Official']
    }
  ]);
  const [selectedIds, setSelectedIds] = useState<string[]>(['base']);
  const [showTemplates, setShowTemplates] = useState(false);
  const [activeView, setActiveView] = useState<'compare' | 'visualize'>('compare');
  const [editingScenarioId, setEditingScenarioId] = useState<string | null>(null);

  const editingScenario = useMemo(() => 
    scenarios.find(s => s.id === editingScenarioId), 
  [scenarios, editingScenarioId]);

  const comparedScenarios = useMemo(() => 
    scenarios.filter(s => selectedIds.includes(s.id)), 
  [scenarios, selectedIds]);

  // Actions
  const handleCreate = (type: ScenarioType = 'Custom', name?: string, shifts?: any) => {
    const newId = `sc-${Date.now()}`;
    const snap = JSON.parse(JSON.stringify(baseSnapshot)) as MetricSnapshot;
    
    if (shifts) {
      if (shifts.units) snap.revenueDrivers.unitsSold *= shifts.units;
      if (shifts.price) snap.revenueDrivers.sellingPrice *= shifts.price;
      if (shifts.marketing) snap.opexDrivers.marketing *= shifts.marketing;
      if (shifts.rawMaterials) snap.cogsDrivers.rawMaterials *= shifts.rawMaterials;
      if (shifts.wastage) snap.cogsDrivers.wastage *= shifts.wastage;
      if (shifts.directLabor) snap.cogsDrivers.directLabor *= shifts.directLabor;
    }

    const pnl = calculatePnL(snap);
    const newScenario: Scenario = {
      id: newId,
      name: name || `Simulation ${scenarios.length + 1}`,
      description: 'Generated through sandbox modeling.',
      type,
      snapshot: { ...snap, netProfit: pnl.netProfit, netMargin: pnl.netMargin },
      createdAt: Date.now(),
      status: 'draft',
      author,
      tags: shifts ? ['Template'] : ['Custom']
    };

    setScenarios([...scenarios, newScenario]);
    setSelectedIds([...selectedIds, newId]);
    setShowTemplates(false);
  };

  const updateScenarioDriver = (section: string, field: string, value: number) => {
    if (!editingScenarioId) return;
    setScenarios(prev => prev.map(s => {
      if (s.id !== editingScenarioId) return s;
      const nextSnap = { ...s.snapshot };
      (nextSnap as any)[section] = { ...(nextSnap as any)[section], [field]: value };
      const pnl = calculatePnL(nextSnap);
      return { ...s, snapshot: { ...nextSnap, netProfit: pnl.netProfit, netMargin: pnl.netMargin } };
    }));
  };

  const handleClone = (id: string) => {
    const source = scenarios.find(s => s.id === id);
    if (!source) return;
    const clone = { 
      ...JSON.parse(JSON.stringify(source)), 
      id: `clone-${Date.now()}`, 
      name: `${source.name} (Copy)`,
      createdAt: Date.now(),
      status: 'draft',
      parentId: source.id
    };
    setScenarios([...scenarios, clone]);
  };

  const handleDelete = (id: string) => {
    if (id === 'base') return;
    setScenarios(scenarios.filter(s => s.id !== id));
    setSelectedIds(selectedIds.filter(i => i !== id));
  };

  const handleSubmitForReview = (id: string) => {
    setScenarios(scenarios.map(s => s.id === id ? { ...s, status: 'in_review' } : s));
  };

  // Chart Data preparation
  const barChartData = comparedScenarios.map(s => ({
    name: s.name,
    'Revenue': s.snapshot.revenue,
    'Profit': s.snapshot.netProfit,
    'Margin': s.snapshot.netMargin
  }));

  const scatterData = scenarios.map(s => ({
    name: s.name,
    margin: s.snapshot.netMargin,
    profit: s.snapshot.netProfit,
    type: s.type,
    id: s.id
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      
      {/* Header & View Switcher */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
           <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
              <Layers size={24} />
           </div>
           <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Scenario Labs</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Advanced Profit Modeling & Comparison</p>
           </div>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
           <button 
             onClick={() => { setActiveView('compare'); setEditingScenarioId(null); }}
             className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeView === 'compare' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
           >
              <GitCompare size={14} /> Analytics View
           </button>
           <button 
             onClick={() => { setActiveView('visualize'); setEditingScenarioId(null); }}
             className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeView === 'visualize' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
           >
              <LineChartIcon size={14} /> Overlay Curves
           </button>
        </div>

        <div className="flex gap-3">
           <Button variant="outline" size="sm" onClick={() => setShowTemplates(true)} icon={<ShoppingBag size={16} />}>Use Template</Button>
           <Button variant="primary" size="sm" onClick={() => handleCreate('Custom')} icon={<Plus size={16} />}>Blank Model</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        
        {/* Scenario Sidebar Library */}
        <div className="xl:col-span-1 space-y-4">
           <div className="flex justify-between items-center px-2">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Simulation Vault</h3>
              <span className="text-[10px] font-bold text-slate-300">{scenarios.length} Models</span>
           </div>
           <div className="space-y-3">
              {scenarios.map(s => (
                <div 
                  key={s.id}
                  className={`group relative p-5 rounded-[24px] border transition-all cursor-pointer ${selectedIds.includes(s.id) || editingScenarioId === s.id ? 'bg-white border-slate-900 shadow-xl ring-2 ring-slate-900/5' : 'bg-slate-50 border-slate-100 opacity-60 hover:opacity-100'}`}
                  onClick={() => setSelectedIds(prev => prev.includes(s.id) ? (prev.length > 1 ? prev.filter(i => i !== s.id) : prev) : [...prev, s.id])}
                >
                   <div className="flex justify-between items-start mb-3">
                      <Badge color={s.status === 'published' ? 'emerald' : s.status === 'in_review' ? 'amber' : 'slate'} variant="soft">
                         {s.status.replace('_', ' ')}
                      </Badge>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onClick={(e) => { e.stopPropagation(); setEditingScenarioId(s.id); }} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-indigo-600"><Edit3 size={14} /></button>
                         <button onClick={(e) => { e.stopPropagation(); handleClone(s.id); }} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-indigo-600"><Copy size={14} /></button>
                         {s.id !== 'base' && <button onClick={(e) => { e.stopPropagation(); handleDelete(s.id); }} className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-600"><Trash2 size={14} /></button>}
                      </div>
                   </div>
                   <h4 className="text-sm font-black text-slate-900 mb-1">{s.name}</h4>
                   <p className="text-[10px] text-slate-400 font-medium line-clamp-1">{s.description}</p>
                   
                   <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                         <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-black uppercase">
                            {s.author[0]}
                         </div>
                         <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{s.author}</span>
                      </div>
                      <div className="text-right">
                         <span className={`text-xs font-black ${s.snapshot.netProfit >= scenarios[0].snapshot.netProfit ? 'text-emerald-600' : 'text-rose-600'}`}>
                            ${Math.round(s.snapshot.netProfit / 1000)}k
                         </span>
                      </div>
                   </div>
                </div>
              ))}
           </div>
        </div>

        {/* Main Workspace */}
        <div className="xl:col-span-3 space-y-8">
           
           {editingScenarioId && editingScenario ? (
              <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden animate-in slide-in-from-right-4 duration-500">
                 <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
                    <div>
                       <h3 className="text-2xl font-black tracking-tight">Driver Editor: {editingScenario.name}</h3>
                       <p className="text-slate-400 text-xs mt-1 uppercase font-bold tracking-widest">Editing specific driver variables for {product.sku}</p>
                    </div>
                    <button onClick={() => setEditingScenarioId(null)} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all">
                       <X size={20} />
                    </button>
                 </div>
                 
                 <div className="p-10 space-y-12">
                    <section className="space-y-6">
                       <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <TrendingUp size={14} /> Revenue Drivers
                       </h4>
                       <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                          <DriverInput label="Unit Selling Price" value={editingScenario.snapshot.revenueDrivers.sellingPrice} onChange={(v) => updateScenarioDriver('revenueDrivers', 'sellingPrice', v)} prefix="$" />
                          <DriverInput label="Forecast Units Sold" value={editingScenario.snapshot.revenueDrivers.unitsSold} onChange={(v) => updateScenarioDriver('revenueDrivers', 'unitsSold', v)} />
                          <DriverInput label="Est. Period Discounts" value={editingScenario.snapshot.revenueDrivers.discounts} onChange={(v) => updateScenarioDriver('revenueDrivers', 'discounts', v)} prefix="$" />
                       </div>
                    </section>

                    <section className="space-y-6">
                       <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <Settings2 size={14} /> Variable & Fixed Cost Drivers
                       </h4>
                       <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                          <DriverInput label="Raw Materials" value={editingScenario.snapshot.cogsDrivers.rawMaterials} onChange={(v) => updateScenarioDriver('cogsDrivers', 'rawMaterials', v)} prefix="$" />
                          <DriverInput label="Direct Labor" value={editingScenario.snapshot.cogsDrivers.directLabor} onChange={(v) => updateScenarioDriver('cogsDrivers', 'directLabor', v)} prefix="$" />
                          <DriverInput label="Marketing Spend" value={editingScenario.snapshot.opexDrivers.marketing} onChange={(v) => updateScenarioDriver('opexDrivers', 'marketing', v)} prefix="$" />
                          <DriverInput label="Admin Overheads" value={editingScenario.snapshot.opexDrivers.adminOverhead} onChange={(v) => updateScenarioDriver('opexDrivers', 'adminOverhead', v)} prefix="$" />
                       </div>
                    </section>

                    <div className="pt-10 border-t border-slate-100 flex justify-between items-center">
                       <div className="flex gap-10">
                          <div>
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Simulated Net Profit</span>
                             <span className="text-2xl font-black text-slate-900">${editingScenario.snapshot.netProfit.toLocaleString()}</span>
                          </div>
                          <div>
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Target Net Margin</span>
                             <span className="text-2xl font-black text-indigo-600">{editingScenario.snapshot.netMargin.toFixed(1)}%</span>
                          </div>
                       </div>
                       <Button variant="primary" onClick={() => setEditingScenarioId(null)} icon={<CheckCircle size={18} />}>Commit Driver Logic</Button>
                    </div>
                 </div>
              </div>
           ) : activeView === 'compare' ? (
              <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                 {/* Visual Summary Card */}
                 <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm h-[320px]">
                    <div className="flex items-center justify-between mb-8">
                       <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <BarChart3 size={14} /> Variance Analysis Hub
                       </h3>
                    </div>
                    <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={barChartData} margin={{ top: 0, right: 0, left: -20, bottom: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 9}} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 9}} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '11px' }}
                            formatter={(val: any, name: string) => [name === 'Margin' ? `${val.toFixed(1)}%` : `$${val.toLocaleString()}`, name]}
                          />
                          <Bar dataKey="Revenue" fill="#0f172a" radius={[4, 4, 0, 0]} barSize={32} />
                          <Bar dataKey="Profit" fill="#10b981" radius={[4, 4, 0, 0]} barSize={32} />
                       </BarChart>
                    </ResponsiveContainer>
                 </div>

                 {/* Detailed Side-by-Side Table with Diff (MVP) */}
                 <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-8 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                       <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Comparative P&L (Active Simulations)</h3>
                       <div className="flex items-center gap-1.5 text-[9px] font-black uppercase text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                          <GitCompare size={10} /> Live Diff Engine Engaged
                       </div>
                    </div>
                    <div className="overflow-x-auto">
                       <table className="w-full text-left">
                          <thead>
                             <tr className="border-b border-slate-100">
                                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/50">Simulated Driver</th>
                                {comparedScenarios.map(s => (
                                   <th key={s.id} className="p-6 bg-white min-w-[200px]">
                                      <div className="flex flex-col gap-1">
                                         <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{s.name}</span>
                                         <span className="text-[9px] font-bold text-indigo-600">{s.status.toUpperCase()}</span>
                                      </div>
                                   </th>
                                ))}
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                             <DiffRow label="Unit Price" field="sellingPrice" section="revenueDrivers" scenarios={comparedScenarios} isCurrency />
                             <DiffRow label="Volume Plan" field="unitsSold" section="revenueDrivers" scenarios={comparedScenarios} />
                             <DiffRow label="Material Index" field="rawMaterials" section="cogsDrivers" scenarios={comparedScenarios} isCurrency />
                             <DiffRow label="Marketing Power" field="marketing" section="opexDrivers" scenarios={comparedScenarios} isCurrency />
                             
                             <tr className="bg-slate-900 text-white">
                                <td className="p-6 text-xs font-black uppercase tracking-widest">Expected Outcome</td>
                                {comparedScenarios.map(s => (
                                   <td key={s.id} className="p-6">
                                      <div className="text-sm font-black">{symbol}{convert(s.snapshot.netProfit).toLocaleString()}</div>
                                      <div className="text-[10px] font-bold text-slate-400 mt-1">{s.snapshot.netMargin.toFixed(1)}% Yield</div>
                                   </td>
                                ))}
                             </tr>
                          </tbody>
                       </table>
                    </div>
                 </div>

                 {/* Scenario Action Matrix (V1 Approvals) */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {comparedScenarios.filter(s => s.status === 'draft').map(s => (
                       <div key={s.id} className="bg-indigo-50 border border-indigo-100 p-6 rounded-[24px] flex items-center justify-between group">
                          <div className="space-y-1">
                             <h4 className="text-sm font-black text-indigo-900">Push to Governance?</h4>
                             <p className="text-xs text-indigo-700/60">Finalize "{s.name}" for institutional review.</p>
                          </div>
                          <Button variant="primary" size="sm" onClick={() => handleSubmitForReview(s.id)} icon={<CheckCircle size={16} />}>Finalize Logic</Button>
                       </div>
                    ))}
                 </div>
              </div>
           ) : (
              <div className="space-y-8 animate-in zoom-in-95 duration-500">
                 {/* Efficient Frontier Visualization (V1) */}
                 <div className="bg-slate-950 p-10 rounded-[40px] text-white shadow-2xl relative overflow-hidden h-[500px]">
                    <div className="relative z-10 h-full flex flex-col">
                       <div className="flex justify-between items-start mb-10">
                          <div className="space-y-2">
                             <h3 className="text-2xl font-black tracking-tight uppercase">Efficiency Frontier</h3>
                             <p className="text-slate-400 text-sm max-w-md">Correlation analysis: Plotting Absolute Net Profit vs Margin Health.</p>
                          </div>
                          <div className="flex items-center gap-4">
                             <div className="flex flex-col items-end">
                                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Target Benchmark</span>
                                <span className="text-xl font-mono text-emerald-400">{symbol}{Math.round(convert(scenarios[0].snapshot.netProfit) / 1000)}k</span>
                             </div>
                          </div>
                       </div>

                       <div className="flex-1">
                          <ResponsiveContainer width="100%" height="100%">
                             <ScatterChart margin={{ top: 20, right: 40, bottom: 40, left: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                                <XAxis 
                                  type="number" 
                                  dataKey="margin" 
                                  name="Margin" 
                                  unit="%" 
                                  axisLine={false} 
                                  tickLine={false} 
                                  tick={{fill: '#475569', fontSize: 10}} 
                                  label={{ value: 'Net Margin (%)', position: 'bottom', fill: '#475569', fontSize: 10, fontWeight: 'bold', offset: 20 }}
                                />
                                <YAxis 
                                  type="number" 
                                  dataKey="profit" 
                                  name="Profit" 
                                  unit={symbol} 
                                  axisLine={false} 
                                  tickLine={false} 
                                  tick={{fill: '#475569', fontSize: 10}}
                                  label={{ value: `Net Profit (${symbol})`, angle: -90, position: 'left', fill: '#475569', fontSize: 10, fontWeight: 'bold', offset: 20 }}
                                />
                                <ZAxis type="category" dataKey="name" name="Scenario" />
                                <Tooltip 
                                   cursor={{ strokeDasharray: '3 3' }} 
                                   contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                   itemStyle={{ color: '#fff', fontSize: '11px' }}
                                />
                                <Scatter name="Models" data={scatterData}>
                                   {scatterData.map((entry, index) => (
                                      <Cell 
                                        key={`cell-${index}`} 
                                        fill={entry.id === 'base' ? '#6366f1' : entry.id === editingScenarioId ? '#fbbf24' : entry.profit > scatterData[0].profit ? '#10b981' : '#f43f5e'} 
                                        strokeWidth={selectedIds.includes(entry.id) ? 4 : 0}
                                        stroke="#fff"
                                      />
                                   ))}
                                </Scatter>
                             </ScatterChart>
                          </ResponsiveContainer>
                       </div>
                    </div>
                    <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-indigo-500/5 rounded-full blur-[100px]" />
                 </div>

                 {/* Comparison Matrix Mini Cards */}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <AnalysisMetric label="Best Margin Case" value={Math.max(...scenarios.map(s => s.snapshot.netMargin)).toFixed(1) + '%'} sub="Yield-focused Modeling" />
                    <AnalysisMetric label="Optimal Absolute Case" value={'$' + (Math.max(...scenarios.map(s => s.snapshot.netProfit)) / 1000).toFixed(0) + 'k'} sub="Scale-focused Modeling" />
                    <AnalysisMetric label="Risk Spread" value="±18.4%" sub="Variance across all vault models" />
                 </div>
              </div>
           )}

        </div>
      </div>

      {/* Template Modal */}
      {showTemplates && (
        <div className="fixed inset-0 z-[120] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="bg-white rounded-[40px] w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 border border-white/20">
              <div className="bg-slate-950 p-10 text-white flex justify-between items-center relative">
                 <div>
                    <h3 className="text-3xl font-black tracking-tight uppercase">Strategy Presets</h3>
                    <p className="text-slate-400 text-sm mt-1">Initialize simulations from common business triggers.</p>
                 </div>
                 <button onClick={() => setShowTemplates(false)} className="text-slate-500 hover:text-white transition-colors">
                    <X size={32} />
                 </button>
                 <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full" />
              </div>
              <div className="p-10 space-y-6">
                 {TEMPLATES.map(template => (
                   <div 
                     key={template.id} 
                     className="p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:border-indigo-500 hover:bg-indigo-50/30 transition-all group flex items-center justify-between cursor-pointer"
                     onClick={() => handleCreate('Template', template.name, template.shifts)}
                   >
                      <div className="flex items-center gap-5">
                         <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                            {template.icon}
                         </div>
                         <div>
                            <h4 className="font-black text-slate-900">{template.name}</h4>
                            <div className="flex gap-2 mt-1.5">
                               {template.tags.map(t => (
                                  <span key={t} className="text-[8px] font-black uppercase text-slate-400 tracking-widest">{t}</span>
                               ))}
                            </div>
                         </div>
                      </div>
                      <Badge color="indigo" variant="outline">Select</Badge>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const DriverInput: React.FC<{ label: string, value: number, onChange: (v: number) => void, prefix?: string }> = ({ label, value, onChange, prefix }) => (
  <div className="space-y-2">
     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</label>
     <div className="relative group">
        {prefix && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">{prefix}</span>}
        <input 
           type="number" 
           value={value} 
           onChange={(e) => onChange(Number(e.target.value))}
           className={`w-full ${prefix ? 'pl-8' : 'pl-4'} pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm font-black text-slate-900`}
        />
     </div>
  </div>
);

const DiffRow: React.FC<{ label: string; field: string; section: string; scenarios: Scenario[]; isCurrency?: boolean; }> = ({ label, field, section, scenarios, isCurrency }) => {
  const baseValue = (scenarios[0].snapshot as any)[section][field];
  return (
    <tr className="hover:bg-slate-50/50 transition-colors">
      <td className="p-6">
         <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{label}</span>
      </td>
      {scenarios.map((s, idx) => {
        const val = (s.snapshot as any)[section][field];
        const diff = val - baseValue;
        const isChanged = Math.abs(diff) > 0.001;
        return (
          <td key={s.id} className={`p-6 ${isChanged ? 'bg-indigo-50/10' : ''}`}>
             <div className="flex flex-col">
                <span className="text-sm font-bold text-slate-900">
                   {isCurrency ? `$${val.toLocaleString()}` : val.toLocaleString()}
                </span>
                {idx !== 0 && isChanged && (
                   <div className={`text-[10px] font-black uppercase mt-1 flex items-center gap-1 ${diff > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {diff > 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                      {diff > 0 ? '+' : ''}{isCurrency ? `$${Math.abs(diff).toLocaleString()}` : `${Math.abs(diff).toLocaleString()}`}
                   </div>
                )}
             </div>
          </td>
        );
      })}
    </tr>
  );
};

const AnalysisMetric: React.FC<{ label: string; value: string; sub: string }> = ({ label, value, sub }) => (
  <div className="bg-white p-6 rounded-[24px] border border-slate-200 shadow-sm">
     <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">{label}</span>
     <div className="text-3xl font-black text-slate-900 tracking-tighter mb-1">{value}</div>
     <p className="text-[10px] text-slate-500 font-medium italic">{sub}</p>
  </div>
);

export default ScenarioSimulator;
