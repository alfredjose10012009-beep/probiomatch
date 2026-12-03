# ProBioMatch — In-Silico Probiotic–Host Interaction & Functional Food Pre-Screening Prototype

ProBioMatch is a purely front-end **React + TypeScript + Tailwind CSS** decision-support application aligned conceptually with **FAO/WHO (2002)** and **ISAPP** probiotic evaluation frameworks.

> **Disclaimer:** Illustrative demo data only — there is no backend server and no live API calls to NCBI, UniProt, CARD, or VFDB. All accession lookups, FASTA ORF scans, BLAST alignments, and live-sync status indicators are deterministic client-side simulations. Not medical advice / no clinical or therapeutic health claims.

## Quick Start

```bash
npm install
npm run dev
npm test
npm run build
```

## Project Architecture

- **`src/data/`** — Edit curated reference strains (`strains.ts`), food matrices (`foodMatrices.ts`), hero DNA locus cards (`heroLoci.ts`), mock accession records (`accessions.ts`), seeded BLAST hits (`blastHits.ts`), and illustrative persona reviews (`reviews.ts`).
- **`src/lib/scoring/`** — Pure, unit-testable mathematical models:
  - `suitability.ts`: Weighted Overall Fit formula, FLAGGED safety cap (`15/100`), and largest-remainder integer weight rebalancer (always summing to `100`).
  - `survivalModel.ts`: First-order `Log10 CFU/mL` decay curve (`N0 = 9.2`), buffering modifier (`0.15 * bufferingCapacity`), and Compatible/Borderline/Unlikely classification.
  - `gutTransit.ts`: Sequential 3-phase gastric/bile transit model, colonic SCFA concentrations, TEER barrier integrity, and mucin-binding curve.
  - `safetyEngine.ts`: CARD/VFDB watch-list evaluator, 5-drug antibiotic susceptibility matrix (including intrinsic lactobacilli & yeast rules), and dynamic wet-lab checklist.
  - `fastaParser.ts`: Client-side FASTA/accession validator and deterministic FNV-1a hash scanner.
  - `scoring.test.ts`: Vitest unit test suite covering all scoring modules and edge cases.
- **`src/store/useBioStore.ts`** — Zustand state persisted to `localStorage` (`probiomatch_state_v1`) with `try/catch` guards.

## Implementation Assumptions

- **Mock Auth Salted Hashing:** `AuthModal.tsx` uses Web Crypto `SHA-256` with a random 16-byte hex salt when `crypto.subtle` is available (and falls back to a deterministic local hash only on non-HTTPS non-localhost origins). As stated in the modal banner, this is demo-only local storage persistence, not production authentication.
- **Portable Node / Print Layout:** Printable A4 evaluation reports render fixed-size inline SVG charts (`width={380} height={210}`) inside `ReportTab.tsx` alongside `@media print` CSS rules in `src/index.css` so print/PDF exports render reliably across browsers without responsive resize collapse.
- **S. boulardii Eukaryotic Handling:** Bacterial-only markers (`SpaCBA Pili`, `bsh Gene`, `atpD Locus`) are marked `applicable: false` and displayed with `"Not applicable (Eukaryotic yeast)"` badges, while highlighting `18S rRNA / ITS`, mannan binding, and `37°C` thermotolerance.
