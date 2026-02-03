
import React, { useState } from 'react';
import { Keyboard, ShieldAlert, Loader2, AlertCircle } from 'lucide-react';
import { analyzeSMS } from '../services/geminiService';
import { AnalysisResult } from '../types';

interface ManualInputProps {
  onComplete: (result: AnalysisResult) => void;
  setLoading: (loading: boolean) => void;
  loading: boolean;
}

const ManualInput: React.FC<ManualInputProps> = ({ onComplete, setLoading, loading }) => {
  const [number, setNumber] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const validateSender = (val: string) => {
    if (!val) return true;
    const cleanVal = val.replace(/\s/g, '');
    
    // Check if it's a name or alphanumeric ID (e.g. AD-BANKID)
    // Allows letters, numbers, spaces, dots, hyphens (2-30 chars)
    const isAlphanumericID = /^[a-zA-Z0-9\s.-]{2,30}$/.test(val.trim());
    
    // Check if it's a phone number (optional + and country code, then exactly 10 digits)
    const isPhone = /^(\+\d{1,4})?\d{10}$/.test(cleanVal);
    
    return isAlphanumericID || isPhone;
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!message) return;

    if (number && !validateSender(number)) {
      setError("Sender must be a valid Name, ID (Alphanumeric), or Phone (10 digits).");
      return;
    }
    
    setLoading(true);
    try {
      // Default to "Unknown Sender" if field is empty (non-compulsory)
      const senderToUse = number.trim() || "Unknown Sender";
      const result = await analyzeSMS(senderToUse, message);
      onComplete(result);
    } catch (err) {
      setError("Analysis failed. AI services might be experiencing high load.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-white mb-2">Manual Audit</h2>
        <p className="text-slate-400">Input sender details and message text for forensic evaluation.</p>
      </div>

      <form onSubmit={handleAnalyze} className="glass rounded-3xl p-8 border border-white/10 space-y-6 shadow-2xl">
        <div>
          <label className="block text-xs font-black uppercase tracking-widest text-slate-500 mb-3">
            Sender Identity <span className="text-slate-700 italic lowercase font-normal ml-1">(Optional)</span>
          </label>
          <input 
            type="text"
            value={number}
            onChange={(e) => {
              setNumber(e.target.value);
              setError(null);
            }}
            placeholder="e.g., AD-BANKMSG or +1234567890"
            className={`w-full bg-white/[0.03] border rounded-2xl px-5 py-4 text-white placeholder:text-slate-700 focus:outline-none focus:ring-2 transition-all ${
              error && number ? 'border-rose-500 ring-rose-500/20' : 'border-white/10 focus:ring-indigo-500/30'
            }`}
          />
          {error && (
            <div className="flex items-center gap-2 mt-3 text-rose-400 text-xs font-bold uppercase tracking-tight">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-black uppercase tracking-widest text-slate-500 mb-3">
            SMS Content <span className="text-rose-500/50">*</span>
          </label>
          <textarea 
            required
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Paste the suspicious text here..."
            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-4 text-white placeholder:text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all resize-none leading-relaxed"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !message}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black py-5 rounded-[24px] shadow-2xl shadow-indigo-600/30 transition-all flex items-center justify-center gap-3 uppercase tracking-[0.2em] text-sm active:scale-[0.98]"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Forensic Scan In Progress...
            </>
          ) : (
            <>
              <ShieldAlert className="w-5 h-5" />
              Execute Audit
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default ManualInput;
