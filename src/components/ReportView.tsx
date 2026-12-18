import { Download, Printer } from 'lucide-react';
import {
  BandAttritionStat,
  DepartmentStat,
  HRRecommendation,
  MonthlyTrendPoint,
  OvertimeRoleStat,
  SatisfactionComparisonStat,
  StudentProfile,
  SummaryKPIs,
} from '../types/hr';

interface ReportViewProps {
  profile: StudentProfile;
  kpis: SummaryKPIs;
  deptStats: DepartmentStat[];
  overtimeRoleStats: OvertimeRoleStat[];
  monthlyTrend: MonthlyTrendPoint[];
  salaryStats: BandAttritionStat[];
  tenureStats: BandAttritionStat[];
  satisfactionStats: SatisfactionComparisonStat[];
  recommendations: HRRecommendation[];
  activeFilterSummary: string;
  onExportDocx: () => void;
  exportingDocx: boolean;
}

export function ReportView({
  profile,
  kpis,
  deptStats,
  overtimeRoleStats,
  monthlyTrend,
  salaryStats,
  tenureStats,
  satisfactionStats,
  recommendations,
  activeFilterSummary,
  onExportDocx,
  exportingDocx,
}: ReportViewProps) {
  const topDept = [...deptStats].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const safestDept = [...deptStats].sort((a, b) => a.attritionRate - b.attritionRate)[0];
  const peakMonth = [...monthlyTrend].sort((a, b) => b.exits - a.exits)[0];

  return (
    <div className="space-y-6">
      {/* Action Header Bar (Hidden when printing) */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Week 3 Analytical Report
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Full narrative report detailing visualization rationale, chosen metrics, statistical
            insights, and HR recommendations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Printer className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            onClick={onExportDocx}
            disabled={exportingDocx}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{exportingDocx ? 'Generating .docx...' : 'Download Word (.docx)'}</span>
          </button>
        </div>
      </div>

      {/* Formal Editorial Report Paper */}
      <article className="print-full-width mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white px-6 py-8 sm:px-12 sm:py-12 space-y-10">
        {/* Report Cover Header */}
        <header className="border-b border-slate-200 pb-8">
          <p className="text-xs font-semibold tracking-wide text-blue-700">
            {profile.cohortTitle}
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Workforce Attrition &amp; Retention: Data Visualization and HR Storytelling Report
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 max-w-3xl">
            Converting statistical workforce findings into clear visual stories and prioritized
            retention decisions designed for technical and non-technical HR stakeholders.
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-slate-500">Prepared By</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {profile.studentName}
                {profile.internId ? ` · ${profile.internId}` : ''}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Institution</dt>
              <dd className="mt-1 font-medium text-slate-900">{profile.university}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Program &amp; Date</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {profile.degreeProgram} · {profile.submissionDate}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Analyzed Scope</dt>
              <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                {kpis.totalEmployees} records · {activeFilterSummary}
              </dd>
            </div>
          </dl>
        </header>

        {/* Section 1: Executive Summary */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-slate-900">01. Executive Summary</h3>
          <p className="text-sm leading-7 text-slate-700">
            In this Week 3 assignment, our objective was to move from raw statistical outputs to an
            accessible visual narrative that HR managers can act on immediately. Across the{' '}
            <span className="font-mono font-medium text-slate-900">{kpis.totalEmployees}</span>{' '}
            employee records analyzed, the organization shows an overall voluntary attrition rate of{' '}
            <span className="font-mono font-semibold text-red-700">{kpis.attritionRate}%</span> (
            {kpis.attritedEmployees} exits), an average monthly salary of{' '}
            <span className="font-mono font-medium text-slate-900">
              ${kpis.avgMonthlyIncome.toLocaleString()}
            </span>
            , and an average job satisfaction score of{' '}
            <span className="font-mono font-medium text-slate-900">
              {kpis.avgJobSatisfaction.toFixed(2)} / 4.0
            </span>
            .
          </p>
          <p className="text-sm leading-7 text-slate-700">
            Rather than burying HR business partners in correlation tables, our dashboard surfaces
            three immediate retention drivers: recurring overtime exposure (
            <span className="font-mono font-medium text-slate-900">
              {kpis.overtimeAttritionRate}%
            </span>{' '}
            turnover vs.{' '}
            <span className="font-mono font-medium text-slate-900">
              {kpis.nonOvertimeAttritionRate}%
            </span>{' '}
            for standard hours), uneven departmental attrition led by{' '}
            <span className="font-medium text-slate-900">
              {topDept?.department ?? 'Sales'} ({topDept?.attritionRate ?? 0}%)
            </span>
            , and high early-career turnover among staff earning below $5,000/month or within their
            first two years.
          </p>
        </section>

        {/* Section 2: Visual Design Rationale & Metric Selection */}
        <section className="space-y-4 print-break-inside-avoid">
          <h3 className="text-lg font-bold text-slate-900">
            02. Visual Design Rationale &amp; Choice of Metrics
          </h3>
          <p className="text-sm leading-7 text-slate-700">
            Because HR stakeholders range from analytical People Operations specialists to
            non-technical department leads, every chart and KPI in our dashboard was chosen with
            clarity and cognitive load in mind:
          </p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 pt-1">
            <div className="border-t border-slate-200 pt-3">
              <h4 className="text-sm font-semibold text-slate-900">
                Metric Hierarchy (KPI Strip First)
              </h4>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">
                Four headline KPIs anchor the top of the screen—Workforce Size, Voluntary Attrition
                Rate, Average Salary, and Overtime Risk Multiplier—so leaders grasp overall health
                in five seconds before drilling into charts.
              </p>
            </div>
            <div className="border-t border-slate-200 pt-3">
              <h4 className="text-sm font-semibold text-slate-900">
                Chart Types Matched to Questions
              </h4>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">
                A dual-axis combo chart prevents small departments from hiding behind large R&amp;D
                headcount; horizontal grouped bars make role-by-role overtime gaps effortless to
                read; and a 12-month area/line plot exposes seasonal hiring vs. exit cycles.
              </p>
            </div>
            <div className="border-t border-slate-200 pt-3">
              <h4 className="text-sm font-semibold text-slate-900">
                Accessible Color &amp; Typography
              </h4>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">
                Neutral off-white surfaces avoid visual noise. Deep blue encodes baseline headcount,
                teal signals active retention, amber flags watch items, and crimson highlights
                attrition—always paired with explicit data labels and tabular numerals.
              </p>
            </div>
            <div className="border-t border-slate-200 pt-3">
              <h4 className="text-sm font-semibold text-slate-900">
                Plain-English Takeaways &amp; Slicing
              </h4>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">
                Every chart closes with a one-sentence HR Takeaway written without statistical
                jargon, while interactive Department, Gender, Overtime, and Tenure filters let teams
                explore custom questions live.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Chart-by-Chart Insights & Supporting Tables */}
        <section className="space-y-7">
          <h3 className="text-lg font-bold text-slate-900">
            03. Key Findings by Visualization
          </h3>

          {/* 3.1 Departmental Breakdown */}
          <div className="space-y-3 print-break-inside-avoid">
            <h4 className="text-sm font-semibold text-slate-900">
              3.1 Departmental Headcount &amp; Attrition Distribution
            </h4>
            <p className="text-sm leading-6 text-slate-700">
              {deptStats.length > 1 ? (
                <>
                  {topDept?.department ?? 'Sales'} experiences the steepest voluntary attrition at{' '}
                  <span className="font-mono font-semibold text-red-700">
                    {topDept?.attritionRate ?? 0}%
                  </span>{' '}
                  ({topDept?.attrited ?? 0} exits), whereas{' '}
                  {safestDept?.department ?? 'Operations & Finance'} shows stronger retention at{' '}
                  <span className="font-mono font-semibold text-teal-700">
                    {safestDept?.attritionRate ?? 0}%
                  </span>
                  . Notice that departments with higher overtime prevalence consistently exhibit
                  higher turnover.
                </>
              ) : (
                <>
                  Within the filtered{' '}
                  <span className="font-medium text-slate-900">
                    {topDept?.department ?? 'department'}
                  </span>{' '}
                  segment, voluntary attrition stands at{' '}
                  <span className="font-mono font-semibold text-red-700">
                    {topDept?.attritionRate ?? 0}%
                  </span>{' '}
                  ({topDept?.attrited ?? 0} of {topDept?.headcount ?? 0} employees), paired with{' '}
                  <span className="font-mono font-medium text-slate-900">
                    {topDept?.overtimeRate ?? 0}%
                  </span>{' '}
                  overtime prevalence.
                </>
              )}
            </p>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-semibold">Department</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Headcount</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Exits</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Attrition %</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Avg. Pay</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Overtime %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums font-mono">
                  {deptStats.map((d) => (
                    <tr key={d.department} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 text-left font-sans font-medium text-slate-900">
                        {d.department}
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-700">{d.headcount}</td>
                      <td className="px-4 py-2.5 text-right text-slate-700">{d.attrited}</td>
                      <td
                        className={`px-4 py-2.5 text-right font-semibold ${
                          d.attritionRate >= 20 ? 'text-red-700' : 'text-slate-900'
                        }`}
                      >
                        {d.attritionRate.toFixed(1)}%
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-700">
                        ${d.avgIncome.toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-700">
                        {d.overtimeRate.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3.2 Overtime & Seasonality */}
          <div className="space-y-3 print-break-inside-avoid">
            <h4 className="text-sm font-semibold text-slate-900">
              3.2 Overtime Burnout &amp; 12-Month Seasonality
            </h4>
            <p className="text-sm leading-6 text-slate-700">
              Across the top six roles ({overtimeRoleStats.map((r) => r.role).slice(0, 3).join(', ')}
              , etc.), overtime acts as a force multiplier for exits—raising attrition to{' '}
              <span className="font-mono font-semibold text-red-700">
                {kpis.overtimeAttritionRate}%
              </span>{' '}
              versus{' '}
              <span className="font-mono font-medium text-slate-900">
                {kpis.nonOvertimeAttritionRate}%
              </span>{' '}
              for non-overtime staff ({kpis.overtimeRiskMultiplier}x risk). Temporally, resignations
              peak in <span className="font-semibold text-slate-900">{peakMonth?.month ?? 'Mar'}</span>{' '}
              ({peakMonth?.exits ?? 0} exits), immediately following annual compensation reviews.
            </p>
          </div>

          {/* 3.3 Compensation, Tenure & Sentiment */}
          <div className="space-y-3 print-break-inside-avoid">
            <h4 className="text-sm font-semibold text-slate-900">
              3.3 Compensation Bands, Early Tenure &amp; Sentiment Gaps
            </h4>
            <p className="text-sm leading-6 text-slate-700">
              Employees earning under $5,000/month ({salaryStats[0]?.attritionRate ?? 0}% attrition)
              and employees in the 0–2 year tenure group ({tenureStats[0]?.attritionRate ?? 0}%
              attrition) leave at markedly higher rates than tenured mid-to-senior staff. Meanwhile,
              departed staff reported consistently lower scores across all three pulse survey metrics:
            </p>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-semibold">Survey Dimension (1–4)</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Active Avg.</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Departed Avg.</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Retention Gap</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums font-mono">
                  {satisfactionStats.map((s) => (
                    <tr key={s.metric}>
                      <td className="px-4 py-2.5 text-left font-sans font-medium text-slate-900">
                        {s.metric}
                      </td>
                      <td className="px-4 py-2.5 text-right text-teal-700 font-semibold">
                        {s.activeAvg.toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-amber-700 font-semibold">
                        {s.attritedAvg.toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-800">
                        +{s.gap.toFixed(2)} pts
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Section 4: Prioritized Actionable Recommendations */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-slate-900">
            04. Prioritized HR Recommendations
          </h3>
          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {recommendations.map((rec, idx) => (
              <div key={rec.id} className="py-5 space-y-2 print-break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-900">
                    {idx + 1}. {rec.title}
                  </h4>
                  <span
                    className={`text-xs font-semibold ${
                      rec.priority === 'High' ? 'text-red-700' : 'text-amber-700'
                    }`}
                  >
                    {rec.priority} Priority · {rec.targetGroup}
                  </span>
                </div>
                <p className="text-sm leading-6 text-slate-600">
                  <span className="font-medium text-slate-800">Evidence: </span>
                  {rec.evidence}
                </p>
                <p className="text-sm leading-6 text-slate-700">
                  <span className="font-medium text-slate-900">Action Plan: </span>
                  {rec.action}
                </p>
                <p className="text-xs text-teal-800 font-medium">
                  Expected Impact: {rec.expectedImpact}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 5: Conclusion */}
        <section className="space-y-3 pt-2">
          <h3 className="text-lg font-bold text-slate-900">05. Conclusion</h3>
          <p className="text-sm leading-7 text-slate-700">
            Data visualization becomes truly useful in HR only when it guides human conversations.
            By pairing interactive departmental slicing with plain-English takeaways and concrete
            overtime, pay-band, and onboarding actions, this Week 3 dashboard and report provide an
            end-to-end decision tool ready for HR leadership reviews.
          </p>
        </section>
      </article>
    </div>
  );
}
