import { useEffect, useState } from 'react';
import { Cpu, Layers } from 'lucide-react';
import { ASSET_URLS } from '../../assets';
import { getStrainById } from '../../data/strains';
import { useBioStore } from '../../store/useBioStore';
import { GlassCard } from '../../components/common/GlassCard';
import { SafeImage } from '../../components/common/SafeImage';
import { CellInspector3D } from '../../components/three/CellInspector3D';

export function CellProteinTab() {
  const { activeStrainId, customStrains } = useBioStore();
  const strain = getStrainById(activeStrainId, customStrains);
  const [selectedLocusId, setSelectedLocusId] = useState(strain.loci[0]?.id ?? '');

  useEffect(() => {
    if (!strain.loci.some((l) => l.id === selectedLocusId)) {
      setSelectedLocusId(strain.loci[0]?.id ?? '');
    }
  }, [strain, selectedLocusId]);

  const activeLocus = strain.loci.find((l) => l.id === selectedLocusId) ?? strain.loci[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <GlassCard className="lg:col-span-7 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Cpu className="h-4 w-4 text-accent-primary" />
              03 3D Cell, DNA &amp; Protein Inspector
            </h1>
            <p className="text-xs text-text-muted">
              Click any genomic HUD pin on {strain.name} to inspect molecular domain telemetry.
            </p>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-mono font-semibold text-accent-primary border border-indigo-200/70">
            {strain.accession}
          </span>
        </div>

        <CellInspector3D
          strain={strain}
          selectedLocusId={activeLocus?.id ?? ''}
          onSelectLocus={setSelectedLocusId}
        />

        <div className="flex flex-wrap gap-2">
          {strain.loci.map((locus) => (
            <button
              key={locus.id}
              type="button"
              onClick={() => setSelectedLocusId(locus.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold border transition ${
                locus.id === activeLocus?.id
                  ? 'bg-accent-primary text-white border-accent-primary'
                  : 'bg-white/90 text-text-secondary border-indigo-200 hover:border-indigo-400'
              }`}
            >
              {locus.label}
            </button>
          ))}
        </div>
      </GlassCard>

      {/* Molecular & Domain Telemetry Card */}
      <GlassCard className="lg:col-span-5 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
            <Layers className="h-4 w-4 text-accent-primary" />
            Molecular &amp; Domain Telemetry
          </h2>
          {activeLocus && !activeLocus.applicable && (
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-accent-warn border border-amber-200">
              Not applicable (Eukaryotic yeast)
            </span>
          )}
        </div>

        {activeLocus && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-white/90 border border-indigo-100 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-text-primary">{activeLocus.label}</span>
                <span className="text-xs font-mono font-semibold text-accent-primary">
                  {activeLocus.identityPct !== null ? `${activeLocus.identityPct}% Identity` : activeLocus.category}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-text-secondary leading-relaxed">
                {activeLocus.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-white/90 border border-indigo-100 p-3">
                <span className="text-[11px] text-text-muted block">Coordinates</span>
                <span className="font-mono font-semibold text-text-primary">
                  {activeLocus.coordinates}
                </span>
              </div>
              <div className="rounded-xl bg-white/90 border border-indigo-100 p-3">
                <span className="text-[11px] text-text-muted block">Amino-Acid Length</span>
                <span className="font-mono font-semibold text-text-primary">
                  {activeLocus.aminoAcidLength !== null ? `${activeLocus.aminoAcidLength} aa` : 'Non-coding / N/A'}
                </span>
              </div>
              <div className="rounded-xl bg-white/90 border border-indigo-100 p-3">
                <span className="text-[11px] text-text-muted block">Hydrophobicity Index</span>
                <span className="font-mono font-semibold text-text-primary">
                  {activeLocus.hydrophobicityIndex !== null ? activeLocus.hydrophobicityIndex : 'N/A'}
                </span>
              </div>
              <div className="rounded-xl bg-white/90 border border-indigo-100 p-3">
                <span className="text-[11px] text-text-muted block">Category</span>
                <span className="font-semibold text-accent-primary">{activeLocus.category}</span>
              </div>
            </div>

            <div className="rounded-xl bg-white/90 border border-indigo-100 p-3 text-xs">
              <span className="text-[11px] text-text-muted block mb-1">Active-Site / Functional Residues</span>
              <span className="font-mono text-text-primary">{activeLocus.activeSiteResidues}</span>
            </div>

            {activeLocus.templateStructure && (
              <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-text-primary">
                    Reference Template Structure: PDB {activeLocus.templateStructure.pdbId}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-accent-warn border border-amber-200">
                    Verify before use
                  </span>
                </div>
                <div className="h-36 rounded-xl overflow-hidden bg-white border border-indigo-100">
                  <SafeImage
                    src={ASSET_URLS[activeLocus.templateStructure.imageKey]}
                    alt={`Reference template structure PDB ${activeLocus.templateStructure.pdbId}`}
                    className="w-full h-full object-contain p-2"
                    fallbackLabel={`PDB ${activeLocus.templateStructure.pdbId} Template`}
                  />
                </div>
                <p className="text-[11px] text-text-secondary">
                  {activeLocus.templateStructure.note}
                </p>
              </div>
            )}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
