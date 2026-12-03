import { useEffect, useState } from 'react';

export interface MotionPreference {
  reducedMotion: boolean;
  isNarrow: boolean;
}

export function useReducedMotion(): MotionPreference {
  const [state, setState] = useState<MotionPreference>(() => {
    if (typeof window === 'undefined') {
      return { reducedMotion: false, isNarrow: false };
    }
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const narrow = window.innerWidth < 768;
    const lowCores =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 2;
    return {
      reducedMotion: prefersReduced || lowCores,
      isNarrow: narrow,
    };
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const lowCores =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 2;

    const update = () => {
      setState({
        reducedMotion: media.matches || lowCores,
        isNarrow: window.innerWidth < 768,
      });
    };

    update();
    media.addEventListener('change', update);
    window.addEventListener('resize', update);
    return () => {
      media.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return state;
}
