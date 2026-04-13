
import React, { useState, useMemo } from 'react';
import { 
  Store, 
  TrendingUp, 
  MapPin, 
  User, 
  ArrowUpRight, 
  ArrowDownRight, 
  Search, 
  Filter, 
  BarChart3, 
  Globe, 
  ShoppingBag,
  Sparkles,
  ArrowRight,
  Target,
  LayoutGrid,
  Plus,
  Database,
  Map as MapIcon
} from 'lucide-react';
import { ShopData, ProductData, NavigationPage, ProfitLensSettings } from '../types';
import { SHOPS, PRODUCTS } from '../constants';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';

interface ShopsHubProps {
  onNavigate: (page: NavigationPage) => void;
  onAddShop: () => void;
  settings: ProfitLensSettings;
}

const ShopsHub: React.FC<ShopsHubProps> = ({ onNavigate, onAddShop, settings }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShopId, setSelectedShopId] = useState<string | null>(SHOPS.length > 0 ? SHOPS[0].id : null);
  const isDark = settings.theme === 'dark';

  const filteredShops = useMemo(() => {
    return SHOPS.filter(s => 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      s.location.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const selectedShop = useMemo(() => 
    SHOPS.find(s => s.id === selectedShopId) || (SHOPS.length > 0 ? SHOPS[0] : null), 
  [selectedShopId]);

  const comparisonData = SHOPS.map(s => ({
    name: s.name,
    Revenue: s.performance.revenue / 1000,
    Profit: s.performance.profit / 1000,
    Margin: s.performance.margin
  })).sort((a, b) => b.Revenue - a.Revenue);

  const productPerformanceInShop = useMemo(() => {
    if (!selectedShop) return [];
    return PRODUCTS.map(p => ({
      name: p.name,
      revenue: selectedShop.productSales[p.id] || 0
    })).filter(p => p.revenue > 0);
  }, [selectedShop]);

  if (SHOPS.length === 0) {
    return (
      <div className="space-y-8 animate-in fade-in duration-700 pb-20">
        <div className={`p-8 rounded-[40px] border flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 transition-colors ${
          isDark ? 'bg-[#0a0b14] border-white/5 text-white' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center gap-6">
             <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center shadow-xl shadow-slate-900/20 transition-colors ${
               isDark ? 'bg-brand-gold text-slate-900' : 'bg-slate-900 text-white'
             }`}>
                <Store size={32} />
             </div>
             <div>
                <h2 className="text-3xl font-black tracking-tighter uppercase">Retail Intelligence Hub</h2>
                <p className="text-sm text-slate-500 font-medium">Comparative analysis across flagship stores, partners, and digital channels.</p>
             </div>
          </div>
          <div className="flex gap-3">
             <Button variant="primary" size="sm" icon={<Plus size={16} />} onClick={onAddShop}>Provision First Shop</Button>
          </div>
        </div>

        <div className={`py-40 flex flex-col items-center justify-center rounded-[48px] border-2 border-dashed text-center ${
          isDark ? 'bg-[#0a0b14] border-white/5 text-slate-600' : 'bg-white border-slate-200 text-slate-400'
        }`}>
           <MapIcon size={64} className="mb-6 opacity-20" />
           <h3 className={`text-2xl font-black uppercase tracking-tight ${isDark ? 'text-slate-400' : 'text-slate-900'}`}>No Retail Locations Configured</h3>
           <p className="text-sm font-medium max-w-sm mt-3 leading-relaxed">
             Provision flagship stores or digital channels to begin regional margin analysis.
           </p>
           <div className="mt-8 flex gap-4">
              <Button variant="primary" onClick={() => onNavigate('shop_importer')} icon={<Database size={16} />}>Sync Regional Data</Button>
              <Button variant="outline" onClick={onAddShop}>Manual Provision</Button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      
      {/* Header */}
      <div className={`p-8 rounded-[40px] border flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 transition-colors ${
        isDark ? 'bg-[#0a0b14] border-white/5 text-white' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-6">
           <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center shadow-xl shadow-slate-900/20 transition-colors ${
             isDark ? 'bg-brand-gold text-slate-900' : 'bg-slate-900 text-white'
           }`}>
              <Store size={32} />
           </div>
           <div>
              <h2 className="text-3xl font-black tracking-tighter uppercase">Retail Intelligence Hub</h2>
              <p className="text-sm text-slate-500 font-medium">Comparative analysis across flagship stores, partners, and digital channels.</p>
           </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
           <Button variant="outline" size="sm" icon={<Database size={16} />} onClick={() => onNavigate('shop_importer')}>Retail Ingress</Button>
           <Button variant="primary" size="sm" icon={<Plus size={16} />} onClick={onAddShop}>Provision Shop</Button>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-6 mb-8">
        <div className="relative flex-1 group">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
           <input 
              type="text" 
              placeholder="Find shop or location..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-11 pr-4 py-3 border rounded-2xl focus:outline-none focus:ring-4 transition-all text-sm font-bold ${
                isDark ? 'bg-white/5 border-white/10 text-white focus:ring-brand-gold/10' : 'bg-slate-50 border-slate-200 text-slate-900 focus:ring-indigo-500/10'
              }`}
           />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
         
         {/* Left: Shop Leaderboard */}
         <div className="space-y-6">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] px-2 flex items-center gap-2">
               <Globe size={14} /> Regional Performance Matrix
            </h3>
            <div className="space-y-4">
               {filteredShops.map(shop => (
                  <div 
                    key={shop.id}
                    onClick={() => setSelectedShopId(shop.id)}
                    className={`p-6 rounded-[32px] border cursor-pointer transition-all ${
                      selectedShopId === shop.id 
                        ? (isDark ? 'bg-brand-gold border-brand-gold shadow-xl shadow-brand-gold/10 text-slate-900' : 'bg-white border-slate-900 shadow-xl ring-2 ring-slate-900/5') 
                        : (isDark ? 'bg-white/2 border-white/5 opacity-60 hover:opacity-100' : 'bg-white border-slate-100 hover:border-slate-300')
                    }`}
                  >
                     <div className="flex justify-between items-start mb-4">
                        <Badge color={shop.type === 'Online' ? 'indigo' : shop.type === 'Flagship' ? 'amber' : 'slate'} variant="solid">{shop.type}</Badge>
                        <div className="text-right">
                           <span className={`text-[10px] font-black uppercase ${selectedShopId === shop.id ? 'text-slate-900/60' : 'text-slate-400'}`}>Margin</span>
                           <p className="text-lg font-black">{shop.performance.margin}%</p>
                        </div>
                     </div>
                     <h4 className="text-xl font-black tracking-tight">{shop.name}</h4>
                     <p className={`text-xs font-bold uppercase tracking-widest mt-1 ${selectedShopId === shop.id ? 'text-slate-900/60' : 'text-slate-400'}`}>{shop.location}</p>
                     
                     <div className="mt-6 pt-4 border-t border-current/10 flex justify-between items-center">
                        <div className="space-y-1">
                           <span className={`text-[9px] font-black uppercase ${selectedShopId === shop.id ? 'text-slate-900/60' : 'text-slate-400'}`}>Est. Revenue</span>
                           <p className="text-sm font-black">${(shop.performance.revenue / 1000).toLocaleString()}k</p>
                        </div>
                        <ArrowRight size={20} className={selectedShopId === shop.id ? 'translate-x-1' : 'opacity-20'} />
                     </div>
                  </div>
               ))}
            </div>
         </div>

         {/* Center/Right: Deep Analytics Canvas */}
         <div className="xl:col-span-2 space-y-8">
            
            {/* Comparison Bar Chart */}
            <section className={`p-10 rounded-[48px] border shadow-sm ${isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'}`}>
               <div className="flex justify-between items-center mb-10">
                  <div>
                     <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <BarChart3 size={16} /> Aggregate Channel Comparison
                     </h3>
                     <p className={`text-sm font-bold mt-1 ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>Revenue vs. Profit (USD '000s)</p>
                  </div>
                  <Badge color="slate">Top 5 Units</Badge>
               </div>
               
               <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={comparisonData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#ffffff05' : '#f1f5f9'} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} dy={15} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                        <Tooltip 
                           cursor={{fill: isDark ? '#ffffff02' : '#f8fafc'}}
                           contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', fontSize: '11px' }}
                        />
                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '30px', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                        <Bar dataKey="Revenue" fill={isDark ? '#D4AF37' : '#0f172a'} radius={[4, 4, 0, 0]} barSize={40} />
                        <Bar dataKey="Profit" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
                     </BarChart>
                  </ResponsiveContainer>
               </div>
            </section>

            {/* Shop Detail & Product Penetration */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               {selectedShop && (
                 <div className={`p-8 rounded-[40px] border shadow-sm space-y-8 ${isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center justify-between">
                       <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <ShoppingBag size={16} /> Unit Sales Distribution
                       </h3>
                       <span className="text-[10px] font-black text-indigo-600 uppercase bg-indigo-50 px-2 py-0.5 rounded">{selectedShop.name}</span>
                    </div>

                    <div className="space-y-6">
                       {productPerformanceInShop.map(item => {
                          const totalRev = comparisonData.find(d => d.name === selectedShop.name)?.Revenue || 1;
                          const percentage = (item.revenue / (totalRev * 1000)) * 100;
                          return (
                             <div key={item.name} className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                                   <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>{item.name}</span>
                                   <span className={isDark ? 'text-white' : 'text-slate-900'}>${(item.revenue / 1000).toLocaleString()}k</span>
                                </div>
                                <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}>
                                   <div 
                                     className="h-full bg-brand-gold transition-all duration-1000" 
                                     style={{ width: `${percentage}%` }} 
                                   />
                                </div>
                             </div>
                          );
                       })}
                       {productPerformanceInShop.length === 0 && <p className="text-xs text-slate-400 italic text-center py-4">No product data linked to this shop.</p>}
                    </div>

                    <div className={`pt-6 border-t ${isDark ? 'border-white/5' : 'border-slate-50'}`}>
                       <button className="w-full py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                          View Full SKU Ledger <ArrowUpRight size={14} />
                       </button>
                    </div>
                 </div>
               )}

               {selectedShop && (
                 <div className={`p-8 rounded-[40px] border shadow-sm relative overflow-hidden ${isDark ? 'bg-indigo-950/20 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'}`}>
                    <div className="relative z-10 h-full flex flex-col justify-between">
                       <div className="space-y-4">
                          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 block">Location Governance</span>
                          <div className="flex items-center gap-4">
                             <div className="w-14 h-14 rounded-full bg-white border-4 border-indigo-200 flex items-center justify-center text-lg font-black text-indigo-600 shadow-sm">
                                {selectedShop.manager.split(' ').map(n => n[0]).join('')}
                             </div>
                             <div>
                                <p className="text-xl font-black text-slate-900">{selectedShop.manager}</p>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Store Director • {selectedShop.location}</p>
                             </div>
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-4 mt-8">
                        <div className="bg-white/60 p-4 rounded-2xl border border-indigo-100/50">
                           <span className="text-[8px] font-black text-slate-400 uppercase block mb-1">Conversion</span>
                           <span className="text-lg font-black text-slate-900">{selectedShop.performance.conversion}%</span>
                        </div>
                        <div className="bg-white/60 p-4 rounded-2xl border border-indigo-100/50">
                           <span className="text-[8px] font-black text-slate-400 uppercase block mb-1">MoM Growth</span>
                           <span className="text-lg font-black text-emerald-600">+4.2%</span>
                        </div>
                     </div>

                     <div className="bg-slate-900 p-6 rounded-[24px] text-white mt-8 shadow-xl relative overflow-hidden group">
                        <div className="relative z-10 flex items-center gap-4">
                           <Sparkles size={20} className="text-brand-gold animate-pulse" />
                           <p className="text-[11px] font-medium leading-relaxed italic opacity-80">
                             "This boutique is over-indexing on Beverage volume. Recommend increasing local inventory of Artisan Roast to prevent Q3 stockouts."
                           </p>
                        </div>
                        <div className="absolute top-0 right-0 w-24 h-24 bg-brand-gold/10 blur-2xl rounded-full" />
                     </div>
                  </div>
                  <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-indigo-500/5 blur-3xl rounded-full" />
               </div>
               )}
            </div>

            {/* Target vs Actual Grid */}
            <section className={`p-10 rounded-[48px] border shadow-sm ${isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'}`}>
               <div className="flex items-center gap-2 mb-8">
                  <Target size={20} className="text-indigo-600" />
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Efficiency Benchmarks</h3>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <BenchmarkItem label="Sales per Sq Ft" value="$1,240" target="$1,100" positive isDark={isDark} />
                  <BenchmarkItem label="OPEX / Rev Ratio" value="22.4%" target="20.0%" positive={false} isDark={isDark} />
                  <BenchmarkItem label="Inventory Turn" value="14.2x" target="12.0x" positive isDark={isDark} />
               </div>
            </section>
         </div>
      </div>
    </div>
  );
};

const BenchmarkItem: React.FC<{ label: string; value: string; target: string; positive: boolean; isDark: boolean }> = ({ label, value, target, positive, isDark }) => (
  <div className={`p-6 rounded-[32px] border ${isDark ? 'bg-white/2 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
     <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-4">{label}</span>
     <div className="flex items-baseline justify-between">
        <span className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>{value}</span>
        <div className={`flex items-center gap-1 text-[10px] font-black ${positive ? 'text-emerald-500' : 'text-rose-500'}`}>
           {positive ? <TrendingUp size={12} /> : <TrendingUp size={12} className="rotate-180" />}
           Target: {target}
        </div>
     </div>
  </div>
);

export default ShopsHub;
