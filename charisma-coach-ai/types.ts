
export interface Score {
  category: string;
  score: number;
  feedback: string;
}

export interface AnalysisReport {
  scores: Score[];
  overallFeedback: string;
}

export interface RealtimeFeedback {
  id: string;
  category: string;
  feedback: string;
}
