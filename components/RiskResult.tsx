
import React, { useRef, useState } from 'react';
import { 
  ArrowLeft, 
  Download, 
  ShieldAlert, 
  Link2, 
  ListChecks, 
  Loader2,
  FileText,
  AlertTriangle,
  CheckCircle,
  Globe,
  XCircle,
  ExternalLink,
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { AnalysisResult, RiskCategory } from '../types';

interface RiskResultProps {
  result: AnalysisResult;
  onClose: () => void;
}

const RiskResult: React.FC<RiskResultProps> = ({ result, onClose }) => {
  const printHiddenRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Centralized visual logic
  const getRiskBranding = (score: number) => {
    if (score <= 30) return { color: '#10b981', label: RiskCategory.SAFE, bg: 'bg-emerald-500/20' };
    if (score <= 70) return { color: '#f59e0b', label: RiskCategory.SUSPICIOUS, bg: 'bg-amber-500/20' };
    return { color: '#f43f5e', label: RiskCategory.HIGH_RISK, bg: 'bg-rose-500/20' };
  };

  const branding = getRiskBranding(result.riskScore);

  const handleExportPDF = async () => {
    if (!printHiddenRef.current) return;
    setIsExporting(true);
    
    try {
      const element = printHiddenRef.current;
      element.classList.remove('hidden');
      
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true,
        windowWidth: 800
      });
      
      element.classList.add('hidden');

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Security_Audit_${result.id.substring(0, 6)}.pdf`);
    } catch (error) {
      console.error('PDF Export failed', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex items-center justify-between no-print">
        <button onClick={onClose} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors font-medium">
          <ArrowLeft className="w-5 h-5" />
          Dashboard
        </button>
        <button 
          onClick={handleExportPDF}
          disabled={isExporting}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-6 py-2.5 rounded-xl text-white font-bold shadow-lg shadow-indigo-600/20 transition-all"
        >
          {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          Report PDF
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Threat Index */}
        <div className="glass rounded-[40px] p-8 border border-white/10 flex flex-col items-center justify-center text-center min-h-[350px] relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1.5" style={{ backgroundColor: branding.color }} />
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.4em] mb-8">Forensic Index</h3>
          
          <div className="py-4">
            <div className="text-[120px] font-black leading-none tracking-tighter" style={{ color: branding.color }}>
              {result.riskScore}%
            </div>
            <div className={`mt-4 inline-block px-10 py-2 rounded-2xl text-lg font-black uppercase tracking-[0.15em] border`} 
                 style={{ backgroundColor: `${branding.color}15`, color: branding.color, borderColor: `${branding.color}30` }}>
              {branding.label}
            </div>
          </div>
          
          <div className="mt-12 p-6 rounded-3xl bg-white/[0.02] border border-white/5 w-full">
            <p className="text-slate-300 text-base leading-relaxed font-medium">
              {result.explanation}
            </p>
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass rounded-[40px] p-8 border border-white/10">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
                <FileText className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-2xl font-black text-white tracking-tight">Evidence Archive</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="p-5 bg-white/[0.02] rounded-3xl border border-white/5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Source Identity</label>
                <p className="font-mono text-white text-lg font-bold truncate">{result.senderNumber}</p>
              </div>
              <div className="p-5 bg-white/[0.02] rounded-3xl border border-white/5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Audit Timestamp</label>
                <p className="font-mono text-white text-lg font-bold truncate">{result.timestamp}</p>
              </div>
            </div>

            <div className="p-8 bg-indigo-500/[0.03] rounded-3xl border border-indigo-500/10 italic text-slate-200 leading-relaxed font-serif text-2xl border-l-[6px] border-l-indigo-500">
              "{result.message}"
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass rounded-[32px] p-6 border border-white/10">
              <h4 className="font-black text-white uppercase text-[10px] tracking-[0.3em] mb-6 flex items-center gap-2 opacity-60">
                <Link2 className="w-4 h-4 text-indigo-400" /> URL PAYLOAD AUDIT
              </h4>
              {result.linkAnalysis.length > 0 ? (
                <div className="space-y-4">
                  {result.linkAnalysis.map((link, idx) => (
                    <div key={idx} className="p-5 bg-white/[0.03] rounded-2xl border border-white/5 space-y-4">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-mono text-indigo-400 truncate max-w-[150px] underline">{link.url}</p>
                        <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                          link.risk === 'High' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 
                          link.risk === 'Medium' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 
                          'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}>
                          {link.risk} RISK
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{link.reason}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center opacity-20">
                  <CheckCircle className="w-12 h-12 mx-auto text-emerald-500 mb-3" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Safe Payload</p>
                </div>
              )}
            </div>

            {/* LIVE INTEL SECTION */}
            <div className="glass rounded-[32px] p-6 border border-white/10">
              <h4 className="font-black text-white uppercase text-[10px] tracking-[0.3em] mb-6 flex items-center gap-2 opacity-60">
                <Globe className="w-4 h-4 text-indigo-400" /> LIVE WEB INTEL
              </h4>
              {result.groundingSources && result.groundingSources.length > 0 ? (
                <div className="space-y-3">
                   {result.groundingSources.map((source, idx) => (
                     <a 
                       key={idx} 
                       href={source.uri} 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="block p-3 bg-indigo-500/5 hover:bg-indigo-500/10 border border-indigo-500/10 rounded-xl transition-all group"
                     >
                       <div className="flex items-center justify-between">
                         <p className="text-[10px] font-bold text-slate-300 truncate pr-4">{source.title}</p>
                         <ExternalLink className="w-3 h-3 text-indigo-400 group-hover:scale-110 transition-transform" />
                       </div>
                     </a>
                   ))}
                </div>
              ) : (
                <div className="py-10 text-center opacity-30">
                  <p className="text-[10px] font-black uppercase tracking-widest">No public reports found</p>
                </div>
              )}
            </div>

            <div className="glass rounded-[32px] p-6 border border-white/10 md:col-span-2">
              <h4 className="font-black text-white uppercase text-[10px] tracking-[0.3em] mb-6 flex items-center gap-2 opacity-60">
                <ListChecks className="w-4 h-4 text-indigo-400" /> COUNTER-MEASURES
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {result.recommendations.map((rec, idx) => (
                  <div key={idx} className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl flex gap-4 text-xs text-slate-300 leading-relaxed font-bold">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PDF View (Hidden) */}
      <div ref={printHiddenRef} className="hidden fixed -left-[10000px] top-0 w-[800px] p-12 bg-white text-slate-900 font-sans">
        <div className="flex justify-between items-center border-b-8 border-slate-900 pb-10 mb-10">
           <h1 className="text-3xl font-black uppercase tracking-tighter">Forensic Audit</h1>
           <div className="text-right">
              <p className="text-sm font-black text-slate-400">{result.timestamp}</p>
           </div>
        </div>
        <div className="flex gap-10 mb-12">
           <div className="w-1/3 p-10 bg-slate-50 rounded-[40px] text-center border-4 border-slate-100">
              <div className="text-8xl font-black" style={{ color: branding.color }}>{result.riskScore}%</div>
              <p className="text-xl font-black uppercase tracking-widest mt-4" style={{ color: branding.color }}>{branding.label}</p>
           </div>
           <div className="w-2/3 p-10 bg-slate-900 rounded-[40px] text-white flex flex-col justify-center border-l-[16px]" style={{ borderLeftColor: branding.color }}>
              <p className="text-2xl font-bold italic leading-tight">"{result.explanation}"</p>
           </div>
        </div>
        <div className="mt-24 pt-10 border-t-8 border-slate-900 text-center">
          <p className="text-xs text-slate-400 font-black tracking-[0.8em] uppercase">BY THE PEOPLE • OF THE PEOPLE • FOR THE PEOPLE</p>
        </div>
      </div>
    </div>
  );
};

export default RiskResult;
