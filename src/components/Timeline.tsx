import { useMemo } from 'react';
import { TrainingSegment, SCORE_THRESHOLDS } from '@/types';
import { useTrainingStore } from '@/store/useTrainingStore';

interface TimelineProps {
  segment: TrainingSegment;
}

export function Timeline({ segment }: TimelineProps) {
  const { currentTime, stats } = useTrainingStore();
  const { drumBeats, breathingPoints, duration } = segment;

  const windowSize = 5000;
  const halfWindow = windowSize / 2;
  const viewStart = Math.max(0, Math.min(currentTime - halfWindow, duration - windowSize));
  const viewEnd = viewStart + windowSize;

  const visibleDrumBeats = useMemo(
    () => drumBeats.filter((b) => b.time >= viewStart - 500 && b.time <= viewEnd + 500),
    [drumBeats, viewStart, viewEnd]
  );

  const visibleBreathingPoints = useMemo(
    () => breathingPoints.filter((b) => b.time >= viewStart - 500 && b.time <= viewEnd + 500),
    [breathingPoints, viewStart, viewEnd]
  );

  const hitBeatIndices = useMemo(() => {
    const indices = new Set<number>();
    stats.hitResults.forEach((h) => {
      if (h.score !== 'miss' && h.beatIndex >= 0) {
        indices.add(h.beatIndex);
      }
    });
    return indices;
  }, [stats.hitResults]);

  const getPosition = (time: number) => {
    return ((time - viewStart) / windowSize) * 100;
  };

  const getBeatStatus = (beatIndex: number) => {
    if (hitBeatIndices.has(beatIndex)) return 'hit';
    const beat = drumBeats[beatIndex];
    if (beat && beat.time < currentTime - SCORE_THRESHOLDS.GOOD) return 'missed';
    return 'upcoming';
  };

  return (
    <div className="w-full glass-card rounded-xl p-4">
      <div className="flex justify-between text-xs text-gray-500 mb-2">
        <span>{(viewStart / 1000).toFixed(1)}s</span>
        <span>{(viewEnd / 1000).toFixed(1)}s</span>
      </div>

      <div className="relative h-24 timeline-track rounded-lg overflow-hidden">
        <div className="hit-zone absolute h-full w-[22%] left-1/2 -translate-x-1/2" />
        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-drum-red z-20 shadow-[0_0_10px_rgba(199,62,62,0.8)]" />

        {visibleBreathingPoints.map((point) => {
          const pos = getPosition(point.time);
          if (pos < 0 || pos > 100) return null;
          const isPassed = point.time < currentTime;

          return (
            <div
              key={`breath-${point.index}`}
              className={`absolute top-2 w-4 h-4 rounded-sm transform -translate-x-1/2 transition-all duration-150 ${
                point.type === 'inhale' ? 'bg-breath-green' : 'bg-breath-blue'
              } ${isPassed ? 'opacity-50' : 'opacity-100'}`}
              style={{ left: `${pos}%` }}
              title={`${point.type === 'inhale' ? '吸气' : '呼气'} #${point.index + 1}`}
            >
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] text-gray-400 font-mono-num">
                {point.index + 1}
              </span>
            </div>
          );
        })}

        {visibleDrumBeats.map((beat) => {
          const pos = getPosition(beat.time);
          if (pos < 0 || pos > 100) return null;

          const status = getBeatStatus(beat.index);
          const proximity = Math.abs(beat.time - currentTime);
          const isImminent = proximity <= 500 && proximity > 0;

          let bgColor = 'bg-dragon-gold';
          if (status === 'hit') bgColor = 'bg-breath-green';
          if (status === 'missed') bgColor = 'bg-gray-600';

          const pulseScale = isImminent ? 1 + (1 - proximity / 500) * 0.5 : 1;

          return (
            <div
              key={`drum-${beat.index}`}
              className="absolute bottom-4 transform -translate-x-1/2 transition-all duration-150"
              style={{ left: `${pos}%` }}
            >
              <div
                className={`w-5 h-5 rounded-full ${bgColor} shadow-lg relative`}
                style={{
                  transform: `scale(${pulseScale})`,
                  boxShadow: isImminent
                    ? '0 0 20px rgba(212, 168, 75, 0.8), 0 0 40px rgba(212, 168, 75, 0.4)'
                    : undefined,
                }}
              >
                {isImminent && (
                  <div
                    className="absolute inset-0 rounded-full bg-dragon-gold pulse-ring"
                    style={{ animationDelay: `${Math.random() * 0.2}s` }}
                  />
                )}
              </div>
              <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-gray-400 font-mono-num">
                {beat.index + 1}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex justify-center gap-6 mt-3 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-dragon-gold" />
          <span className="text-gray-400">鼓点</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-breath-green" />
          <span className="text-gray-400">吸气</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-breath-blue" />
          <span className="text-gray-400">呼气</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-0.5 h-3 bg-drum-red" />
          <span className="text-gray-400">当前位置</span>
        </div>
      </div>
    </div>
  );
}
