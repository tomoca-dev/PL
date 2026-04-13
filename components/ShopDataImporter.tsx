
import React, { useState, useRef } from 'react';
import { 
  Database, 
  Upload, 
  MapPin, 
  Store, 
  Sparkles, 
  ShieldCheck, 
  Loader2, 
  CheckCircle2, 
  ArrowRight,
  Globe,
  Activity,
  BarChart3,
  Search
} from 'lucide-react';
import { ShopData, NavigationPage } from '../types';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

interface ShopDataImporterProps {
  onNavigate: (page: NavigationPage) => void;
  onImport: (shops: ShopData[]) => void;
}

const ShopDataImporter: React.FC<ShopDataImporterProps> = ({ onNavigate, onImport }) => {
  const [step, setStep] = useState<'upload' | 'verifying' | 'complete'>('upload');
  const [progress, setProgress] = useState(0);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startVerification = () => {
    setStep('verifying');
    setIsAiAnalyzing(true);
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 5;
      setProgress(currentProgress);
      if (currentProgress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setIsAiAnalyzing(false);
        }, 1000);
      }
    }, 150);
  };

  const handleFinalImport = () => {
    // Mock shop data commit
    onImport([]); // In a real app, this would pass the parsed objects
    setStep('complete');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
        <div className="flex items-center gap-6">
           <div className="w-16 h-16 bg-indigo-600 rounded-[24px] flex items-center justify-center text-white shadow-xl shadow-indigo-600/20">
              <MapPin size={32} />
           </div>
           <div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Retail Data Ingress</h2>
              <p className="text-sm text-slate-500 font-medium">Capture regional footfall, conversion, and localized retail revenue streams.</p>
           </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => onNavigate('shops')}>Back to Hub</Button>
      </div>

      <div className="max-w-4xl mx-auto">
        {step === 'upload' && (
          <div className="bg-white p-12 rounded-[48px] border border-slate-200 shadow-xl space-y-10 animate-in fade-in duration-500">
            <div 
               onClick={() => fileInputRef.current?.click()}
               className="group border-4 border-dashed border-slate-100 rounded-[40px] p-24 text-center hover:border-indigo-500/40 hover:bg-slate-50 transition-all cursor-pointer relative overflow-hidden"
            >
               <input type="file" ref={fileInputRef} className="hidden" onChange={startVerification} />
               <div className="relative z-10 flex flex-col items-center gap-6">
                  <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center border border-slate-100 shadow-lg group-hover:scale-110 transition-all duration-500">
                     <Upload className="text-indigo-600" size={42} />
                  </div>
                  <div className="space-y-2">
                     <h3 className="text-3xl font-black text-slate-900 tracking-tight">Retail Performance Sync</h3>
                     <p className="text-slate-400 font-medium">Ingest store-level metrics (Footfall, POS Exports, Local OPEX).</p>
                  </div>
               </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               <IngressOption icon={<Globe size={20} />} label="Geographical Mapping" sub="Address-based clustering" />
               <IngressOption icon={<Activity size={20} />} label="POS Stream" sub="Real-time transaction feed" />
               <IngressOption icon={<Store size={20} />} label="Unit Audit" sub="Manager-level validation" />
            </div>
          </div>
        )}

        {step === 'verifying' && (
          <div className="bg-white p-20 rounded-[48px] border border-slate-200 shadow-xl text-center space-y-10">
             <div className="relative inline-block">
                <div className="w-40 h-40 rounded-full border-4 border-slate-100 border-t-indigo-600 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                   <Sparkles size={48} className="text-indigo-400 animate-pulse" />
                </div>
             </div>
             <div className="space-y-4">
                <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Regional Market Scan</h3>
                <p className="text-slate-400 font-medium max-w-sm mx-auto">
                  Gemini is verifying localized benchmarks and auditing footfall-to-conversion correlations for anomalies.
                </p>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden max-w-md mx-auto">
                   <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
             </div>
             {!isAiAnalyzing && (
               <div className="pt-8 animate-in slide-in-from-bottom-4">
                  <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl flex items-center justify-center gap-4 mb-10">
                     <CheckCircle2 className="text-emerald-500" />
                     <span className="text-sm font-bold text-emerald-900">Regional Portfolio Validated: 5 Locations Found</span>
                  </div>
                  <Button variant="primary" size="lg" className="px-12 rounded-[24px]" onClick={handleFinalImport}>Commit Retail Batch</Button>
               </div>
             )}
          </div>
        )}

        {step === 'complete' && (
           <div className="bg-white p-20 rounded-[48px] border border-slate-200 shadow-xl text-center space-y-10 animate-in zoom-in-95 duration-1000">
              <div className="w-32 h-32 bg-emerald-500 rounded-[40px] flex items-center justify-center text-white mx-auto shadow-2xl animate-bounce">
                 <CheckCircle2 size={64} />
              </div>
              <div className="space-y-3">
                 <h3 className="text-5xl font-black text-slate-900 tracking-tighter uppercase">Sync Successful</h3>
                 <p className="text-xl font-medium text-slate-400 max-w-lg mx-auto">
                    Retail locations have been updated. Your regional margin variance models are now synchronized.
                 </p>
              </div>
              <div className="pt-10 flex justify-center gap-6">
                 <Button variant="primary" size="lg" className="px-12 rounded-[24px]" onClick={() => onNavigate('shops')}>Back to Command Hub</Button>
              </div>
           </div>
        )}
      </div>
    </div>
  );
};

const IngressOption: React.FC<{ icon: React.ReactNode; label: string; sub: string }> = ({ icon, label, sub }) => (
  <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl text-center space-y-2 hover:bg-white hover:shadow-md transition-all">
     <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center mx-auto text-indigo-600 shadow-sm">{icon}</div>
     <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">{label}</h4>
     <p className="text-[10px] text-slate-400 font-bold uppercase">{sub}</p>
  </div>
);

export default ShopDataImporter;
