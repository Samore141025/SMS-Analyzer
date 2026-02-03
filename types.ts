
export enum RiskCategory {
  SAFE = 'Safe',
  SUSPICIOUS = 'Suspicious',
  HIGH_RISK = 'High Risk'
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface LinkAnalysis {
  url: string;
  risk: string;
  reason: string;
}

export interface AnalysisResult {
  id: string;
  senderNumber: string;
  message: string;
  timestamp: string;
  riskScore: number;
  category: RiskCategory;
  explanation: string;
  linkAnalysis: LinkAnalysis[];
  numberRisk: string;
  recommendations: string[];
  groundingSources?: GroundingSource[];
}

export interface HistoryItem extends AnalysisResult {}

export interface AppState {
  history: HistoryItem[];
  currentResult: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
}
