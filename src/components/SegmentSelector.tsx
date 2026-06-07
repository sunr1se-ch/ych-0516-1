import { Play, Clock, Zap } from 'lucide-react';
import { TrainingSegment } from '@/types';
import { trainingSegments } from '@/data/segments';
import { useTrainingStore } from '@/store/useTrainingStore';

export function SegmentSelector() {
  const { setSegment, currentSegment } = useTrainingStore();

  const getBpmColor = (bpm: number) => {
    if (bpm <= 60) return 'text-breath-green';
    if (bpm <= 80) return 'text-dragon-gold';
    if (bpm <= 100) return 'text-wave-cyan';
    return 'text-drum-red';
  };

  const getBpmFromId = (id: string) => {
    const match = id.match(/-(\d+)bpm/);
    return match ? parseInt(match[1]) : 0;
  };

  return (
    <div className="w-full">
      <h2 className="text-xl font-semibold text-dragon-gold mb-4 flex items-center gap-2">
        <Play size={20} />
        选择训练片段
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {trainingSegments.map((segment) => {
          const bpm = getBpmFromId(segment.id);
          const isSelected = currentSegment?.id === segment.id;

          return (
            <button
              key={segment.id}
              onClick={() => setSegment(segment)}
              className={`glass-card p-4 rounded-xl text-left transition-all duration-300 hover:scale-[1.02] ${
                isSelected ? 'ring-2 ring-dragon-gold glow-gold' : ''
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-white text-lg">{segment.name}</h3>
                <span className={`font-mono-num font-bold text-lg ${getBpmColor(bpm)}`}>
                  {bpm} BPM
                </span>
              </div>
              <p className="text-gray-400 text-sm mb-3">{segment.description}</p>
              <div className="flex gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  {Math.round(segment.duration / 1000)}秒
                </span>
                <span className="flex items-center gap-1">
                  <Zap size={12} />
                  {segment.drumBeats.length}个鼓点
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
