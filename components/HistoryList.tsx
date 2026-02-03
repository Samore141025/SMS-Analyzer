
import React from 'react';
import { Trash2, ExternalLink, ShieldAlert, CheckCircle2, AlertTriangle, SearchX, Database } from 'lucide-react';
import { HistoryItem, RiskCategory } from '../types';

interface HistoryListProps {
  items: HistoryItem[];
  onDelete: (id: string) => void;
  onClear: () => void;
  onView: (item: HistoryItem) => void;
}

const HistoryList: React.FC<HistoryListProps> = ({ items, onDelete, onView }) => {
  const getRiskBranding = (score: number) => {
    if (score <= 30) return { color: '#10b981', label: RiskCategory.SAFE, bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" /> };
    if (score <= 70) return { color: '#f59e0b', label: RiskCategory.SUSPICIOUS, bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', icon: <AlertTriangle className="w-5 h-5 text-amber-400" /> };
    return { color: '#f43f5e', label: RiskCategory.HIGH_RISK, bg: 'bg-rose-500/10', border: 'border-rose-500/20', text: 'text-rose-400', icon: <ShieldAlert className="w-5 h-5 text-rose-400" /> };
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
        <div className="glass p-10 rounded-full mb-8 border border-white/5 shadow-2xl">
          <SearchX className="w-16 h-16 opacity-10" />
        </div>
        <h3 className="text-3xl font-black text-slate-300 tracking-tight">Vault Empty</h3>
        <p className="mt-3 text-slate-500 max-w-sm text-center font-bold leading-relaxed uppercase text-[10px] tracking-widest">
          Awaiting forensic submissions for local archival.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center gap-3 mb-3 opacity-40">
            <Database className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Encrypted Storage</span>
          </div>
          <h2 className="text-5xl font-black text-white tracking-tighter">Forensic Vault</h2>
          <p className="text-slate-500 font-bold mt-2 text-sm">{items.length} Investigated Reports Locked On-Device</p>
        </div>
      </div>

      <div className="grid gap-6">
        {items.map((item) => {
          const branding = getRiskBranding(item.riskScore);
          return (
            <div 
              key={item.id}
              onClick={() => onView(item)}
              className="glass rounded-[32px] p-8 border border-white/10 hover:border-white/30 hover:bg-white/[0.05] transition-all group flex flex-col md:flex-row md:items-center gap-8 cursor-pointer relative overflow-hidden"
            >
              <div className="absolute left-0 top-0 bottom-0 w-2.5" style={{ backgroundColor: branding.color }} />

              <div className={`p-6 rounded-3xl border flex-shrink-0 flex items-center justify-center ${branding.bg} ${branding.border}`}>
                {branding.icon}
              </div>
              
              <div className="flex-grow min-w-0">
                <div className="flex items-center gap-4 mb-3">
                  <span className="font-black text-white text-2xl tracking-tight">{item.senderNumber}</span>
                  <span className="text-[10px] text-slate-500 font-mono font-black tracking-widest ml-auto md:ml-0">{item.timestamp}</span>
                </div>
                <p className="text-slate-400 text-sm line-clamp-1 mb-5 font-bold italic opacity-60">
                  "{item.message}"
                </p>
                <div className="flex items-center gap-6">
                  <span className={`text-[10px] font-black uppercase tracking-[0.25em] px-5 py-2 rounded-full border ${branding.bg} ${branding.text} ${branding.border}`}>
                    {branding.label}
                  </span>
                  <span className="text-[11px] font-black text-slate-600 uppercase tracking-[0.3em]">
                    Risk Index: {item.riskScore}%
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 md:opacity-0 group-hover:opacity-100 transition-all border-t md:border-t-0 border-white/5 pt-6 md:pt-0">
                <button 
                  onClick={(e) => { e.stopPropagation(); onView(item); }}
                  className="flex-1 md:flex-none p-5 bg-indigo-500/10 text-indigo-400 rounded-3xl hover:bg-indigo-500/20 border border-indigo-500/20 transition-all active:scale-90"
                >
                  <ExternalLink className="w-6 h-6 mx-auto" />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                  className="flex-1 md:flex-none p-5 bg-rose-500/10 text-rose-400 rounded-3xl hover:bg-rose-500/20 border border-rose-500/20 transition-all active:scale-90"
                >
                  <Trash2 className="w-6 h-6 mx-auto" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HistoryList;
