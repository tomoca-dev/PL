
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  Trash2, 
  Archive, 
  Edit3, 
  CheckSquare, 
  Square,
  Package,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Activity,
  User,
  ExternalLink,
  ChevronRight,
  Download,
  Upload,
  Layers
} from 'lucide-react';
import { ProductData, PnLBreakdown } from '../types';
import { calculatePnL } from '../utils/pnlEngine';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

interface PortfolioManagerProps {
  productList: ProductData[];
  setProductList: React.Dispatch<React.SetStateAction<ProductData[]>>;
  onEditProduct: (product: ProductData) => void;
  onViewProduct: (productId: string) => void;
}

const PortfolioManager: React.FC<PortfolioManagerProps> = ({ 
  productList, 
  setProductList, 
  onEditProduct, 
  onViewProduct 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const filteredProducts = useMemo(() => {
    return productList.filter(p => {
      const matchesSearch = (p.name || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                            (p.sku || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
      const isNotArchived = p.status !== 'archived';
      return matchesSearch && matchesCategory && isNotArchived;
    });
  }, [productList, searchQuery, categoryFilter]);

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredProducts.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredProducts.map(p => p.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleBulkArchive = () => {
    const updated = productList.map(p => selectedIds.has(p.id) ? { ...p, status: 'archived' as const } : p);
    setProductList(updated);
    setSelectedIds(new Set());
  };

  const handleCreateProduct = () => {
    const newProductTemplate: ProductData = {
      id: `new-${Date.now()}`,
      sku: 'SKU-PENDING',
      name: 'New Product Unit',
      category: 'Foods',
      status: 'active',
      healthScore: 0,
      metrics: {
        monthly: [],
        quarterly: [],
        annual: []
      }
    };
    onEditProduct(newProductTemplate);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Package className="text-indigo-600" size={28} /> Product Portfolio
          </h2>
          <p className="text-sm text-slate-500 font-medium mt-1">Catalog management and lifecycle control for {filteredProducts.length} active SKUs.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" icon={<Upload size={16} />}>Bulk Upload</Button>
          <Button variant="primary" size="sm" icon={<Plus size={16} />} onClick={handleCreateProduct}>Create SKU</Button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search by SKU, Name or Category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm font-medium"
          />
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 lg:pb-0">
          <FilterButton active={categoryFilter === 'All'} onClick={() => setCategoryFilter('All')}>All</FilterButton>
          <FilterButton active={categoryFilter === 'Foods'} onClick={() => setCategoryFilter('Foods')}>Foods</FilterButton>
          <FilterButton active={categoryFilter === 'Beverage'} onClick={() => setCategoryFilter('Beverage')}>Beverage</FilterButton>
          <FilterButton active={categoryFilter === 'Services'} onClick={() => setCategoryFilter('Services')}>Services</FilterButton>
        </div>
      </div>

      {/* Bulk Actions Floating Bar */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[60] bg-slate-900 text-white px-8 py-4 rounded-[24px] shadow-2xl border border-white/10 flex items-center gap-8 animate-in slide-in-from-bottom duration-300">
          <div className="flex items-center gap-3 pr-8 border-r border-white/10">
            <span className="text-lg font-black">{selectedIds.size}</span>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Selected</span>
          </div>
          <div className="flex items-center gap-6">
            <BulkAction icon={<Archive size={16} />} label="Archive" onClick={handleBulkArchive} />
            <BulkAction icon={<Layers size={16} />} label="Change Category" onClick={() => {}} />
            <BulkAction icon={<Download size={16} />} label="Export Data" onClick={() => {}} />
            <BulkAction icon={<Trash2 size={16} />} label="Delete" color="text-rose-400" onClick={() => {}} />
          </div>
          <button onClick={() => setSelectedIds(new Set())} className="ml-4 p-2 hover:bg-white/10 rounded-full transition-all">
            <Square className="text-slate-500" size={16} />
          </button>
        </div>
      )}

      {/* Catalog Table */}
      <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-200">
              <th className="p-5 w-12">
                <button onClick={toggleSelectAll} className="text-slate-400 hover:text-indigo-600 transition-colors">
                  {selectedIds.size === filteredProducts.length ? <CheckSquare size={18} className="text-indigo-600" /> : <Square size={18} />}
                </button>
              </th>
              <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product Details</th>
              <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Owner</th>
              <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Health Score</th>
              <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Latest Performance</th>
              <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sync</th>
              <th className="p-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredProducts.map(p => (
              <ProductRow 
                key={p.id} 
                product={p} 
                isSelected={selectedIds.has(p.id)}
                onToggle={() => toggleSelect(p.id)}
                onEdit={() => onEditProduct(p)}
                onView={() => onViewProduct(p.id)}
              />
            ))}
          </tbody>
        </table>
        {filteredProducts.length === 0 && (
          <div className="py-20 text-center space-y-4">
             <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto border border-slate-100">
                <Search className="text-slate-300" size={32} />
             </div>
             <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">No products found matching criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

const ProductRow: React.FC<{ 
  product: ProductData; 
  isSelected: boolean; 
  onToggle: () => void; 
  onEdit: () => void;
  onView: () => void;
}> = ({ product, isSelected, onToggle, onEdit, onView }) => {
  const latestMetrics = product.metrics?.monthly?.[0];
  const pnl = latestMetrics ? calculatePnL(latestMetrics) : null;
  const healthColor = product.healthScore !== undefined && product.healthScore > 85 ? 'text-emerald-500' : product.healthScore !== undefined && product.healthScore > 60 ? 'text-amber-500' : 'text-rose-500';

  return (
    <tr className={`group transition-all hover:bg-slate-50/50 ${isSelected ? 'bg-indigo-50/30' : ''}`}>
      <td className="p-5 align-top">
        <button onClick={onToggle} className="text-slate-400 hover:text-indigo-600 transition-colors">
          {isSelected ? <CheckSquare size={18} className="text-indigo-600" /> : <Square size={18} />}
        </button>
      </td>
      <td className="p-5 align-top">
        <div className="flex gap-4">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 shrink-0 group-hover:scale-110 transition-transform duration-500">
            <Package size={24} />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-black text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer flex items-center gap-2" onClick={onView}>
              {product.name} <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </h4>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{product.sku}</span>
              <Badge color="slate" variant="soft">{product.category}</Badge>
            </div>
          </div>
        </div>
      </td>
      <td className="p-5 align-top">
        <div className="flex items-center gap-2 text-slate-700">
          <div className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-[9px] font-black text-indigo-600">
            {product.owner?.split(' ').map(n => n[0]).join('') || '??'}
          </div>
          <span className="text-xs font-bold">{product.owner || 'Unassigned'}</span>
        </div>
      </td>
      <td className="p-5 align-top">
        <div className="space-y-2">
          <div className="flex justify-between items-center w-24">
            <span className={`text-xs font-black ${healthColor}`}>{product.healthScore ?? 0}%</span>
            <Activity size={12} className={healthColor} />
          </div>
          <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
             <div 
               className={`h-full transition-all duration-1000 ${healthColor.replace('text', 'bg')}`}
               style={{ width: `${product.healthScore ?? 0}%` }}
             />
          </div>
        </div>
      </td>
      <td className="p-5 align-top">
        {pnl ? (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-black text-slate-900">{pnl.netMargin.toFixed(1)}%</span>
              {pnl.netMargin > 15 ? <TrendingUp size={14} className="text-emerald-500" /> : <TrendingDown size={14} className="text-rose-500" />}
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Net Margin (LTM)</p>
          </div>
        ) : (
          <span className="text-[10px] font-bold text-slate-300 uppercase italic">No data</span>
        )}
      </td>
      <td className="p-5 align-top">
        <div className="flex items-center gap-2">
           <div className={`w-2 h-2 rounded-full ${product.lastSyncStatus === 'healthy' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Verified</span>
        </div>
      </td>
      <td className="p-5 align-top text-right">
        <div className="flex justify-end gap-1">
          <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all" onClick={onEdit}>
            <Edit3 size={16} />
          </button>
          <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all" onClick={onView}>
            <ChevronRight size={18} />
          </button>
        </div>
      </td>
    </tr>
  );
};

const FilterButton: React.FC<{ children: React.ReactNode; active: boolean; onClick: () => void }> = ({ children, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${active ? 'bg-slate-900 text-white shadow-lg' : 'bg-white border border-slate-200 text-slate-400 hover:bg-slate-50'}`}
  >
    {children}
  </button>
);

const BulkAction: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void; color?: string }> = ({ icon, label, onClick, color }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/10 transition-all ${color || 'text-white'}`}
  >
    {icon}
    <span className="text-[10px] font-black uppercase tracking-[0.2em]">{label}</span>
  </button>
);

export default PortfolioManager;
