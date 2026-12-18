import { useState } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RotateCcw } from 'lucide-react';
import {
  BandAttritionStat,
  DashboardFilters,
  Department,
  DepartmentStat,
  Gender,
  MonthlyTrendPoint,
  OvertimeRoleStat,
  SatisfactionComparisonStat,
  SummaryKPIs,
  TenureBand,
} from '../types/hr';
import { DEPARTMENTS, TENURE_BANDS } from '../utils/hrAnalytics';

interface DashboardViewProps {
  filters: DashboardFilters;
  onChangeFilters: (next: DashboardFilters) => void;
  onResetFilters: () => void;
  totalDatasetCount: number;
  kpis: SummaryKPIs;
  deptStats: DepartmentStat[];
  overtimeRoleStats: OvertimeRoleStat[];
  monthlyTrend: MonthlyTrendPoint[];
  salaryStats: BandAttritionStat[];
  tenureStats: BandAttritionStat[];
  satisfactionStats: SatisfactionComparisonStat[];
  onNavigateReport: () => void;
}

const COLORS = {
  cobalt: '#1D4ED8',
  cobaltLight: '#93C5FD',
  crimson: '#DC2626',
  teal: '#0F766E',
  amber: '#D97706',
  slateMuted: '#64748B',
  grid: '#E2E8F0',
};

export function DashboardView({
  filters,
  onChangeFilters,
  onResetFilters,
  totalDatasetCount,
  kpis,
  deptStats,
  overtimeRoleStats,
  monthlyTrend,
  salaryStats,
  tenureStats,
  satisfactionStats,
  onNavigateReport,
}: DashboardViewProps) {
  const [bandView, setBandView] = useState<'salary' | 'tenure'>('salary');

  const hasActiveFilter =
    filters.department !== 'All' ||
    filters.gender !== 'All' ||
    filters.overtime !== 'All' ||
    filters.tenureBand !== 'All';

  const topDept = [...deptStats].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const peakMonth = [...monthlyTrend].sort((a, b) => b.exits - a.exits)[0];
  const activeBandData = bandView === 'salary' ? salaryStats : tenureStats;
  const highestBand = [...activeBandData].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const topRoleOt = overtimeRoleStats[0];

  return (
    <div className="space-y-8">
      {/* Page Title & Context */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Workforce Attrition &amp; Retention Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Interactive HR data storytelling covering headcount, overtime burnout risk, seasonal
            turnover patterns, pay bands, and employee satisfaction drivers.
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigateReport}
          className="self-start sm:self-auto text-sm font-medium text-blue-700 hover:text-blue-900 underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          Read full analytical report
        </button>
      </div>

      {/* Filter Toolbar */}
      <section
        aria-label="Dashboard filters"
        className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Department Filter */}
          <div>
            <label
              htmlFor="filter-department"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              Department
            </label>
            <select
              id="filter-department"
              value={filters.department}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  department: e.target.value as Department | 'All',
                })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* Gender Filter */}
          <div>
            <label
              htmlFor="filter-gender"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              Gender
            </label>
            <select
              id="filter-gender"
              value={filters.gender}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  gender: e.target.value as Gender | 'All',
                })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="All">All Genders</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-Binary">Non-Binary</option>
            </select>
          </div>

          {/* Tenure Band Filter */}
          <div>
            <label
              htmlFor="filter-tenure"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              Tenure Band
            </label>
            <select
              id="filter-tenure"
              value={filters.tenureBand}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  tenureBand: e.target.value as TenureBand | 'All',
                })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="All">All Tenure Bands</option>
              {TENURE_BANDS.map((band) => (
                <option key={band} value={band}>
                  {band}
                </option>
              ))}
            </select>
          </div>

          {/* Overtime Segmented Filter */}
          <div>
            <span className="block text-xs font-medium text-slate-600 mb-1.5">
              Overtime Schedule
            </span>
            <div
              role="group"
              aria-label="Filter by overtime status"
              className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1"
            >
              {(['All', 'Yes', 'No'] as const).map((option) => {
                const label =
                  option === 'All' ? 'All' : option === 'Yes' ? 'Overtime' : 'Standard';
                const active = filters.overtime === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onChangeFilters({ ...filters, overtime: option })}
                    aria-pressed={active}
                    className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2 tabular-nums">
            <span className="font-medium text-slate-700" data-testid="filtered-sample-count">
              Showing {kpis.totalEmployees} of {totalDatasetCount} employees
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {hasActiveFilter ? 'Filtered segment view' : 'Complete organization sample'}
            </span>
          </div>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </section>

      {/* Empty Filter State */}
      {kpis.totalEmployees === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            No employee records match these filters
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            Try broadening your department, gender, overtime, or tenure selection to inspect
            workforce metrics.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </section>
      ) : (
        <>
          {/* 4-Column Executive KPI Strip (Single Elevation, Hairline Dividers) */}
          <section
            aria-label="Key HR performance indicators"
            className="grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
          >
            <div className="p-5 sm:p-6">
              <p className="text-xs font-medium text-slate-500">Total Workforce</p>
              <p
                className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums"
                data-testid="kpi-total"
              >
                {kpis.totalEmployees}
              </p>
              <p className="mt-2 text-xs text-slate-600 tabular-nums">
                {kpis.activeEmployees} active · {kpis.attritedEmployees} departed
              </p>
            </div>

            <div className="p-5 sm:p-6 sm:border-l lg:border-l-0 border-slate-200">
              <p className="text-xs font-medium text-slate-500">Voluntary Attrition Rate</p>
              <p
                className={`mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums ${
                  kpis.attritionRate >= 20
                    ? 'text-red-600'
                    : kpis.attritionRate >= 15
                      ? 'text-amber-600'
                      : 'text-teal-700'
                }`}
                data-testid="kpi-attrition-rate"
              >
                {kpis.attritionRate.toFixed(1)}%
              </p>
              <p className="mt-2 text-xs text-slate-600">
                {kpis.attritionRate >= 20
                  ? 'Elevated risk — above 15% HR target'
                  : kpis.attritionRate >= 15
                    ? 'Moderate watch — monitor key teams'
                    : 'Within healthy annual retention target'}
              </p>
            </div>

            <div className="p-5 sm:p-6 sm:border-t lg:border-t-0 border-slate-200">
              <p className="text-xs font-medium text-slate-500">Average Monthly Salary</p>
              <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                ${kpis.avgMonthlyIncome.toLocaleString()}
              </p>
              <p className="mt-2 text-xs text-slate-600 tabular-nums">
                Active ${kpis.avgSalaryActive.toLocaleString()} vs. Exited $
                {kpis.avgSalaryAttrited.toLocaleString()}
              </p>
            </div>

            <div className="p-5 sm:p-6 sm:border-t sm:border-l lg:border-t-0 lg:border-l-0 border-slate-200">
              <p className="text-xs font-medium text-slate-500">Overtime Attrition Risk</p>
              <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {kpis.overtimeRiskMultiplier > 0 ? `${kpis.overtimeRiskMultiplier}x` : 'N/A'}
              </p>
              <p className="mt-2 text-xs text-slate-600 tabular-nums">
                Overtime {kpis.overtimeAttritionRate}% vs. Standard {kpis.nonOvertimeAttritionRate}%
              </p>
            </div>
          </section>

          {/* Row 1: Department Comparison & 12-Month Trend */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 items-stretch">
            {/* Chart 1: Department Headcount & Attrition Rate */}
            <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  1. Department Headcount vs. Attrition Rate
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Bars show total staff per department (left axis); red line tracks voluntary exit
                  rate (right axis). Dashed benchmark marks overall average ({kpis.attritionRate}%).
                </p>
              </div>

              <div className="h-72 w-full" data-testid="chart-department">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={deptStats}
                    margin={{ top: 12, right: 16, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} vertical={false} />
                    <XAxis
                      dataKey="shortName"
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="left"
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={false}
                      tickLine={false}
                      label={{
                        value: 'Employees',
                        angle: -90,
                        position: 'insideLeft',
                        offset: 10,
                        style: { fontSize: 11, fill: '#64748B' },
                      }}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      unit="%"
                      domain={[0, 45]}
                      tick={{ fontSize: 12, fill: '#DC2626' }}
                      axisLine={false}
                      tickLine={false}
                      label={{
                        value: 'Attrition %',
                        angle: 90,
                        position: 'insideRight',
                        offset: 10,
                        style: { fontSize: 11, fill: '#DC2626' },
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#CBD5E1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(value, name) => {
                        if (name === 'Attrition Rate (%)') return [`${value}%`, name];
                        return [`${value} employees`, name];
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                    <ReferenceLine
                      yAxisId="right"
                      y={kpis.attritionRate}
                      stroke="#94A3B8"
                      strokeDasharray="4 4"
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="headcount"
                      name="Total Headcount"
                      fill={COLORS.cobalt}
                      radius={[4, 4, 0, 0]}
                      barSize={38}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="attritionRate"
                      name="Attrition Rate (%)"
                      stroke={COLORS.crimson}
                      strokeWidth={2.5}
                      dot={{ r: 4.5, fill: COLORS.crimson, strokeWidth: 2, stroke: '#FFFFFF' }}
                      activeDot={{ r: 6 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600">
                <span className="font-semibold text-slate-900">HR Takeaway: </span>
                {topDept ? (
                  <>
                    {topDept.department} leads turnover at{' '}
                    <span className="font-mono font-semibold text-red-600">
                      {topDept.attritionRate}%
                    </span>{' '}
                    ({topDept.attrited} of {topDept.headcount} staff), signaling a clear priority
                    for manager stay interviews and workload review.
                  </>
                ) : (
                  'Select broader filters to compare departmental retention rates.'
                )}
              </div>
            </article>

            {/* Chart 2: 12-Month Hiring vs. Exits Trend */}
            <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  2. Monthly Hiring vs. Voluntary Exits (12-Month Seasonality)
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Tracks monthly departures against recent onboarding volume to expose predictable
                  post-appraisal exit windows.
                </p>
              </div>

              <div className="h-72 w-full" data-testid="chart-monthly-trend">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={monthlyTrend}
                    margin={{ top: 12, right: 12, left: 0, bottom: 8 }}
                  >
                    <defs>
                      <linearGradient id="hireFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.teal} stopOpacity={0.2} />
                        <stop offset="95%" stopColor={COLORS.teal} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={false}
                      tickLine={false}
                      label={{
                        value: 'Employees / Mo',
                        angle: -90,
                        position: 'insideLeft',
                        offset: 10,
                        style: { fontSize: 11, fill: '#64748B' },
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#CBD5E1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                    {peakMonth && peakMonth.exits > 0 && (
                      <ReferenceLine
                        x={peakMonth.month}
                        stroke="#F59E0B"
                        strokeDasharray="3 3"
                        label={{
                          value: `Peak (${peakMonth.month})`,
                          position: 'top',
                          fill: '#B45309',
                          fontSize: 11,
                        }}
                      />
                    )}
                    <Area
                      type="monotone"
                      dataKey="hires"
                      name="New Hires"
                      stroke={COLORS.teal}
                      strokeWidth={2}
                      fill="url(#hireFill)"
                    />
                    <Line
                      type="monotone"
                      dataKey="exits"
                      name="Voluntary Exits"
                      stroke={COLORS.crimson}
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: COLORS.crimson }}
                      activeDot={{ r: 5.5 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600">
                <span className="font-semibold text-slate-900">HR Takeaway: </span>
                Voluntary exits peak in{' '}
                <span className="font-semibold text-slate-900">
                  {peakMonth?.month ?? 'Mar'} ({peakMonth?.exits ?? 0} exits)
                </span>
                {peakMonth && ['Feb', 'Mar', 'Apr'].includes(peakMonth.month)
                  ? ', aligning with the post-appraisal and annual bonus window. '
                  : peakMonth && ['Jul', 'Aug', 'Sep'].includes(peakMonth.month)
                    ? ', reflecting the late-summer external hiring and mobility wave. '
                    : ', marking the highest seasonal turnover window in this sample. '}
                Scheduling career progression check-ins 60 days ahead helps retain undecided talent.
              </div>
            </article>
          </div>

          {/* Row 2: Overtime by Job Role & Employee Sentiment Gap */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-stretch">
            {/* Chart 3: Overtime vs Regular Attrition Across Job Roles */}
            <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 xl:col-span-7">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  3. Overtime vs. Standard Schedule Attrition by Job Role
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Side-by-side attrition percentages within the top 6 job roles confirm burnout from
                  recurring overtime is the #1 controllable driver of turnover.
                </p>
              </div>

              <div className="h-80 w-full" data-testid="chart-overtime-roles">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={overtimeRoleStats}
                    layout="vertical"
                    margin={{ top: 8, right: 20, left: 16, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} horizontal={false} />
                    <XAxis
                      type="number"
                      unit="%"
                      domain={[0, 100]}
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="role"
                      width={132}
                      tick={{ fontSize: 12, fill: '#334155' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#CBD5E1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(value, name) => [`${value}%`, name]}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                    <Bar
                      dataKey="overtimeAttritionRate"
                      name="Overtime Staff Attrition (%)"
                      fill={COLORS.crimson}
                      radius={[0, 4, 4, 0]}
                      barSize={12}
                    />
                    <Bar
                      dataKey="regularAttritionRate"
                      name="Standard-Hour Attrition (%)"
                      fill={COLORS.cobaltLight}
                      radius={[0, 4, 4, 0]}
                      barSize={12}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600">
                <span className="font-semibold text-slate-900">HR Takeaway: </span>
                {topRoleOt ? (
                  <>
                    In <span className="font-semibold text-slate-900">{topRoleOt.role}</span>,
                    overtime employees leave at{' '}
                    <span className="font-mono font-semibold text-red-600">
                      {topRoleOt.overtimeAttritionRate}%
                    </span>{' '}
                    versus{' '}
                    <span className="font-mono font-semibold text-slate-800">
                      {topRoleOt.regularAttritionRate}%
                    </span>{' '}
                    for regular-hour peers—demonstrating workload strain rather than role mismatch.
                  </>
                ) : (
                  'Insufficient role sample under active filters.'
                )}
              </div>
            </article>

            {/* Chart 4: Active vs Departed Employee Sentiment */}
            <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 xl:col-span-5">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  4. Employee Sentiment: Active vs. Departed
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Average annual survey scores on a 1.0–4.0 scale (higher is healthier) comparing
                  retained employees against voluntary exits.
                </p>
              </div>

              <div className="h-80 w-full" data-testid="chart-sentiment">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={satisfactionStats}
                    margin={{ top: 12, right: 12, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} vertical={false} />
                    <XAxis
                      dataKey="metric"
                      tick={{ fontSize: 11, fill: '#475569' }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 4]}
                      ticks={[0, 1, 2, 3, 4]}
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={false}
                      tickLine={false}
                      label={{
                        value: 'Score (1–4)',
                        angle: -90,
                        position: 'insideLeft',
                        offset: 10,
                        style: { fontSize: 11, fill: '#64748B' },
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#CBD5E1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(value, name) => [`${Number(value).toFixed(2)} / 4.0`, name]}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                    <ReferenceLine
                      y={3.0}
                      stroke="#0F766E"
                      strokeDasharray="4 4"
                      label={{
                        value: 'Target 3.0',
                        position: 'top',
                        fill: '#0F766E',
                        fontSize: 11,
                      }}
                    />
                    <Bar
                      dataKey="activeAvg"
                      name="Active Staff Avg"
                      fill={COLORS.teal}
                      radius={[4, 4, 0, 0]}
                      barSize={26}
                    />
                    <Bar
                      dataKey="attritedAvg"
                      name="Departed Staff Avg"
                      fill={COLORS.amber}
                      radius={[4, 4, 0, 0]}
                      barSize={26}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600">
                <span className="font-semibold text-slate-900">HR Takeaway: </span>
                Departed employees consistently scored lower across all three pulse dimensions
                (especially{' '}
                <span className="font-semibold text-slate-900">
                  {satisfactionStats[0]?.metric}
                </span>
                , gap of{' '}
                <span className="font-mono font-semibold text-slate-900">
                  +{satisfactionStats[0]?.gap.toFixed(2)}
                </span>{' '}
                pts), validating quarterly pulse checks as early alerts.
              </div>
            </article>
          </div>

          {/* Row 3: Interactive Salary Band & Tenure Band Risk Distribution */}
          <article className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  5. Retention Vulnerability by Compensation &amp; Tenure Band
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Switch between monthly salary brackets and company tenure groups to pinpoint where
                  early-career exits concentrate.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Choose attrition risk dimension"
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start sm:self-auto shrink-0"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={bandView === 'salary'}
                  onClick={() => setBandView('salary')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    bandView === 'salary'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Monthly Salary Band
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={bandView === 'tenure'}
                  onClick={() => setBandView('tenure')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    bandView === 'tenure'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Company Tenure
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
              <div className="h-64 w-full lg:col-span-8" data-testid="chart-risk-bands">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={activeBandData}
                    margin={{ top: 12, right: 16, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} vertical={false} />
                    <XAxis
                      dataKey="band"
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      unit="%"
                      domain={[0, 50]}
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={false}
                      tickLine={false}
                      label={{
                        value: 'Attrition %',
                        angle: -90,
                        position: 'insideLeft',
                        offset: 10,
                        style: { fontSize: 11, fill: '#64748B' },
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#CBD5E1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(value, _name, item) => [
                        `${value}% (${item.payload.attrited} of ${item.payload.headcount} staff)`,
                        'Attrition Rate',
                      ]}
                    />
                    <ReferenceLine
                      y={kpis.attritionRate}
                      stroke="#94A3B8"
                      strokeDasharray="4 4"
                      label={{
                        value: `Org Avg ${kpis.attritionRate}%`,
                        position: 'insideTopRight',
                        fill: '#475569',
                        fontSize: 11,
                      }}
                    />
                    <Bar dataKey="attritionRate" name="Attrition Rate (%)" radius={[5, 5, 0, 0]} barSize={46}>
                      {activeBandData.map((entry) => (
                        <Cell
                          key={entry.band}
                          fill={
                            entry.attritionRate >= 24
                              ? COLORS.crimson
                              : entry.attritionRate >= 16
                                ? COLORS.amber
                                : COLORS.cobalt
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Clean Tabular Breakdown Companion */}
              <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-6">
                <h3 className="text-xs font-semibold text-slate-700 mb-3">
                  {bandView === 'salary' ? 'Salary Band Summary' : 'Tenure Band Summary'}
                </h3>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 text-left font-medium">Band</th>
                      <th className="py-2 text-right font-medium">Staff</th>
                      <th className="py-2 text-right font-medium">Exits</th>
                      <th className="py-2 text-right font-medium">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums font-mono">
                    {activeBandData.map((row) => (
                      <tr key={row.band}>
                        <td className="py-2.5 text-left font-sans font-medium text-slate-800">
                          {row.band}
                        </td>
                        <td className="py-2.5 text-right text-slate-600">{row.headcount}</td>
                        <td className="py-2.5 text-right text-slate-600">{row.attrited}</td>
                        <td
                          className={`py-2.5 text-right font-semibold ${
                            row.attritionRate >= 24
                              ? 'text-red-600'
                              : row.attritionRate >= 16
                                ? 'text-amber-600'
                                : 'text-slate-800'
                          }`}
                        >
                          {row.attritionRate.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600">
              <span className="font-semibold text-slate-900">HR Takeaway: </span>
              {highestBand ? (
                <>
                  The <span className="font-semibold text-slate-900">{highestBand.band}</span>{' '}
                  segment shows the sharpest exit concentration at{' '}
                  <span className="font-mono font-semibold text-red-600">
                    {highestBand.attritionRate}%
                  </span>{' '}
                  ({highestBand.attrited} exits). Strengthening entry-level pay competitiveness and
                  structured 12-month career milestones directly addresses this leak.
                </>
              ) : (
                'Broaden filters to inspect risk bands.'
              )}
            </div>
          </article>
        </>
      )}
    </div>
  );
}
