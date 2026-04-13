
import React, { useState } from 'react';
import { 
  Settings, 
  Globe, 
  DollarSign, 
  Bell, 
  Sparkles, 
  ShieldCheck, 
  Save, 
  RotateCcw, 
  AlertTriangle, 
  Lock, 
  Eye, 
  Cpu, 
  Smartphone,
  CheckCircle2,
  Percent,
  FileJson,
  Sun,
  Moon
} from 'lucide-react';
import { ProfitLensSettings, ThemeMode } from '../types';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

interface SettingsPageProps {
  settings: ProfitLensSettings;
  setSettings: React.Dispatch<React.SetStateAction<ProfitLensSettings>>;
}

const DEFAULT_SETTINGS: ProfitLensSettings = {
  currency: 'ETB',
  dateFormat: 'MM/DD/YYYY',
  defaultTaxRate: 21,
  theme: 'light',
  alertThresholds: {
    lowMargin: 10,
    highWastage: 5
  },
  features: {
    enableAiAdvisory: true,
    enableForecasting: true,
    enableAutoExports: false
  }
};

const SettingsPage: React.FC<SettingsPageProps> = ({ settings, setSettings }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<'general' | 'finance' | 'ai' | 'notifications'>('general');

  const isDark = settings.theme === 'dark';

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      alert("Settings persisted to organization cluster.");
    }, 800);
  };

  const updateFeature = (key: keyof ProfitLensSettings['features']) => {
    setSettings(prev => ({
      ...prev,
      features: { ...prev.features, [key]: !prev.features[key] }
    }));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      
      {/* Header */}
      <div className={`p-8 rounded-[40px] border flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 transition-colors ${
        isDark ? 'bg-[#0a0b14] border-white/5 text-white' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-6">
           <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center shadow-xl transition-colors ${
             isDark ? 'bg-white/10 text-white' : 'bg-slate-900 text-white'
           }`}>
              <Settings size={32} />
           </div>
           <div>
              <h2 className="text-3xl font-black tracking-tighter uppercase">System Settings</h2>
              <p className="text-sm text-slate-500 font-medium">Control institutional logic and ProfitLens engine guardrails.</p>
           </div>
        </div>
        <div className="flex gap-3">
           <Button variant="outline" size="sm" icon={<RotateCcw size={16} />} onClick={() => setSettings(DEFAULT_SETTINGS)}>Reset Defaults</Button>
           <Button variant="primary" size="sm" icon={<Save size={16} />} loading={isSaving} onClick={handleSave}>Apply Changes</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        
        {/* Navigation Sidebar */}
        <div className="space-y-3">
           <NavTab active={activeSection === 'general'} onClick={() => setActiveSection('general')} label="General & Localization" icon={<Globe size={16} />} isDark={isDark} />
           <NavTab active={activeSection === 'finance'} onClick={() => setActiveSection('finance')} label="Fiscal Governance" icon={<DollarSign size={16} />} isDark={isDark} />
           <NavTab active={activeSection === 'ai'} onClick={() => setActiveSection('ai')} label="AI & Feature Control" icon={<Sparkles size={16} />} isDark={isDark} />
           <NavTab active={activeSection === 'notifications'} onClick={() => setActiveSection('notifications')} label="System Alerts" icon={<Bell size={16} />} isDark={isDark} />
        </div>

        {/* Settings Canvas */}
        <div className="xl:col-span-3">
           <div className={`p-10 rounded-[48px] border shadow-xl min-h-[600px] space-y-12 animate-in slide-in-from-right-4 duration-500 ${
             isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'
           }`}>
              
              {activeSection === 'general' && (
                <div className="space-y-10 animate-in fade-in duration-500">
                   <SectionTitle title="Core Localization" subtitle="Manage how financial data is presented across reporting business units." isDark={isDark} />
                   
                   <div className="space-y-4">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Visual Theme</label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          { key: 'light', label: 'Light Mode', icon: <Sun size={24} />, activeClass: 'bg-indigo-50 border-indigo-600 ring-4 ring-indigo-500/10', textClass: 'text-indigo-900', note: 'High legibility for standard workflows.' },
                          { key: 'dark', label: 'Dark Mode', icon: <Moon size={24} />, activeClass: 'bg-indigo-600 border-indigo-500 shadow-xl shadow-indigo-600/20 text-white', textClass: 'text-white', note: 'Reduced eye strain for deep analysis.' },
                          { key: 'midnight', label: 'Midnight Mode', icon: <Moon size={24} />, activeClass: 'bg-slate-950 border-slate-800 shadow-xl text-white', textClass: 'text-white', note: 'Premium dark control room aesthetic.' },
                          { key: 'forest', label: 'Forest Mode', icon: <Globe size={24} />, activeClass: 'bg-emerald-600 border-emerald-500 shadow-xl shadow-emerald-600/20 text-white', textClass: 'text-white', note: 'Calm green theme for long finance sessions.' },
                        ].map((themeOption) => (
                          <button
                            key={themeOption.key}
                            onClick={() => setSettings(prev => ({...prev, theme: themeOption.key as ThemeMode}))}
                            className={`flex items-center gap-4 p-6 rounded-3xl border transition-all ${
                              settings.theme === themeOption.key
                                ? themeOption.activeClass
                                : (isDark ? 'bg-white/5 border-white/5 text-slate-500' : 'bg-white border-slate-200 text-slate-400')
                            }`}
                          >
                            <div className={settings.theme === themeOption.key ? themeOption.textClass : 'text-slate-400'}>{themeOption.icon}</div>
                            <div className="text-left">
                              <p className={`text-sm font-black uppercase tracking-widest ${settings.theme === themeOption.key ? themeOption.textClass : ''}`}>{themeOption.label}</p>
                              <p className="text-[10px] font-medium opacity-60">{themeOption.note}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <FieldGroup label="Reporting Currency" isDark={isDark}>
                         <select 
                           value={settings.currency}
                           onChange={(e) => setSettings(prev => ({ ...prev, currency: e.target.value }))}
                           className={`w-full border rounded-2xl p-4 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all ${
                           isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                         }`}>
                            <option value="USD">USD ($) - US Dollar</option>
                            <option value="EUR">EUR (€) - Euro</option>
                            <option value="GBP">GBP (£) - British Pound</option>
                            <option value="JPY">JPY (¥) - Japanese Yen</option>
                            <option value="ETB">ETB (Br) - Ethiopian Birr</option>
                            <option value="CAD">CAD (C$) - Canadian Dollar</option>
                            <option value="AED">AED (د.إ) - UAE Dirham</option>
                            <option value="SAR">SAR (﷼) - Saudi Riyal</option>
                            <option value="KES">KES (KSh) - Kenyan Shilling</option>
                            <option value="NGN">NGN (₦) - Nigerian Naira</option>
                            <option value="CNY">CNY (¥) - Chinese Yuan</option>
                            <option value="INR">INR (₹) - Indian Rupee</option>
                         </select>
                      </FieldGroup>
                      <FieldGroup label="Date Representation" isDark={isDark}>
                         <select 
                           value={settings.dateFormat}
                           onChange={(e) => setSettings(prev => ({ ...prev, dateFormat: e.target.value }))}
                           className={`w-full border rounded-2xl p-4 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all ${
                           isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                         }`}>
                            <option value="MM/DD/YYYY">MM/DD/YYYY (US Standard)</option>
                            <option value="DD/MM/YYYY">DD/MM/YYYY (ISO/International)</option>
                            <option value="YYYY-MM-DD">YYYY-MM-DD (Development)</option>
                         </select>
                      </FieldGroup>
                   </div>
                   <div className={`p-6 rounded-3xl border flex items-center gap-5 ${isDark ? 'bg-white/2 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-white text-indigo-600'}`}>
                         <Smartphone size={24} />
                      </div>
                      <div className="flex-1">
                         <h4 className={`text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>Push-to-Mobile Governance</h4>
                         <p className="text-xs text-slate-400 font-medium">Sync system clock and localization with local handheld devices automatically.</p>
                      </div>
                      <Badge color="indigo">Connected</Badge>
                   </div>
                </div>
              )}

              {activeSection === 'finance' && (
                <div className="space-y-10 animate-in fade-in duration-500">
                   <SectionTitle title="Fiscal Architecture" subtitle="Baseline values applied to all deterministic simulations." isDark={isDark} />
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <FieldGroup label="Corporate Tax Rate (%)" isDark={isDark}>
                         <div className="relative">
                            <Percent className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input 
                              type="number" 
                              value={settings.defaultTaxRate}
                              onChange={(e) => setSettings(prev => ({...prev, defaultTaxRate: Number(e.target.value)}))}
                              className={`w-full border rounded-2xl p-4 pl-12 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/5 ${
                                isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200'
                              }`}
                            />
                         </div>
                      </FieldGroup>
                      <FieldGroup label="Margin Red-Flag Threshold (%)" isDark={isDark}>
                         <div className="relative">
                            <AlertTriangle className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-400" size={16} />
                            <input 
                              type="number" 
                              value={settings.alertThresholds.lowMargin}
                              onChange={(e) => setSettings(prev => ({...prev, alertThresholds: { ...prev.alertThresholds, lowMargin: Number(e.target.value) }}))}
                              className={`w-full border rounded-2xl p-4 pl-12 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-rose-500/5 text-rose-600 ${
                                isDark ? 'bg-rose-500/5 border-white/10' : 'bg-slate-50 border-slate-200'
                              }`}
                            />
                         </div>
                      </FieldGroup>
                   </div>
                   <div className={`p-8 rounded-[32px] border space-y-4 ${isDark ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'}`}>
                      <div className="flex items-center gap-3">
                         <ShieldCheck className="text-indigo-600" size={20} />
                         <h4 className={`text-sm font-black uppercase tracking-widest ${isDark ? 'text-indigo-300' : 'text-indigo-900'}`}>Regulatory Standards</h4>
                      </div>
                      <p className={`text-xs font-medium leading-relaxed ${isDark ? 'text-indigo-400/80' : 'text-indigo-700/70'}`}>
                        Automatic tax rule templates per jurisdiction are currently locked to <span className="font-bold">Enterprise Tier</span>. 
                        Enable multi-jurisdiction logic in the Organization hub.
                      </p>
                   </div>
                </div>
              )}

              {activeSection === 'ai' && (
                <div className="space-y-10 animate-in fade-in duration-500">
                   <SectionTitle title="Feature Guardrails" subtitle="Manage experimental modules and AI token consumption." isDark={isDark} />
                   <div className="space-y-4">
                      <FeatureToggle 
                        label="Gemini 3.0 Strategic Advisory" 
                        description="Enables high-fidelity financial reasoning and unit-level optimization advice."
                        active={settings.features.enableAiAdvisory}
                        onToggle={() => updateFeature('enableAiAdvisory')}
                        icon={<Sparkles size={20} className="text-indigo-500" />}
                        isDark={isDark}
                      />
                      <FeatureToggle 
                        label="Predictive Forecasting Hub" 
                        description="Runs background ML jobs to predict future revenue and inventory erosion."
                        active={settings.features.enableForecasting}
                        onToggle={() => updateFeature('enableForecasting')}
                        icon={<Cpu size={20} className="text-emerald-500" />}
                        isDark={isDark}
                      />
                      <FeatureToggle 
                        label="Automated Board Pack Exports" 
                        description="Periodically generates PPTX decks from live dashboards for executive reviewers."
                        active={settings.features.enableAutoExports}
                        onToggle={() => updateFeature('enableAutoExports')}
                        icon={<FileJson size={20} className="text-slate-400" />}
                        isDark={isDark}
                      />
                   </div>
                </div>
              )}

              {activeSection === 'notifications' && (
                <div className="space-y-10 animate-in fade-in duration-500">
                   <SectionTitle title="Alert Logic" subtitle="Configure how and when stakeholders are notified of variance." isDark={isDark} />
                   <div className="space-y-6">
                      <div className={`p-6 rounded-3xl border flex items-center justify-between group transition-all ${
                        isDark ? 'bg-white/2 border-white/5 hover:border-indigo-500/20' : 'bg-slate-50 border-slate-100 hover:border-indigo-200'
                      }`}>
                         <div className="flex items-center gap-5">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-sm ${
                              isDark ? 'bg-white/5 text-slate-500 group-hover:text-indigo-400' : 'bg-white text-slate-400 group-hover:text-indigo-600'
                            }`}>
                               <Bell size={24} />
                            </div>
                            <div>
                               <h4 className={`text-sm font-black uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-900'}`}>Critical Margin Alerts</h4>
                               <p className="text-xs text-slate-500 font-medium">Notify Slack/Email when net margin deviates &gt; 15% from baseline.</p>
                            </div>
                         </div>
                         <button className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg">Edit Webhooks</button>
                      </div>
                   </div>
                </div>
              )}

           </div>
        </div>
      </div>

    </div>
  );
};

const NavTab: React.FC<{ active: boolean; onClick: () => void; label: string; icon: React.ReactNode; isDark: boolean }> = ({ active, onClick, label, icon, isDark }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 p-5 rounded-[24px] border transition-all ${
      active 
        ? (isDark ? 'bg-indigo-600 border-indigo-600 shadow-xl text-white' : 'bg-white border-slate-900 shadow-xl ring-2 ring-slate-900/5 text-slate-900') 
        : (isDark ? 'bg-white/2 border-white/5 text-slate-500 hover:bg-white/5 hover:text-slate-300' : 'bg-slate-50 border-slate-100 hover:bg-white text-slate-400')
    }`}
  >
    <div className={`p-2 rounded-xl transition-all ${active ? 'bg-white/20 text-white' : (isDark ? 'bg-white/5 text-slate-600' : 'bg-slate-200 text-slate-500')}`}>{icon}</div>
    <span className={`text-xs font-black uppercase tracking-widest`}>{label}</span>
  </button>
);

const SectionTitle: React.FC<{ title: string; subtitle: string; isDark: boolean }> = ({ title, subtitle, isDark }) => (
  <div>
    <h3 className={`text-4xl font-black tracking-tighter uppercase ${isDark ? 'text-white' : 'text-slate-900'}`}>{title}</h3>
    <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-2">{subtitle}</p>
  </div>
);

const FieldGroup: React.FC<{ label: string; children: React.ReactNode; isDark: boolean }> = ({ label, children, isDark }) => (
  <div className="space-y-3">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">{label}</label>
    {children}
  </div>
);

const FeatureToggle: React.FC<{ label: string; description: string; active: boolean; onToggle: () => void; icon: React.ReactNode; isDark: boolean }> = ({ label, description, active, onToggle, icon, isDark }) => (
  <div className={`p-6 rounded-[32px] border transition-all flex items-center justify-between ${
    active 
      ? (isDark ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-indigo-50 border-indigo-200') 
      : (isDark ? 'bg-white/2 border-white/5 opacity-40' : 'bg-slate-50 border-slate-100 opacity-60')
  }`}>
     <div className="flex items-center gap-6">
        <div className={`p-3 rounded-2xl shadow-sm border ${isDark ? 'bg-black border-white/10' : 'bg-white border-slate-100'}`}>{icon}</div>
        <div>
           <h4 className={`text-sm font-black uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-900'}`}>{label}</h4>
           <p className="text-xs text-slate-500 font-medium leading-relaxed">{description}</p>
        </div>
     </div>
     <button 
       onClick={onToggle}
       className={`w-14 h-8 rounded-full transition-all relative ${active ? 'bg-indigo-600' : 'bg-slate-300'}`}
     >
        <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${active ? 'left-7' : 'left-1'}`} />
     </button>
  </div>
);

export default SettingsPage;
