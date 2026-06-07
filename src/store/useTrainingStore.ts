import { create } from 'zustand';
import { TrainingState, TrainingSegment, BestScore, HitResult } from '@/types';
import { createInitialStats, processHit, updateStats, calculateDrumAccuracy, calculateBreathingAccuracy, calculateAvgDeviation } from '@/lib/rhythmEngine';

const STORAGE_KEY = 'dragon-boat-best-scores';

function loadBestScores(): Record<string, BestScore> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function saveBestScores(scores: Record<string, BestScore>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch {
    console.error('Failed to save best scores');
  }
}

interface TrainingStore extends TrainingState {
  setSegment: (segment: TrainingSegment) => void;
  startPlayback: () => void;
  pausePlayback: () => void;
  resumePlayback: () => void;
  stopPlayback: () => void;
  setCurrentTime: (time: number) => void;
  registerHit: (hitTime: number) => void;
  resetStats: () => void;
  checkAndSaveBestScore: () => boolean;
  getDrumAccuracy: () => number;
  getBreathingAccuracy: () => number;
  getAvgDeviation: () => number;
}

export const useTrainingStore = create<TrainingStore>((set, get) => ({
  currentSegment: null,
  isPlaying: false,
  isPaused: false,
  currentTime: 0,
  stats: createInitialStats(),
  lastHit: null,
  bestScores: loadBestScores(),

  setSegment: (segment) => {
    set({
      currentSegment: segment,
      currentTime: 0,
      stats: createInitialStats(),
      lastHit: null,
      isPlaying: false,
      isPaused: false,
    });
  },

  startPlayback: () => {
    set({
      isPlaying: true,
      isPaused: false,
      currentTime: 0,
      stats: createInitialStats(),
      lastHit: null,
    });
  },

  pausePlayback: () => {
    set({ isPaused: true });
  },

  resumePlayback: () => {
    set({ isPaused: false });
  },

  stopPlayback: () => {
    const state = get();
    state.checkAndSaveBestScore();
    set({ isPlaying: false, isPaused: false });
  },

  setCurrentTime: (time) => {
    set({ currentTime: time });
  },

  registerHit: (hitTime) => {
    const { currentSegment, stats } = get();
    if (!currentSegment) return;

    const hit = processHit(hitTime, currentSegment.drumBeats, currentSegment.breathingPoints);
    const newStats = updateStats(stats, hit);

    set({ stats: newStats, lastHit: hit });
  },

  resetStats: () => {
    set({
      stats: createInitialStats(),
      lastHit: null,
      currentTime: 0,
    });
  },

  checkAndSaveBestScore: () => {
    const { currentSegment, stats, bestScores } = get();
    if (!currentSegment) return false;

    const drumAccuracy = calculateDrumAccuracy(stats);
    const breathingAccuracy = calculateBreathingAccuracy(stats);
    const avgDeviation = calculateAvgDeviation(stats);
    const segmentId = currentSegment.id;

    const currentBest = bestScores[segmentId];
    const newScore: BestScore = {
      segmentId,
      maxCombo: stats.maxCombo,
      drumAccuracy,
      breathingAccuracy,
      avgDeviation,
      timestamp: Date.now(),
    };

    let isNewBest = false;
    if (!currentBest) {
      isNewBest = true;
    } else {
      const comboBetter = newScore.maxCombo > currentBest.maxCombo;
      const accuracyBetter = newScore.drumAccuracy > currentBest.drumAccuracy;
      const deviationBetter = newScore.avgDeviation > 0 && 
        (currentBest.avgDeviation === 0 || newScore.avgDeviation < currentBest.avgDeviation);
      isNewBest = comboBetter || accuracyBetter || deviationBetter;
    }

    if (isNewBest) {
      const newBestScores = { ...bestScores, [segmentId]: newScore };
      saveBestScores(newBestScores);
      set({ bestScores: newBestScores });
    }

    return isNewBest;
  },

  getDrumAccuracy: () => {
    return calculateDrumAccuracy(get().stats);
  },

  getBreathingAccuracy: () => {
    return calculateBreathingAccuracy(get().stats);
  },

  getAvgDeviation: () => {
    return calculateAvgDeviation(get().stats);
  },
}));
