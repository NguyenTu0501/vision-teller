import { useState, useEffect, useCallback } from 'react';

export function useSimulationPlayer(totalSteps: number) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1100);

  useEffect(() => {
    setCurrentIndex(0);
    setIsPlaying(false);
  }, [totalSteps]);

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

  return {
    currentIndex,
    setCurrentIndex,
    isPlaying,
    speedMs,
    setSpeedMs,
    play,
    pause,
    stepForward,
    stepBackward,
    reset,
  };
}
