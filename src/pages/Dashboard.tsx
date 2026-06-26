import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie
} from 'recharts';
import { 
  TrendingUp, CheckCircle, Clock, Users, Award, ShieldAlert, Zap, Droplet, Hammer
} from 'lucide-react';

interface DashboardStats {
  total: number;
  resolved: number;
  pending: number;
  verified: number;
  inProgress: number;
  reportedOnly: number;
  categoryStats: { name: string; value: number }[];
  severityStats: { name: string; value: number }[];
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error('Error fetching dashboard stats:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const COLORS = ['#6366f1', '#10b981', '#06b6d4', '#f59e0b', '#ec4899'];
  const SEVERITY_COLORS: Record<string, string> = {
    'Critical': '#f43f5e',
    'High': '#f97316',
    'Medium': '#f59e0b',
    'Low': '#94a3b8'
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600" />
      </div>
    );
  }

  const defaultStats = stats || {
    total: 4,
    resolved: 1,
    pending: 3,
    verified: 1,
    inProgress: 1,
    reportedOnly: 1,
    categoryStats: [
      { name: 'Roads & Sidewalks', value: 1 },
      { name: 'Public Utilities', value: 1 },
      { name: 'Water & Sanitation', value: 1 },
      { name: 'Garbage & Sanitation', value: 1 }
    ],
    severityStats: [
      { name: 'Critical', value: 1 },
      { name: 'High', value: 1 },
      { name: 'Medium', value: 2 },
      { name: 'Low', value: 0 }
    ]
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Dashboard Title */}
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-black text-slate-900">City-Wide Impact Analytics</h1>
        <p className="text-xs text-slate-500">Live operational transparency metrics and resolving indicators for city services.</p>
      </div>

      {/* Grid Summary Badges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total issues */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase font-mono tracking-wider">Unresolved Issues</span>
            <h3 className="text-2xl font-black text-slate-900 leading-none mt-1">{defaultStats.pending}</h3>
            <span className="text-[10px] text-slate-500 mt-1 block">Active municipal load</span>
          </div>
        </div>

        {/* Resolved issues */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase font-mono tracking-wider">Resolved Issues</span>
            <h3 className="text-2xl font-black text-slate-900 leading-none mt-1">{defaultStats.resolved}</h3>
            <span className="text-[10px] text-slate-500 mt-1 block">Successfully resolved cases</span>
          </div>
        </div>

        {/* Average resolution time */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-cyan-50 rounded-xl text-cyan-600">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase font-mono tracking-wider">Average Fix Time</span>
            <h3 className="text-2xl font-black text-slate-900 leading-none mt-1">2.4 Days</h3>
            <span className="text-[10px] text-slate-500 mt-1 block">From report to clearance</span>
          </div>
        </div>

        {/* Total Active Inspectors */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase font-mono tracking-wider">Civic Caretakers</span>
            <h3 className="text-2xl font-black text-slate-900 leading-none mt-1">1,420</h3>
            <span className="text-[10px] text-slate-500 mt-1 block">Active citizen verifiers</span>
          </div>
        </div>

      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Category breakdown (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">Incident Distribution by Category</h3>
            <p className="text-[10px] text-slate-400">Unique registered complaints cataloged by active public categories.</p>
          </div>
          
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={defaultStats.categoryStats}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px', border: 'none' }} 
                  itemStyle={{ color: '#a5b4fc' }}
                />
                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]}>
                  {defaultStats.categoryStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity workload (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">Active Workload Severity</h3>
            <p className="text-[10px] text-slate-400">Total complaints categorized by material risk factors.</p>
          </div>

          <div className="h-72 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={defaultStats.severityStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {defaultStats.severityStats.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={SEVERITY_COLORS[entry.name] || '#94a3b8'} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px', border: 'none' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Severity Legends */}
          <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-100 text-center text-[10px] font-semibold text-slate-500">
            {defaultStats.severityStats.map((st) => (
              <div key={st.name}>
                <div className="flex items-center justify-center space-x-1">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: SEVERITY_COLORS[st.name] }} />
                  <span>{st.name}</span>
                </div>
                <div className="text-slate-900 font-bold mt-0.5">{st.value} cases</div>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* Gamification / Social Impact Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Water saved indicator */}
        <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 rounded-2xl border border-indigo-950 p-5 text-white shadow-lg shadow-indigo-900/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="p-2.5 bg-indigo-800 rounded-xl">
              <Droplet className="h-5.5 w-5.5 text-indigo-300" />
            </div>
            <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-semibold px-2.5 py-0.5 rounded-full font-mono uppercase tracking-wider">Sanitation Board</span>
          </div>
          <div>
            <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider font-mono">Resource Preserved</span>
            <h3 className="text-2xl font-black mt-1">45,200 Liters</h3>
            <p className="text-[11px] text-slate-300 mt-2 leading-relaxed">
              Preserved by rapidly isolating burst main pipelines flagged as Critical by citizens and routed by Gemini AI Agents on Market Street.
            </p>
          </div>
        </div>

        {/* Roads Repaired indicator */}
        <div className="bg-gradient-to-br from-emerald-900 to-emerald-950 rounded-2xl border border-emerald-950 p-5 text-white shadow-lg shadow-emerald-900/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="p-2.5 bg-emerald-800 rounded-xl">
              <Hammer className="h-5.5 w-5.5 text-emerald-300" />
            </div>
            <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-semibold px-2.5 py-0.5 rounded-full font-mono uppercase tracking-wider">Public Works</span>
          </div>
          <div>
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider font-mono">Asphalt Laid</span>
            <h3 className="text-2xl font-black mt-1">2,850 Sq. Feet</h3>
            <p className="text-[11px] text-slate-300 mt-2 leading-relaxed">
              Potholes patched across critical lanes, preventing vehicular tire damages and restoring smooth transit flows.
            </p>
          </div>
        </div>

        {/* Energy efficiency indicator */}
        <div className="bg-gradient-to-br from-amber-900 to-amber-950 rounded-2xl border border-amber-950 p-5 text-white shadow-lg shadow-amber-900/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="p-2.5 bg-amber-800 rounded-xl">
              <Zap className="h-5.5 w-5.5 text-amber-300" />
            </div>
            <span className="text-[10px] bg-amber-500/10 border border-amber-500/30 text-amber-300 font-semibold px-2.5 py-0.5 rounded-full font-mono uppercase tracking-wider">Bureau of Light</span>
          </div>
          <div>
            <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider font-mono">Grids Upgraded</span>
            <h3 className="text-2xl font-black mt-1">114 Fixtures</h3>
            <p className="text-[11px] text-slate-300 mt-2 leading-relaxed">
              Streetlights replaced with LED bulbs, expanding residential street brightness and saving 12% in neighborhood public utility cost.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
