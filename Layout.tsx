
import React from 'react';
import { LayoutDashboard, Presentation, ShieldCheck, Settings, HelpCircle, Package, LogOut, Link2, Lock } from 'lucide-react';
import { NavigationPage } from './types';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: NavigationPage;
  onPageChange: (page: NavigationPage) => void;
  onLogout?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPage, onPageChange, onLogout }) => {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-slate-900 text-slate-300 shrink-0">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <LayoutDashboard className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-xl text-white tracking-tight">ProfitLens</span>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-1">
          <SidebarItem 
            icon={<LayoutDashboard size={20} />} 
            label="Analysis Hub" 
            active={currentPage === 'dashboard'} 
            onClick={() => onPageChange('dashboard')}
          />
          <SidebarItem 
            icon={<Link2 size={20} />} 
            label="Integrations" 
            active={currentPage === 'integrations'} 
            onClick={() => onPageChange('integrations')}
          />
          <SidebarItem 
            icon={<Presentation size={20} />} 
            label="Deck Mode" 
            active={currentPage === 'presentation'} 
            onClick={() => onPageChange('presentation')}
          />
          <SidebarItem 
            icon={<ShieldCheck size={20} />} 
            label="Governance" 
            active={currentPage === 'governance'} 
            onClick={() => onPageChange('governance')}
          />
          <SidebarItem 
            icon={<Lock size={20} />} 
            label="Security Hub" 
            active={currentPage === 'security'} 
            onClick={() => onPageChange('security')}
          />
          <div className="pt-4 pb-2">
            <span className="px-4 text-[10px] font-black uppercase text-slate-600 tracking-widest">Enterprise</span>
          </div>
          <SidebarItem icon={<Package size={20} />} label="Portfolio" />
          <SidebarItem icon={<Settings size={20} />} label="System Config" />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <SidebarItem icon={<HelpCircle size={20} />} label="Assistance" />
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
      <main className="flex-1 overflow-y-auto bg-slate-50 relative">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex justify-between items-center">
          <h1 className="text-lg font-bold text-slate-800 capitalize">
            {currentPage === 'dashboard' ? 'Performance Insights' : 
             currentPage === 'presentation' ? 'Executive Presentation' : 
             currentPage === 'governance' ? 'Audit & Governance' : 
             currentPage === 'security' ? 'Security & Compliance' :
             'Integrations & Connectors'}
          </h1>
          <div className="flex items-center gap-4">
             <div className="flex flex-col items-end">
               <span className="text-sm font-bold text-slate-700 leading-none">John Doe</span>
               <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Finance Director</span>
             </div>
             <div className="h-9 w-9 rounded-full bg-slate-200 border-2 border-white shadow-sm flex items-center justify-center text-xs font-bold text-slate-600">JD</div>
          </div>
        </header>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
          {children}
        </div>
      </main>
    </div>
  );
};

const SidebarItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${active ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
  >
    {icon}
    <span className="text-sm font-bold">{label}</span>
  </button>
);

export default Layout;
