import { useEffect, useState } from 'react';
import { ArrowRight, Dna } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useReducedMotion } from '../lib/useReducedMotion';
import { useBioStore } from '../store/useBioStore';
import { AuthModal } from '../components/auth/AuthModal';
import { DnaHelixScene } from '../components/three/DnaHelixScene';
import { LandingReviewsTerms } from './landing/LandingReviewsTerms';
import { LandingWorkflowFeatures } from './landing/LandingWorkflowFeatures';

const INTRO_SESSION_KEY = 'probiomatch_intro_seen';

export function LandingPage() {
  const navigate = useNavigate();
  const user = useBioStore((s) => s.user);
  const { reducedMotion } = useReducedMotion();
  const [authOpen, setAuthOpen] = useState(false);

  const shouldPlayIntro = (() => {
    if (reducedMotion) return false;
    try { return sessionStorage.getItem(INTRO_SESSION_KEY) !== '1'; } catch { return false; }
  })();

  const [introPhase, setIntroPhase] = useState<'centered' | 'gliding' | 'settled'>(
    shouldPlayIntro ? 'centered' : 'settled',
  );

  useEffect(() => {
    if (!shouldPlayIntro) {
      try { sessionStorage.setItem(INTRO_SESSION_KEY, '1'); } catch { /* ignore */ }
      return;
    }
    const glideTimer = window.setTimeout(() => setIntroPhase('gliding'), 650);
    const settleTimer = window.setTimeout(() => {
      setIntroPhase('settled');
      try { sessionStorage.setItem(INTRO_SESSION_KEY, '1'); } catch { /* ignore */ }
    }, 1800);
    return () => { window.clearTimeout(glideTimer); window.clearTimeout(settleTimer); };
  }, [shouldPlayIntro]);

  const skipIntro = () => {
    setIntroPhase('settled');
    try { sessionStorage.setItem(INTRO_SESSION_KEY, '1'); } catch { /* ignore */ }
  };

  const handleExplore = () => {
    if (user) navigate('/app/overview');
    else setAuthOpen(true);
  };

  const settled = introPhase === 'settled';
  const centered = introPhase === 'centered';

  return (
    <div className="relative z-10 min-h-screen text-text-primary">
      {!settled && (
        <div className="fixed top-5 right-5 z-50">
          <button type="button" onClick={skipIntro} className="glass-pill px-4 py-2 text-xs font-semibold text-text-primary hover:bg-white transition">
            Skip intro
          </button>
        </div>
      )}

      <header className={`sticky top-4 z-40 mx-auto max-w-6xl px-4 transition-all duration-500 ${settled ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3 pointer-events-none'}`}>
        <nav aria-label="Primary landing navigation" className="glass-pill flex items-center justify-between px-4 sm:px-6 py-2.5">
          <a href="#top" className="flex items-center gap-2 font-bold tracking-tight text-text-primary">
            <span className="h-7 w-7 rounded-full bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center shadow-sm"><Dna className="h-4 w-4" /></span>
            <span className="text-sm sm:text-base tracking-wide">PROBIOMATCH</span>
          </a>
          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-text-secondary">
            <a href="#workflow" className="hover:text-accent-primary transition-colors">Workflow</a>
            <a href="#features" className="hover:text-accent-primary transition-colors">Features</a>
            <a href="#reviews" className="hover:text-accent-primary transition-colors">Reviews</a>
            <a href="#terms" className="hover:text-accent-primary transition-colors">Terms</a>
          </div>
          <button type="button" onClick={handleExplore} className="glass-pill px-4 py-1.5 text-xs sm:text-sm font-semibold text-text-primary hover:border-indigo-400 hover:bg-white transition">
            {user ? 'Open Workspace' : 'Explore Platform'}
          </button>
        </nav>
      </header>

      <main id="top" className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-16">
        <section className="relative min-h-[540px] grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          <div
            className={`transition-all duration-1000 ease-out ${centered || introPhase === 'gliding' ? 'lg:col-span-12 flex flex-col items-center justify-center' : 'lg:col-span-6'}`}
            style={{ transform: introPhase === 'gliding' ? 'translateX(-18%) scale(0.95)' : 'translateX(0) scale(1)' }}
          >
            <div className={centered || introPhase === 'gliding' ? 'w-full max-w-xl mx-auto' : 'w-full'}>
              <DnaHelixScene introSettled={settled} isIntroCentered={centered} />
            </div>
            {!settled && (
              <div className="mt-2 text-center animate-pulse">
                <p className="text-xl font-bold tracking-wider text-text-primary">PROBIOMATCH</p>
                <p className="text-xs font-medium text-text-muted">Bioinformatics Web Platform</p>
              </div>
            )}
          </div>

          <div className={`lg:col-span-6 space-y-5 transition-all duration-500 ${settled ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none hidden lg:block'}`}>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-text-primary uppercase">
              IN-SILICO PROBIOTIC–HOST INTELLIGENCE
            </h1>
            <div className="h-px w-full bg-gradient-to-r from-indigo-300/70 via-teal-300/60 to-transparent" />
            <div className="inline-flex items-center gap-2 glass-pill px-4 py-1.5 text-xs font-mono font-semibold text-accent-primary">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> L. RHAMNOSUS GG • ATCC 53103
            </div>
            <p className="text-base sm:text-lg leading-relaxed text-text-secondary max-w-xl">
              Computational pre-screening for strain survival, gut adhesion, food-matrix compatibility, and FAO/WHO safety before costly wet-lab trials.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button type="button" onClick={handleExplore} className="iridescent-cta inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
                Explore Platform <ArrowRight className="h-4 w-4" />
              </button>
              <a href="#workflow" className="glass-pill px-5 py-3 text-sm font-semibold text-text-secondary hover:text-text-primary transition">
                View 4-Step Pipeline
              </a>
            </div>
          </div>
        </section>

        <LandingWorkflowFeatures />
        <LandingReviewsTerms />
      </main>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
