import React, { useEffect, useMemo, useState } from 'react';
import {
  Cloud,
  CreditCard,
  Database,
  FileSpreadsheet,
  GitCompare,
  RefreshCcw,
  Search,
  Settings2,
  ShoppingBag,
  Upload,
  PlugZap,
  ServerCog,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { listConnectorTypes, listSystemApis, testConnector } from '../services/apiClient';
import Button from '../ui/Button';

interface IntegrationsHubProps {
  token?: string;
}

const localConnectors = [
  { id: '1', name: 'Shopify Store', type: 'Shopify', status: 'Connected', icon: 'ShoppingBag', description: 'Pull sales and discount data automatically.' },
  { id: '2', name: 'Oracle NetSuite', type: 'ERP', status: 'Connected', icon: 'Database', description: 'Sync COGS, OPEX and inventory baselines.' },
  { id: '3', name: 'telebirr', type: 'Payments', status: 'Ready', icon: 'CreditCard', description: 'Ethiopian wallet and checkout integration.' },
  { id: '4', name: 'CSV / Excel', type: 'Batch', status: 'Ready', icon: 'FileSpreadsheet', description: 'Manual import bridge for legacy systems.' },
];

const getIcon = (iconName: string) => {
  switch (iconName) {
    case 'ShoppingBag': return <ShoppingBag size={22} />;
    case 'Database': return <Database size={22} />;
    case 'CreditCard': return <CreditCard size={22} />;
    case 'FileSpreadsheet': return <FileSpreadsheet size={22} />;
    default: return <Cloud size={22} />;
  }
};

const IntegrationsHub: React.FC<IntegrationsHubProps> = ({ token }) => {
  const [activeTab, setActiveTab] = useState<'connectors' | 'reconciliation' | 'mapping' | 'api'>('connectors');
  const [connectorTypes, setConnectorTypes] = useState<string[]>([]);
  const [routes, setRoutes] = useState<{ path: string; methods: string[]; name?: string }[]>([]);
  const [apiSearch, setApiSearch] = useState('');
  const [testState, setTestState] = useState({ connector_type: 'generic_rest', base_url: '', path: '', headers: '{}', params: '{}' });
  const [testResult, setTestResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    const load = async () => {
      try {
        const [typesRes, routesRes] = await Promise.all([listConnectorTypes(token), listSystemApis(token)]);
        setConnectorTypes(typesRes.connector_types || []);
        setRoutes(routesRes.routes || []);
      } catch (err: any) {
        setError(err?.message || 'Unable to load API metadata');
      }
    };
    load();
  }, [token]);

  const filteredRoutes = useMemo(() => {
    if (!apiSearch.trim()) return routes;
    const q = apiSearch.toLowerCase();
    return routes.filter((route) => route.path.toLowerCase().includes(q) || (route.name || '').toLowerCase().includes(q));
  }, [routes, apiSearch]);

  const handleTest = async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    setTestResult(null);
    try {
      const payload = {
        connector_type: testState.connector_type,
        base_url: testState.base_url,
        path: testState.path,
        headers: JSON.parse(testState.headers || '{}'),
        params: JSON.parse(testState.params || '{}'),
      };
      const result = await testConnector(token, payload);
      setTestResult(result);
    } catch (err: any) {
      setError(err?.message || 'API connector test failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex gap-4 items-center">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
            <PlugZap size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Integration & API Hub</h2>
            <p className="text-sm text-slate-500">Connect external systems, test APIs, and review available endpoints.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={<Settings2 size={16} />}>Connector Policy</Button>
          <Button variant="primary" size="sm" icon={<Upload size={16} />}>Add Connector</Button>
        </div>
      </div>

      <div className="flex gap-8 border-b border-slate-200 overflow-x-auto">
        {[
          ['connectors', 'Active Connectors'],
          ['reconciliation', 'Reconciliation'],
          ['mapping', 'Field Mapping'],
          ['api', 'API Console'],
        ].map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key as any)} className={`pb-4 px-1 text-xs font-black uppercase tracking-widest border-b-2 transition-all ${activeTab === key ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'connectors' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {localConnectors.map((connector) => (
            <div key={connector.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between group hover:border-indigo-300 transition-all">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div className="p-3 rounded-xl bg-slate-50 text-slate-700">{getIcon(connector.icon)}</div>
                  <div className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">{connector.status}</div>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{connector.name}</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed mt-1">{connector.description}</p>
                </div>
              </div>
              <div className="mt-8 pt-4 border-t border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{connector.type}</div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'reconciliation' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
          <GitCompare className="mx-auto text-indigo-500" size={32} />
          <h3 className="text-xl font-black text-slate-900">Reconciliation workspace</h3>
          <p className="text-slate-500 max-w-2xl mx-auto">Use this module to compare imported finance records against connector records before posting them into the profitability engine.</p>
        </div>
      )}

      {activeTab === 'mapping' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
          <Database className="mx-auto text-emerald-500" size={32} />
          <h3 className="text-xl font-black text-slate-900">Field mapping templates</h3>
          <p className="text-slate-500 max-w-2xl mx-auto">Map raw API or file fields like revenue, cost, fee, tax, and quantity into the ProfitLens financial schema.</p>
        </div>
      )}

      {activeTab === 'api' && (
        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
            <div>
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2"><ServerCog size={18} /> Connector test console</h3>
              <p className="text-sm text-slate-500 mt-1">Test different APIs such as telebirr, Chapa, ERPNext, Odoo, REST, GraphQL, SFTP bridge, and more.</p>
            </div>
            <label className="block text-sm font-bold text-slate-700">Connector type
              <select className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" value={testState.connector_type} onChange={(e) => setTestState((s) => ({ ...s, connector_type: e.target.value }))}>
                {(connectorTypes.length ? connectorTypes : ['generic_rest']).map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label className="block text-sm font-bold text-slate-700">Base URL
              <input className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" placeholder="https://api.example.com" value={testState.base_url} onChange={(e) => setTestState((s) => ({ ...s, base_url: e.target.value }))} />
            </label>
            <label className="block text-sm font-bold text-slate-700">Path
              <input className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" placeholder="/health or /v1/orders" value={testState.path} onChange={(e) => setTestState((s) => ({ ...s, path: e.target.value }))} />
            </label>
            <label className="block text-sm font-bold text-slate-700">Headers JSON
              <textarea className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 min-h-[88px]" value={testState.headers} onChange={(e) => setTestState((s) => ({ ...s, headers: e.target.value }))} />
            </label>
            <label className="block text-sm font-bold text-slate-700">Params JSON
              <textarea className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 min-h-[88px]" value={testState.params} onChange={(e) => setTestState((s) => ({ ...s, params: e.target.value }))} />
            </label>
            {error && <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 text-sm">{error}</div>}
            <Button variant="primary" onClick={handleTest} loading={loading} icon={!loading ? <RefreshCcw size={16} /> : undefined}>Run connector test</Button>
            {testResult && (
              <pre className="bg-slate-950 text-slate-100 rounded-2xl p-4 overflow-auto text-xs">{JSON.stringify(testResult, null, 2)}</pre>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">System API registry</h3>
                <p className="text-sm text-slate-500 mt-1">These endpoints are available in the backend and can be consumed by external systems.</p>
              </div>
              <div className="relative min-w-[220px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input value={apiSearch} onChange={(e) => setApiSearch(e.target.value)} className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-3" placeholder="Search route" />
              </div>
            </div>
            <div className="space-y-3 max-h-[580px] overflow-auto">
              {filteredRoutes.map((route) => (
                <div key={`${route.path}-${route.methods.join('-')}`} className="rounded-2xl border border-slate-200 p-4 flex items-start justify-between gap-4">
                  <div>
                    <div className="font-mono text-sm font-bold text-slate-900">{route.path}</div>
                    <div className="text-xs text-slate-500 mt-1">{route.name || 'endpoint'}</div>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-end">
                    {route.methods.map((method) => (
                      <span key={method} className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${method === 'GET' ? 'bg-emerald-50 text-emerald-700' : method === 'POST' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>{method}</span>
                    ))}
                  </div>
                </div>
              ))}
              {!filteredRoutes.length && <div className="text-sm text-slate-500">No API routes found yet.</div>}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {(connectorTypes.length ? connectorTypes : ['generic_rest']).map((type) => (
                <div key={type} className="rounded-2xl border border-slate-200 px-4 py-3 flex items-center gap-3">
                  {type.includes('tele') || type.includes('pay') ? <CreditCard size={16} className="text-amber-500" /> : <CheckCircle2 size={16} className="text-indigo-500" />}
                  <span className="text-sm font-bold text-slate-700">{type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IntegrationsHub;
