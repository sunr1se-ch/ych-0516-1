import { useRef, useCallback } from 'react';
import { DrumBeat } from '@/types';
import { playDrumBeat, resumeAudioContext } from '@/lib/drumSynth';

interface UseAudioPlayerOptions {
  onPlaybackEnd?: () => void;
}

export function useAudioPlayer({ onPlaybackEnd }: UseAudioPlayerOptions = {}) {
  const playedBeatsRef = useRef<Set<number>>(new Set());
  const drumBeatsRef = useRef<DrumBeat[]>([]);
  const isPlayingRef = useRef(false);
  const isPausedRef = useRef(false);

  const setDrumBeats = useCallback((beats: DrumBeat[]) => {
    drumBeatsRef.current = beats;
  }, []);

  const scheduleBeats = useCallback((currentTime: number) => {
    if (!isPlayingRef.current || isPausedRef.current) return;

    const beats = drumBeatsRef.current;
    const lookahead = 100;

    for (const beat of beats) {
      const beatTime = beat.time;

      if (
        beatTime > currentTime &&
        beatTime <= currentTime + lookahead &&
        !playedBeatsRef.current.has(beat.index)
      ) {
        const delayMs = beatTime - currentTime;
        const delaySeconds = delayMs / 1000;
        playDrumBeat(Math.max(0, delaySeconds));
        playedBeatsRef.current.add(beat.index);
      }

      if (beatTime <= currentTime && !playedBeatsRef.current.has(beat.index)) {
        playedBeatsRef.current.add(beat.index);
      }
    }
  }, []);

  const start = useCallback(() => {
    resumeAudioContext();
    playedBeatsRef.current.clear();
    isPlayingRef.current = true;
    isPausedRef.current = false;
  }, []);

  const pause = useCallback(() => {
    isPausedRef.current = true;
  }, []);

  const resume = useCallback(() => {
    resumeAudioContext();
    isPausedRef.current = false;
  }, []);

  const stop = useCallback(() => {
    isPlayingRef.current = false;
    isPausedRef.current = false;
    playedBeatsRef.current.clear();
    if (onPlaybackEnd) {
      onPlaybackEnd();
    }
  }, [onPlaybackEnd]);

  const seekTo = useCallback((time: number) => {
    playedBeatsRef.current.clear();
    const beats = drumBeatsRef.current;
    for (const beat of beats) {
      if (beat.time <= time) {
        playedBeatsRef.current.add(beat.index);
      }
    }
  }, []);

  return {
    setDrumBeats,
    scheduleBeats,
    start,
    pause,
    resume,
    stop,
    seekTo,
  };
}
