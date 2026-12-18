import { BarChart3, FileText, Table2, X } from 'lucide-react';
import { ActiveView, StudentProfile } from '../types/hr';

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  studentProfile: StudentProfile;
  datasetCount: number;
  isCustomDataset: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: ActiveView; label: string; description: string; icon: typeof BarChart3 }[] = [
  {
    id: 'dashboard',
    label: 'Executive Dashboard',
    description: 'KPIs & 5 interactive charts',
    icon: BarChart3,
  },
  {
    id: 'report',
    label: 'Analytical Report',
    description: 'Rationale, insights & actions',
    icon: FileText,
  },
  {
    id: 'explorer',
    label: 'Workforce Explorer',
    description: 'Employee table & CSV import',
    icon: Table2,
  },
];

export function Sidebar({
  activeView,
  onSelectView,
  studentProfile,
  datasetCount,
  isCustomDataset,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleNavClick = (view: ActiveView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200">
        <div>
          <span className="block font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            PeoplePulse HR
          </span>
          <span className="mt-0.5 block text-xs text-slate-500">
            Week 3 · Visualization &amp; Reporting
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Primary workspace navigation" className="flex-1 px-3 py-5 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-start gap-3 rounded-lg px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                isActive
                  ? 'bg-blue-50 text-blue-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  isActive ? 'text-blue-700' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span
                  className={`block text-sm leading-tight whitespace-nowrap ${
                    isActive ? 'font-semibold text-blue-900' : 'font-medium text-slate-800'
                  }`}
                >
                  {item.label}
                </span>
                <span className="mt-0.5 block text-xs text-slate-500 truncate">
                  {item.description}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* Quiet Student Author & Dataset Footer */}
      <div className="border-t border-slate-200 px-6 py-4 text-xs text-slate-500 space-y-2">
        <div>
          <p className="font-medium text-slate-800 truncate">
            {studentProfile.studentName || 'Student Analyst'}
          </p>
          <p className="truncate text-slate-500">{studentProfile.university}</p>
        </div>
        <div className="flex items-center gap-1.5 text-slate-500 tabular-nums">
          <span>{datasetCount} records</span>
          <span aria-hidden="true">·</span>
          <span>{isCustomDataset ? 'Custom CSV' : 'HR Benchmark'}</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw]">{navContent}</div>
        </div>
      )}
    </>
  );
}
