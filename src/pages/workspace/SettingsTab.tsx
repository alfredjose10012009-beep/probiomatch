import { useState } from 'react';
import { RotateCcw, Save, Settings as SettingsIcon, User } from 'lucide-react';
import { useBioStore } from '../../store/useBioStore';
import type { Settings } from '../../types/bioinformatics';
import { GlassCard } from '../../components/common/GlassCard';

export function SettingsTab() {
  const { user, settings, updateSettings, updateProfile, resetDemoData } = useBioStore();

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [institution, setInstitution] = useState(user?.institution ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const currentExp = Math.round(Math.log10(settings.blastEValueCutoff));

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      displayName: displayName.trim() || 'Demo Researcher',
      institution: institution.trim() || 'Independent Research Lab',
      email: email.trim() || 'researcher@probiomatch.demo',
    });
    setStatusMsg('Profile updated and persisted locally.');
    window.setTimeout(() => setStatusMsg(null), 2500);
  };

  const handleReset = () => {
    resetDemoData();
    setStatusMsg('Demo strains, weights, thresholds, projects, and logs reset to defaults.');
    window.setTimeout(() => setStatusMsg(null), 3000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <GlassCard className="lg:col-span-6 p-5 space-y-5">
        <div>
          <h1 className="text-lg font-bold text-text-primary flex items-center gap-2">
            <SettingsIcon className="h-4 w-4 text-accent-primary" />
            11 Bioinformatics &amp; Visual Settings
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Thresholds update 04 BLAST &amp; Homology and 09 Report immediately.
          </p>
        </div>

        <label className="block text-xs font-semibold text-text-secondary">
          <div className="flex justify-between mb-1">
            <span>BLAST E-Value Cutoff (1e-3 to 1e-20)</span>
            <span className="font-mono text-accent-primary">
              {settings.blastEValueCutoff.toExponential(0)}
            </span>
          </div>
          <input
            type="range"
            min={-20}
            max={-3}
            step={1}
            value={currentExp}
            onChange={(e) =>
              updateSettings({ blastEValueCutoff: Number(`1e${Number(e.target.value)}`) })
            }
            className="w-full accent-indigo-600"
          />
        </label>

        <label className="block text-xs font-semibold text-text-secondary">
          <div className="flex justify-between mb-1">
            <span>Minimum Sequence Identity (%)</span>
            <span className="font-mono text-accent-primary">{settings.minIdentityPct}%</span>
          </div>
          <input
            type="range"
            min={60}
            max={98}
            step={1}
            value={settings.minIdentityPct}
            onChange={(e) => updateSettings({ minIdentityPct: Number(e.target.value) })}
            className="w-full accent-indigo-600"
          />
        </label>

        <div className="space-y-2">
          <span className="block text-xs font-semibold text-text-secondary">
            Fluid Background Canvas Motion
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(['off', 'subtle', 'dynamic'] as Array<Settings['fluidMotion']>).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => updateSettings({ fluidMotion: mode })}
                className={`rounded-xl border py-2 text-xs font-semibold capitalize transition ${
                  settings.fluidMotion === mode
                    ? 'border-indigo-500 bg-indigo-50 text-accent-primary'
                    : 'border-indigo-100 bg-white text-text-secondary'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-indigo-100">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/70 px-4 py-2 text-xs font-semibold text-accent-flag hover:bg-red-100 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </GlassCard>

      <GlassCard className="lg:col-span-6 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-accent-primary" />
          <h2 className="text-base font-bold text-text-primary">Researcher Profile</h2>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-3">
          <label className="block text-xs font-semibold text-text-secondary">
            Display Name
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm text-text-primary"
            />
          </label>

          <label className="block text-xs font-semibold text-text-secondary">
            Institution / Lab
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="mt-1 w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm text-text-primary"
            />
          </label>

          <label className="block text-xs font-semibold text-text-secondary">
            Research Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm text-text-primary"
            />
          </label>

          <button
            type="submit"
            className="iridescent-cta inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold"
          >
            <Save className="h-3.5 w-3.5" />
            Save Profile
          </button>
        </form>

        {statusMsg && (
          <p className="text-xs font-semibold text-accent-safe">✓ {statusMsg}</p>
        )}
      </GlassCard>
    </div>
  );
}
