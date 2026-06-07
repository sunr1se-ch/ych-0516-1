import { Flame, Target, Wind, Activity } from 'lucide-react';
import { useTrainingStore } from '@/store/useTrainingStore';

function CircularProgress({ value, color }: { value: number; color: string }) {
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative w-24 h-24">
      <svg className="w-full h-full progress-ring">
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="6"
        />
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl font-bold font-mono-num text-white">{value}%</span>
      </div>
    </div>
  );
}

export function StatsPanel() {
  const { stats, getDrumAccuracy, getBreathingAccuracy, getAvgDeviation } = useTrainingStore();
  const { combo, maxCombo } = stats;

  const drumAccuracy = getDrumAccuracy();
  const breathingAccuracy = getBreathingAccuracy();
  const avgDeviation = getAvgDeviation();

  return (
    <div className="glass-card rounded-xl p-6">
      <h3 className="text-lg font-semibold text-dragon-gold mb-4 flex items-center gap-2">
        <Activity size={18} />
        实时统计
      </h3>

      <div className="flex justify-center mb-6">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Flame className="text-dragon-gold" size={24} />
            <span className="text-gray-400 text-sm">COMBO</span>
          </div>
          <p
            className={`text-6xl font-bold font-mono-num transition-all duration-200 ${
              combo >= 10
                ? 'text-dragon-gold text-shadow-glow'
                : combo >= 5
                ? 'text-wave-cyan'
                : 'text-white'
            }`}
          >
            {combo}
          </p>
          <p className="text-gray-500 text-sm mt-1">最高: {maxCombo}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <div className="flex justify-center mb-2">
            <Target size={16} className="text-dragon-gold mr-1" />
            <span className="text-xs text-gray-400">鼓点命中率</span>
          </div>
          <CircularProgress value={drumAccuracy} color="#d4a84b" />
        </div>

        <div className="text-center">
          <div className="flex justify-center mb-2">
            <Wind size={16} className="text-breath-green mr-1" />
            <span className="text-xs text-gray-400">呼吸命中率</span>
          </div>
          <CircularProgress value={breathingAccuracy} color="#2d9a5c" />
        </div>

        <div className="text-center">
          <div className="flex justify-center mb-2">
            <Activity size={16} className="text-wave-cyan mr-1" />
            <span className="text-xs text-gray-400">平均偏差</span>
          </div>
          <div className="w-24 h-24 flex items-center justify-center">
            <div className="text-center">
              <p
                className={`text-2xl font-bold font-mono-num ${
                  avgDeviation <= 50
                    ? 'text-breath-green'
                    : avgDeviation <= 110
                    ? 'text-dragon-gold'
                    : 'text-drum-red'
                }`}
              >
                {avgDeviation}
              </p>
              <p className="text-xs text-gray-500">ms</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
