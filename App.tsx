
import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  History as HistoryIcon, 
  BarChart3, 
  UploadCloud, 
  Keyboard,
  TrendingUp, 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnalysisResult, HistoryItem } from './types';
import OCRInput from './components/OCRInput';
import ManualInput from './components/ManualInput';
import HistoryList from './components/HistoryList';
import StatsDashboard from './components/StatsDashboard';
import RiskResult from './components/RiskResult';

const STORAGE_KEY = 'sms_fraud_history_v3';

const SCAM_TRENDS = [
  "New: 'Post Office' delivery failure scams rising in UK.",
  "Alert: 'Netflix Subscription' expired phishing detected globally.",
  "Bank: Increase in 'Suspicious Activity' SMS spoofing reputable banks.",
  "Security: Multi-factor authentication (MFA) fatigue attacks on the rise."
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'ocr' | 'manual' | 'history' | 'stats'>('ocr');
  const [isLoading, setIsLoading] = useState(false);
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [trendIndex, setTrendIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTrendIndex((prev) => (prev + 1) % SCAM_TRENDS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Initialize state directly from localStorage for persistence on refresh
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        console.error("Failed to parse history", e);
        return [];
      }
    }
    return [];
  });

  // Sync to localStorage on every history change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setHistory(prev => [result, ...prev]);
    setCurrentResult(result);
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const handleClearHistory = () => {
    if (window.confirm("Are you sure? This will delete ALL scan history permanently.")) {
      setHistory([]);
      localStorage.removeItem(STORAGE_KEY);
      setCurrentResult(null);
    }
  };

  const getDynamicBackground = () => {
    if (!currentResult) return 'gradient-bg';
    if (currentResult.riskScore < 30) return 'bg-gradient-to-br from-emerald-950/40 via-[#020617] to-[#020617]';
    if (currentResult.riskScore < 70) return 'bg-gradient-to-br from-amber-950/40 via-[#020617] to-[#020617]';
    return 'bg-gradient-to-br from-rose-950/40 via-[#020617] to-[#020617]';
  };

  return (
    <div className={`min-h-screen transition-colors duration-700 ${getDynamicBackground()} text-slate-100 flex flex-col font-sans relative overflow-x-hidden`}>
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10">
        <div className={`absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] opacity-20 transition-colors duration-1000 ${
          !currentResult ? 'bg-indigo-600' : currentResult.riskScore < 30 ? 'bg-emerald-600' : currentResult.riskScore < 70 ? 'bg-amber-600' : 'bg-rose-600'
        }`} />
      </div>

      <header className="sticky top-0 z-50 glass border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setCurrentResult(null); setActiveTab('ocr'); }}>
            <div className={`p-2 rounded-xl shadow-lg transition-colors duration-500 ${
              !currentResult ? 'bg-indigo-600 shadow-indigo-500/20' : currentResult.riskScore < 30 ? 'bg-emerald-600 shadow-emerald-500/20' : currentResult.riskScore < 70 ? 'bg-amber-600 shadow-amber-500/20' : 'bg-rose-600 shadow-rose-500/20'
            }`}>
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              SMS Fraud Analyzer
            </h1>
          </div>
          <nav className="hidden md:flex items-center gap-1">
            {[
              { id: 'ocr', icon: UploadCloud, label: 'Visual Scan' },
              { id: 'manual', icon: Keyboard, label: 'Manual' },
              { id: 'history', icon: HistoryIcon, label: 'Vault' },
              { id: 'stats', icon: BarChart3, label: 'Intel' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setCurrentResult(null);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  activeTab === tab.id 
                    ? 'bg-white/10 text-white' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="text-sm font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* TRENDING TICKER */}
      {!currentResult && (
        <div className="bg-indigo-600/10 border-b border-indigo-500/10 py-2 overflow-hidden whitespace-nowrap">
          <div className="flex items-center justify-center gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400/60 animate-in fade-in slide-in-from-top-2 duration-500">
            <TrendingUp className="w-3 h-3" />
            <span>Global Threat Feed: {SCAM_TRENDS[trendIndex]}</span>
          </div>
        </div>
      )}

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 py-8">
        <AnimatePresence mode="wait">
          {currentResult ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              <RiskResult 
                result={currentResult} 
                onClose={() => setCurrentResult(null)} 
              />
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'ocr' && (
                <OCRInput 
                  onComplete={handleAnalysisComplete} 
                  setLoading={setIsLoading} 
                  loading={isLoading} 
                />
              )}
              {activeTab === 'manual' && (
                <ManualInput 
                  onComplete={handleAnalysisComplete} 
                  setLoading={setIsLoading} 
                  loading={isLoading} 
                />
              )}
              {activeTab === 'history' && (
                <HistoryList 
                  items={history} 
                  onDelete={deleteHistoryItem} 
                  onClear={handleClearHistory}
                  onView={(item) => setCurrentResult(item)}
                />
              )}
              {activeTab === 'stats' && (
                <StatsDashboard items={history} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <div className="md:hidden sticky bottom-0 z-50 glass border-t border-white/10 flex justify-around p-3 pb-6">
        {[
          { id: 'ocr', icon: UploadCloud },
          { id: 'manual', icon: Keyboard },
          { id: 'history', icon: HistoryIcon },
          { id: 'stats', icon: BarChart3 },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id as any);
              setCurrentResult(null);
            }}
            className={`p-3 rounded-xl transition-all ${
              activeTab === tab.id ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            <tab.icon className="w-6 h-6" />
          </button>
        ))}
      </div>

      <footer className="py-8 text-center border-t border-white/5 mt-12 bg-black/20 backdrop-blur-sm">
        <p className="text-slate-500 text-[10px] font-black tracking-[0.6em] uppercase opacity-40">
          BY THE PEOPLE • OF THE PEOPLE • FOR THE PEOPLE
        </p>
      </footer>
    </div>
  );
};

export default App;
