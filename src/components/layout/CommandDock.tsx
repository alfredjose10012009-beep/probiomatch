import { useState } from 'react';
import {
  Activity,
  BarChart3,
  Clock,
  Cpu,
  Dna,
  FileText,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useBioStore } from '../../store/useBioStore';

interface DockItem {
  to: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PIPELINE_ITEMS: DockItem[] = [
  { to: '/app/overview', label: '01 Overview', shortLabel: '01 Overview', icon: LayoutDashboard },
  { to: '/app/strain-fasta', label: '02 Strain & FASTA', shortLabel: '02 FASTA', icon: Dna },
  { to: '/app/cell-protein', label: '03 3D Cell & Protein', shortLabel: '03 3D Cell', icon: Cpu },
  { to: '/app/blast', label: '04 BLAST & Homology', shortLabel: '04 BLAST', icon: Search },
  { to: '/app/gut-kinetics', label: '05 Host-Gut Kinetics', shortLabel: '05 Gut', icon: Activity },
  { to: '/app/food-matrix', label: '06 Food Matrix pH', shortLabel: '06 Food pH', icon: FlaskConical },
  { to: '/app/safety', label: '07 Safety Audit', shortLabel: '07 Safety', icon: ShieldCheck },
  { to: '/app/compare', label: '08 Compare & Rank', shortLabel: '08 Compare', icon: BarChart3 },
];

const GOVERNANCE_ITEMS: DockItem[] = [
  { to: '/app/report', label: '09 Report', shortLabel: '09 Report', icon: FileText },
  { to: '/app/time-log', label: 'Time Log', shortLabel: 'Time Log', icon: Clock },
  { to: '/app/settings', label: 'Settings', shortLabel: 'Settings', icon: SettingsIcon },
];

export function CommandDock() {
  const navigate = useNavigate();
  const logout = useBioStore((s) => s.logout);
  const [moreOpen, setMoreOpen] = useState(false);

  const handleLogout = () => {
    setMoreOpen(false);
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold transition-all ${
      isActive
        ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-sm'
        : 'text-text-secondary hover:bg-indigo-50/90 hover:text-text-primary'
    }`;

  return (
    <header className="print-hide sticky top-3 z-40 mx-auto max-w-[1440px] px-3 sm:px-5">
      <nav
        aria-label="Workspace command dock"
        className="glass-pill px-3 py-2 flex items-center justify-between gap-2 relative"
      >
        <div className="flex items-center gap-2 shrink-0 pr-1">
          <span className="h-7 w-7 rounded-full bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center shadow-sm">
            <Dna className="h-3.5 w-3.5" />
          </span>
          <span className="hidden sm:inline text-xs font-bold tracking-wider text-text-primary">
            PROBIOMATCH
          </span>
        </div>

        {/* Horizontally scrollable rail below 1200px, single unified dock >= 1200px */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-1 min-w-0">
          <div className="flex items-center gap-1">
            {PIPELINE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} className={navLinkClass}>
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden min-[1200px]:inline">{item.label}</span>
                  <span className="min-[1200px]:hidden">{item.shortLabel}</span>
                </NavLink>
              );
            })}
          </div>

          <div
            aria-hidden="true"
            className="hidden min-[1200px]:block h-5 w-px bg-indigo-200/90 mx-1.5 shrink-0"
          />

          <div className="hidden min-[1200px]:flex items-center gap-1 shrink-0">
            {GOVERNANCE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} className={navLinkClass}>
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold text-accent-flag hover:bg-red-50 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Compact More overflow popover for viewports < 1200px */}
        <div className="min-[1200px]:hidden relative shrink-0">
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            aria-label="More workspace navigation"
            className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200/80 px-3 py-1.5 text-xs font-semibold text-accent-primary"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
            <span>More</span>
          </button>

          {moreOpen && (
            <div className="absolute right-0 mt-2 w-48 glass-panel p-2 bg-white/95 shadow-xl z-50 flex flex-col gap-1">
              {GOVERNANCE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMoreOpen(false)}
                    className={navLinkClass}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
              <div className="h-px bg-indigo-100 my-1" />
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-accent-flag hover:bg-red-50 text-left"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
