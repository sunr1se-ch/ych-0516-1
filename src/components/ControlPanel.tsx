import { Play, Pause, RotateCcw, Square } from 'lucide-react';
import { useTrainingStore } from '@/store/useTrainingStore';

interface ControlPanelProps {
  onStart: () => void;
}

export function ControlPanel({ onStart }: ControlPanelProps) {
  const { isPlaying, isPaused, currentTime, currentSegment, pausePlayback, resumePlayback, stopPlayback, resetStats } =
    useTrainingStore();

  const progress = currentSegment ? (currentTime / currentSegment.duration) * 100 : 0;
  const formattedTime = `${(currentTime / 1000).toFixed(1)}s / ${
    currentSegment ? (currentSegment.duration / 1000).toFixed(1) : '0'
  }s`;

  const handlePauseResume = () => {
    if (isPaused) {
      resumePlayback();
    } else {
      pausePlayback();
    }
  };

  const handleStop = () => {
    stopPlayback();
  };

  const handleReset = () => {
    stopPlayback();
    resetStats();
  };

  return (
    <div className="glass-card rounded-xl p-4">
      <div className="flex items-center gap-4 mb-3">
        <div className="flex-1">
          <div className="h-2 bg-deep-water-light rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-dragon-gold to-wave-cyan transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-center text-sm text-gray-400 mt-1 font-mono-num">{formattedTime}</p>
        </div>
      </div>

      <div className="flex justify-center gap-3">
        {!isPlaying ? (
          <button onClick={onStart} className="btn-primary flex items-center gap-2" disabled={!currentSegment}>
            <Play size={20} />
            开始训练
          </button>
        ) : (
          <>
            <button onClick={handlePauseResume} className="btn-secondary flex items-center gap-2">
              {isPaused ? <Play size={18} /> : <Pause size={18} />}
              {isPaused ? '继续' : '暂停'}
            </button>
            <button onClick={handleStop} className="btn-secondary flex items-center gap-2 text-drum-red">
              <Square size={18} />
              结束
            </button>
            <button onClick={handleReset} className="btn-secondary flex items-center gap-2">
              <RotateCcw size={18} />
              重置
            </button>
          </>
        )}
      </div>

      <div className="mt-4 text-center text-xs text-gray-500">
        <p>
          快捷键: <kbd className="px-1.5 py-0.5 bg-deep-water-light rounded text-gray-400">空格</kbd> 击打 &nbsp;
          <kbd className="px-1.5 py-0.5 bg-deep-water-light rounded text-gray-400">R</kbd> 重置 &nbsp;
          <kbd className="px-1.5 py-0.5 bg-deep-water-light rounded text-gray-400">Esc</kbd> 暂停
        </p>
      </div>
    </div>
  );
}
