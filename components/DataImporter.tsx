
import React, { useState, useRef, useMemo } from 'react';
import { 
  Database, 
  Upload, 
  ChevronRight, 
  LayoutGrid, 
  History, 
  ShieldCheck, 
  Save, 
  Play,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  Loader2,
  ArrowRight,
  ShieldAlert,
  Fingerprint,
  Activity,
  Search,
  FileSearch,
  Zap,
  BarChart3,
  TrendingUp,
  BrainCircuit,
  AlertCircle,
  Copy,
  UserCheck,
  Image as ImageIcon,
  FileText,
  MousePointer2,
  Split,
  Eye,
  Plus,
  Package,
  ArrowDownRight
} from 'lucide-react';
import { ProductData, ImportMapping, ValidationError, NavigationPage, Anomaly, UserAccount, OCRValue, SmartRule, ProfitLensSettings } from '../types';
import { detectIntelligenceAnomalies, suggestMappingML, parseInvoiceOCR } from '../services/gemini';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

interface DataImporterProps {
  onImport: (product: ProductData) => void;
  onNavigate: (page: NavigationPage) => void;
  user: UserAccount;
  settings: ProfitLensSettings;
}

const SMART_RULES: SmartRule[] = [
  { id: 'r1', triggerField: 'Vendor', triggerValue: 'AWS', action: 'Split', config: { 'Product R&D': 0.6, 'Operations': 0.4 } },
  { id: 'r2', triggerField: 'Memo', triggerValue: 'Marketing', action: 'Allocate', config: { 'Department': 'Marketing' } },
];

const DataImporter: React.FC<DataImporterProps> = ({ onImport, onNavigate, user, settings }) => {
  const [step, setStep] = useState<'upload' | 'ocr' | 'mapping' | 'transforms' | 'validation' | 'complete'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [ocrData, setOcrData] = useState<Record<string, OCRValue>>({});
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const [isAiSuggesting, setIsAiSuggesting] = useState(false);
  const [aiAnomalies, setAiAnomalies] = useState<Anomaly[]>([]);
  const [batchItems, setBatchItems] = useState<any[]>([]);
  const [progress, setProgress] = useState(0);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isJunior = user.role === 'Analyst';
  const isTrusted = user.trustedScore > 90;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    setFile(selectedFile);

    if (selectedFile.type.startsWith('image/')) {
       setStep('ocr');
       const extracted = await parseInvoiceOCR("mock-base64");
       setOcrData(extracted);
    } else {
       setStep('mapping');
       handleSmartSuggest(['Net Amount', 'SKU-01', 'Logistics Charge', 'Q3 Sales']);
    }
  };

  const handleSmartSuggest = async (headers: string[]) => {
    setIsAiSuggesting(true);
    const suggested = await suggestMappingML(headers);
    setMappings(suggested);
    setIsAiSuggesting(false);
  };

  const startValidation = async () => {
    setStep('validation');
    setIsAiAnalyzing(true);
    let currentProgress = 0;
    
    const interval = setInterval(() => {
      currentProgress += 10;
      setProgress(currentProgress);
      if (currentProgress >= 100) clearInterval(interval);
    }, 60);

    // Simulate finding multiple products in the batch data
    const detectedItems = [
      { id: 'b1', name: 'Premium Espresso Beans', sku: 'BEV-ES-101', revenue: 45000, margin: 24.5, risk: 'Low' },
      { id: 'b2', name: 'Dark Roast Blend', sku: 'BEV-DR-202', revenue: 32000, margin: 18.2, risk: 'Low' },
      { id: 'b3', name: 'Organic Honey Sachet', sku: 'FOD-HN-003', revenue: 12500, margin: 4.1, risk: 'High' },
      { id: 'b4', name: 'Barista Milk Pack', sku: 'FOD-ML-404', revenue: 8900, margin: 12.8, risk: 'Medium' },
    ];
    setBatchItems(detectedItems);

    const mockProductForScan: ProductData = {
        id: 'scanning',
        sku: 'SCAN-001',
        name: file?.name || 'Batch',
        category: 'Services',
        metrics: { monthly: [{
            period: 'Mar',
            revenueDrivers: { sellingPrice: 950, unitsSold: 120, discounts: 2000 },
            cogsDrivers: { rawMaterials: 0, packaging: 0, directLabor: 12000, manufacturing: 0, wastage: 0, importDuties: 0, inboundFreight: 0, qualityControl: 2000 },
            opexDrivers: { marketing: 15000, commissions: 5000, distribution: 0, storage: 1000, utilities: 200, rentAllocation: 2000, staffAllocation: 10000, adminOverhead: 2000, depreciation: 1000, paymentFees: 1200, taxes: 0 },
            financialDrivers: { interestCosts: 0, fxImpact: 0, oneOffCosts: 0 },
            revenue: 112000, cogs: 14000, opex: 47400, netProfit: 50600, grossMargin: 87.5, netMargin: 45.2, satisfactionScore: 92.0
          }], quarterly: [], annual: [] }
    };

    const anomalies = await detectIntelligenceAnomalies(mockProductForScan);
    setAiAnomalies([...anomalies, {
         id: 'stat-01',
         field: 'Organic Honey (SKU-003)',
         timestamp: Date.now(),
         value: 4.1,
         expectedRange: [12, 18],
         severity: 'Critical',
         description: 'Margin Erosion: Significant variance in raw material cost vs. sales price detected for this specific item.',
         status: 'Open',
         type: 'Variance',
         aiConfidence: 0.96,
         zScore: 4.8
    }]);
    setIsAiAnalyzing(false);
  };

  const handleFinalImport = () => {
    if (!isTrusted && isJunior) {
       alert("Batch submitted for review. Senior Admin notified.");
       onNavigate('dashboard');
       return;
    }

    // Import each product from the batch as a separate entity
    batchItems.forEach((item, idx) => {
      const importedProduct: ProductData = {
        id: `imported-${item.sku}-${Date.now()}`,
        sku: item.sku,
        name: item.name,
        category: item.sku.startsWith('BEV') ? 'Beverage' : 'Foods',
        owner: user.name,
        status: 'active',
        healthScore: item.risk === 'High' ? 42 : item.risk === 'Medium' ? 68 : 94,
        lastSyncStatus: 'healthy',
        metrics: {
          monthly: [
            {
              period: 'Mar',
              revenueDrivers: { sellingPrice: item.revenue / 100, unitsSold: 100, discounts: 500 },
              cogsDrivers: { rawMaterials: item.revenue * 0.4, packaging: 500, directLabor: 2000, manufacturing: 500, wastage: 100, importDuties: 0, inboundFreight: 100, qualityControl: 50 },
              opexDrivers: { marketing: 2000, commissions: 500, distribution: 300, storage: 100, utilities: 50, rentAllocation: 400, staffAllocation: 1000, adminOverhead: 200, depreciation: 100, paymentFees: 300, taxes: 0 },
              financialDrivers: { interestCosts: 50, fxImpact: 0, oneOffCosts: 0 },
              revenue: item.revenue,
              cogs: item.revenue * 0.5,
              opex: item.revenue * 0.2,
              netProfit: item.revenue * (item.margin / 100),
              grossMargin: 50,
              netMargin: item.margin
            }
          ],
          quarterly: [],
          annual: []
        }
      };
      onImport(importedProduct);
    });

    setStep('complete');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      
      {/* Header */}
      <div className="bg-white dark:bg-[#0a0b14] p-8 rounded-[40px] border border-slate-200 dark:border-white/5 shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
        <div className="flex items-center gap-6">
           <div className="w-16 h-16 bg-slate-900 rounded-[24px] flex items-center justify-center text-white shadow-xl shadow-slate-900/20">
              <ShieldCheck size={32} />
           </div>
           <div>
              <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Autonomous Ingress</h2>
              <p className="text-sm text-slate-500 font-medium flex items-center gap-2">
                Unified OCR, ML Mapping, and Statistical Audit.
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase">
                  Trusted Score: {user.trustedScore}%
                </span>
              </p>
           </div>
        </div>
        <div className="flex gap-4">
           <Button variant="outline" size="sm" icon={<History size={16} />}>Mapping Vault</Button>
           <Button variant="primary" size="sm" icon={<Zap size={16} />}>Instant Autopost</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
         {/* Status Sidebar */}
         <div className="space-y-6">
            <section className="bg-white dark:bg-[#0a0b14] p-6 rounded-[32px] border border-slate-200 dark:border-white/5 shadow-sm space-y-6">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Pipeline Logic</h3>
               <div className="space-y-2">
                  <StageItem label="Capture & OCR" active={step === 'upload' || step === 'ocr'} completed={step !== 'upload' && step !== 'ocr'} />
                  <StageItem label="Smart Mapping" active={step === 'mapping'} completed={step !== 'upload' && step !== 'ocr' && step !== 'mapping'} />
                  <StageItem label="Transforms" active={step === 'transforms'} completed={step === 'validation' || step === 'complete'} />
                  <StageItem label="Forensic Review" active={step === 'validation'} completed={step === 'complete'} />
               </div>
            </section>

            <div className="bg-slate-900 p-8 rounded-[32px] text-white shadow-2xl relative overflow-hidden group">
               <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-2">
                     <ShieldCheck className="text-emerald-400" size={18} />
                     <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Sage Mode v2.4</span>
                  </div>
                  <h4 className="text-lg font-black leading-tight">Batch Intelligence</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                    Detects individual product unit economics automatically from messy source data.
                  </p>
               </div>
               <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
            </div>
         </div>

         {/* Main Stage */}
         <div className="xl:col-span-3">
            
            {step === 'upload' && (
               <div className="bg-white dark:bg-[#0a0b14] p-12 rounded-[48px] border border-slate-200 dark:border-white/5 shadow-xl space-y-10 animate-in fade-in duration-500 text-center">
                  <div 
                     onClick={() => fileInputRef.current?.click()}
                     className="group border-4 border-dashed border-slate-100 dark:border-white/5 rounded-[40px] p-24 hover:border-indigo-500/40 hover:bg-slate-50 dark:hover:bg-white/2 transition-all cursor-pointer relative overflow-hidden"
                  >
                     <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
                     <div className="relative z-10 flex flex-col items-center gap-6">
                        <div className="w-24 h-24 bg-white dark:bg-white/10 rounded-3xl flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-lg group-hover:scale-110 transition-all duration-500">
                           <Upload className="text-indigo-600 dark:text-indigo-400" size={42} />
                        </div>
                        <div className="space-y-2">
                           <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Financial Batch Ingress</h3>
                           <p className="text-slate-400 font-medium max-w-sm mx-auto">Drop CSV or Excel with multiple product lines here.</p>
                        </div>
                     </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                     <IngressFeature icon={<ImageIcon size={20} />} label="Vision Extraction" />
                     <IngressFeature icon={<History size={20} />} label="ML Mapping suggestions" />
                     <IngressFeature icon={<Split size={20} />} label="Itemized Decomposition" />
                  </div>
               </div>
            )}

            {step === 'ocr' && (
               <div className="bg-white dark:bg-[#0a0b14] p-10 rounded-[48px] border border-slate-200 dark:border-white/5 shadow-xl space-y-10 animate-in slide-in-from-right-4 duration-500">
                  <div className="flex justify-between items-center pb-8 border-b border-slate-100 dark:border-white/5">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                           <ImageIcon size={24} />
                        </div>
                        <div>
                           <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase">Vision Table Extraction</h3>
                           <p className="text-xs text-slate-400 font-bold tracking-widest mt-1">Multi-item detection for {file?.name}</p>
                        </div>
                     </div>
                     <Badge color="emerald">OCR Active</Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                     <div className="bg-slate-950 rounded-3xl aspect-[3/4] flex items-center justify-center text-slate-700 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                        <FileText size={80} className="opacity-20" />
                        <div className="absolute bottom-8 left-8 space-y-2">
                           <div className="h-4 w-32 bg-emerald-500/20 border border-emerald-500/40 rounded flex items-center px-2 text-[8px] font-bold text-emerald-400">BATCH VALID 98%</div>
                        </div>
                     </div>
                     <div className="space-y-6">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Extracted Data Points</h4>
                        <div className="space-y-3">
                           {(Object.entries(ocrData) as [string, OCRValue][]).map(([key, val]) => (
                             <div key={key} className="p-5 bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 rounded-2xl flex justify-between items-center group hover:border-indigo-400 transition-all">
                                <div>
                                   <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">{key}</span>
                                   <p className="text-sm font-black text-slate-900 dark:text-white">{val.text}</p>
                                </div>
                                <div className={`text-[10px] font-black uppercase px-2 py-1 rounded ${val.confidence > 0.9 ? 'text-emerald-600 bg-emerald-50' : 'text-amber-600 bg-amber-50'}`}>
                                   {Math.round(val.confidence * 100)}% Match
                                </div>
                             </div>
                           ))}
                        </div>
                        <Button variant="primary" className="w-full py-5 rounded-[24px]" onClick={() => setStep('mapping')}>Map and Decompose</Button>
                     </div>
                  </div>
               </div>
            )}

            {step === 'mapping' && (
               <div className="bg-white dark:bg-[#0a0b14] p-10 rounded-[48px] border border-slate-200 dark:border-white/5 shadow-xl space-y-10 animate-in slide-in-from-right-4">
                  <div className="flex justify-between items-center border-b pb-8 border-slate-100 dark:border-white/5">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-slate-100 dark:bg-white/5 rounded-2xl flex items-center justify-center text-indigo-600">
                           <LayoutGrid size={24} />
                        </div>
                        <div>
                           <h3 className="text-xl font-black text-slate-900 dark:text-white">ML Mapping Intelligence</h3>
                           <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Found 4 distinct products in source</p>
                        </div>
                     </div>
                     {isAiSuggesting && <div className="flex items-center gap-2 text-indigo-600 text-[10px] font-black animate-pulse uppercase"><Sparkles size={14} /> AI Thinking...</div>}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-12">
                     <MappingList label="ProfitLens Target" data={['skuId', 'productName', 'unitRevenue', 'rawCost']} isTarget />
                     <div className="space-y-6">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Source Headers</h4>
                        <div className="space-y-4">
                           <SourcePicker value={mappings['sellingPrice'] || ''} options={['SKU', 'Item Name', 'Price', 'BOM Cost']} suggested={'SKU'} />
                           <SourcePicker value={mappings['unitsSold'] || ''} options={['SKU', 'Item Name', 'Price', 'BOM Cost']} suggested={'Item Name'} />
                           <SourcePicker value={mappings['rawMaterials'] || ''} options={['SKU', 'Item Name', 'Price', 'BOM Cost']} suggested={'Price'} />
                           <SourcePicker value={mappings['marketing'] || ''} options={['SKU', 'Item Name', 'Price', 'BOM Cost']} suggested={'BOM Cost'} />
                        </div>
                     </div>
                  </div>
                  <div className="pt-10 flex justify-end gap-4 border-t border-slate-100 dark:border-white/5">
                     <Button variant="primary" onClick={() => setStep('transforms')} icon={<ChevronRight size={18} />}>Step 3: Define Transforms</Button>
                  </div>
               </div>
            )}

            {step === 'transforms' && (
               <div className="bg-white dark:bg-[#0a0b14] p-10 rounded-[48px] border border-slate-200 dark:border-white/5 shadow-xl space-y-10 animate-in slide-in-from-right-4">
                  <div className="flex justify-between items-center pb-8 border-b border-slate-100 dark:border-white/5">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                           <Split size={24} />
                        </div>
                        <div>
                           <h3 className="text-xl font-black text-slate-900 dark:text-white">Smart Rules & Itemization</h3>
                           <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Applying global overhead splits to each product</p>
                        </div>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-6">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Active Rules for this Batch</h4>
                        {SMART_RULES.map(rule => (
                           <div key={rule.id} className="p-5 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-500/20 rounded-[28px] space-y-3 relative overflow-hidden group">
                              <div className="flex justify-between items-center relative z-10">
                                 <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase bg-white dark:bg-slate-900 px-2 py-1 rounded-lg shadow-sm">{rule.action} Rule</span>
                                 <button className="text-indigo-400 hover:text-indigo-600"><AlertCircle size={14} /></button>
                              </div>
                              <p className="text-sm font-black text-indigo-900 dark:text-indigo-100 relative z-10">If {rule.triggerField} contains '{rule.triggerValue}'...</p>
                              <div className="space-y-1 relative z-10">
                                 {Object.entries(rule.config).map(([dept, val]) => (
                                    <div key={dept} className="flex justify-between text-[10px] font-bold text-indigo-700/60 dark:text-indigo-300/60 uppercase">
                                       <span>{dept}</span>
                                       <span>{typeof val === 'number' ? `${val * 100}%` : val}</span>
                                    </div>
                                 ))}
                              </div>
                              <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 dark:bg-white/5 blur-3xl rounded-full translate-x-12 -translate-y-12" />
                           </div>
                        ))}
                     </div>
                     <div className="bg-slate-50 dark:bg-white/2 rounded-[40px] p-8 flex flex-col justify-center text-center space-y-4">
                        <div className="w-16 h-16 bg-white dark:bg-white/10 rounded-full flex items-center justify-center mx-auto shadow-sm text-indigo-500">
                           <BrainCircuit size={32} />
                        </div>
                        <h4 className="text-lg font-black text-slate-900 dark:text-white uppercase">AI Itemization</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed italic">
                           Each detected product row will be analyzed for <span className="font-bold text-indigo-600">unit-level profitability</span>.
                        </p>
                        <Button variant="outline" size="sm">Modify Split Logic</Button>
                     </div>
                  </div>

                  <div className="pt-10 flex justify-end gap-4 border-t border-slate-100 dark:border-white/5">
                     <Button variant="primary" onClick={startValidation} icon={<ChevronRight size={18} />}>Step 4: Engage Forensic Audit</Button>
                  </div>
               </div>
            )}

            {step === 'validation' && (
               <div className="bg-white dark:bg-[#0a0b14] p-10 rounded-[48px] border border-slate-200 dark:border-white/5 shadow-xl space-y-10 animate-in zoom-in-95 duration-500">
                  {isAiAnalyzing ? (
                     <div className="py-20 flex flex-col items-center justify-center gap-10">
                        <div className="relative">
                           <div className="w-40 h-40 rounded-full border-4 border-slate-100 dark:border-white/5 border-t-indigo-600 animate-spin" />
                           <div className="absolute inset-0 flex items-center justify-center">
                              <Sparkles size={48} className="text-indigo-400 animate-pulse" />
                           </div>
                        </div>
                        <div className="text-center space-y-2">
                           <h3 className="text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Statistical Forensic Audit</h3>
                           <p className="text-sm text-slate-400 max-w-sm mx-auto font-medium leading-relaxed italic">
                             Decomposing batch data and auditing each product's unit economics...
                           </p>
                        </div>
                     </div>
                  ) : (
                     <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                           <div className="bg-rose-50 dark:bg-rose-950/20 border-2 border-rose-100 dark:border-rose-500/20 rounded-[32px] p-8 flex items-start gap-6">
                              <div className="w-16 h-16 bg-rose-500 rounded-[20px] flex items-center justify-center shadow-lg shrink-0 text-white">
                                 <AlertTriangle size={32} />
                              </div>
                              <div className="space-y-1">
                                 <h4 className="text-xl font-black text-rose-900 dark:text-rose-100 tracking-tight uppercase">Audit Flags Found</h4>
                                 <p className="text-sm text-rose-800/70 dark:text-rose-300/70 font-medium">Critical variance detected in Honey Sachet SKU.</p>
                              </div>
                           </div>
                           
                           <div className="bg-slate-900 rounded-[32px] p-8 flex items-start gap-6 text-white relative overflow-hidden shadow-2xl">
                              <div className="w-16 h-16 bg-indigo-600 rounded-[20px] flex items-center justify-center shadow-lg shrink-0 z-10">
                                 <ShieldAlert size={32} />
                              </div>
                              <div className="space-y-1 z-10">
                                 <h4 className="text-xl font-black text-white tracking-tight uppercase">Batch Composition</h4>
                                 <p className="text-sm text-slate-400 font-medium flex items-center gap-2">
                                    Trusted Score Bonus Applied: <span className="text-emerald-400 font-black">98.2% Confidence</span>
                                 </p>
                              </div>
                              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full" />
                           </div>
                        </div>

                        {/* DETAILED BATCH COMPOSITION TABLE */}
                        <div className="space-y-4">
                           <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 flex items-center gap-2">
                              <Package size={14} className="text-indigo-500" /> Detected Products in Batch
                           </h3>
                           <div className="bg-slate-50 dark:bg-white/5 rounded-[32px] border border-slate-100 dark:border-white/5 overflow-hidden">
                              <table className="w-full text-left">
                                 <thead className="bg-slate-100/50 dark:bg-white/5 border-b border-slate-200 dark:border-white/5">
                                    <tr>
                                       <th className="p-4 text-[9px] font-black text-slate-400 uppercase">SKU / Identity</th>
                                       <th className="p-4 text-[9px] font-black text-slate-400 uppercase text-right">Revenue</th>
                                       <th className="p-4 text-[9px] font-black text-slate-400 uppercase text-right">Exp. Margin</th>
                                       <th className="p-4 text-[9px] font-black text-slate-400 uppercase text-center">Status</th>
                                       <th className="p-4"></th>
                                    </tr>
                                 </thead>
                                 <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {batchItems.map((item) => (
                                       <tr key={item.sku} className="hover:bg-white dark:hover:bg-white/5 transition-colors group">
                                          <td className="p-4">
                                             <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-indigo-600">
                                                   <Package size={16} />
                                                </div>
                                                <div>
                                                   <p className="text-xs font-black text-slate-900 dark:text-white">{item.name}</p>
                                                   <p className="text-[9px] font-bold text-slate-400 uppercase">{item.sku}</p>
                                                </div>
                                             </div>
                                          </td>
                                          <td className="p-4 text-right text-xs font-bold text-slate-700 dark:text-slate-300">
                                             ${item.revenue.toLocaleString()}
                                          </td>
                                          <td className="p-4 text-right text-xs font-black text-indigo-600 dark:text-indigo-400">
                                             {item.margin}%
                                          </td>
                                          <td className="p-4 text-center">
                                             <Badge color={item.risk === 'High' ? 'rose' : item.risk === 'Medium' ? 'amber' : 'emerald'} variant="soft">
                                                {item.risk} Risk
                                             </Badge>
                                          </td>
                                          <td className="p-4 text-right">
                                             <button className="p-2 text-slate-300 hover:text-indigo-600 transition-colors">
                                                <ArrowRight size={14} />
                                             </button>
                                          </td>
                                       </tr>
                                    ))}
                                 </tbody>
                              </table>
                           </div>
                        </div>

                        {/* AI Resolution Matrix */}
                        <div className="space-y-4">
                           <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 flex items-center gap-2">
                              <FileSearch size={14} className="text-indigo-500" /> Resolution Matrix
                           </h3>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {aiAnomalies.map((anomaly, idx) => (
                                 <div key={idx} className="p-6 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-[32px] group hover:border-indigo-400 transition-all flex gap-5 relative overflow-hidden">
                                    <div className={`p-4 rounded-2xl h-fit shadow-sm ${anomaly.type === 'Duplicate' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>
                                       {anomaly.type === 'Duplicate' ? <Copy size={24} /> : <TrendingUp size={24} />}
                                    </div>
                                    <div className="space-y-2 flex-1">
                                       <div className="flex justify-between items-center">
                                          <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${anomaly.type === 'Duplicate' ? 'bg-rose-600 text-white' : 'bg-indigo-600 text-white'}`}>
                                             {anomaly.type}
                                          </span>
                                          <div className="group/why relative">
                                             <Eye size={14} className="text-slate-300 hover:text-indigo-600 cursor-help transition-colors" />
                                             <div className="absolute bottom-full right-0 mb-2 w-64 bg-slate-900 text-white p-4 rounded-xl opacity-0 group-hover/why:opacity-100 transition-all text-[10px] z-50 pointer-events-none border border-white/10 shadow-2xl leading-relaxed">
                                                <span className="block font-black uppercase text-indigo-400 mb-2">Item Insight:</span>
                                                This product's unit materials surged 42% in this batch compared to historical averages for the Honey Sachet category.
                                             </div>
                                          </div>
                                       </div>
                                       <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase">{anomaly.field}</h4>
                                       <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{anomaly.description}</p>
                                       {anomaly.zScore && <Badge color="rose">Z-Score: {anomaly.zScore}</Badge>}
                                    </div>
                                 </div>
                              ))}
                           </div>
                        </div>

                        <div className="pt-10 flex justify-end gap-4">
                           <Button variant="outline" onClick={() => setStep('mapping')}>Modify Splits</Button>
                           <Button 
                             variant="primary" 
                             onClick={handleFinalImport} 
                             className={`px-10 py-5 rounded-[24px] shadow-2xl ${isJunior && !isTrusted ? 'bg-indigo-600' : 'bg-slate-950 dark:bg-white dark:text-slate-950'}`} 
                             icon={isJunior && !isTrusted ? <UserCheck size={18} /> : <Play size={18} />}
                           >
                             {isJunior && !isTrusted ? 'Submit Batch for Review' : 'Audit & Post All Items'}
                           </Button>
                        </div>
                     </div>
                  )}
               </div>
            )}

            {step === 'complete' && (
               <div className="bg-white dark:bg-[#0a0b14] p-20 rounded-[48px] border border-slate-200 dark:border-white/5 shadow-xl text-center space-y-10 animate-in zoom-in-95 duration-1000">
                  <div className="w-32 h-32 bg-emerald-500 rounded-[40px] flex items-center justify-center text-white mx-auto shadow-2xl animate-bounce">
                     <CheckCircle2 size={64} />
                  </div>
                  <div className="space-y-3">
                     <h3 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Portfolio Synchronized</h3>
                     <p className="text-xl font-medium text-slate-400 dark:text-slate-500 max-w-lg mx-auto leading-relaxed">
                        Batch processed with itemized resolution. All <span className="text-emerald-500 font-black uppercase">{batchItems.length} products</span> are now available for individual analysis.
                     </p>
                  </div>
                  <div className="pt-10 flex justify-center gap-6">
                     <Button variant="primary" size="lg" className="px-12 rounded-[24px]" onClick={() => onNavigate('dashboard')}>Go to Performance Hub</Button>
                  </div>
               </div>
            )}
         </div>
      </div>
    </div>
  );
};

const StageItem: React.FC<{ label: string; active: boolean; completed: boolean }> = ({ label, active, completed }) => (
  <div className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${active ? 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/20 ring-2 ring-indigo-500/5' : completed ? 'bg-slate-50 dark:bg-white/2 border-slate-100 dark:border-white/5' : 'bg-white dark:bg-transparent border-transparent opacity-40'}`}>
     <span className={`text-[10px] font-black uppercase tracking-widest ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>{label}</span>
     {completed && <CheckCircle2 size={16} className="text-emerald-500" />}
     {active && <div className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />}
  </div>
);

const MappingList: React.FC<{ label: string; data: string[]; isTarget?: boolean }> = ({ label, data, isTarget }) => (
  <div className="space-y-6">
     <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">{label}</h4>
     <div className="space-y-4">
        {data.map(item => (
           <div key={item} className={`p-4 rounded-xl flex items-center justify-between border ${isTarget ? 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/20 text-indigo-900 dark:text-indigo-100' : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/5'}`}>
              <span className="text-xs font-black uppercase tracking-widest">{item}</span>
              {isTarget && <ArrowRight size={14} className="text-indigo-400" />}
           </div>
        ))}
     </div>
  </div>
);

const SourcePicker: React.FC<{ value: string; options: string[]; suggested?: string }> = ({ value, options, suggested }) => (
  <div className="relative group">
     <select 
        className={`w-full bg-white dark:bg-[#0a0b14] border rounded-xl p-4 text-xs font-black appearance-none focus:outline-none focus:ring-4 transition-all ${suggested ? 'border-indigo-400 ring-4 ring-indigo-500/5' : 'border-slate-200 dark:border-white/5'}`}
        defaultValue={suggested || value}
     >
        <option value="">-- Select Header --</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
     </select>
     {suggested && (
        <div className="absolute -top-2 -right-2 bg-indigo-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded shadow-lg animate-bounce">
           SMART SUGGEST
        </div>
     )}
  </div>
);

const IngressFeature: React.FC<{ icon: React.ReactNode; label: string }> = ({ icon, label }) => (
  <div className="p-4 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5 flex flex-col items-center gap-2">
     <div className="text-indigo-500">{icon}</div>
     <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{label}</span>
  </div>
);

export default DataImporter;
