import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { CommandDock } from './components/layout/CommandDock';
import { ContextRibbon } from './components/layout/ContextRibbon';
import { FluidCanvas } from './components/layout/FluidCanvas';
import { LandingPage } from './pages/LandingPage';
import { BlastMinerTab } from './pages/workspace/BlastMinerTab';
import { CellProteinTab } from './pages/workspace/CellProteinTab';
import { CompareRankTab } from './pages/workspace/CompareRankTab';
import { FoodMatrixTab } from './pages/workspace/FoodMatrixTab';
import { GutKineticsTab } from './pages/workspace/GutKineticsTab';
import { OverviewTab } from './pages/workspace/OverviewTab';
import { ReportTab } from './pages/workspace/ReportTab';
import { SafetyAuditTab } from './pages/workspace/SafetyAuditTab';
import { SettingsTab } from './pages/workspace/SettingsTab';
import { StrainFastaTab } from './pages/workspace/StrainFastaTab';
import { TimeLogTab } from './pages/workspace/TimeLogTab';
import { useBioStore } from './store/useBioStore';

function ProtectedWorkspaceLayout() {
  const user = useBioStore((s) => s.user);
  if (!user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="relative z-10 min-h-screen pb-14">
      <CommandDock />
      <ContextRibbon />
      <main className="mx-auto max-w-[1440px] px-3 sm:px-5 pt-5">
        <Outlet />
      </main>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <FluidCanvas />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<ProtectedWorkspaceLayout />}>
          <Route index element={<Navigate to="/app/overview" replace />} />
          <Route path="overview" element={<OverviewTab />} />
          <Route path="strain-fasta" element={<StrainFastaTab />} />
          <Route path="cell-protein" element={<CellProteinTab />} />
          <Route path="blast" element={<BlastMinerTab />} />
          <Route path="gut-kinetics" element={<GutKineticsTab />} />
          <Route path="food-matrix" element={<FoodMatrixTab />} />
          <Route path="safety" element={<SafetyAuditTab />} />
          <Route path="compare" element={<CompareRankTab />} />
          <Route path="report" element={<ReportTab />} />
          <Route path="time-log" element={<TimeLogTab />} />
          <Route path="settings" element={<SettingsTab />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
