
import React, { useState, useRef } from 'react';
import { UploadCloud, FileImage, ShieldAlert, Loader2 } from 'lucide-react';
import { analyzeImageDirectly } from '../services/geminiService';
import { AnalysisResult } from '../types';

interface OCRInputProps {
  onComplete: (result: AnalysisResult) => void;
  setLoading: (loading: boolean) => void;
  loading: boolean;
}

const OCRInput: React.FC<OCRInputProps> = ({ onComplete, setLoading, loading }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File too large. Max 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!preview) return;
    setLoading(true);
    try {
      // Single pass call for extraction and analysis
      const analysis = await analyzeImageDirectly(preview);
      onComplete(analysis);
    } catch (err) {
      console.error(err);
      alert("Error analyzing image. AI might be busy. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Rapid Visual Scan</h2>
        <p className="text-slate-400">One-shot AI analysis for extraction and threat detection.</p>
      </div>

      <div 
        onClick={() => !loading && fileInputRef.current?.click()}
        className={`glass rounded-[40px] p-10 border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center min-h-[420px] shadow-2xl ${
          preview ? 'border-indigo-500/50' : 'border-white/10 hover:border-indigo-500/30'
        }`}
      >
        <input 
          type="file" 
          hidden 
          ref={fileInputRef} 
          accept="image/*"
          onChange={handleFileChange}
        />
        
        {preview ? (
          <div className="relative group w-full max-w-[280px] aspect-[9/16] rounded-3xl overflow-hidden border border-white/10 shadow-2xl ring-1 ring-white/5">
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
              <p className="text-white font-bold uppercase tracking-widest text-xs">Change Image</p>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="w-24 h-24 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-indigo-500/20 group-hover:scale-110 transition-transform">
              <UploadCloud className="w-10 h-10 text-indigo-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Drop SMS Screenshot</h3>
            <p className="text-slate-500 text-sm font-medium">Automatic extraction & risk audit</p>
          </div>
        )}
      </div>

      <button
        onClick={processImage}
        disabled={!preview || loading}
        className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black py-5 rounded-[24px] shadow-2xl shadow-indigo-600/30 transition-all flex items-center justify-center gap-3 uppercase tracking-[0.2em] text-sm active:scale-[0.98]"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Executing Combined Analysis...
          </>
        ) : (
          <>
            <ShieldAlert className="w-5 h-5" />
            Perform Forensic Audit
          </>
        )}
      </button>
    </div>
  );
};

export default OCRInput;
