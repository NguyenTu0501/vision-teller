import { useState, useEffect, useCallback, useRef } from 'react';

const COMPLETION_SOUND_SRC = '/sound/task_done_sound.mp3';

export function useSimulationPlayer(totalSteps: number) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1100);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const prevIndexRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setCurrentIndex(0);
    setIsPlaying(false);
    prevIndexRef.current = 0;
  }, [totalSteps]);

  useEffect(() => {
    if (
      soundEnabled &&
      totalSteps > 1 &&
      currentIndex === totalSteps - 1 &&
      prevIndexRef.current < totalSteps - 1
    ) {
      if (!audioRef.current) {
        audioRef.current = new Audio(COMPLETION_SOUND_SRC);
      }
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {
        // Ignore browser autoplay restrictions when triggered without user gesture
      });
    }
    prevIndexRef.current = currentIndex;
  }, [currentIndex, totalSteps, soundEnabled]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      setCurrentIndex((prev) => Math.min(prev + 1, totalSteps - 1));
    }, speedMs);

    return () => clearTimeout(timer);
  }, [isPlaying, currentIndex, totalSteps, speedMs]);

  const play = useCallback(() => {
    if (currentIndex >= totalSteps - 1) {
      setCurrentIndex(0);
    }
    setIsPlaying(true);
  }, [currentIndex, totalSteps]);

  const pause = useCallback(() => setIsPlaying(false), []);

  const stepForward = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((prev) => Math.min(prev + 1, totalSteps - 1));
  }, [totalSteps]);

  const stepBackward = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex(0);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  return {
    currentIndex,
    setCurrentIndex,
    isPlaying,
    speedMs,
    setSpeedMs,
    soundEnabled,
    toggleSound,
    play,
    pause,
    stepForward,
    stepBackward,
    reset,
  };
}
