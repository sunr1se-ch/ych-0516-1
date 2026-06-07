export interface DrumBeat {
  index: number;
  time: number;
}

export interface BreathingPoint {
  index: number;
  time: number;
  type: 'inhale' | 'exhale';
}

export interface TrainingSegment {
  id: string;
  name: string;
  description: string;
  audioFile: string;
  duration: number;
  drumBeats: DrumBeat[];
  breathingPoints: BreathingPoint[];
}

export type ScoreType = 'perfect' | 'good' | 'miss';

export interface HitResult {
  score: ScoreType;
  deviation: number;
  beatIndex: number;
  timestamp: number;
  matchedBreathing?: {
    index: number;
    type: 'inhale' | 'exhale';
  };
}

export interface TrainingStats {
  combo: number;
  maxCombo: number;
  consecutiveMisses: number;
  drumHits: number;
  drumTotal: number;
  breathingHits: number;
  breathingTotal: number;
  totalDeviation: number;
  deviationCount: number;
  hitResults: HitResult[];
}

export interface BestScore {
  segmentId: string;
  maxCombo: number;
  drumAccuracy: number;
  breathingAccuracy: number;
  avgDeviation: number;
  timestamp: number;
}

export interface TrainingState {
  currentSegment: TrainingSegment | null;
  isPlaying: boolean;
  isPaused: boolean;
  currentTime: number;
  stats: TrainingStats;
  lastHit: HitResult | null;
  bestScores: Record<string, BestScore>;
}

export const SCORE_THRESHOLDS = {
  PERFECT: 50,
  GOOD: 110,
  COMBO_BREAK_MISSES: 4,
} as const;
