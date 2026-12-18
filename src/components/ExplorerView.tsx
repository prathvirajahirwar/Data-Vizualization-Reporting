import { ChangeEvent, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Download, RotateCcw, Search, Upload } from 'lucide-react';
import { EmployeeRecord } from '../types/hr';
import { exportEmployeesToCSV, parseEmployeeCSV } from '../utils/hrAnalytics';

interface ExplorerViewProps {
  employees: EmployeeRecord[];
  isCustomDataset: boolean;
  onLoadCustomDataset: (records: EmployeeRecord[]) => void;
  onResetDefaultDataset: () => void;
  onDownloadCsv: (csvText: string, filename: string) => void;
}

type SortKey = 'id' | 'name' | 'department' | 'monthlyIncome' | 'yearsAtCompany' | 'jobSatisfaction';

const PAGE_SIZE = 15;

export function ExplorerView({
  employees,
  isCustomDataset,
  onLoadCustomDataset,
  onResetDefaultDataset,
  onDownloadCsv,
}: ExplorerViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Attrited'>('All');
  const [sortKey, setSortKey] = useState<SortKey>('id');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [uploadFeedback, setUploadFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = employees.filter((emp) => {
      if (statusFilter === 'Active' && emp.attrition) return false;
      if (statusFilter === 'Attrited' && !emp.attrition) return false;
      if (!q) return true;
      return (
        emp.id.toLowerCase().includes(q) ||
        emp.name.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q) ||
        emp.jobRole.toLowerCase().includes(q)
      );
    });

    const sorted = [...list].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return sortDir === 'asc'
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });

    return sorted;
  }, [employees, query, statusFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleRows = filteredAndSorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'monthlyIncome' || key === 'yearsAtCompany' ? 'desc' : 'asc');
    }
    setPage(1);
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const { records, error } = parseEmployeeCSV(text);
      if (error) {
        setUploadFeedback({ type: 'error', message: error });
      } else {
        onLoadCustomDataset(records);
        setPage(1);
        setUploadFeedback({
          type: 'success',
          message: `Loaded ${records.length} employee records from ${file.name}. All dashboard charts and reports have updated.`,
        });
      }
    } catch {
      setUploadFeedback({
        type: 'error',
        message: 'Could not read the selected file. Please upload a valid UTF-8 .csv file.',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & CSV Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Workforce Explorer</h1>
          <p className="mt-1 text-sm text-slate-600">
            Inspect underlying employee records, export cleaned data for your GitHub repository, or
            upload your own Week 1–2 HR CSV dataset.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="sr-only"
            id="upload-hr-csv"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Upload className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>Upload HR CSV</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onDownloadCsv(exportEmployeesToCSV(filteredAndSorted), 'peoplepulse_hr_dataset.csv')
            }
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          {isCustomDataset && (
            <button
              type="button"
              onClick={() => {
                onResetDefaultDataset();
                setUploadFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-blue-800 hover:bg-blue-100 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Restore Benchmark Data</span>
            </button>
          )}
        </div>
      </div>

      {/* Upload Feedback Alert */}
      {uploadFeedback && (
        <div
          role={uploadFeedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-lg border px-4 py-3 text-sm ${
            uploadFeedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-teal-200 bg-teal-50 text-teal-900'
          }`}
        >
          {uploadFeedback.message}
        </div>
      )}

      {/* Search & Status Toolbar */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="explorer-search" className="sr-only">
              Search employees by name, ID, role, or department
            </label>
            <input
              id="explorer-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, ID, job role, or department..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div
              role="group"
              aria-label="Filter by employment status"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {(['All', 'Active', 'Attrited'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => {
                    setStatusFilter(status);
                    setPage(1);
                  }}
                  aria-pressed={statusFilter === status}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    statusFilter === status
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <span className="text-xs text-slate-500 tabular-nums" data-testid="explorer-row-count">
              {filteredAndSorted.length} matching records
            </span>
          </div>
        </div>

        {/* High-Density Data Table */}
        {filteredAndSorted.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-900">No matching employee records</p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing your search term or switching back to All employment statuses.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('All');
              }}
              className="mt-4 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('id')}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900"
                    >
                      <span>ID</span>
                      {renderSortIcon('id')}
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('name')}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900"
                    >
                      <span>Employee</span>
                      {renderSortIcon('name')}
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('department')}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900"
                    >
                      <span>Department &amp; Role</span>
                      {renderSortIcon('department')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('monthlyIncome')}
                      className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900"
                    >
                      <span>Monthly Pay</span>
                      {renderSortIcon('monthlyIncome')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('yearsAtCompany')}
                      className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900"
                    >
                      <span>Tenure</span>
                      {renderSortIcon('yearsAtCompany')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-center font-semibold whitespace-nowrap">Overtime</th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('jobSatisfaction')}
                      className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900"
                    >
                      <span>Satisfaction</span>
                      {renderSortIcon('jobSatisfaction')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleRows.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-2.5 font-mono text-xs text-slate-500 whitespace-nowrap">
                      {emp.id}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span className="font-medium text-slate-900">{emp.name}</span>
                      <span className="ml-2 text-xs text-slate-400">
                        {emp.age} · {emp.education}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span className="text-slate-800">{emp.jobRole}</span>
                      <span className="block text-xs text-slate-500">{emp.department}</span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-800 whitespace-nowrap">
                      ${emp.monthlyIncome.toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {emp.yearsAtCompany.toFixed(1)} yrs
                    </td>
                    <td className="px-4 py-2.5 text-center text-xs whitespace-nowrap">
                      <span
                        className={emp.overtime ? 'font-semibold text-amber-700' : 'text-slate-500'}
                      >
                        {emp.overtime ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {emp.jobSatisfaction} / 4
                    </td>
                    <td className="px-4 py-2.5 text-right text-xs font-semibold whitespace-nowrap">
                      <span className={emp.attrition ? 'text-red-700' : 'text-teal-700'}>
                        {emp.attrition ? `Attrited (${emp.exitMonth})` : 'Active'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {filteredAndSorted.length > PAGE_SIZE && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
            <span className="tabular-nums">
              Page {safePage} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
