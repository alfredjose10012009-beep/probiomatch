import { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, ShieldAlert, ShieldCheck } from 'lucide-react';
import { FOOD_MATRICES, getFoodMatrixById } from '../../data/foodMatrices';
import { CURATED_STRAINS, getStrainById } from '../../data/strains';
import { evaluateFullStrainProfile } from '../../lib/scoring/suitability';
import { useBioStore } from '../../store/useBioStore';

export function ContextRibbon() {
  const {
    activeStrainId,
    activeFoodId,
    foodSimParams,
    gutSimParams,
    settings,
    customStrains,
    setActiveStrain,
    setActiveFood,
    saveProject,
    addRunLog,
  } = useBioStore();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [savePromptOpen, setSavePromptOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const allStrains = [...customStrains, ...CURATED_STRAINS];
  const activeStrain = getStrainById(activeStrainId, customStrains);
  const activeFood = getFoodMatrixById(activeFoodId);

  const profile = evaluateFullStrainProfile(
    activeStrain,
    activeFood,
    foodSimParams,
    gutSimParams,
    settings.weights,
  );

  const handleSaveRun = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName =
      projectName.trim() || `${activeStrain.name.split(' ').slice(0, 2).join(' ')} — ${activeFood.name}`;

    saveProject({
      name: finalName,
      strainId: activeStrain.id,
      foodMatrixId: activeFood.id,
      overallFit: profile.overallFit,
      safetyStatus: profile.safety.status,
      researcherNote: `Saved from Context Ribbon at pH ${foodSimParams.ph.toFixed(1)}, ${foodSimParams.tempC}°C, ${foodSimParams.shelfDays}d.`,
    });

    addRunLog({
      durationMs: 240,
      strainId: activeStrain.id,
      strainName: activeStrain.name,
      foodMatrixId: activeFood.id,
      actionType: 'PIPELINE_RUN',
      resultSummary: `Saved project "${finalName}" (Overall Fit ${profile.overallFit}%, ${profile.safety.status})`,
      overallFit: profile.overallFit,
      safetyStatus: profile.safety.status,
    });

    setProjectName('');
    setSavePromptOpen(false);
    setSaveToast('Run & project saved');
    window.setTimeout(() => setSaveToast(null), 2600);
  };

  return (
    <div className="print-hide mx-auto max-w-[1440px] px-3 sm:px-5 mt-3">
      <div className="glass-panel px-4 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Summary + Mobile Drawer Toggle */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                profile.safety.status === 'SAFE'
                  ? 'bg-emerald-50 text-accent-safe border border-emerald-200'
                  : 'bg-red-50 text-accent-flag border border-red-200'
              }`}
            >
              {profile.safety.status === 'SAFE' ? (
                <ShieldCheck className="h-3.5 w-3.5" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5" />
              )}
              {profile.safety.status}
            </span>

            <span className="rounded-full bg-indigo-50 border border-indigo-200/80 px-2.5 py-1 text-xs font-mono font-semibold text-accent-primary">
              Fit {profile.overallFit}/100
            </span>

            <span className="md:hidden text-xs font-semibold text-text-primary truncate max-w-[180px]">
              {activeStrain.name}
            </span>

            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              className="md:hidden inline-flex items-center gap-1 rounded-full bg-white/80 border border-indigo-200 px-2.5 py-1 text-xs font-semibold text-text-secondary"
            >
              <span>Context</span>
              {drawerOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {/* Synchronized Selectors (Desktop inline, Mobile drawer) */}
          <div
            className={`${
              drawerOpen ? 'flex' : 'hidden md:flex'
            } w-full md:w-auto flex-col md:flex-row items-stretch md:items-center gap-2.5`}
          >
            <label className="flex items-center gap-2 text-xs text-text-secondary">
              <span className="font-semibold shrink-0">Strain:</span>
              <select
                aria-label="Active probiotic strain"
                value={activeStrain.id}
                onChange={(e) => setActiveStrain(e.target.value)}
                className="rounded-xl border border-indigo-200 bg-white/95 px-2.5 py-1.5 text-xs font-medium text-text-primary max-w-[260px]"
              >
                {allStrains.map((strain) => (
                  <option key={strain.id} value={strain.id}>
                    {strain.name}
                    {strain.isSyntheticDemo ? ' (Synthetic demo strain)' : ''}
                    {strain.isCustomSequence ? ' (Simulated custom)' : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs text-text-secondary">
              <span className="font-semibold shrink-0">Matrix:</span>
              <select
                aria-label="Active food matrix"
                value={activeFood.id}
                onChange={(e) => setActiveFood(e.target.value as typeof activeFood.id)}
                className="rounded-xl border border-indigo-200 bg-white/95 px-2.5 py-1.5 text-xs font-medium text-text-primary"
              >
                {FOOD_MATRICES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (pH {m.defaultPh})
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setSavePromptOpen((v) => !v)}
              className="iridescent-cta inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log &amp; Save Run</span>
            </button>
          </div>
        </div>

        {saveToast && (
          <div className="mt-2 text-xs font-semibold text-accent-safe">
            ✓ {saveToast}
          </div>
        )}

        {savePromptOpen && (
          <form
            onSubmit={handleSaveRun}
            className="mt-3 pt-3 border-t border-indigo-100 flex flex-wrap items-center gap-2"
          >
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder={`Project name (default: ${activeStrain.name.split(' ').slice(0, 2).join(' ')} — ${activeFood.name})`}
              className="flex-1 min-w-[220px] rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs text-text-primary"
            />
            <button
              type="submit"
              className="rounded-xl bg-accent-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:brightness-105"
            >
              Save Project &amp; Log
            </button>
            <button
              type="button"
              onClick={() => setSavePromptOpen(false)}
              className="rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-text-secondary"
            >
              Cancel
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
