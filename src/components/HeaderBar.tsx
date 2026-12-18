import { Download, Menu } from 'lucide-react';
import { ActiveView } from '../types/hr';

interface HeaderBarProps {
  activeView: ActiveView;
  onOpenMobileMenu: () => void;
  onExportDocx: () => void;
  exportingDocx: boolean;
}

const VIEW_TITLES: Record<ActiveView, string> = {
  dashboard: 'Executive Dashboard',
  report: 'Analytical Report',
  explorer: 'Workforce Explorer',
};

export function HeaderBar({
  activeView,
  onOpenMobileMenu,
  onExportDocx,
  exportingDocx,
}: HeaderBarProps) {
  return (
    <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden rounded-md p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden sm:inline text-slate-500 whitespace-nowrap shrink-0">
            HR Analytics Week 3
          </span>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-slate-900 truncate">
            {VIEW_TITLES[activeView]}
          </span>
        </nav>
      </div>

      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onExportDocx}
          disabled={exportingDocx}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          {exportingDocx ? (
            <span>Generating...</span>
          ) : (
            <>
              <span className="sm:hidden">Export .docx</span>
              <span className="hidden sm:inline">Export Word Report</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
