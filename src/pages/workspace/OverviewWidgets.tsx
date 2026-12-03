import { Activity, ShieldAlert, ShieldCheck, Thermometer } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import type { StrainScoreBreakdown } from '../../lib/scoring/suitability';
import { GlassCard } from '../../components/common/GlassCard';

interface OverviewKpisProps {
  profile: StrainScoreBreakdown;
  gastricPh: number;
  bilePct: number;
  foodPh: number;
  shelfDays: number;
  sparklineData: Array<{ idx: number; fit: number }>;
}

export function OverviewKpis({
  profile,
  gastricPh,
  bilePct,
  foodPh,
  shelfDays,
  sparklineData,
}: OverviewKpisProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <GlassCard className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-text-muted">Overall Fit Score</p>
            <p className="mt-1 text-3xl font-bold font-mono text-accent-primary">
              {profile.overallFit}
              <span className="text-sm font-normal text-text-muted">/100</span>
            </p>
          </div>
          <div className="w-20 h-12" aria-label="Overall fit history sparkline">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparklineData}>
                <Line type="monotone" dataKey="fit" stroke="#4F46E5" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <p className={`mt-2 text-[11px] ${profile.safetyPenaltyApplied ? 'font-semibold text-accent-flag' : 'text-text-muted'}`}>
          {profile.safetyPenaltyApplied
            ? 'Safety penalty active: Genetic safety capped at 15/100 (FLAGGED).'
            : 'Weighted across 5 criteria (sum = 100%).'}
        </p>
      </GlassCard>

      <GlassCard className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-text-muted">Gut Viability</p>
            <p className="mt-1 text-3xl font-bold font-mono text-accent-safe">{profile.gutViabilityPct}%</p>
          </div>
          <span className="h-9 w-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-accent-safe">
            <Activity className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 text-[11px] text-text-muted">
          At gastric pH {gastricPh.toFixed(1)}, bile {bilePct.toFixed(2)}%
        </p>
      </GlassCard>

      <GlassCard className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-text-muted">Optimal pH Window</p>
            <p className="mt-1 text-3xl font-bold font-mono text-text-primary">
              {profile.strain.optimalPhRange[0].toFixed(1)}–{profile.strain.optimalPhRange[1].toFixed(1)}
            </p>
          </div>
          <span className="h-9 w-9 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-accent-primary">
            <Thermometer className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 text-[11px] text-text-muted">
          Current matrix pH: {foodPh.toFixed(1)} ({shelfDays}d)
        </p>
      </GlassCard>

      <GlassCard className={`p-4 ${profile.safety.status === 'FLAGGED' ? 'border-red-300 bg-red-50/75' : ''}`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-text-muted">FAO/WHO Safety Status</p>
            <p className={`mt-1 text-2xl font-bold font-mono ${profile.safety.status === 'SAFE' ? 'text-accent-safe' : 'text-accent-flag'}`}>
              {profile.safety.status}
            </p>
          </div>
          <span className={`h-9 w-9 rounded-xl border flex items-center justify-center ${profile.safety.status === 'SAFE' ? 'bg-emerald-50 border-emerald-200 text-accent-safe' : 'bg-red-100 border-red-300 text-accent-flag'}`}>
            {profile.safety.status === 'SAFE' ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
          </span>
        </div>
        <p className="mt-2 text-[11px] text-text-muted">
          {profile.safety.status === 'SAFE'
            ? 'No transferable AMR or virulence watch-list hits.'
            : `${profile.safety.transferableAmrHits.length} AMR & ${profile.safety.virulenceHits.length} virulence flags.`}
        </p>
      </GlassCard>
    </div>
  );
}
