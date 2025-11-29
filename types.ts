export interface SensorData {
  temperature: number; // Celsius
  moisture: number; // Percentage
  ph: number; // 0-14
  gas: number; // Methane ppm
  timestamp: string;
}

export interface AiAnalysisResult {
  suitability: 'Suitable' | 'Not Suitable';
  composition: {
    carbon: number;
    nitrogen: number;
    moisture: number;
    fiber: number;
  };
  cnRatioEstimate: number;
  waterRetentionPotential: string;
  recommendations: string[];
  bioSpongeAnalysis: {
    formula: string;
    waterRetentionEst: string;
    stabilityWarning: string;
    adjustments: string;
    // New Advanced Features
    grade: 'Low' | 'Medium' | 'High';
    waterRetention: {
        before: string; // e.g., "30%"
        after: string;  // e.g., "65%"
        analysis: string;
    };
    processingGuide: {
        phase: string; // e.g., "Hari 1-7"
        action: string;
    }[];
    climateStrategy: string;
  };
}

export interface WasteLog {
  id: string;
  type: 'green' | 'brown' | 'food_scraps';
  weight: number; // kg
  date: string;
  notes?: string;
  photo?: string; // Base64 or URL
  analysis?: AiAnalysisResult;
}

export interface AiRecommendation {
  status: 'optimal' | 'warning' | 'critical';
  action: string;
  reasoning: string;
  adjustment: string;
}

export enum ViewState {
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  SENSORS = 'SENSORS',
  INPUT = 'INPUT',
  AI_ADVISOR = 'AI_ADVISOR',
  ANALYTICS = 'ANALYTICS'
}