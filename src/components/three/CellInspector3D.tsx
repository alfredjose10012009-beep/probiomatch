import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useReducedMotion } from '../../lib/useReducedMotion';
import type { Strain, StrainLocus } from '../../types/bioinformatics';
import { BacterialRodModel, YeastBuddingModel } from './CellModels';

interface CellInspector3DProps {
  strain: Strain;
  selectedLocusId: string;
  onSelectLocus: (locusId: string) => void;
}

const PIN_COORDS = [
  { left: '24%', top: '28%' },
  { left: '72%', top: '25%' },
  { left: '22%', top: '68%' },
  { left: '74%', top: '70%' },
  { left: '50%', top: '16%' },
  { left: '50%', top: '84%' },
  { left: '80%', top: '48%' },
];

export function CellInspector3D({ strain, selectedLocusId, onSelectLocus }: CellInspector3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true,
  );
  const { reducedMotion } = useReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const paused = reducedMotion || !inView || !tabVisible;

  return (
    <div
      ref={containerRef}
      aria-label={`Interactive 3D ${strain.organismType} cell model for ${strain.name}`}
      className="relative h-[400px] sm:h-[460px] w-full rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-50/75 via-teal-50/70 to-amber-50/60 border border-indigo-200/70"
    >
      <div className="absolute top-3 left-3 z-20 rounded-full bg-white/90 border border-indigo-200/80 px-3 py-1 text-[11px] font-semibold text-text-secondary">
        {strain.organismType === 'yeast' ? 'Eukaryotic Budding Yeast • Drag to rotate' : 'Bacterial Rod Model • Drag to rotate'}
      </div>

      {reducedMotion ? (
        <div className="h-full flex items-center justify-center p-8">
          <div className="h-44 w-72 rounded-full bg-gradient-to-r from-indigo-200/70 via-teal-200/70 to-cyan-200/70 border-4 border-white shadow-inner flex items-center justify-center">
            <span className="text-xs font-semibold text-text-primary">
              {strain.organismType === 'yeast' ? 'S. boulardii Budding Cell' : `${strain.genus} Cell`} (Static)
            </span>
          </div>
        </div>
      ) : (
        <Canvas dpr={[1, 2]} camera={{ position: [0, 0.2, 5.4], fov: 42 }} gl={{ alpha: true }}>
          <ambientLight intensity={1.2} />
          <directionalLight position={[5, 6, 5]} intensity={1.3} color="#FFFFFF" />
          <pointLight position={[-4, -3, 3]} intensity={0.9} color="#5EEAD4" />
          {strain.organismType === 'yeast' ? <YeastBuddingModel paused={paused} /> : <BacterialRodModel paused={paused} />}
          <OrbitControls enableZoom={false} enablePan={false} />
        </Canvas>
      )}

      <div className="absolute inset-0 z-20 pointer-events-none">
        {strain.loci.map((locus: StrainLocus, idx: number) => {
          const coord = PIN_COORDS[idx % PIN_COORDS.length];
          const active = locus.id === selectedLocusId;
          return (
            <button
              key={locus.id}
              type="button"
              onClick={() => onSelectLocus(locus.id)}
              style={{ left: coord.left, top: coord.top }}
              className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 glass-pill px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1.5 transition ${
                active ? 'border-indigo-500 bg-white text-accent-primary scale-105 shadow-md' : 'text-text-primary hover:bg-white'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${!locus.applicable ? 'bg-slate-400' : locus.category.includes('Flag') ? 'bg-red-500' : 'bg-teal-500'}`} />
              <span>{locus.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
