import { useEffect, useRef, useState } from 'react';
import { Activity, Database, Dna, ShieldCheck, Sparkles } from 'lucide-react';
import { ASSET_URLS } from '../../assets';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { GlassCard } from '../../components/common/GlassCard';
import { SafeImage } from '../../components/common/SafeImage';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Strain & Food Matrix Input',
    desc: 'Select target probiotic strain or paste NCBI accession / FASTA sequence and specify food type (Dairy, Juice, Cereal, Plant-Based) and pH range.',
    icon: Dna,
  },
  {
    step: '02',
    title: 'NCBI, UniProt & BLAST Mining',
    desc: 'Simulated retrieval of genomic/protein records and sequence alignment against curated probiotic trait markers.',
    icon: Database,
  },
  {
    step: '03',
    title: 'Host & Food Survival Scoring',
    desc: 'Rule-based evaluation of acid tolerance (atpD), bile salt hydrolase (bsh), mucus adhesion (SpaCBA/msa), and metabolite pathways (SCFAs, bacteriocins).',
    icon: Activity,
  },
  {
    step: '04',
    title: 'FAO/WHO Safety & Lab Report',
    desc: 'Automated screening for transferable antimicrobial resistance (CARD) and virulence factors (VFDB), outputting weighted rankings and wet-lab validation checklists.',
    icon: ShieldCheck,
  },
];

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const { reducedMotion } = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (reducedMotion) { setVal(target); return; }
    let started = false;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setVal(target); return; }
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) {
        started = true;
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / 850);
          setVal(Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, reducedMotion]);

  return <span ref={ref}>{val}{suffix}</span>;
}

export function LandingWorkflowFeatures() {
  return (
    <>
      <section id="workflow" className="pt-16 pb-12 scroll-mt-24">
        <GlassCard className="relative overflow-hidden p-6 sm:p-8">
          <div className="absolute inset-0 opacity-15 pointer-events-none">
            <SafeImage src={ASSET_URLS.labMicrobiology} alt="Microbiology laboratory fermenters background" className="w-full h-full object-cover blur-[2px]" fallbackLabel="Microbiology lab backdrop" />
          </div>
          <div className="relative z-10">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-accent-primary border border-indigo-200/70">
                  <Sparkles className="h-3.5 w-3.5" /> Deterministic Pipeline
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-text-primary">How ProBioMatch Works</h2>
              </div>
              <p className="text-xs font-mono text-text-muted">FAO/WHO (2002) &amp; ISAPP Pre-Screening Blueprint</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {WORKFLOW_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <GlassCard key={item.step} interactive className="p-5 bg-white/90 hover:rotate-[0.4deg]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-xs font-bold text-accent-primary bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200/70">{item.step}</span>
                      <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-50 to-teal-50 border border-indigo-200/60 flex items-center justify-center text-accent-primary"><Icon className="h-4 w-4" /></span>
                    </div>
                    <h3 className="text-sm font-bold text-text-primary">{item.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-text-secondary">{item.desc}</p>
                  </GlassCard>
                );
              })}
            </div>
          </div>
        </GlassCard>
      </section>

      <section id="features" className="py-12 scroll-mt-24">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary">Core Platform Features</h2>
          <p className="mt-1 text-sm text-text-secondary">Transparent mathematical kinetics, 3D macromolecular locus pins, and automated CARD/VFDB safety triage.</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <GlassCard className="p-4 text-center"><div className="text-2xl sm:text-3xl font-bold text-accent-primary font-mono"><AnimatedCounter target={6} /></div><p className="mt-1 text-xs font-semibold text-text-secondary">Curated Reference Strains</p></GlassCard>
          <GlassCard className="p-4 text-center"><div className="text-2xl sm:text-3xl font-bold text-accent-safe font-mono"><AnimatedCounter target={4} /></div><p className="mt-1 text-xs font-semibold text-text-secondary">Food Matrices</p></GlassCard>
          <GlassCard className="p-4 text-center"><div className="text-lg sm:text-xl font-bold text-text-primary mt-1">FAO/WHO + ISAPP</div><p className="mt-1 text-xs font-semibold text-text-secondary">Aligned Framework</p></GlassCard>
          <GlassCard className="p-4 text-center"><div className="text-2xl sm:text-3xl font-bold text-accent-primary font-mono"><AnimatedCounter target={100} suffix="%" /></div><p className="mt-1 text-xs font-semibold text-text-secondary">Transparent Scoring</p></GlassCard>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <GlassCard interactive className="p-5">
            <div className="h-40 rounded-xl overflow-hidden mb-4 border border-indigo-100"><SafeImage src={ASSET_URLS.petriLactobacillus} alt="Lactobacillus spp. colonies on agar plate" className="w-full h-full object-cover" fallbackLabel="Lactobacillus Culture Plate" /></div>
            <span className="text-[11px] font-mono font-semibold text-accent-primary">MODULE 03 • 3D CELL &amp; PROTEIN</span>
            <h3 className="mt-1 text-base font-bold text-text-primary">3D Cell &amp; Domain Inspector</h3>
            <p className="mt-1.5 text-xs text-text-secondary leading-relaxed">Rotate bacterial rods or budding S. boulardii yeast cells with clickable SpaCBA, bsh, and atpD HUD pins.</p>
          </GlassCard>
          <GlassCard interactive className="p-5">
            <div className="h-40 rounded-xl overflow-hidden mb-4 border border-indigo-100"><SafeImage src={ASSET_URLS.fermentedYogurt} alt="Fermented dairy yogurt matrix" className="w-full h-full object-cover" fallbackLabel="Fermented Food Matrix" /></div>
            <span className="text-[11px] font-mono font-semibold text-accent-safe">MODULE 06 • FOOD MATRIX pH</span>
            <h3 className="mt-1 text-base font-bold text-text-primary">First-Order Shelf-Life pH Simulator</h3>
            <p className="mt-1.5 text-xs text-text-secondary leading-relaxed">Predict Log10 CFU/mL retention across Dairy, Juice, Cereal, and Kefir using buffering capacity and water activity.</p>
          </GlassCard>
          <GlassCard interactive className="p-5">
            <div className="h-40 rounded-xl overflow-hidden mb-4 border border-indigo-100"><SafeImage src={ASSET_URLS.microscopyYogurt} alt="Microscopy of Lactobacillus in fermented yogurt" className="w-full h-full object-cover" fallbackLabel="Probiotic Microscopy" /></div>
            <span className="text-[11px] font-mono font-semibold text-accent-warn">MODULES 07–08 • SAFETY &amp; RANKING</span>
            <h3 className="mt-1 text-base font-bold text-text-primary">Safety Gatekeeper &amp; Weight Ranker</h3>
            <p className="mt-1.5 text-xs text-text-secondary leading-relaxed">Flags transferable tet(M)/vanA/esp markers immediately, pairs with 5-axis Radar comparisons and auto-rebalancing weights.</p>
          </GlassCard>
        </div>
      </section>
    </>
  );
}
