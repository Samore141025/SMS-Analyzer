
import React from 'react';
import { 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
  PieChart,
  Pie,
  XAxis,
  YAxis
} from 'recharts';
import { ShieldAlert, Activity, ShieldCheck, Database } from 'lucide-react';
import { HistoryItem, RiskCategory } from '../types';

interface StatsDashboardProps {
  items: HistoryItem[];
}

const StatsDashboard: React.FC<StatsDashboardProps> = ({ items }) => {
  const totalScans = items.length;
  const avgRisk = totalScans ? Math.round(items.reduce((acc, curr) => acc + curr.riskScore, 0) / totalScans) : 0;
  
  // Normalize categories based on risk score for total chart accuracy
  const categories = {
    [RiskCategory.SAFE]: items.filter(i => i.riskScore <= 30).length,
    [RiskCategory.SUSPICIOUS]: items.filter(i => i.riskScore > 30 && i.riskScore <= 70).length,
    [RiskCategory.HIGH_RISK]: items.filter(i => i.riskScore > 70).length,
  };

  const summaryData = [
    { name: 'Safe', value: categories[RiskCategory.SAFE], color: '#10b981' },
    { name: 'Suspicious', value: categories[RiskCategory.SUSPICIOUS], color: '#f59e0b' },
    { name: 'High Risk', value: categories[RiskCategory.HIGH_RISK], color: '#f43f5e' },
  ].filter(d => d.value > 0);

  const timelineData = items.slice(0, 15).reverse().map((item, index) => ({
    name: `Audit ${index + 1}`,
    risk: item.riskScore
  }));

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20 animate-in fade-in duration-700">
      <div className="mb-10">
        <h2 className="text-4xl font-black text-white tracking-tighter">Security Intel</h2>
        <p className="text-slate-500 font-bold mt-1">Aggregated threat vectors and risk distribution.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-8 rounded-[32px] border border-white/10 flex items-center gap-6">
          <div className="p-4 bg-indigo-500/10 rounded-2xl text-indigo-400 border border-indigo-500/20">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Total Audits</p>
            <p className="text-4xl font-black text-white">{totalScans}</p>
          </div>
        </div>

        <div className="glass p-8 rounded-[32px] border border-white/10 flex items-center gap-6">
          <div className="p-4 bg-rose-500/10 rounded-2xl text-rose-400 border border-rose-500/20">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Average Threat</p>
            <p className="text-4xl font-black text-white">{avgRisk}%</p>
          </div>
        </div>

        <div className="glass p-8 rounded-[32px] border border-white/10 flex items-center gap-6">
          <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Safe Ratio</p>
            <p className="text-4xl font-black text-white">{totalScans ? Math.round((categories[RiskCategory.SAFE]/totalScans)*100) : 0}%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass p-10 rounded-[40px] border border-white/10">
          <h3 className="text-xl font-black text-white mb-2 tracking-tight">Classification Distribution</h3>
          <p className="text-slate-500 text-xs font-bold mb-10 uppercase tracking-widest">30/70 Forensic Threshold Mapping</p>
          
          <div className="h-[320px] w-full relative">
            {totalScans > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summaryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={10}
                    dataKey="value"
                    animationBegin={200}
                    animationDuration={1500}
                  >
                    {summaryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '12px' }}
                    itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-700 font-bold uppercase tracking-widest text-xs">Awaiting forensic data...</div>
            )}
            {totalScans > 0 && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                <p className="text-4xl font-black text-white">{totalScans}</p>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Reports</p>
              </div>
            )}
          </div>
          
          <div className="flex flex-wrap justify-center gap-8 mt-10">
            {summaryData.map((d) => (
              <div key={d.name} className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.1)]" style={{ backgroundColor: d.color }} />
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{d.name}: {d.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass p-10 rounded-[40px] border border-white/10">
          <h3 className="text-xl font-black text-white mb-2 tracking-tight">Risk Volatility</h3>
          <p className="text-slate-500 text-xs font-bold mb-10 uppercase tracking-widest">Chronological Threat Intensity</p>
          
          <div className="h-[320px] w-full">
            {totalScans > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.6}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="name" hide />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px' }}
                  />
                  <Area 
                    type="stepAfter" 
                    dataKey="risk" 
                    stroke="#818cf8" 
                    strokeWidth={4}
                    fillOpacity={1} 
                    fill="url(#colorRisk)" 
                    animationDuration={2500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-700 font-bold uppercase tracking-widest text-xs">Awaiting timeline audit...</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsDashboard;
