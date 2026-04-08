
export interface CareInstructions {
  water: string;
  light: string;
  soil: string;
  temperature: string;
  tips: string[];
}

export interface PlantResult {
  plantName: string;
  scientificName: string;
  description: string;
  careInstructions: CareInstructions;
  commonProblems: string[];
  identificationCertainty: number;
}

export interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

// Plant Growth Tracking Types
export interface GrowthEntry {
  id: string;
  date: string;
  photoUrl: string;
  notes: string;
  analysis: GrowthAnalysis;
}

export interface GrowthAnalysis {
  healthScore: number; // 0-100
  healthStatus: 'thriving' | 'healthy' | 'needs-attention' | 'struggling' | 'critical';
  growthProgress: string;
  changes: string[];
  issues: PlantIssue[];
  recommendations: string[];
  comparisonToPrevious?: string;
}

export interface PlantIssue {
  type: 'overwatering' | 'underwatering' | 'light-issue' | 'nutrient-deficiency' | 'pest' | 'disease' | 'environmental' | 'other';
  severity: 'mild' | 'moderate' | 'severe';
  description: string;
  solution: string;
}

export interface TrackedPlant {
  id: string;
  name: string;
  scientificName: string;
  dateAdded: string;
  lastUpdated: string;
  growthStage: 'seed' | 'seedling' | 'vegetative' | 'flowering' | 'fruiting' | 'mature' | 'dormant';
  currentHealth: 'thriving' | 'healthy' | 'needs-attention' | 'struggling' | 'critical';
  entries: GrowthEntry[];
}

export interface PlantHealthDiagnosis {
  overallHealth: 'healthy' | 'mild-issues' | 'needs-care' | 'critical';
  issues: PlantIssue[];
  urgentActions: string[];
  careRoutine: string[];
  recoveryTimeline: string;
  preventionTips: string[];
}
