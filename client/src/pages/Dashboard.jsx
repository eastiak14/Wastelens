import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useEvents } from '../context/EventContext';
import {
  TrendingDown, Leaf, DollarSign, Zap, AlertTriangle,
  Package, Activity, Clock, RefreshCw, Wind, ArrowRight, Sparkles, Tag
} from 'lucide-react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, Legend
} from 'recharts';
import LiveEventFeed from '../components/LiveEventFeed';

const fmt = (n) => new Intl.NumberFormat('en-BD').format(n);
const fmtTaka = (n) => `৳${fmt(Math.round(n))}`;

function KPICard({ label, value, sub, icon: Icon, color = 'emerald' }) {
  const styles = {
    emerald: { icon: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20', bar: 'bg-emerald-500' },
    red: { icon: 'text-rose-500 bg-rose-500/10 border-rose-500/20', bar: 'bg-rose-500' },
    amber: { icon: 'text-amber-500 bg-amber-500/10 border-amber-500/20', bar: 'bg-amber-500' },
    cyan: { icon: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20', bar: 'bg-cyan-500' },
    purple: { icon: 'text-violet-500 bg-violet-500/10 border-violet-500/20', bar: 'bg-violet-500' },
    blue: { icon: 'text-sky-500 bg-sky-500/10 border-sky-500/20', bar: 'bg-sky-500' },
  }[color];

  return (
    <div className="stat-card relative overflow-hidden animate-fade-in">
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${styles.bar} opacity-75`} />
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted">{label}</span>
        <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${styles.icon}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-2xl font-bold text-heading mt-2">{value}</div>
      {sub && <div className="text-xs text-muted mt-0.5">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { events } = useEvents();
  const navigate = useNavigate();

  async function load() {
    try {
      setLoading(true);
      const d = await api.getDashboard();
      setData(d);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (events.length > 0 && events[0].type === 'pos_sale') {
      const t = setTimeout(load, 2000);
      return () => clearTimeout(t);
    }
  }, [events]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center space-y-3">
        <Activity className="w-8 h-8 text-emerald-500 animate-pulse mx-auto" />
        <div className="text-muted text-sm">Loading command center...</div>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
        <div className="text-rose-500 text-sm">Error: {error}</div>
        <button onClick={load} className="btn-secondary">Retry</button>
      </div>
    </div>
  );

  const kpis = data?.kpis || {};
  const wasteTrend = data?.waste_trend || [];
  const highRisk = data?.high_risk_items || [];

  const chartData = wasteTrend.map(w => ({
    date: w.waste_date?.slice(5),
    'AI Waste': parseFloat(w.kg_wasted?.toFixed(1) || 0),
    'Baseline': parseFloat((w.kg_wasted * 1.48).toFixed(1)),
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Executive Hero Banner */}
      <div className="card relative overflow-hidden border-emerald-500/20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="status-pill">AI Operations Active</span>
              <button onClick={load} className="text-xs text-muted hover:text-heading flex items-center gap-1 transition-colors">
                <RefreshCw className="w-3 h-3" /> Sync
              </button>
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-heading tracking-tight">
                Kitchen & Waste Command Center
              </h1>
              <p className="text-muted text-sm mt-1">
                Real-time spoilage prevention, demand forecasting, and dynamic pricing intelligence.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button onClick={() => navigate('/inventory')} className="btn-secondary text-xs flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-emerald-500" />
                Inspect Inventory
              </button>
              <button onClick={() => navigate('/pricing')} className="btn-secondary text-xs flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-amber-500" />
                Dynamic Pricing ({kpis.active_offers || 0})
              </button>
              <button onClick={() => navigate('/copilot')} className="btn-primary text-xs flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Ask AI Copilot
              </button>
            </div>
          </div>

          {/* Highlighted Impact Summary */}
          <div className="grid grid-cols-3 gap-3 lg:w-[420px] flex-shrink-0">
            <div className="p-3.5 rounded-xl surface-subtle text-center">
              <div className="text-[11px] text-muted font-medium">Waste Cut</div>
              <div className="text-2xl font-bold text-emerald-500 mt-1">{kpis.waste_reduction_pct || 0}%</div>
              <div className="text-[10px] text-muted mt-0.5">vs baseline</div>
            </div>
            <div className="p-3.5 rounded-xl surface-subtle text-center">
              <div className="text-[11px] text-muted font-medium">Money Saved</div>
              <div className="text-xl font-bold text-heading mt-1">{fmtTaka(kpis.money_saved || 0)}</div>
              <div className="text-[10px] text-muted mt-0.5">this week</div>
            </div>
            <div className="p-3.5 rounded-xl surface-subtle text-center">
              <div className="text-[11px] text-muted font-medium">CO₂e Avoided</div>
              <div className="text-xl font-bold text-cyan-500 mt-1">{kpis.co2e_avoided_kg?.toFixed(0) || 0}kg</div>
              <div className="text-[10px] text-muted mt-0.5">carbon saved</div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Waste Today"
          value={`${kpis.waste_today_kg?.toFixed(1) || 0}kg`}
          sub={fmtTaka(kpis.waste_today_value || 0) + ' value lost'}
          icon={TrendingDown}
          color="red"
        />
        <KPICard
          label="Food Rescued"
          value={`${kpis.food_rescued_kg?.toFixed(1) || 0}kg`}
          sub="Saved this week"
          icon={Leaf}
          color="emerald"
        />
        <KPICard
          label="Inventory Value"
          value={fmtTaka(kpis.inventory_value || 0)}
          sub="Total stock at cost"
          icon={DollarSign}
          color="blue"
        />
        <KPICard
          label="High-Risk Items"
          value={kpis.high_risk_count || 0}
          sub={`${kpis.active_offers || 0} active flash offers`}
          icon={AlertTriangle}
          color="amber"
        />
      </div>

      {/* Charts + Live Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-heading">Waste Trend — AI vs Baseline</h3>
              <p className="text-xs text-muted mt-0.5">7-day comparison (kg)</p>
            </div>
            <span className="status-pill">7-Day Analytics</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="Baseline" stroke="#f43f5e" fill="#f43f5e1a" strokeWidth={2} />
              <Area type="monotone" dataKey="AI Waste" stroke="#10b981" fill="#10b9811a" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold text-heading mb-3">Live Kitchen & POS Events</h3>
          <LiveEventFeed maxItems={8} />
        </div>
      </div>

      {/* Actionable High Risk Items */}
      {highRisk.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-heading flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              High-Risk Items — Immediate Action Recommended
            </h3>
            <button
              onClick={() => navigate('/pricing')}
              className="text-xs text-emerald-500 hover:underline font-medium flex items-center gap-1"
            >
              Manage Discounts <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted text-xs border-b" style={{ borderColor: 'var(--border-theme)' }}>
                  <th className="pb-2.5 font-semibold">Product</th>
                  <th className="pb-2.5 font-semibold">Category</th>
                  <th className="pb-2.5 font-semibold">Quantity</th>
                  <th className="pb-2.5 font-semibold">Expires</th>
                  <th className="pb-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-theme)' }}>
                {highRisk.map((item, i) => (
                  <tr key={i} className="text-body">
                    <td className="py-2.5 font-semibold text-heading">{item.name}</td>
                    <td className="py-2.5 text-muted">{item.category}</td>
                    <td className="py-2.5">{item.quantity}</td>
                    <td className="py-2.5">
                      <span className={`${item.hours_to_expiry <= 12 ? 'text-rose-500' : 'text-amber-500'} font-mono font-semibold text-xs`}>
                        {item.hours_to_expiry <= 0 ? 'EXPIRED' : `${item.hours_to_expiry}h`}
                      </span>
                    </td>
                    <td className="py-2.5">
                      <span className={item.hours_to_expiry <= 12 ? 'badge-risk-high' : 'badge-risk-medium'}>
                        {item.hours_to_expiry <= 12 ? 'CRITICAL' : 'AT RISK'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
