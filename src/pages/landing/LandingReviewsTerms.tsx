import { CheckCircle2, FlaskConical, Star } from 'lucide-react';
import { ASSET_URLS, WIKIMEDIA_ATTRIBUTIONS } from '../../assets';
import { ILLUSTRATIVE_REVIEWS } from '../../data/reviews';
import { GlassCard } from '../../components/common/GlassCard';
import { SafeImage } from '../../components/common/SafeImage';

export function LandingReviewsTerms() {
  return (
    <>
      <section id="reviews" className="py-12 scroll-mt-24">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary">Sample Feedback — Illustrative Personas</h2>
          <p className="mt-1 text-xs text-text-muted">Note: Names, institutional roles, quotes, and portraits below are illustrative prototype examples, not real user endorsements.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ILLUSTRATIVE_REVIEWS.map((review) => (
            <GlassCard key={review.id} interactive className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />)}
                    <span className="ml-1 text-xs font-mono font-semibold text-text-primary">{review.rating} ★</span>
                  </div>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70">Illustrative</span>
                </div>
                <p className="text-sm leading-relaxed text-text-secondary italic">“{review.quote}”</p>
              </div>
              <div className="mt-5 pt-4 border-t border-indigo-100/80 flex items-center gap-3">
                <SafeImage src={ASSET_URLS[review.imageKey]} alt={`${review.name} illustrative portrait`} className="h-11 w-11 rounded-full object-cover border border-indigo-200 shrink-0" initials={review.initials} />
                <div>
                  <p className="text-sm font-bold text-text-primary">{review.name}</p>
                  <p className="text-xs text-text-muted">{review.role}</p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      <section id="terms" className="pt-10 pb-8 scroll-mt-24">
        <GlassCard className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-indigo-100 pb-4">
            <div>
              <h2 className="text-2xl font-bold text-text-primary">Terms, Conditions &amp; Scientific Scope</h2>
              <p className="text-xs text-text-muted mt-1">Transparent governance statement for the ProBioMatch decision-support prototype</p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-300/80 px-4 py-1.5 text-xs font-bold text-accent-warn">
              <FlaskConical className="h-4 w-4" /> Not medical advice / no clinical or therapeutic health claims
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed text-text-secondary">
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-text-primary flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-accent-primary" />1. Computational Decision-Support Scope</h3>
              <p>ProBioMatch is an educational and R&amp;D pre-screening prototype executing deterministic client-side mathematical equations and curated reference datasets. All accession lookups, FASTA ORF scans, BLAST alignments, and live-sync status badges are simulated locally in the browser with no external bioinformatics backend calls.</p>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-text-primary flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-accent-safe" />2. Mandatory Wet-Lab Validation</h3>
              <p>In-silico predictions never replace laboratory verification. Every candidate strain must undergo whole-genome verification against live NCBI, UniProt, CARD, and VFDB releases, clinical broth-microdilution Minimum Inhibitory Concentration (MIC) testing, INFOGEST gastric/bile tolerance assays, and Caco-2/HT29-MTX epithelial adhesion validation prior to formulation.</p>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-text-primary flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-accent-warn" />3. Non-Clinical Notice</h3>
              <p>Not medical advice / no clinical or therapeutic health claims. ProBioMatch outputs do not diagnose, treat, cure, or prevent any disease and do not constitute regulatory approval under FDA GRAS, EFSA QPS, or national functional food statutes.</p>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-text-primary flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-accent-primary" />4. FAO/WHO (2002) &amp; ISAPP Attribution</h3>
              <p>Safety gatekeeping and screening criteria align conceptually with the Joint FAO/WHO Working Group Guidelines for the Evaluation of Probiotics in Food (2002) and the International Scientific Association for Probiotics and Prebiotics (ISAPP) consensus statement (Hill et al., Nature Reviews Gastroenterology &amp; Hepatology, 2014).</p>
            </div>
          </div>
          <div className="rounded-xl bg-indigo-50/80 border border-indigo-200/80 p-4 text-xs text-text-primary">
            <strong>Data Honesty Notice:</strong> Illustrative demo data — verify all sequences, accession IDs, reference template structures, and safety markers against live NCBI, UniProt, CARD, and VFDB databases prior to laboratory or publication use.
          </div>
          <footer className="pt-4 border-t border-indigo-100 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Wikimedia Commons Media Attributions</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-text-muted">
              {WIKIMEDIA_ATTRIBUTIONS.map((item) => (
                <a key={item.key} href={item.sourceUrl} target="_blank" rel="noreferrer" className="hover:text-accent-primary underline decoration-indigo-200">{item.title} ({item.attributionNote})</a>
              ))}
            </div>
            <p className="text-[11px] text-text-muted pt-1">© {new Date().getFullYear()} ProBioMatch Prototype • Luminous Clinical-Biotech Research Workspace.</p>
          </footer>
        </GlassCard>
      </section>
    </>
  );
}
