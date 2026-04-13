
import React, { useState, useEffect } from 'react';
import { X, Save, RotateCcw, Info, Plus, FileUp, MessageSquare } from 'lucide-react';
import { ProductData, MetricSnapshot, TimePeriod } from '../types';

interface ProductInputPanelProps {
  product?: ProductData;
  period: TimePeriod;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedProduct: ProductData) => void;
}

const ProductInputPanel: React.FC<ProductInputPanelProps> = ({ product, period, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState<Partial<ProductData>>({
    name: '',
    sku: '',
    category: 'Foods',
    metrics: { monthly: [], quarterly: [], annual: [] }
  });

  const [activeMetric, setActiveMetric] = useState<MetricSnapshot | null>(null);

  useEffect(() => {
    if (product) {
      setFormData({ ...product });
      const current = product.metrics[period]?.[0] || null;
      setActiveMetric(current);
    } else {
      setFormData({
        name: '',
        sku: '',
        category: 'Foods',
        metrics: { monthly: [], quarterly: [], annual: [] }
      });
      setActiveMetric(null);
    }
  }, [product, period]);

  if (!isOpen) return null;

  const updateMetric = (section: string, field: string, value: number) => {
    if (!activeMetric) return;
    const newMetric = { ...activeMetric };
    (newMetric as any)[section] = { ...(newMetric as any)[section], [field]: value };
    
    // Auto-recalculate computed fields
    const rev = newMetric.revenueDrivers;
    const cogs = newMetric.cogsDrivers;
    const opex = newMetric.opexDrivers;
    const fin = newMetric.financialDrivers;
    
    newMetric.revenue = (rev.sellingPrice * rev.unitsSold) - rev.discounts;
    newMetric.cogs = Object.values(cogs).reduce((a: any, b: any) => a + b, 0) as number;
    newMetric.opex = Object.values(opex).reduce((a: any, b: any) => a + b, 0) as number;
    const totalFin = Object.values(fin).reduce((a: any, b: any) => a + b, 0) as number;
    
    const grossProfit = newMetric.revenue - newMetric.cogs;
    newMetric.netProfit = grossProfit - newMetric.opex - totalFin;
    newMetric.grossMargin = newMetric.revenue > 0 ? (grossProfit / newMetric.revenue) * 100 : 0;
    newMetric.netMargin = newMetric.revenue > 0 ? (newMetric.netProfit / newMetric.revenue) * 100 : 0;

    setActiveMetric(newMetric);
  };

  const handleSave = () => {
    if (!formData.name || !formData.sku || !activeMetric) return;
    
    const updatedProduct = {
      ...formData,
      metrics: {
        ...formData.metrics,
        [period]: [activeMetric] // For simplicity in this demo, we just update/store the first period found
      }
    } as ProductData;
    
    onSave(updatedProduct);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <div>
            <h2 className="text-lg font-bold text-slate-800">{product ? 'Edit Product' : 'Add New Product'}</h2>
            <p className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Unit Economics Data Entry</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-32">
          
          {/* Core Info */}
          <section className="grid grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Product Name</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-slate-900/5 focus:outline-none" 
                placeholder="e.g. SmartHub v2"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">SKU Code</label>
              <input 
                type="text" 
                value={formData.sku}
                onChange={(e) => setFormData({...formData, sku: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-slate-900/5 focus:outline-none" 
                placeholder="SH-001-V2"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
              <select 
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value as any})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-slate-900/5 focus:outline-none"
              >
                <option value="Foods">Foods</option>
                <option value="Beverage">Beverage</option>
                <option value="Home">Home</option>
                <option value="Services">Services</option>
              </select>
            </div>
          </section>

          {activeMetric && (
            <>
              {/* Revenue Section */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                    Revenue Drivers
                    <Info size={14} className="text-slate-300" />
                  </h3>
                  <div className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                    Net Revenue: ${activeMetric.revenue.toLocaleString()}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <InputGroup label="Unit Price" value={activeMetric.revenueDrivers.sellingPrice} onChange={(v) => updateMetric('revenueDrivers', 'sellingPrice', v)} />
                  <InputGroup label="Units Sold" value={activeMetric.revenueDrivers.unitsSold} onChange={(v) => updateMetric('revenueDrivers', 'unitsSold', v)} />
                  <InputGroup label="Discounts" value={activeMetric.revenueDrivers.discounts} onChange={(v) => updateMetric('revenueDrivers', 'discounts', v)} />
                </div>
              </section>

              {/* COGS Section */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                    COGS Breakdown (Direct)
                    <Info size={14} className="text-slate-300" />
                  </h3>
                  <div className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded">
                    Total COGS: ${activeMetric.cogs.toLocaleString()}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <InputGroup label="Materials" value={activeMetric.cogsDrivers.rawMaterials} onChange={(v) => updateMetric('cogsDrivers', 'rawMaterials', v)} />
                  <InputGroup label="Packaging" value={activeMetric.cogsDrivers.packaging} onChange={(v) => updateMetric('cogsDrivers', 'packaging', v)} />
                  <InputGroup label="Direct Labor" value={activeMetric.cogsDrivers.directLabor} onChange={(v) => updateMetric('cogsDrivers', 'directLabor', v)} />
                  <InputGroup label="Mfg Overhd" value={activeMetric.cogsDrivers.manufacturing} onChange={(v) => updateMetric('cogsDrivers', 'manufacturing', v)} />
                  <InputGroup label="Wastage" value={activeMetric.cogsDrivers.wastage} onChange={(v) => updateMetric('cogsDrivers', 'wastage', v)} />
                  <InputGroup label="Duties" value={activeMetric.cogsDrivers.importDuties} onChange={(v) => updateMetric('cogsDrivers', 'importDuties', v)} />
                  <InputGroup label="In-Freight" value={activeMetric.cogsDrivers.inboundFreight} onChange={(v) => updateMetric('cogsDrivers', 'inboundFreight', v)} />
                  <InputGroup label="QC Testing" value={activeMetric.cogsDrivers.qualityControl} onChange={(v) => updateMetric('cogsDrivers', 'qualityControl', v)} />
                </div>
              </section>

              {/* OPEX Section */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                    Operating Expenses
                    <Info size={14} className="text-slate-300" />
                  </h3>
                  <div className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded">
                    Total OPEX: ${activeMetric.opex.toLocaleString()}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <InputGroup label="Marketing" value={activeMetric.opexDrivers.marketing} onChange={(v) => updateMetric('opexDrivers', 'marketing', v)} />
                  <InputGroup label="Commissions" value={activeMetric.opexDrivers.commissions} onChange={(v) => updateMetric('opexDrivers', 'commissions', v)} />
                  <InputGroup label="Distribution" value={activeMetric.opexDrivers.distribution} onChange={(v) => updateMetric('opexDrivers', 'distribution', v)} />
                  <InputGroup label="Staff Alloc." value={activeMetric.opexDrivers.staffAllocation} onChange={(v) => updateMetric('opexDrivers', 'staffAllocation', v)} />
                  <InputGroup label="Rent Alloc." value={activeMetric.opexDrivers.rentAllocation} onChange={(v) => updateMetric('opexDrivers', 'rentAllocation', v)} />
                  <InputGroup label="Utility Alloc" value={activeMetric.opexDrivers.utilities} onChange={(v) => updateMetric('opexDrivers', 'utilities', v)} />
                </div>
              </section>

              {/* Assumptions & Notes */}
              <section className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  Assumptions & Notes
                  <MessageSquare size={14} className="text-slate-300" />
                </h3>
                <textarea 
                  value={activeMetric.assumptions || ''}
                  onChange={(e) => setActiveMetric({...activeMetric, assumptions: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm h-24 focus:ring-2 focus:ring-slate-900/5 focus:outline-none"
                  placeholder="Note why specific units were chosen or if there was a one-off event..."
                />
              </section>
            </>
          )}

          {!activeMetric && (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
              <Plus size={40} className="text-slate-300" />
              <div>
                <p className="text-slate-600 font-medium">No financial record for this period</p>
                <button 
                  onClick={() => {
                    // Create an empty initialized metric
                    const emptyMetric: MetricSnapshot = {
                      period: period === 'monthly' ? 'Jan' : period === 'quarterly' ? 'Q1' : '2024',
                      revenueDrivers: { sellingPrice: 0, unitsSold: 0, discounts: 0 },
                      cogsDrivers: { rawMaterials: 0, packaging: 0, directLabor: 0, manufacturing: 0, wastage: 0, importDuties: 0, inboundFreight: 0, qualityControl: 0 },
                      opexDrivers: { marketing: 0, commissions: 0, distribution: 0, storage: 0, utilities: 0, rentAllocation: 0, staffAllocation: 0, adminOverhead: 0, depreciation: 0, paymentFees: 0, taxes: 0 },
                      financialDrivers: { interestCosts: 0, fxImpact: 0, oneOffCosts: 0 },
                      revenue: 0, cogs: 0, opex: 0, netProfit: 0, grossMargin: 0, netMargin: 0
                    };
                    setActiveMetric(emptyMetric);
                  }}
                  className="mt-2 text-emerald-600 font-bold text-sm hover:underline"
                >
                  Create initial data point
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t border-slate-200 flex flex-col gap-3">
          <div className="flex gap-3">
            <button 
              onClick={handleSave}
              className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg"
            >
              <Save size={18} />
              Save Changes
            </button>
            <button 
              onClick={onClose}
              className="px-6 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
          </div>
          <button className="flex items-center justify-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors py-2 border border-dashed border-slate-200 rounded-lg">
            <FileUp size={14} />
            Bulk Import CSV/Excel
          </button>
        </div>

      </div>
    </div>
  );
};

const InputGroup: React.FC<{ label: string; value: number; onChange: (v: number) => void }> = ({ label, value, onChange }) => (
  <div>
    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{label}</label>
    <div className="relative">
      <span className="absolute left-3 inset-y-0 flex items-center text-slate-400 text-xs">$</span>
      <input 
        type="number" 
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full pl-6 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-slate-900/5 focus:outline-none font-medium" 
      />
    </div>
  </div>
);

export default ProductInputPanel;
