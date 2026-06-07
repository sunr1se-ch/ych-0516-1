import { useEffect, useState } from 'react';
import { useTrainingStore } from '@/store/useTrainingStore';
import { HitResult } from '@/types';

export function ScoreFeedback() {
  const { lastHit } = useTrainingStore();
  const [displayHit, setDisplayHit] = useState<HitResult | null>(null);
  const [animationKey, setAnimationKey] = useState(0);

  useEffect(() => {
    if (lastHit) {
      setDisplayHit(lastHit);
      setAnimationKey((k) => k + 1);
    }
  }, [lastHit]);

  if (!displayHit) {
    return (
      <div className="glass-card rounded-xl p-8 text-center">
        <p className="text-gray-500 text-lg">按 空格键 开始击打</p>
        <p className="text-gray-600 text-sm mt-2">在鼓点处按下空格，尽量保持精准！</p>
      </div>
    );
  }

  const { score, deviation, beatIndex, matchedBreathing } = displayHit;

  const scoreConfig = {
    perfect: { label: 'PERFECT!', class: 'score-perfect', size: 'text-5xl' },
    good: { label: 'GOOD', class: 'score-good', size: 'text-4xl' },
    miss: { label: 'MISS', class: 'score-miss', size: 'text-4xl' },
  }[score];

  const deviationText =
    deviation === Infinity ? '---' : `${deviation > 0 ? '+' : ''}${deviation}ms`;

  return (
    <div className="glass-card rounded-xl p-8 text-center">
      <div key={animationKey} className="animate-score-pop">
        <p className={`${scoreConfig.size} font-bold ${scoreConfig.class} text-shadow-glow mb-2`}>
          {scoreConfig.label}
        </p>
        <p className="text-2xl font-mono-num text-gray-300">
          偏差: <span className={scoreConfig.class}>{deviationText}</span>
        </p>
        <div className="flex justify-center gap-6 mt-4 text-sm text-gray-500">
          <span>鼓点 #{beatIndex + 1}</span>
          {matchedBreathing && (
            <span className={matchedBreathing.type === 'inhale' ? 'text-breath-green' : 'text-breath-blue'}>
              {matchedBreathing.type === 'inhale' ? '吸气' : '呼气'} #{matchedBreathing.index + 1}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
