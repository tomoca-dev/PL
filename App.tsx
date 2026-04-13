import React, { useEffect, useMemo, useState } from 'react';
import Layout from './components/Layout';
import AnalysisDashboard from './components/AnalysisDashboard';
import PresentationDeck from './components/PresentationDeck';
import AuditGovernance from './components/AuditGovernance';
import AuditLogHub from './components/AuditLogHub';
import IntegrationsHub from './components/IntegrationsHub';
import SecurityHub from './components/SecurityHub';
import DeveloperPortal from './components/DeveloperPortal';
import OrganizationHub from './components/OrganizationHub';
import ScenarioSimulator from './components/ScenarioSimulator';
import PortfolioManager from './components/PortfolioManager';
import ShopsHub from './components/ShopsHub';
import ShopDataImporter from './components/ShopDataImporter';
import ReportsCenter from './components/ReportsCenter';
import ProductInputPanel from './components/ProductInputPanel';
import DataImporter from './components/DataImporter';
import SettingsPage from './components/SettingsPage';
import HelpCenter from './components/HelpCenter';
import Logo from './components/Logo';
import { PRODUCTS } from './constants';
import { calculatePnL } from './utils/pnlEngine';
import { fetchExchangeRates } from './services/currencyService';
import { getCurrentUser, loginToBackend, registerInBackend } from './services/apiClient';
import {
  clearStoredSupabaseToken,
  getStoredSupabaseToken,
  isSupabaseConfigured,
  supabaseCreateOrganization,
  supabaseGetAuthUser,
  supabaseGetProfile,
  supabaseSaveUserPreferences,
  supabaseSignIn,
  supabaseSignOut,
  supabaseSignUp,
  supabaseUpsertProfile,
} from './services/supabaseClient';
import { NavigationPage, UserAccount, ProductData, ThemeMode, ProfitLensSettings, AIInsight, ExchangeRates } from './types';
import Button from './ui/Button';
import { AlertCircle, Fingerprint, Loader2, Lock, Mail, Shield, User as UserIcon } from 'lucide-react';

const DEFAULT_SETTINGS: ProfitLensSettings = {
  currency: 'ETB',
  dateFormat: 'DD/MM/YYYY',
  defaultTaxRate: 15,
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

const AUTH_TOKEN_KEY = 'profitlens-auth-token';
const AUTH_PROVIDER_KEY = 'profitlens-auth-provider';

const EmptyState: React.FC<{ onNavigate: (p: NavigationPage) => void; isDark: boolean }> = ({ onNavigate, isDark }) => (
  <div className="flex flex-col items-center justify-center h-[60vh] text-center p-8">
    <div className={`w-20 h-20 rounded-[32px] flex items-center justify-center mb-6 ${isDark ? 'bg-white/5 text-slate-400' : 'bg-slate-100 text-slate-400'}`}>
      <AlertCircle size={40} />
    </div>
    <h2 className={`text-2xl font-black mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>No Product Selected</h2>
    <p className="text-slate-500 font-medium mb-8 max-w-md">
      This module requires an active product context. Please select a product from the dashboard or import new data to continue.
    </p>
    <div className="flex gap-4">
      <Button variant="primary" onClick={() => onNavigate('dashboard')}>Go to Dashboard</Button>
      <Button variant="outline" onClick={() => onNavigate('data_importer')}>Import Data</Button>
    </div>
  </div>
);

const normalizeRole = (role: string): UserAccount['role'] => {
  const map: Record<string, UserAccount['role']> = {
    owner: 'Owner',
    admin: 'Admin',
    analyst: 'Analyst',
    viewer: 'Viewer',
    'department head': 'Department Head',
  };
  return map[role?.toLowerCase?.()] || 'Admin';
};

const mapBackendUser = (user: any): UserAccount => ({
  id: String(user.id),
  email: user.email,
  name: user.full_name || user.email,
  role: normalizeRole(user.role),
  lastLogin: Date.now(),
  mfaEnabled: false,
  organizationId: 'org-global',
  trustedScore: 93,
});

const mapSupabaseUser = (authUser: any, profile?: any): UserAccount => ({
  id: String(authUser.id),
  email: profile?.email || authUser.email || '',
  name: profile?.full_name || authUser?.user_metadata?.full_name || authUser.email || 'User',
  role: 'Owner',
  lastLogin: Date.now(),
  mfaEnabled: false,
  organizationId: 'org-global',
  trustedScore: 95,
});

const AuthScreen: React.FC<{
  theme: ThemeMode;
  onAuthenticated: (user: UserAccount, token: string) => void;
}> = ({ theme, onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isSupabaseConfigured()) {
        const displayName = fullName.trim() || email.split('@')[0];
        if (mode === 'signup') {
          const signup = await supabaseSignUp(email, password, displayName);
          if (signup.requiresEmailConfirmation) {
            setError('Signup created. Confirm your email in Supabase, then log in.');
            return;
          }
          const signupToken = signup.access_token;
          const signupUser = signup.user;
          if (!signupToken || !signupUser) throw new Error('Supabase signup completed but no session was returned. Disable email confirmation or confirm first.');
          await supabaseUpsertProfile({ id: signupUser.id, email, full_name: displayName });
          try {
            await supabaseCreateOrganization(`${displayName} Workspace`, signupToken);
          } catch {
            // schema RPC may not be installed yet; auth still succeeds
          }
          localStorage.setItem(AUTH_PROVIDER_KEY, 'supabase');
          onAuthenticated(mapSupabaseUser(signupUser, { email, full_name: displayName }), signupToken);
          return;
        }

        const login = await supabaseSignIn(email, password);
        const loginToken = login.access_token;
        if (!loginToken) throw new Error('Supabase did not return an access token.');
        const authUser = login.user || await supabaseGetAuthUser(loginToken);
        const profile = await supabaseGetProfile(authUser.id, loginToken).catch(() => null);
        if (!profile) {
          await supabaseUpsertProfile({ id: authUser.id, email: authUser.email || email, full_name: authUser?.user_metadata?.full_name || email.split('@')[0] }, loginToken).catch(() => null);
        }
        localStorage.setItem(AUTH_PROVIDER_KEY, 'supabase');
        onAuthenticated(mapSupabaseUser(authUser, profile), loginToken);
        return;
      }

      if (mode === 'signup') {
        await registerInBackend({
          email,
          full_name: fullName.trim() || email.split('@')[0],
          password,
          role: 'admin',
        });
      }
      const tokenResponse = await loginToBackend(email, password);
      localStorage.setItem(AUTH_TOKEN_KEY, tokenResponse.access_token);
      localStorage.setItem(AUTH_PROVIDER_KEY, 'backend');
      const me = await getCurrentUser(tokenResponse.access_token);
      onAuthenticated(mapBackendUser(me), tokenResponse.access_token);
    } catch (err: any) {
      setError(err?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' || theme === 'midnight' ? 'bg-[#0a0b14] text-white' : 'bg-slate-50 text-slate-900'} flex flex-col items-center justify-center p-6 relative overflow-hidden transition-colors duration-500`}>
      <div className="absolute inset-0 bg-brand-gold/5 blur-[180px] rounded-full scale-125" />
      <div className="relative z-10 w-full max-w-5xl grid lg:grid-cols-[1.1fr_0.9fr] gap-10 items-center">
        <div className="space-y-8 text-center lg:text-left">
          <div className="flex flex-col items-center lg:items-start gap-5">
            <Logo size="xl" />
            <div>
              <h1 className="text-5xl font-black tracking-tighter uppercase">K ProfitLens<span className="text-brand-gold">.</span></h1>
              <p className="text-slate-400 text-lg font-medium mt-3 max-w-2xl">
                AI-assisted profitability intelligence for ETB, USD, EUR and multi-system integrations.
              </p>
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              ['Multi-currency', 'ETB, USD, EUR, AED and more'],
              ['Connector-ready', 'telebirr, Chapa, ERP, generic REST'],
              ['Themed UI', 'Light, Dark, Midnight and Forest modes'],
            ].map(([title, desc]) => (
              <div key={title} className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-5">
                <p className="text-xs font-black uppercase tracking-widest text-brand-gold">{title}</p>
                <p className="text-sm text-slate-300 mt-2">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-white/5 backdrop-blur-2xl border border-slate-200 dark:border-white/10 rounded-[36px] p-8 shadow-2xl">
          <div className="flex gap-2 bg-slate-100 dark:bg-white/5 p-1 rounded-2xl mb-6">
            <button className={`flex-1 py-3 rounded-xl text-sm font-black uppercase tracking-widest ${mode === 'login' ? 'bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow' : 'text-slate-500'}`} onClick={() => setMode('login')}>Login</button>
            <button className={`flex-1 py-3 rounded-xl text-sm font-black uppercase tracking-widest ${mode === 'signup' ? 'bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow' : 'text-slate-500'}`} onClick={() => setMode('signup')}>Sign up</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <label className="block">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full name</span>
                <div className="relative mt-2">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-12 py-4 outline-none" />
                </div>
              </label>
            )}
            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email</span>
              <div className="relative mt-2">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@company.com" className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-12 py-4 outline-none" required />
              </div>
            </label>
            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Password</span>
              <div className="relative mt-2">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••••" className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-12 py-4 outline-none" required minLength={6} />
              </div>
            </label>

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 px-4 py-3 text-sm font-medium flex items-start gap-3">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button variant="primary" className="w-full" loading={loading} icon={!loading ? <Fingerprint size={16} /> : undefined}>
              {mode === 'login' ? 'Sign in securely' : 'Create account'}
            </Button>
          </form>

          <div className="mt-6 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4 text-sm text-slate-500 space-y-3">
            {isSupabaseConfigured() && <p className="text-xs font-semibold text-emerald-600">Supabase auth is active for this build.</p>}
            <div>
            <p className="font-bold text-slate-700 dark:text-slate-200 mb-1">Default backend admin account</p>
            <p>Email: <span className="font-mono">admin@profitlens.local</span></p>
            <p>Password: <span className="font-mono">admin123</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [currentPage, setCurrentPage] = useState<NavigationPage>('dashboard');
  const [aiInsight, setAiInsight] = useState<AIInsight | null>(null);
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>({ USD: 1 });

  const [settings, setSettings] = useState<ProfitLensSettings>(() => {
    const saved = localStorage.getItem('profitlens-settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const theme = settings.theme;

  useEffect(() => {
    localStorage.setItem('profitlens-settings', JSON.stringify(settings));
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.classList.toggle('dark', settings.theme === 'dark' || settings.theme === 'midnight');
    if (currentUser && authToken && localStorage.getItem(AUTH_PROVIDER_KEY) === 'supabase') {
      supabaseSaveUserPreferences(currentUser.id, authToken, {
        default_currency: settings.currency,
        theme: settings.theme,
        full_name: currentUser.name,
      }).catch(() => undefined);
    }
  }, [settings, currentUser, authToken]);

  useEffect(() => {
    const loadRates = async () => {
      const rates = await fetchExchangeRates();
      setExchangeRates(rates);
    };
    loadRates();
  }, []);

  useEffect(() => {
    const restore = async () => {
      const provider = localStorage.getItem(AUTH_PROVIDER_KEY);
      const backendToken = localStorage.getItem(AUTH_TOKEN_KEY);
      const supabaseToken = getStoredSupabaseToken();

      try {
        if (provider === 'supabase' && supabaseToken && isSupabaseConfigured()) {
          const authUser = await supabaseGetAuthUser(supabaseToken);
          const profile = await supabaseGetProfile(authUser.id, supabaseToken).catch(() => null);
          setCurrentUser(mapSupabaseUser(authUser, profile));
          setAuthToken(supabaseToken);
          if (profile?.default_currency || profile?.theme) {
            setSettings(prev => ({
              ...prev,
              currency: (profile?.default_currency as any) || prev.currency,
              theme: (profile?.theme as any) || prev.theme,
            }));
          }
          setAuthChecking(false);
          return;
        }

        if (backendToken) {
          const me = await getCurrentUser(backendToken);
          setCurrentUser(mapBackendUser(me));
          setAuthToken(backendToken);
        }
      } catch {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_PROVIDER_KEY);
        clearStoredSupabaseToken();
      } finally {
        setAuthChecking(false);
      }
    };
    restore();
  }, []);

  const [productList, setProductList] = useState<ProductData[]>(PRODUCTS);
  const [selectedProductId, setSelectedProductId] = useState(PRODUCTS.length > 0 ? PRODUCTS[0].id : '');
  const [isEditPanelOpen, setIsEditPanelOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductData | undefined>(undefined);

  const product = useMemo(() => productList.find(p => p.id === selectedProductId) || productList[0] || null, [selectedProductId, productList]);
  const latest = useMemo(() => (!product || !product.metrics?.monthly ? null : product.metrics.monthly[0] || null), [product]);
  const pnlData = useMemo(() => (latest ? calculatePnL(latest) : null), [latest]);

  const handleAuthenticated = (user: UserAccount, token: string) => {
    setCurrentUser(user);
    setAuthToken(token);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    const provider = localStorage.getItem(AUTH_PROVIDER_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_PROVIDER_KEY);
    if (provider === 'supabase') {
      supabaseSignOut().catch(() => undefined);
    }
    setAuthToken(null);
    setCurrentUser(null);
  };

  const handleEditProduct = (p: ProductData) => {
    setEditingProduct(p);
    setIsEditPanelOpen(true);
  };

  const handleViewProduct = (id: string) => {
    setSelectedProductId(id);
    setCurrentPage('dashboard');
  };

  const handleImport = (newProduct: ProductData) => {
    setProductList(prev => {
      const exists = prev.find(p => p.id === newProduct.id);
      if (exists) return prev;
      return [newProduct, ...prev];
    });
    setSelectedProductId(newProduct.id);
    setCurrentPage('dashboard');
  };

  const handleSaveProduct = (updated: ProductData) => {
    setProductList(prev => {
      const exists = prev.find(p => p.id === updated.id);
      return exists ? prev.map(p => (p.id === updated.id ? updated : p)) : [updated, ...prev];
    });
    setIsEditPanelOpen(false);
  };

  const setThemeExplicitly = (newTheme: ThemeMode) => setSettings(prev => ({ ...prev, theme: newTheme }));

  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <AnalysisDashboard
            user={currentUser!}
            productList={productList}
            setProductList={setProductList}
            selectedProductId={selectedProductId}
            setSelectedProductId={setSelectedProductId}
            onEditProduct={handleEditProduct}
            settings={settings}
            aiInsight={aiInsight}
            setAiInsight={setAiInsight}
            exchangeRates={exchangeRates}
          />
        );
      case 'reports':
        return <ReportsCenter settings={settings} />;
      case 'data_importer':
        return <DataImporter onImport={handleImport} onNavigate={setCurrentPage} user={currentUser!} settings={settings} />;
      case 'shop_importer':
        return <ShopDataImporter onNavigate={setCurrentPage} onImport={() => {}} />;
      case 'portfolio':
        return <PortfolioManager productList={productList} setProductList={setProductList} onEditProduct={handleEditProduct} onViewProduct={handleViewProduct} settings={settings} />;
      case 'shops':
        return <ShopsHub onNavigate={setCurrentPage} onAddShop={() => {}} settings={settings} />;
      case 'scenarios':
        return product ? <ScenarioSimulator product={product} baseSnapshot={latest!} author={currentUser!.name} settings={settings} exchangeRates={exchangeRates} /> : <EmptyState onNavigate={setCurrentPage} isDark={theme === 'dark' || theme === 'midnight'} />;
      case 'governance':
        return product ? <AuditGovernance product={product} settings={settings} /> : <EmptyState onNavigate={setCurrentPage} isDark={theme === 'dark' || theme === 'midnight'} />;
      case 'audit_hub':
        return <AuditLogHub />;
      case 'presentation':
        return product && pnlData ? <PresentationDeck product={product} snapshot={latest!} pnlData={pnlData} aiInsight={aiInsight} settings={settings} exchangeRates={exchangeRates} /> : <EmptyState onNavigate={setCurrentPage} isDark={theme === 'dark' || theme === 'midnight'} />;
      case 'integrations':
        return <IntegrationsHub token={authToken || undefined} />;
      case 'security':
        return <SecurityHub />;
      case 'developer':
        return <DeveloperPortal />;
      case 'organization':
        return <OrganizationHub user={currentUser!} />;
      case 'help_center':
        return <HelpCenter onImportDemo={handleImport} onNavigate={setCurrentPage} />;
      case 'settings':
        return <SettingsPage settings={settings} setSettings={setSettings} />;
      default:
        return null;
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex items-center gap-3 text-brand-gold"><Loader2 className="animate-spin" size={20} /> Restoring secure session...</div>
      </div>
    );
  }

  if (!currentUser) {
    return <AuthScreen theme={theme} onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className={theme}>
      <Layout currentPage={currentPage} onPageChange={setCurrentPage} onLogout={handleLogout} user={currentUser} theme={theme} setTheme={setThemeExplicitly} settings={settings}>
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-700">{renderContent()}</div>
        <ProductInputPanel isOpen={isEditPanelOpen} onClose={() => setIsEditPanelOpen(false)} product={editingProduct} period="monthly" onSave={handleSaveProduct} settings={settings} />
      </Layout>
    </div>
  );
};

export default App;
