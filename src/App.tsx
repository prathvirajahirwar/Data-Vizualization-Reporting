/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { ExplorerView } from './components/ExplorerView';
import { HeaderBar } from './components/HeaderBar';
import { ReportView } from './components/ReportView';
import { Sidebar } from './components/Sidebar';
import { DEFAULT_HR_DATASET } from './data/hrDataset';
import { ActiveView, DashboardFilters, EmployeeRecord, StudentProfile } from './types/hr';
import { generateHRReportDocxBlob } from './utils/docxReportGenerator';
import {
  computeDepartmentStats,
  computeMonthlyTrend,
  computeOvertimeByRoleStats,
  computeRecommendations,
  computeSalaryBandStats,
  computeSatisfactionComparison,
  computeSummaryKPIs,
  computeTenureBandStats,
  filterEmployees,
} from './utils/hrAnalytics';

const INITIAL_FILTERS: DashboardFilters = {
  department: 'All',
  gender: 'All',
  overtime: 'All',
  tenureBand: 'All',
};

const STUDENT_PROFILE: StudentProfile = {
  studentName: 'Prithviraj Ahirwar',
  university: 'Sagar Institute of Science and Technology',
  degreeProgram: 'B.Tech — Data & HR Analytics',
  internId: '',
  cohortTitle: 'Week 3 Task — Data Visualization & Reporting',
  githubUrl: '',
  submissionDate: '2026-12-18',
};

function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [dataset, setDataset] = useState<EmployeeRecord[]>(DEFAULT_HR_DATASET);
  const [isCustomDataset, setIsCustomDataset] = useState(false);
  const [filters, setFilters] = useState<DashboardFilters>(INITIAL_FILTERS);

  const [exportingDocx, setExportingDocx] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeView]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const filteredEmployees = useMemo(
    () => filterEmployees(dataset, filters),
    [dataset, filters]
  );

  const kpis = useMemo(() => computeSummaryKPIs(filteredEmployees), [filteredEmployees]);
  const deptStats = useMemo(() => computeDepartmentStats(filteredEmployees), [filteredEmployees]);
  const overtimeRoleStats = useMemo(
    () => computeOvertimeByRoleStats(filteredEmployees),
    [filteredEmployees]
  );
  const monthlyTrend = useMemo(() => computeMonthlyTrend(filteredEmployees), [filteredEmployees]);
  const salaryStats = useMemo(
    () => computeSalaryBandStats(filteredEmployees),
    [filteredEmployees]
  );
  const tenureStats = useMemo(
    () => computeTenureBandStats(filteredEmployees),
    [filteredEmployees]
  );
  const satisfactionStats = useMemo(
    () => computeSatisfactionComparison(filteredEmployees),
    [filteredEmployees]
  );
  const recommendations = useMemo(
    () => computeRecommendations(kpis, deptStats, salaryStats, tenureStats),
    [kpis, deptStats, salaryStats, tenureStats]
  );

  const activeFilterSummary = useMemo(() => {
    const parts: string[] = [];
    if (filters.department !== 'All') parts.push(filters.department);
    if (filters.gender !== 'All') parts.push(filters.gender);
    if (filters.overtime !== 'All') {
      parts.push(filters.overtime === 'Yes' ? 'Overtime Only' : 'Standard Hours');
    }
    if (filters.tenureBand !== 'All') parts.push(`Tenure ${filters.tenureBand}`);
    return parts.length > 0 ? parts.join(' · ') : 'Full Workforce';
  }, [filters]);

  const handleExportDocx = async () => {
    setExportingDocx(true);
    try {
      const blob = await generateHRReportDocxBlob({
        profile: STUDENT_PROFILE,
        kpis,
        deptStats,
        overtimeRoleStats,
        monthlyTrend,
        salaryStats,
        tenureStats,
        satisfactionStats,
        recommendations,
        activeFilterSummary,
      });
      triggerFileDownload(blob, 'Week3_HR_Analytics_Report_Prithviraj_Ahirwar.docx');
      showToast('Word report (.docx) generated and downloaded.');
    } catch {
      showToast('Unable to generate the Word document. Please try again.');
    } finally {
      setExportingDocx(false);
    }
  };

  const handleDownloadCsv = (csvText: string, filename: string) => {
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    triggerFileDownload(blob, filename);
    showToast(`Exported ${filename}.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        studentProfile={STUDENT_PROFILE}
        datasetCount={dataset.length}
        isCustomDataset={isCustomDataset}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64 flex min-h-screen flex-col">
        <HeaderBar
          activeView={activeView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onExportDocx={handleExportDocx}
          exportingDocx={exportingDocx}
        />

        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="no-print fixed bottom-5 right-5 z-40 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-medium text-white shadow-lg"
          >
            {toastMessage}
          </div>
        )}

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8 max-w-7xl w-full mx-auto">
          {activeView === 'dashboard' && (
            <DashboardView
              filters={filters}
              onChangeFilters={setFilters}
              onResetFilters={() => setFilters(INITIAL_FILTERS)}
              totalDatasetCount={dataset.length}
              kpis={kpis}
              deptStats={deptStats}
              overtimeRoleStats={overtimeRoleStats}
              monthlyTrend={monthlyTrend}
              salaryStats={salaryStats}
              tenureStats={tenureStats}
              satisfactionStats={satisfactionStats}
              onNavigateReport={() => setActiveView('report')}
            />
          )}

          {activeView === 'report' && (
            <ReportView
              profile={STUDENT_PROFILE}
              kpis={kpis}
              deptStats={deptStats}
              overtimeRoleStats={overtimeRoleStats}
              monthlyTrend={monthlyTrend}
              salaryStats={salaryStats}
              tenureStats={tenureStats}
              satisfactionStats={satisfactionStats}
              recommendations={recommendations}
              activeFilterSummary={activeFilterSummary}
              onExportDocx={handleExportDocx}
              exportingDocx={exportingDocx}
            />
          )}

          {activeView === 'explorer' && (
            <ExplorerView
              employees={dataset}
              isCustomDataset={isCustomDataset}
              onLoadCustomDataset={(records) => {
                setDataset(records);
                setIsCustomDataset(true);
                setFilters(INITIAL_FILTERS);
              }}
              onResetDefaultDataset={() => {
                setDataset(DEFAULT_HR_DATASET);
                setIsCustomDataset(false);
                setFilters(INITIAL_FILTERS);
              }}
              onDownloadCsv={handleDownloadCsv}
            />
          )}
        </main>
      </div>
    </div>
  );
}
