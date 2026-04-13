
import React, { useState, useRef } from 'react';
import { X, FileUp, FileText, CheckCircle2, Loader2, AlertCircle, Sparkles, Upload } from 'lucide-react';
import { ProductData, MetricSnapshot } from '../types';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

interface DataImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (product: ProductData) => void;
}

const DataImportModal: React.FC<DataImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const [step, setStep] = useState<'upload' | 'verifying' | 'preview'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      startVerification();
    }
  };

  const startVerification = () => {
    setStep('verifying');
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 15;
      setProgress(currentProgress);
      if (currentProgress >= 100) {
        clearInterval(interval);
        setStep('preview');
      }
    }, 200);
  };

  const handleFinalImport = () => {
    // Mock imported product
    const mockImported: ProductData = {
      id: `imported-${Date.now()}`,
      sku: 'IMP-772-XT',
      name: 'Azure Cloud Controller (Imported)',
      // Fixed: Type '"Software"' is not assignable to type '"Foods" | "Beverage" | "Home" | "Services"'.
      category: 'Services',
      metrics: {
        monthly: [
          {
            period: 'Mar',
            revenueDrivers: { sellingPrice: 950, unitsSold: 120, discounts: 2000 },
            cogsDrivers: { rawMaterials: 0, packaging: 0, directLabor: 12000, manufacturing: 0, wastage: 0, importDuties: 0, inboundFreight: 0, qualityControl: 2000 },
            opexDrivers: { marketing: 15000, commissions: 5000, distribution: 0, storage: 1000, utilities: 200, rentAllocation: 2000, staffAllocation: 10000, adminOverhead: 2000, depreciation: 1000, paymentFees: 1200, taxes: 0 },
            financialDrivers: { interestCosts: 0, fxImpact: 0, oneOffCosts: 0 },
            revenue: 112000,
            cogs: 14000,
            opex: 47400,
            netProfit: 50600,
            grossMargin: 87.5,
            netMargin: 45.2
          }
        ],
        quarterly: [],
        annual: []
      }
    };
    onImport(mockImported);
    reset();
  };

  const reset = () => {
    setStep('upload');
    setFile(null);
    setProgress(0);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/20">
        
        {/* Header */}
        <div className="bg-slate-950 p-10 text-white relative">
          <button onClick={onClose} className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors">
            <X size={28} />
          </button>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <FileUp className="text-white fill-white/20" size={32} />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400">Data Ingress Pipeline</span>
              <h2 className="text-3xl font-black tracking-tighter">Strategic Data Import</h2>
            </div>
          </div>
          <p className="text-slate-400 text-sm max-w-md leading-relaxed font-medium">
            Sync your local spreadsheets or ERP exports directly with the deterministic P&L engine. Supports CSV, XLSX, and JSON.
          </p>
        </div>

        <div className="p-10">
          {step === 'upload' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group relative border-4 border-dashed border-slate-100 rounded-[32px] p-16 text-center hover:border-indigo-500/40 hover:bg-slate-50 transition-all cursor-pointer overflow-hidden"
              >
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept=".csv,.xlsx,.json" />
                
                {/* Decorative Elements */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
                
                <div className="relative z-10 flex flex-col items-center gap-6">
                  <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center border border-slate-100 shadow-sm group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                    <Upload className="text-indigo-600" size={36} />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xl font-black text-slate-900 tracking-tight">Drop data here or click to browse</p>
                    <p className="text-sm font-medium text-slate-400">Maximum file size 25MB. Secure TLS ingestion.</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <FileFormatBadge format="CSV" description="Standard flat file" />
                <FileFormatBadge format="XLSX" description="Excel Workbook" />
                <FileFormatBadge format="JSON" description="Developer Export" />
              </div>
            </div>
          )}

          {step === 'verifying' && (
            <div className="py-20 flex flex-col items-center justify-center text-center space-y-10 animate-in zoom-in-95 duration-500">
              <div className="relative">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="58"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-slate-100"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="58"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={364.4}
                    strokeDashoffset={364.4 - (364.4 * progress) / 100}
                    className="text-indigo-600 transition-all duration-300"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-black text-slate-900">{progress}%</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="animate-spin text-indigo-600" size={20} />
                  <h3 className="text-2xl font-black tracking-tight text-slate-900 uppercase">Verifying Schema</h3>
                </div>
                <p className="text-sm font-medium text-slate-400 max-w-sm mx-auto">
                  Parsing {file?.name}... Cross-referencing field definitions against the Deterministic Engine v1.2 specifications.
                </p>
              </div>
            </div>
          )}

          {step === 'preview' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
              <div className="bg-emerald-50 border-2 border-emerald-100 rounded-3xl p-6 flex items-center gap-5">
                <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <CheckCircle2 className="text-white" size={32} />
                </div>
                <div>
                  <h4 className="text-lg font-black text-emerald-900 uppercase tracking-tight">Validation Successful</h4>
                  <p className="text-xs font-medium text-emerald-700 opacity-80">
                    Detected 1 Product Portfolio with 12 monthly snapshots. Ready for ingestion.
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 rounded-3xl p-6 border border-slate-200 divide-y divide-slate-200">
                <div className="pb-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <FileText size={20} className="text-slate-400" />
                    <div>
                      <p className="text-sm font-black text-slate-900">Azure Cloud Controller</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">SKU: IMP-772-XT</p>
                    </div>
                  </div>
                  <Badge color="indigo">Validated</Badge>
                </div>
                <div className="pt-4 grid grid-cols-3 gap-4">
                  <PreviewStat label="Total Net Rev" value="$1.2M" />
                  <PreviewStat label="Avg Margin" value="45.2%" />
                  <PreviewStat label="Data Points" value="840" />
                </div>
              </div>

              <div className="flex gap-4">
                <Button 
                  variant="primary" 
                  className="flex-1 py-5 rounded-[24px] text-sm tracking-[0.2em]" 
                  onClick={handleFinalImport}
                  icon={<Sparkles size={18} />}
                >
                  Commit to Dashboard
                </Button>
                <Button 
                  variant="outline" 
                  className="px-8 rounded-[24px]" 
                  onClick={reset}
                >
                  Back
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const FileFormatBadge: React.FC<{ format: string; description: string }> = ({ format, description }) => (
  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col items-center text-center gap-2 transition-all hover:bg-white hover:shadow-md cursor-default">
    <span className="text-xs font-black text-slate-900 tracking-widest">{format}</span>
    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter leading-none">{description}</span>
  </div>
);

const PreviewStat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex flex-col">
    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</span>
    <span className="text-sm font-black text-slate-900 tracking-tight">{value}</span>
  </div>
);

export default DataImportModal;
