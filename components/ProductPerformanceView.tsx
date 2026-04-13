
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  AreaChart,
  Area,
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Star, 
  ArrowUpRight, 
  ArrowDownRight,
  Activity
} from 'lucide-react';
import { ProductData, TimePeriod, MetricSnapshot } from '../types';

interface ProductPerformanceViewProps {
  product: ProductData;
  period: TimePeriod;
  isDark?: boolean;
}

const ProductPerformanceView: React.FC<ProductPerformanceViewProps> = ({ product, period, isDark }) => {
  const metrics = product.metrics[period] || [];
  
  // Prepare data for charts
  const chartData = metrics.map(m => ({
    name: m.period,
    revenue: m.revenue,
    volume: m.revenueDrivers.unitsSold,
    satisfaction: m.satisfactionScore || 0,
  }));

  const latest = metrics[metrics.length - 1];
  const previous = metrics.length > 1 ? metrics[metrics.length - 2] : null;

  const calculateChange = (current: number, prev: number | null) => {
    if (prev === null || prev === 0) return null;
    return ((current - prev) / prev) * 100;
  };

  const revenueChange = calculateChange(latest?.revenue || 0, previous?.revenue || null);
  const volumeChange = calculateChange(latest?.revenueDrivers.unitsSold || 0, previous?.revenueDrivers.unitsSold || null);
  const satisfactionChange = calculateChange(latest?.satisfactionScore || 0, previous?.satisfactionScore || null);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          label="Sales Volume" 
          value={latest?.revenueDrivers.unitsSold.toLocaleString() || '0'} 
          change={volumeChange}
          icon={<Users className="text-blue-500" />}
          isDark={isDark}
          suffix=" units"
        />
        <MetricCard 
          label="Revenue" 
          value={latest?.revenue.toLocaleString() || '0'} 
          change={revenueChange}
          icon={<DollarSign className="text-emerald-500" />}
          isDark={isDark}
          prefix="$"
        />
        <MetricCard 
          label="Customer Satisfaction" 
          value={(latest?.satisfactionScore || 0).toFixed(1)} 
          change={satisfactionChange}
          icon={<Star className="text-amber-500" />}
          isDark={isDark}
          suffix="/100"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue & Volume Trend */}
        <div className={`p-8 rounded-[40px] border shadow-sm ${isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Activity size={16} className="text-indigo-500" /> Revenue & Volume Velocity
            </h3>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#ffffff10' : '#00000010'} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: isDark ? '#94a3b8' : '#64748b' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: isDark ? '#94a3b8' : '#64748b' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDark ? '#0f172a' : '#ffffff', 
                    borderColor: isDark ? '#1e293b' : '#e2e8f0',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#6366f1" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="volume" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Satisfaction Score Trend */}
        <div className={`p-8 rounded-[40px] border shadow-sm ${isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Star size={16} className="text-amber-500" /> Customer Satisfaction Index
            </h3>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#ffffff10' : '#00000010'} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: isDark ? '#94a3b8' : '#64748b' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  domain={[0, 100]}
                  tick={{ fontSize: 10, fontWeight: 700, fill: isDark ? '#94a3b8' : '#64748b' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDark ? '#0f172a' : '#ffffff', 
                    borderColor: isDark ? '#1e293b' : '#e2e8f0',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }} 
                />
                <Bar dataKey="satisfaction" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.satisfaction > 80 ? '#10b981' : entry.satisfaction > 60 ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard: React.FC<{ 
  label: string; 
  value: string; 
  change: number | null; 
  icon: React.ReactNode; 
  isDark?: boolean;
  prefix?: string;
  suffix?: string;
}> = ({ label, value, change, icon, isDark, prefix, suffix }) => (
  <div className={`p-6 rounded-[32px] border shadow-sm flex flex-col justify-between transition-all hover:scale-[1.02] ${
    isDark ? 'bg-[#0a0b14] border-white/5' : 'bg-white border-slate-200'
  }`}>
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-2xl ${isDark ? 'bg-white/5' : 'bg-slate-50'}`}>
        {icon}
      </div>
      {change !== null && (
        <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest ${change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
          {change >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(change).toFixed(1)}%
        </div>
      )}
    </div>
    <div>
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{label}</span>
      <div className="flex items-baseline gap-1">
        {prefix && <span className="text-sm font-black text-slate-400">{prefix}</span>}
        <span className={`text-3xl font-black tracking-tighter ${isDark ? 'text-white' : 'text-slate-900'}`}>{value}</span>
        {suffix && <span className="text-xs font-bold text-slate-400 ml-1">{suffix}</span>}
      </div>
    </div>
  </div>
);

export default ProductPerformanceView;
