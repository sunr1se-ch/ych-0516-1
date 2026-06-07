import { Trophy, Flame, Target, Wind, Activity } from 'lucide-react';
import { useTrainingStore } from '@/store/useTrainingStore';

export function BestScorePanel() {
  const { bestScores, currentSegment } = useTrainingStore();
  const segmentId = currentSegment?.id;
  const bestScore = segmentId ? bestScores[segmentId] : null;

  if (!bestScore) {
    return (
      <div className="glass-card rounded-xl p-6 border-dashed border-dragon-gold/30">
        <h3 className="text-lg font-semibold text-dragon-gold mb-4 flex items-center gap-2">
          <Trophy size={18} />
          个人最佳
        </h3>
        <div className="text-center py-8">
          <Trophy size={48} className="mx-auto text-gray-600 mb-2" />
          <p className="text-gray-500">暂无记录</p>
          <p className="text-gray-600 text-sm">完成一次训练后显示最佳成绩</p>
        </div>
      </div>
    );
  }

  const date = new Date(bestScore.timestamp);
  const dateStr = date.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="glass-card rounded-xl p-6 border border-dragon-gold/50 glow-gold">
      <h3 className="text-lg font-semibold text-dragon-gold mb-4 flex items-center gap-2">
        <Trophy size={18} />
        个人最佳
        <span className="text-xs text-gray-500 ml-auto">{dateStr}</span>
      </h3>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-400">
            <Flame size={16} className="text-dragon-gold" />
            <span className="text-sm">最高Combo</span>
          </div>
          <span className="text-xl font-bold font-mono-num text-dragon-gold">
            {bestScore.maxCombo}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-400">
            <Target size={16} className="text-dragon-gold" />
            <span className="text-sm">鼓点命中率</span>
          </div>
          <span className="text-xl font-bold font-mono-num text-dragon-gold">
            {bestScore.drumAccuracy}%
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-400">
            <Wind size={16} className="text-breath-green" />
            <span className="text-sm">呼吸命中率</span>
          </div>
          <span className="text-xl font-bold font-mono-num text-breath-green">
            {bestScore.breathingAccuracy}%
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-400">
            <Activity size={16} className="text-wave-cyan" />
            <span className="text-sm">最小偏差</span>
          </div>
          <span
            className={`text-xl font-bold font-mono-num ${
              bestScore.avgDeviation <= 50
                ? 'text-breath-green'
                : bestScore.avgDeviation <= 110
                ? 'text-dragon-gold'
                : 'text-drum-red'
            }`}
          >
            {bestScore.avgDeviation}ms
          </span>
        </div>
      </div>
    </div>
  );
}
