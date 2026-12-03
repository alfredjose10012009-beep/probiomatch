import { CheckSquare, ShieldAlert, ShieldCheck } from 'lucide-react';
import { getStrainById } from '../../data/strains';
import { evaluateSafety } from '../../lib/scoring/safetyEngine';
import { useBioStore } from '../../store/useBioStore';
import { GlassCard } from '../../components/common/GlassCard';

export function SafetyAuditTab() {
  const { activeStrainId, customStrains } = useBioStore();
  const strain = getStrainById(activeStrainId, customStrains);
  const safety = evaluateSafety(strain);

  return (
    <div className="space-y-5">
      {/* Status Banner */}
      <GlassCard
        className={`p-5 flex flex-wrap items-center justify-between gap-4 ${
          safety.status === 'FLAGGED'
            ? 'border-red-300 bg-red-50/85'
            : 'border-emerald-200 bg-emerald-50/55'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${
              safety.status === 'SAFE'
                ? 'bg-emerald-100 text-accent-safe'
                : 'bg-red-100 text-accent-flag'
            }`}
          >
            {safety.status === 'SAFE' ? (
              <ShieldCheck className="h-6 w-6" />
            ) : (
              <ShieldAlert className="h-6 w-6" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-text-primary">
                07 FAO/WHO Safety Gatekeeper — {strain.name}
              </h1>
              {strain.isSyntheticDemo && (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-accent-flag border border-red-200">
                  Synthetic demo strain
                </span>
              )}
            </div>
            <p className="text-xs text-text-secondary mt-1">
              {safety.status === 'SAFE'
                ? 'No transferable AMR watch-list determinants or VFDB virulence island hits detected in simulated genomic screen.'
                : 'CRITICAL GATEKEEPER REJECTION: Transferable antimicrobial resistance and/or virulence determinants detected.'}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-4 py-1.5 text-sm font-mono font-bold ${
            safety.status === 'SAFE'
              ? 'bg-emerald-600 text-white'
              : 'bg-red-600 text-white'
          }`}
        >
          {safety.status}
        </span>
      </GlassCard>

      {/* Transferable AMR & Virulence Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GlassCard className="p-5 space-y-3">
          <h2 className="text-sm font-bold text-text-primary">
            Transferable AMR Watch-List Screen (CARD Simulated)
          </h2>
          {safety.transferableAmrHits.length === 0 ? (
            <p className="text-xs text-accent-safe font-medium rounded-xl bg-emerald-50/70 border border-emerald-200 p-3">
              ✓ Zero transferable AMR determinants detected (tet(M), tet(W), vanA, vanB, ermB, aac(6&apos;)-aph(2&apos;&apos;)).
            </p>
          ) : (
            <div className="space-y-2">
              {safety.transferableAmrHits.map((hit) => (
                <div key={hit.gene} className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs">
                  <div className="flex justify-between font-bold text-accent-flag">
                    <span className="font-mono">{hit.gene}</span>
                    <span>{hit.antibioticClass}</span>
                  </div>
                  <p className="mt-1 text-text-secondary">{hit.mechanism}</p>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard className="p-5 space-y-3">
          <h2 className="text-sm font-bold text-text-primary">
            Virulence Factor Screen (VFDB Simulated)
          </h2>
          {safety.virulenceHits.length === 0 ? (
            <p className="text-xs text-accent-safe font-medium rounded-xl bg-emerald-50/70 border border-emerald-200 p-3">
              ✓ Zero virulence island markers detected (esp, cylA, hyl, gelE).
            </p>
          ) : (
            <div className="space-y-2">
              {safety.virulenceHits.map((hit) => (
                <div key={hit.gene} className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs">
                  <div className="font-bold text-accent-flag font-mono">{hit.factor}</div>
                  <p className="mt-1 text-text-secondary">{hit.riskNote}</p>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* 5-Drug Antibiotic Susceptibility Matrix */}
      <GlassCard className="p-5 overflow-x-auto">
        <h2 className="text-sm font-bold text-text-primary mb-3">
          5-Drug Antibiotic Susceptibility Matrix (EFSA / FAO-WHO Reference)
        </h2>
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-indigo-100 text-text-muted">
              <th className="py-2 pr-3">Antibiotic</th>
              <th className="py-2 pr-3">Predicted Status</th>
              <th className="py-2">Genetic Basis &amp; EFSA Guidance</th>
            </tr>
          </thead>
          <tbody>
            {safety.antibioticMatrix.map((row) => (
              <tr key={row.antibiotic} className="border-b border-indigo-50">
                <td className="py-2.5 pr-3 font-bold text-text-primary">{row.antibiotic}</td>
                <td className="py-2.5 pr-3">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      row.status === 'Susceptible'
                        ? 'bg-emerald-50 text-accent-safe border border-emerald-200'
                        : row.status === 'Resistant'
                          ? 'bg-red-50 text-accent-flag border border-red-200'
                          : 'bg-amber-50 text-accent-warn border border-amber-200'
                    }`}
                  >
                    {row.status}
                  </span>
                </td>
                <td className="py-2.5 text-text-secondary">
                  <div>{row.geneticBasis}</div>
                  {row.efspNote && (
                    <div className="text-[11px] font-semibold text-accent-warn mt-0.5">
                      Note: {row.efspNote}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>

      {/* Dynamic 3-Step Wet-Lab Validation Checklist */}
      <GlassCard className="p-5 space-y-3">
        <h2 className="text-sm font-bold text-text-primary flex items-center gap-2">
          <CheckSquare className="h-4 w-4 text-accent-primary" />
          Mandatory Wet-Lab Validation Checklist
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {safety.checklist.map((item, idx) => (
            <div key={item.id} className="rounded-xl bg-white/90 border border-indigo-100 p-3.5">
              <span className="text-[10px] font-mono font-bold text-accent-primary">
                STEP 0{idx + 1} • REQUIRED
              </span>
              <h3 className="mt-1 text-xs font-bold text-text-primary">{item.step}</h3>
              <p className="mt-1.5 text-[11px] leading-relaxed text-text-secondary">{item.rationale}</p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
