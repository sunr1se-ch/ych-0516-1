import { DrumBeat, BreathingPoint, HitResult, ScoreType, TrainingStats, SCORE_THRESHOLDS } from '@/types';

export function findNearestBeat(
  hitTime: number,
  beats: DrumBeat[]
): { beat: DrumBeat; deviation: number } | null {
  if (beats.length === 0) return null;

  let left = 0;
  let right = beats.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (beats[mid].time === hitTime) {
      return { beat: beats[mid], deviation: 0 };
    } else if (beats[mid].time < hitTime) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  const candidates: DrumBeat[] = [];
  if (right >= 0) candidates.push(beats[right]);
  if (left < beats.length) candidates.push(beats[left]);

  let nearest: DrumBeat | null = null;
  let minDeviation = Infinity;

  for (const beat of candidates) {
    const deviation = Math.abs(hitTime - beat.time);
    if (deviation < minDeviation) {
      minDeviation = deviation;
      nearest = beat;
    }
  }

  return nearest ? { beat: nearest, deviation: minDeviation } : null;
}

export function findNearestBreathing(
  hitTime: number,
  breathingPoints: BreathingPoint[],
  threshold: number = SCORE_THRESHOLDS.GOOD
): BreathingPoint | null {
  if (breathingPoints.length === 0) return null;

  let left = 0;
  let right = breathingPoints.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (breathingPoints[mid].time === hitTime) {
      return breathingPoints[mid];
    } else if (breathingPoints[mid].time < hitTime) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  const candidates: BreathingPoint[] = [];
  if (right >= 0) candidates.push(breathingPoints[right]);
  if (left < breathingPoints.length) candidates.push(breathingPoints[left]);

  let nearest: BreathingPoint | null = null;
  let minDeviation = Infinity;

  for (const point of candidates) {
    const deviation = Math.abs(hitTime - point.time);
    if (deviation < minDeviation && deviation <= threshold) {
      minDeviation = deviation;
      nearest = point;
    }
  }

  return nearest;
}

export function calculateScore(deviation: number): ScoreType {
  if (deviation <= SCORE_THRESHOLDS.PERFECT) {
    return 'perfect';
  } else if (deviation <= SCORE_THRESHOLDS.GOOD) {
    return 'good';
  } else {
    return 'miss';
  }
}

export function processHit(
  hitTime: number,
  drumBeats: DrumBeat[],
  breathingPoints: BreathingPoint[]
): HitResult {
  const nearestBeat = findNearestBeat(hitTime, drumBeats);

  if (!nearestBeat) {
    return {
      score: 'miss',
      deviation: Infinity,
      beatIndex: -1,
      timestamp: hitTime,
    };
  }

  const score = calculateScore(nearestBeat.deviation);
  const breathingMatch = findNearestBreathing(hitTime, breathingPoints);

  return {
    score,
    deviation: nearestBeat.deviation,
    beatIndex: nearestBeat.beat.index,
    timestamp: hitTime,
    matchedBreathing: breathingMatch
      ? {
          index: breathingMatch.index,
          type: breathingMatch.type,
        }
      : undefined,
  };
}

export function updateStats(stats: TrainingStats, hit: HitResult): TrainingStats {
  const newStats = { ...stats };
  newStats.hitResults = [...stats.hitResults, hit];

  if (hit.beatIndex >= 0) {
    newStats.drumTotal = Math.max(newStats.drumTotal, hit.beatIndex + 1);
    if (hit.score !== 'miss') {
      newStats.drumHits++;
    }
  }

  if (hit.matchedBreathing) {
    newStats.breathingTotal = Math.max(newStats.breathingTotal, hit.matchedBreathing.index + 1);
    if (hit.score !== 'miss') {
      newStats.breathingHits++;
    }
  }

  if (hit.deviation !== Infinity) {
    newStats.totalDeviation += hit.deviation;
    newStats.deviationCount++;
  }

  if (hit.score === 'miss') {
    newStats.consecutiveMisses++;
    if (newStats.consecutiveMisses >= SCORE_THRESHOLDS.COMBO_BREAK_MISSES) {
      newStats.combo = 0;
      newStats.consecutiveMisses = 0;
    }
  } else {
    newStats.consecutiveMisses = 0;
    newStats.combo++;
    newStats.maxCombo = Math.max(newStats.maxCombo, newStats.combo);
  }

  return newStats;
}

export function createInitialStats(): TrainingStats {
  return {
    combo: 0,
    maxCombo: 0,
    consecutiveMisses: 0,
    drumHits: 0,
    drumTotal: 0,
    breathingHits: 0,
    breathingTotal: 0,
    totalDeviation: 0,
    deviationCount: 0,
    hitResults: [],
  };
}

export function calculateDrumAccuracy(stats: TrainingStats): number {
  if (stats.drumTotal === 0) return 0;
  return Math.round((stats.drumHits / stats.drumTotal) * 100);
}

export function calculateBreathingAccuracy(stats: TrainingStats): number {
  if (stats.breathingTotal === 0) return 0;
  return Math.round((stats.breathingHits / stats.breathingTotal) * 100);
}

export function calculateAvgDeviation(stats: TrainingStats): number {
  if (stats.deviationCount === 0) return 0;
  return Math.round(stats.totalDeviation / stats.deviationCount);
}
