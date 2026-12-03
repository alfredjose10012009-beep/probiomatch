import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { X } from 'lucide-react';
import { HERO_LOCI } from '../../data/heroLoci';
import { useReducedMotion } from '../../lib/useReducedMotion';
import type { HeroLocus } from '../../types/bioinformatics';
import { HelixMesh } from './HelixMesh';

interface DnaHelixSceneProps {
  introSettled: boolean;
  isIntroCentered: boolean;
}

const LOCUS_PINS: Array<{ locus: HeroLocus; xPct: number; yPct: number; badgeSide: 'left' | 'right' }> = [
  { locus: HERO_LOCI[0], xPct: 44, yPct: 21, badgeSide: 'left' },
  { locus: HERO_LOCI[1], xPct: 62, yPct: 43, badgeSide: 'right' },
  { locus: HERO_LOCI[2], xPct: 42, yPct: 65, badgeSide: 'left' },
  { locus: HERO_LOCI[3], xPct: 60, yPct: 82, badgeSide: 'right' },
];

export function DnaHelixScene({ introSettled, isIntroCentered }: DnaHelixSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [selectedLocusId, setSelectedLocusId] = useState<string | null>(null);
  const [dismissedIds, setDismissedIds] = useState<Record<string, boolean>>({});
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true,
  );
  const { reducedMotion } = useReducedMotion();

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const paused = reducedMotion || !inView || !tabVisible;
  const activeLocus = useMemo(() => HERO_LOCI.find((l) => l.id === selectedLocusId) ?? null, [selectedLocusId]);

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
          y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
        };
      }}
      onPointerLeave={() => { pointerRef.current = { x: 0, y: 0 }; }}
      className="relative w-full h-[380px] sm:h-[460px] lg:h-[520px] select-none"
      aria-label="Interactive 3D DNA double helix with clickable probiotic genomic locus pins"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="w-[260px] h-[260px] sm:w-[340px] sm:h-[340px] rounded-full border border-indigo-200/50 bg-gradient-to-br from-indigo-100/35 via-teal-50/35 to-purple-100/30 shadow-[0_0_70px_rgba(165,180,252,0.28)]" />
        <div className="absolute w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] rounded-full border border-teal-200/35" />
      </div>

      {reducedMotion ? (
        <div className="relative z-10 h-full flex items-center justify-center p-6">
          <svg viewBox="0 0 240 340" className="w-56 h-80 drop-shadow-md" role="img" aria-label="Static luminous DNA double helix">
            <path d="M70,20 C170,70 170,120 70,170 C170,220 170,270 70,320" fill="none" stroke="#818CF8" strokeWidth="12" strokeLinecap="round" />
            <path d="M170,20 C70,70 70,120 170,170 C70,220 70,270 170,320" fill="none" stroke="#2DD4BF" strokeWidth="12" strokeLinecap="round" />
            {[45, 95, 145, 195, 245, 295].map((y) => (
              <line key={y} x1="82" y1={y} x2="158" y2={y} stroke="#A5B4FC" strokeWidth="5" strokeLinecap="round" />
            ))}
          </svg>
        </div>
      ) : (
        <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 6.2], fov: 42 }} className="relative z-10 w-full h-full" gl={{ antialias: true, alpha: true }}>
          <ambientLight intensity={1.15} />
          <directionalLight position={[4, 6, 5]} intensity={1.4} color="#FFFFFF" />
          <pointLight position={[-4, -2, 4]} intensity={1.1} color="#99F6E4" />
          <pointLight position={[3, 3, -3]} intensity={0.9} color="#DDD6FE" />
          <HelixMesh pointer={pointerRef} paused={paused} isCentered={isIntroCentered} />
        </Canvas>
      )}

      {introSettled && (
        <div className="absolute inset-0 z-20 pointer-events-none">
          {LOCUS_PINS.map(({ locus, xPct, yPct, badgeSide }) => {
            const isSelected = selectedLocusId === locus.id;
            const isDismissed = dismissedIds[locus.id] && !isSelected;
            return (
              <div key={locus.id} style={{ left: `${xPct}%`, top: `${yPct}%` }} className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
                <button
                  type="button"
                  onMouseEnter={() => { setDismissedIds((d) => ({ ...d, [locus.id]: false })); setSelectedLocusId(locus.id); }}
                  onClick={() => { setDismissedIds((d) => ({ ...d, [locus.id]: false })); setSelectedLocusId((p) => (p === locus.id ? null : locus.id)); }}
                  aria-label={`Inspect ${locus.title} locus telemetry`}
                  className={`flex items-center gap-2 glass-pill px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${isSelected ? 'border-indigo-500 bg-white text-accent-primary scale-105 shadow-md' : 'text-text-primary hover:border-indigo-400 hover:bg-white'} ${badgeSide === 'left' ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${locus.id === 'locus-spacba' ? 'bg-emerald-500' : 'bg-indigo-500'}`} />
                  <span>{locus.title}</span>
                  {!isDismissed && <span className="hidden sm:inline-block rounded-full bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700 border border-indigo-200/70">Illustrative</span>}
                </button>
              </div>
            );
          })}

          {activeLocus && (
            <div role="region" aria-label={`${activeLocus.title} details`} className="pointer-events-auto absolute bottom-3 left-1/2 -translate-x-1/2 w-[92%] max-w-md glass-panel p-4 bg-white/92 shadow-xl border-indigo-200/80">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-text-primary">{activeLocus.title}</span>
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-indigo-700 border border-indigo-200">Illustrative</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-accent-primary">{activeLocus.subtitle}</p>
                </div>
                <button type="button" onClick={() => { setDismissedIds((d) => ({ ...d, [activeLocus.id]: true })); setSelectedLocusId(null); }} aria-label="Dismiss locus telemetry card" className="rounded-full p-1 text-text-muted hover:bg-indigo-50">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary font-mono">{activeLocus.telemetryLine}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
