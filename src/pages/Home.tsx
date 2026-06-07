import { useEffect, useCallback, useRef } from 'react';
import { Drum } from 'lucide-react';
import { SegmentSelector } from '@/components/SegmentSelector';
import { Timeline } from '@/components/Timeline';
import { ScoreFeedback } from '@/components/ScoreFeedback';
import { StatsPanel } from '@/components/StatsPanel';
import { BestScorePanel } from '@/components/BestScorePanel';
import { ControlPanel } from '@/components/ControlPanel';
import { useTrainingStore } from '@/store/useTrainingStore';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';

export default function Home() {
  const {
    currentSegment,
    startPlayback,
    stopPlayback,
    setCurrentTime,
  } = useTrainingStore();

  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);
  const lastHitTimeRef = useRef<number>(0);
  const isPlayingRef = useRef(false);
  const isPausedRef = useRef(false);

  const audioPlayer = useAudioPlayer();

  const tick = useCallback(() => {
    if (!isPlayingRef.current || isPausedRef.current) {
      return;
    }

    const state = useTrainingStore.getState();
    const { currentSegment, stopPlayback } = state;

    if (!currentSegment) {
      return;
    }

    const elapsed = performance.now() - startTimeRef.current;
    const currentTime = pausedTimeRef.current + elapsed;

    if (currentTime >= currentSegment.duration) {
      setCurrentTime(currentSegment.duration);
      audioPlayer.stop();
      isPlayingRef.current = false;
      isPausedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      stopPlayback();
      return;
    }

    setCurrentTime(currentTime);
    audioPlayer.scheduleBeats(currentTime);
  }, [setCurrentTime, audioPlayer]);

  const startPlaybackLocal = useCallback(() => {
    const { currentSegment } = useTrainingStore.getState();
    if (!currentSegment) return;

    audioPlayer.setDrumBeats(currentSegment.drumBeats);
    audioPlayer.start();

    startTimeRef.current = performance.now();
    pausedTimeRef.current = 0;
    isPlayingRef.current = true;
    isPausedRef.current = false;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    intervalRef.current = window.setInterval(tick, 16);
    tick();
  }, [tick, audioPlayer]);

  const handleStart = useCallback(() => {
    startPlayback();
    startPlaybackLocal();
  }, [startPlayback, startPlaybackLocal]);

  useEffect(() => {
    const unsubscribe = useTrainingStore.subscribe(
      (state) => {
        isPlayingRef.current = state.isPlaying;
        isPausedRef.current = state.isPaused;

        if (state.isPaused && intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          pausedTimeRef.current += performance.now() - startTimeRef.current;
          audioPlayer.pause();
        }

        if (!state.isPaused && state.isPlaying && !intervalRef.current) {
          startTimeRef.current = performance.now();
          intervalRef.current = window.setInterval(tick, 16);
          audioPlayer.resume();
          audioPlayer.seekTo(pausedTimeRef.current);
          tick();
        }

        if (!state.isPlaying) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          pausedTimeRef.current = 0;
          audioPlayer.stop();
        }
      }
    );

    return unsubscribe;
  }, [tick, audioPlayer]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.repeat) return;

      const state = useTrainingStore.getState();
      const { isPlaying, isPaused, currentTime, registerHit, stopPlayback, resetStats, pausePlayback, resumePlayback } = state;

      if (e.code === 'Space') {
        e.preventDefault();
        if (isPlaying && !isPaused) {
          const now = currentTime;
          const timeSinceLastHit = now - lastHitTimeRef.current;
          if (timeSinceLastHit > 100) {
            registerHit(now);
            lastHitTimeRef.current = now;
          }
        }
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        stopPlayback();
        resetStats();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        if (isPlaying && !isPaused) {
          pausePlayback();
        } else if (isPaused) {
          resumePlayback();
        }
      }
    },
    []
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleScreenHit = useCallback(() => {
    const state = useTrainingStore.getState();
    const { isPlaying, isPaused, currentTime, registerHit } = state;

    if (isPlaying && !isPaused) {
      const now = currentTime;
      const timeSinceLastHit = now - lastHitTimeRef.current;
      if (timeSinceLastHit > 100) {
        registerHit(now);
        lastHitTimeRef.current = now;
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-water-pattern">
      <div className="water-overlay" />

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-7xl">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Drum className="text-dragon-gold" size={40} />
            <h1 className="text-4xl md:text-5xl font-bold text-white tracking-wide">
              龙舟<span className="text-dragon-gold">鼓点</span>训练室
            </h1>
          </div>
          <p className="text-gray-400 text-lg">鼓点与划桨呼吸节拍偏差训练</p>
        </header>

        {!currentSegment ? (
          <div className="max-w-4xl mx-auto">
            <SegmentSelector />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">{currentSegment.name}</h2>
                <p className="text-gray-400">{currentSegment.description}</p>
              </div>
              <button
                onClick={() => {
                  stopPlayback();
                  useTrainingStore.getState().setSegment(null as unknown as typeof currentSegment);
                }}
                className="btn-secondary text-sm"
              >
                更换片段
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-1 space-y-6">
                <StatsPanel />
                <BestScorePanel />
              </div>

              <div className="lg:col-span-3 space-y-6">
                {currentSegment && <Timeline segment={currentSegment} />}

                <div onClick={handleScreenHit} className="cursor-pointer">
                  <ScoreFeedback />
                </div>

                <ControlPanel onStart={handleStart} />

                <div className="glass-card rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-dragon-gold mb-3">评分规则</h3>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="text-center">
                      <p className="font-bold text-breath-green">PERFECT</p>
                      <p className="text-gray-400">偏差 ≤ 50ms</p>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-dragon-gold">GOOD</p>
                      <p className="text-gray-400">50ms &lt; 偏差 ≤ 110ms</p>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-drum-red">MISS</p>
                      <p className="text-gray-400">偏差 &gt; 110ms</p>
                    </div>
                  </div>
                  <p className="text-center text-gray-500 text-xs mt-3">
                    连续 4 次 MISS 将中断 Combo
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <footer className="text-center mt-12 text-gray-600 text-sm">
          <p>提示：可点击屏幕中央区域替代空格键进行击打</p>
        </footer>
      </div>
    </div>
  );
}
