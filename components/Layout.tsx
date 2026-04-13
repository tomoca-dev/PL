
import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Presentation, 
  ShieldCheck, 
  Settings, 
  HelpCircle, 
  Package, 
  LogOut, 
  Link2, 
  Lock, 
  Database, 
  History,
  Sun,
  Moon,
  Store,
  Wallet,
  FileBarChart,
  Terminal,
  Building2,
  Cpu,
  Menu,
  X
} from 'lucide-react';
import { NavigationPage, ThemeMode, ProfitLensSettings } from '../types';
import Logo from './Logo';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: NavigationPage;
  onPageChange: (page: NavigationPage) => void;
  onLogout?: () => void;
  user: any;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  settings: ProfitLensSettings;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPage, onPageChange, onLogout, user, theme, setTheme, settings }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isDarkTheme = theme === 'dark' || theme === 'midnight';
  const shellBg = theme === 'forest' ? 'bg-emerald-50' : isDarkTheme ? 'bg-[#0f111a]' : 'bg-slate-50';
  const sideBg = theme === 'forest' ? 'bg-emerald-950 border-r border-emerald-900/40' : isDarkTheme ? 'bg-[#0a0b14] border-r border-white/5' : 'bg-slate-900';

  const handlePageChange = (page: NavigationPage) => {
    onPageChange(page);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className={`flex h-screen overflow-hidden ${shellBg}`}>
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar (Desktop & Mobile) */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        flex flex-col ${sideBg} text-slate-300 shrink-0 transition-colors duration-500
      `}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => handlePageChange('dashboard')}>
            <Logo size="sm" className="group-hover:scale-110 transition-transform" />
            <span className="font-bold text-xl text-white tracking-tighter uppercase group-hover:text-brand-gold transition-colors">K ProfitLens</span>
          </div>
          <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
            <X size={20} />
          </button>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          <SidebarItem 
            icon={<LayoutDashboard size={20} />} 
            label="Analysis Hub" 
            active={currentPage === 'dashboard'} 
            onClick={() => handlePageChange('dashboard')}
            theme={theme}
          />
          <SidebarItem 
            icon={<FileBarChart size={20} />} 
            label="Reports Center" 
            active={currentPage === 'reports'} 
            onClick={() => handlePageChange('reports')}
            theme={theme}
          />
          <SidebarItem 
            icon={<Database size={20} />} 
            label="Data Ingress" 
            active={currentPage === 'data_importer'} 
            onClick={() => handlePageChange('data_importer')}
            theme={theme}
          />
          <SidebarItem 
            icon={<Package size={20} />} 
            label="Portfolio" 
            active={currentPage === 'portfolio'} 
            onClick={() => handlePageChange('portfolio')}
            theme={theme}
          />
          <SidebarItem 
            icon={<Store size={20} />} 
            label="Shops Hub" 
            active={currentPage === 'shops'} 
            onClick={() => handlePageChange('shops')}
            theme={theme}
          />
          <SidebarItem 
            icon={<Presentation size={20} />} 
            label="Deck Mode" 
            active={currentPage === 'presentation'} 
            onClick={() => handlePageChange('presentation')}
            theme={theme}
          />
          <SidebarItem 
            icon={<ShieldCheck size={20} />} 
            label="Governance" 
            active={currentPage === 'governance'} 
            onClick={() => handlePageChange('governance')}
            theme={theme}
          />
          <SidebarItem 
            icon={<History size={20} />} 
            label="Forensic Audit" 
            active={currentPage === 'audit_hub'} 
            onClick={() => handlePageChange('audit_hub')}
            theme={theme}
          />
          <div className="pt-4 pb-2">
            <span className={`px-4 text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-slate-700' : 'text-slate-600'}`}>System</span>
          </div>
          <SidebarItem 
            icon={<Settings size={20} />} 
            label="Settings" 
            active={currentPage === 'settings'}
            onClick={() => handlePageChange('settings')}
            theme={theme}
          />
          <SidebarItem 
            icon={<Link2 size={20} />} 
            label="Integrations" 
            active={currentPage === 'integrations'}
            onClick={() => handlePageChange('integrations')}
            theme={theme}
          />
          <SidebarItem 
            icon={<Lock size={20} />} 
            label="Security" 
            active={currentPage === 'security'}
            onClick={() => handlePageChange('security')}
            theme={theme}
          />
          <SidebarItem 
            icon={<Terminal size={20} />} 
            label="Developer" 
            active={currentPage === 'developer'}
            onClick={() => handlePageChange('developer')}
            theme={theme}
          />
          <SidebarItem 
            icon={<Building2 size={20} />} 
            label="Organization" 
            active={currentPage === 'organization'}
            onClick={() => handlePageChange('organization')}
            theme={theme}
          />
          <SidebarItem 
            icon={<HelpCircle size={20} />} 
            label="Help Center" 
            active={currentPage === 'help_center'}
            onClick={() => handlePageChange('help_center')}
            theme={theme}
          />
        </nav>

        <div className={`p-4 border-t ${isDarkTheme || theme === 'forest' ? 'border-white/5' : 'border-slate-800'}`}>
          <div className="px-4 py-2 flex items-center justify-between">
            <span className="text-[8px] font-black uppercase text-slate-500">Currency</span>
            <span className="text-[10px] font-black text-brand-gold">{settings.currency}</span>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 hover:text-rose-400 transition-colors mt-2"
          >
            <LogOut size={18} />
            <span className="text-sm font-medium">Exit Session</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 overflow-y-auto ${theme === 'forest' ? 'bg-emerald-50' : isDarkTheme ? 'bg-[#0f111a]' : 'bg-slate-50'} relative transition-colors duration-500`}>
        <header className={`sticky top-0 z-30 ${theme === 'forest' ? 'bg-emerald-950/80 border-emerald-900/30 text-white' : isDarkTheme ? 'bg-[#0a0b14]/80 border-white/5 text-white' : 'bg-white/80 border-slate-200 text-slate-800'} backdrop-blur-md border-b px-4 lg:px-8 py-4 flex justify-between items-center transition-colors duration-500`}>
          <div className="flex items-center gap-4">
             <button 
               className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400"
               onClick={() => setIsMobileMenuOpen(true)}
             >
               <Menu size={20} />
             </button>
             <Logo size="sm" className="hidden sm:block lg:hidden" />
             <h1 className="text-sm lg:text-lg font-bold capitalize">
              {currentPage === 'dashboard' ? 'Performance Insights' : 
               currentPage === 'reports' ? 'Institutional Reporting' :
               currentPage === 'data_importer' ? 'Strategic Data Ingress' :
               currentPage === 'portfolio' ? 'Portfolio Catalog' :
               currentPage === 'shops' ? 'Retail Intelligence Hub' :
               currentPage === 'presentation' ? 'Executive Presentation' : 
               currentPage === 'governance' ? 'Audit & Governance' : 
               currentPage === 'audit_hub' ? 'Forensic Repository' :
               currentPage === 'settings' ? 'System Configuration' :
               currentPage === 'integrations' ? 'Connectors Hub' :
               currentPage === 'security' ? 'Security Hub' :
               currentPage === 'developer' ? 'Developer Portal' :
               currentPage === 'organization' ? 'Organization Hub' :
               currentPage === 'help_center' ? 'Help & Knowledge' :
               'Connectors Hub'}
            </h1>
          </div>
          <div className="flex items-center gap-3 lg:gap-6">
             {/* Quick Theme Switcher */}
             <button 
               onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
               className={`p-2 rounded-xl transition-all border ${theme === 'dark' ? 'bg-white/5 border-white/10 text-brand-gold hover:bg-white/10' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}
             >
                {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
             </button>

             <div className="flex items-center gap-2 lg:gap-4">
               <div className="hidden sm:flex flex-col items-end">
                 <span className={`text-sm font-bold leading-none ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>{user?.name || 'User'}</span>
                 <span className="text-[10px] font-bold text-brand-gold uppercase tracking-widest">{user?.role || 'Access Restricted'}</span>
               </div>
               <div className={`h-8 w-8 lg:h-9 lg:w-9 rounded-full ${theme === 'dark' ? 'bg-slate-800 border-white/10 text-slate-300' : 'bg-slate-200 border-white text-slate-600'} border-2 shadow-sm flex items-center justify-center text-[10px] lg:text-xs font-bold uppercase`}>
                  {user?.name?.split(' ').map((n: string) => n[0]).join('') || 'U'}
               </div>
             </div>
          </div>
        </header>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
          {children}
        </div>
      </main>
    </div>
  );
};

const SidebarItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void; theme: ThemeMode }> = ({ icon, label, active, onClick, theme }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      active 
        ? (theme === 'dark' ? 'bg-brand-gold text-slate-900 shadow-lg shadow-brand-gold/20' : 'bg-slate-800 text-white shadow-lg') 
        : (theme === 'dark' ? 'text-slate-500 hover:bg-white/5 hover:text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white')
    }`}
  >
    <div className={active ? (theme === 'dark' ? 'text-slate-900' : 'text-white') : (theme === 'dark' ? 'text-slate-600' : 'text-slate-400')}>
      {icon}
    </div>
    <span className="text-sm font-bold">{label}</span>
  </button>
);

export default Layout;
