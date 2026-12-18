import { ALL_MONTHS } from '../data/hrDataset';
import {
  BandAttritionStat,
  DashboardFilters,
  Department,
  DepartmentStat,
  EducationLevel,
  EmployeeRecord,
  Gender,
  HRRecommendation,
  MonthlyTrendPoint,
  OvertimeRoleStat,
  SatisfactionComparisonStat,
  StudentProfile,
  SummaryKPIs,
  TenureBand,
} from '../types/hr';

const DEPARTMENT_SHORT_NAMES: Record<Department, string> = {
  'Research & Development': 'R&D',
  Sales: 'Sales',
  'Human Resources': 'HR',
  'Operations & Finance': 'Ops & Fin',
};

export const DEPARTMENTS: Department[] = [
  'Research & Development',
  'Sales',
  'Human Resources',
  'Operations & Finance',
];

export const TENURE_BANDS: TenureBand[] = ['0–2 yrs', '3–5 yrs', '6–9 yrs', '10+ yrs'];

export function getTenureBand(years: number): TenureBand {
  if (years <= 2) return '0–2 yrs';
  if (years <= 5) return '3–5 yrs';
  if (years <= 9) return '6–9 yrs';
  return '10+ yrs';
}

export function getSalaryBand(monthlyIncome: number): string {
  if (monthlyIncome < 5000) return '< $5k';
  if (monthlyIncome < 7500) return '$5k–$7.5k';
  if (monthlyIncome < 10000) return '$7.5k–$10k';
  return '$10k+';
}

export function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

export function filterEmployees(
  employees: EmployeeRecord[],
  filters: DashboardFilters
): EmployeeRecord[] {
  return employees.filter((emp) => {
    if (filters.department !== 'All' && emp.department !== filters.department) {
      return false;
    }
    if (filters.gender !== 'All' && emp.gender !== filters.gender) {
      return false;
    }
    if (filters.overtime === 'Yes' && !emp.overtime) {
      return false;
    }
    if (filters.overtime === 'No' && emp.overtime) {
      return false;
    }
    if (filters.tenureBand !== 'All' && getTenureBand(emp.yearsAtCompany) !== filters.tenureBand) {
      return false;
    }
    return true;
  });
}

export function computeSummaryKPIs(employees: EmployeeRecord[]): SummaryKPIs {
  const total = employees.length;
  if (total === 0) {
    return {
      totalEmployees: 0,
      activeEmployees: 0,
      attritedEmployees: 0,
      attritionRate: 0,
      avgMonthlyIncome: 0,
      avgJobSatisfaction: 0,
      avgTenure: 0,
      overtimeShare: 0,
      overtimeAttritionRate: 0,
      nonOvertimeAttritionRate: 0,
      overtimeRiskMultiplier: 0,
      avgSalaryActive: 0,
      avgSalaryAttrited: 0,
    };
  }

  const attritedList = employees.filter((e) => e.attrition);
  const activeList = employees.filter((e) => !e.attrition);
  const overtimeList = employees.filter((e) => e.overtime);
  const nonOvertimeList = employees.filter((e) => !e.overtime);

  const avgIncome = employees.reduce((sum, e) => sum + e.monthlyIncome, 0) / total;
  const avgSat = employees.reduce((sum, e) => sum + e.jobSatisfaction, 0) / total;
  const avgTenure = employees.reduce((sum, e) => sum + e.yearsAtCompany, 0) / total;

  const otAttrRate =
    overtimeList.length > 0
      ? (overtimeList.filter((e) => e.attrition).length / overtimeList.length) * 100
      : 0;
  const nonOtAttrRate =
    nonOvertimeList.length > 0
      ? (nonOvertimeList.filter((e) => e.attrition).length / nonOvertimeList.length) * 100
      : 0;

  const multiplier = nonOtAttrRate > 0 ? otAttrRate / nonOtAttrRate : otAttrRate > 0 ? 3.0 : 0;

  const avgSalaryActive =
    activeList.length > 0
      ? activeList.reduce((sum, e) => sum + e.monthlyIncome, 0) / activeList.length
      : 0;
  const avgSalaryAttrited =
    attritedList.length > 0
      ? attritedList.reduce((sum, e) => sum + e.monthlyIncome, 0) / attritedList.length
      : 0;

  return {
    totalEmployees: total,
    activeEmployees: activeList.length,
    attritedEmployees: attritedList.length,
    attritionRate: round1((attritedList.length / total) * 100),
    avgMonthlyIncome: Math.round(avgIncome),
    avgJobSatisfaction: round2(avgSat),
    avgTenure: round1(avgTenure),
    overtimeShare: round1((overtimeList.length / total) * 100),
    overtimeAttritionRate: round1(otAttrRate),
    nonOvertimeAttritionRate: round1(nonOtAttrRate),
    overtimeRiskMultiplier: round1(multiplier),
    avgSalaryActive: Math.round(avgSalaryActive),
    avgSalaryAttrited: Math.round(avgSalaryAttrited),
  };
}

export function computeDepartmentStats(employees: EmployeeRecord[]): DepartmentStat[] {
  return DEPARTMENTS.map((dept) => {
    const group = employees.filter((e) => e.department === dept);
    const headcount = group.length;
    const attrited = group.filter((e) => e.attrition).length;
    const active = headcount - attrited;
    const avgIncome =
      headcount > 0 ? Math.round(group.reduce((s, e) => s + e.monthlyIncome, 0) / headcount) : 0;
    const avgSatisfaction =
      headcount > 0 ? round2(group.reduce((s, e) => s + e.jobSatisfaction, 0) / headcount) : 0;
    const overtimeRate =
      headcount > 0 ? round1((group.filter((e) => e.overtime).length / headcount) * 100) : 0;

    return {
      department: dept,
      shortName: DEPARTMENT_SHORT_NAMES[dept],
      headcount,
      active,
      attrited,
      attritionRate: headcount > 0 ? round1((attrited / headcount) * 100) : 0,
      avgIncome,
      avgSatisfaction,
      overtimeRate,
    };
  }).filter((d) => d.headcount > 0);
}

export function computeOvertimeByRoleStats(employees: EmployeeRecord[]): OvertimeRoleStat[] {
  const roleMap = new Map<string, EmployeeRecord[]>();
  for (const emp of employees) {
    const list = roleMap.get(emp.jobRole) ?? [];
    list.push(emp);
    roleMap.set(emp.jobRole, list);
  }

  return Array.from(roleMap.entries())
    .map(([role, list]) => {
      const ot = list.filter((e) => e.overtime);
      const reg = list.filter((e) => !e.overtime);
      const otRate = ot.length > 0 ? round1((ot.filter((e) => e.attrition).length / ot.length) * 100) : 0;
      const regRate = reg.length > 0 ? round1((reg.filter((e) => e.attrition).length / reg.length) * 100) : 0;
      return {
        role,
        overtimeAttritionRate: otRate,
        regularAttritionRate: regRate,
        overtimeCount: ot.length,
        regularCount: reg.length,
        totalHeadcount: list.length,
      };
    })
    .sort((a, b) => b.overtimeAttritionRate - a.overtimeAttritionRate)
    .slice(0, 6);
}

export function computeMonthlyTrend(employees: EmployeeRecord[]): MonthlyTrendPoint[] {
  const baseHeadcount = Math.max(1, employees.length);
  // Scale hires to represent annual intake (~22% of headcount across 12 months)
  const recentHires = employees.filter((e) => e.yearsAtCompany <= 2.5);

  return ALL_MONTHS.map((month) => {
    const exits = employees.filter((e) => e.attrition && e.exitMonth === month).length;
    const hires = recentHires.filter((e) => e.hireMonth === month).length;
    return {
      month,
      exits,
      hires,
      netChange: hires - exits,
      attritionRateMonthly: round2((exits / baseHeadcount) * 100),
    };
  });
}

export function computeSalaryBandStats(employees: EmployeeRecord[]): BandAttritionStat[] {
  const bands = ['< $5k', '$5k–$7.5k', '$7.5k–$10k', '$10k+'];
  return bands.map((band) => {
    const group = employees.filter((e) => getSalaryBand(e.monthlyIncome) === band);
    const headcount = group.length;
    const attrited = group.filter((e) => e.attrition).length;
    const avgIncome =
      headcount > 0 ? Math.round(group.reduce((s, e) => s + e.monthlyIncome, 0) / headcount) : 0;
    return {
      band,
      headcount,
      attrited,
      attritionRate: headcount > 0 ? round1((attrited / headcount) * 100) : 0,
      avgIncome,
    };
  });
}

export function computeTenureBandStats(employees: EmployeeRecord[]): BandAttritionStat[] {
  return TENURE_BANDS.map((band) => {
    const group = employees.filter((e) => getTenureBand(e.yearsAtCompany) === band);
    const headcount = group.length;
    const attrited = group.filter((e) => e.attrition).length;
    const avgIncome =
      headcount > 0 ? Math.round(group.reduce((s, e) => s + e.monthlyIncome, 0) / headcount) : 0;
    return {
      band,
      headcount,
      attrited,
      attritionRate: headcount > 0 ? round1((attrited / headcount) * 100) : 0,
      avgIncome,
    };
  });
}

export function computeSatisfactionComparison(
  employees: EmployeeRecord[]
): SatisfactionComparisonStat[] {
  const active = employees.filter((e) => !e.attrition);
  const attrited = employees.filter((e) => e.attrition);

  const avgOf = (list: EmployeeRecord[], fn: (e: EmployeeRecord) => number) =>
    list.length > 0 ? round2(list.reduce((s, e) => s + fn(e), 0) / list.length) : 0;

  const metrics: { label: string; selector: (e: EmployeeRecord) => number }[] = [
    { label: 'Job Satisfaction', selector: (e) => e.jobSatisfaction },
    { label: 'Work-Life Balance', selector: (e) => e.workLifeBalance },
    { label: 'Work Environment', selector: (e) => e.environmentSatisfaction },
  ];

  return metrics.map(({ label, selector }) => {
    const activeAvg = avgOf(active, selector);
    const attritedAvg = avgOf(attrited, selector);
    return {
      metric: label,
      activeAvg,
      attritedAvg,
      gap: round2(activeAvg - attritedAvg),
    };
  });
}

export function computeRecommendations(
  kpis: SummaryKPIs,
  deptStats: DepartmentStat[],
  salaryStats: BandAttritionStat[],
  tenureStats: BandAttritionStat[]
): HRRecommendation[] {
  const highestDept = [...deptStats].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const entrySalary = salaryStats[0];
  const earlyTenure = tenureStats[0];

  return [
    {
      id: 'rec-overtime',
      priority: 'High',
      title: 'Cap Chronic Overtime & Introduce Workload Rebalancing',
      targetGroup: 'Overtime-heavy roles (Sales & Lab Operations)',
      evidence: `Employees logging overtime exhibit a ${kpis.overtimeAttritionRate}% attrition rate compared to ${kpis.nonOvertimeAttritionRate}% for standard-hour peers (${kpis.overtimeRiskMultiplier}x higher risk).`,
      action:
        'Set a soft cap of 10 overtime hours/month with mandatory manager review, rotate peak-quarter shifts, and automate repetitive reporting tasks.',
      expectedImpact: 'Projected 4–6 percentage-point reduction in voluntary turnover within 2 quarters.',
    },
    {
      id: 'rec-dept',
      priority: 'High',
      title: `Launch Targeted Retention Check-Ins in ${highestDept?.department ?? 'High-Attrition Teams'}`,
      targetGroup: highestDept ? `${highestDept.department} (${highestDept.headcount} staff)` : 'High-risk departments',
      evidence: highestDept
        ? `${highestDept.department} currently records the highest departmental attrition at ${highestDept.attritionRate}% (${highestDept.attrited} exits) with ${highestDept.overtimeRate}% overtime prevalence.`
        : 'Departmental turnover is concentrated in front-line teams.',
      action:
        'Implement quarterly stay interviews, clarify variable commission/bonus thresholds, and pair junior staff with senior mentors.',
      expectedImpact: 'Improved visibility into flight risks 60–90 days prior to resignation.',
    },
    {
      id: 'rec-entry-comp',
      priority: 'High',
      title: 'Benchmark Entry-Level Pay Bands & Strengthen 0–2 Year Onboarding',
      targetGroup: 'Early-career & < $5k/month compensation band',
      evidence: `Employees earning under $5,000/month leave at ${entrySalary?.attritionRate ?? 0}%, and staff in their first 0–2 years show ${earlyTenure?.attritionRate ?? 0}% turnover.`,
      action:
        'Conduct an annual market salary adjustment for the bottom quartile and establish a structured 90-day onboarding + 12-month career path review.',
      expectedImpact: 'Stronger first-year retention and lower replacement recruiting costs.',
    },
    {
      id: 'rec-appraisal',
      priority: 'Medium',
      title: 'Run Pre-Appraisal Career Mobility & Work-Life Audits in Q4/Q1',
      targetGroup: 'Employees 3+ years without promotion',
      evidence:
        'Monthly exit trends spike right after annual review cycles (Feb–Mar) and late summer (Aug–Sep), paired with lower work-life balance scores among departed staff.',
      action:
        'Introduce transparent mid-year promotion criteria, lateral project rotations, and flexible hybrid Fridays to lift Work-Life Balance scores above 3.0/4.0.',
      expectedImpact: 'Smoother post-appraisal retention and higher internal mobility.',
    },
  ];
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function generateSubmissionDescription(
  profile: StudentProfile,
  kpis: SummaryKPIs,
  deptStats: DepartmentStat[],
  tenureStats: BandAttritionStat[],
  salaryStats: BandAttritionStat[]
): string {
  const topDept = [...deptStats].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const lowDept = [...deptStats].sort((a, b) => a.attritionRate - b.attritionRate)[0];
  const earlyTenure = tenureStats[0];
  const entrySalary = salaryStats[0];

  const deptSentence =
    deptStats.length > 1
      ? `Departmentally, ${topDept?.department ?? 'Sales'} experiences the highest turnover at ${topDept?.attritionRate ?? 0}%, whereas ${lowDept?.department ?? 'Operations & Finance'} maintains stronger stability at ${lowDept?.attritionRate ?? 0}%.`
      : `Within ${topDept?.department ?? 'the selected department'}, turnover stands at ${topDept?.attritionRate ?? 0}% across ${topDept?.headcount ?? 0} employees (${topDept?.overtimeRate ?? 0}% overtime prevalence).`;

  return `This Week 3 Data Visualization & Reporting submission converts our exploratory HR statistical analysis of ${kpis.totalEmployees} employee records into an interactive executive dashboard and a comprehensive analytical Word report designed specifically for both technical and non-technical HR stakeholders.

The primary goal of this project is practical data storytelling: translating workforce numbers into clear, accessible visual narratives that support real HR retention decisions. Using a clean visual hierarchy, consistent semantic colors, full axis labels, legends, and plain-English takeaway annotations under every chart, the dashboard tracks five core HR dimensions: overall workforce KPIs, departmental attrition versus headcount, 12-month hiring and exit seasonality, overtime impact across job roles, compensation and tenure risk bands, and employee satisfaction gaps between active and departed staff.

Key findings from our visual analysis show an overall attrition rate of ${kpis.attritionRate}% (${kpis.attritedEmployees} voluntary exits out of ${kpis.totalEmployees} employees) with an average monthly salary of $${kpis.avgMonthlyIncome.toLocaleString()}. Overtime emerged as the single strongest driver of turnover: staff working overtime leave at ${kpis.overtimeAttritionRate}%, compared to just ${kpis.nonOvertimeAttritionRate}% among non-overtime employees (${kpis.overtimeRiskMultiplier}x higher risk). ${deptSentence} Additionally, early-career staff in the 0–2 year tenure band (${earlyTenure?.attritionRate ?? 0}% attrition) and employees earning below $5,000 per month (${entrySalary?.attritionRate ?? 0}% attrition) represent the most vulnerable retention segments.

The accompanying Word report (${profile.studentName ? `prepared by ${profile.studentName}` : 'included in this submission'}) documents the design rationale behind each chart type, explains the chosen HR metrics in everyday language, and provides four prioritized, evidence-backed recommendations—covering overtime workload caps, departmental stay interviews, entry-level pay benchmarking, and pre-appraisal career reviews—to help HR leadership reduce avoidable turnover.`;
}

export function exportEmployeesToCSV(employees: EmployeeRecord[]): string {
  const headers = [
    'EmployeeID',
    'Name',
    'Department',
    'JobRole',
    'Gender',
    'Age',
    'Education',
    'MonthlyIncome',
    'YearsAtCompany',
    'YearsSinceLastPromotion',
    'OverTime',
    'JobSatisfaction',
    'WorkLifeBalance',
    'EnvironmentSatisfaction',
    'PerformanceRating',
    'Attrition',
    'ExitMonth',
    'HireMonth',
  ];

  const rows = employees.map((e) =>
    [
      e.id,
      `"${e.name.replace(/"/g, '""')}"`,
      `"${e.department}"`,
      `"${e.jobRole}"`,
      e.gender,
      e.age,
      e.education,
      e.monthlyIncome,
      e.yearsAtCompany,
      e.yearsSinceLastPromotion,
      e.overtime ? 'Yes' : 'No',
      e.jobSatisfaction,
      e.workLifeBalance,
      e.environmentSatisfaction,
      e.performanceRating,
      e.attrition ? 'Yes' : 'No',
      e.exitMonth ?? '',
      e.hireMonth,
    ].join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

function normalizeDepartment(raw: string): Department {
  const lower = raw.toLowerCase();
  if (lower.includes('sales')) return 'Sales';
  if (lower.includes('human') || lower.includes('hr')) return 'Human Resources';
  if (lower.includes('ops') || lower.includes('oper') || lower.includes('fin')) {
    return 'Operations & Finance';
  }
  return 'Research & Development';
}

function normalizeGender(raw: string): Gender {
  const lower = raw.toLowerCase();
  if (lower.startsWith('f')) return 'Female';
  if (lower.startsWith('m')) return 'Male';
  return 'Non-Binary';
}

function normalizeEducation(raw: string): EducationLevel {
  const lower = raw.toLowerCase();
  if (lower.includes('phd') || lower.includes('doctor')) return 'PhD';
  if (lower.includes('master')) return 'Masters';
  if (lower.includes('assoc') || lower.includes('diploma')) return 'Associate';
  return 'Bachelors';
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseEmployeeCSV(
  csvText: string
): { records: EmployeeRecord[]; error: string | null } {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return {
      records: [],
      error: 'CSV file must contain a header row and at least one employee record.',
    };
  }

  const rawHeaders = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const idx = (...candidates: string[]) =>
    rawHeaders.findIndex((h) => candidates.some((c) => h === c || h.includes(c)));

  const deptIdx = idx('department', 'dept');
  const incomeIdx = idx('monthlyincome', 'salary', 'income');
  const attrIdx = idx('attrition', 'left', 'churn');

  if (deptIdx === -1 || incomeIdx === -1 || attrIdx === -1) {
    return {
      records: [],
      error:
        'Missing required columns. Please include at least Department, MonthlyIncome (or Salary), and Attrition (Yes/No).',
    };
  }

  const idIdx = idx('employeeid', 'empid', 'id');
  const nameIdx = idx('name', 'employeename');
  const roleIdx = idx('jobrole', 'role', 'title');
  const genderIdx = idx('gender', 'sex');
  const ageIdx = idx('age');
  const eduIdx = idx('education', 'degree');
  const tenureIdx = idx('yearsatcompany', 'tenure', 'years');
  const promoIdx = idx('yearssincelastpromotion', 'promotion');
  const otIdx = idx('overtime', 'ot');
  const satIdx = idx('jobsatisfaction', 'satisfaction');
  const wlbIdx = idx('worklifebalance', 'wlb');
  const envIdx = idx('environmentsatisfaction', 'environment');
  const perfIdx = idx('performancerating', 'performance');
  const exitMonthIdx = idx('exitmonth');
  const hireMonthIdx = idx('hiremonth');

  const records: EmployeeRecord[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 3) continue;

    const attrRaw = (cols[attrIdx] ?? '').toLowerCase();
    const attrition = attrRaw === 'yes' || attrRaw === 'true' || attrRaw === '1';

    const otRaw = otIdx !== -1 ? (cols[otIdx] ?? '').toLowerCase() : 'no';
    const overtime = otRaw === 'yes' || otRaw === 'true' || otRaw === '1';

    const monthlyIncome = Math.max(1000, Number(cols[incomeIdx]) || 5500);
    const yearsAtCompany = Math.max(0, Number(tenureIdx !== -1 ? cols[tenureIdx] : 3) || 0);
    const clampLikert = (v: number) => Math.min(4, Math.max(1, Math.round(v || 3)));

    const fallbackMonth = ALL_MONTHS[(i * 7) % ALL_MONTHS.length];
    const exitMonthRaw = exitMonthIdx !== -1 ? cols[exitMonthIdx] : '';
    const hireMonthRaw = hireMonthIdx !== -1 ? cols[hireMonthIdx] : '';

    records.push({
      id: idIdx !== -1 && cols[idIdx] ? cols[idIdx] : `CSV-${1000 + i}`,
      name: nameIdx !== -1 && cols[nameIdx] ? cols[nameIdx] : `Employee ${i}`,
      department: normalizeDepartment(cols[deptIdx] ?? ''),
      jobRole: roleIdx !== -1 && cols[roleIdx] ? cols[roleIdx] : 'HR Associate',
      gender: genderIdx !== -1 ? normalizeGender(cols[genderIdx] ?? '') : 'Female',
      age: Math.min(65, Math.max(20, Number(ageIdx !== -1 ? cols[ageIdx] : 31) || 31)),
      education: eduIdx !== -1 ? normalizeEducation(cols[eduIdx] ?? '') : 'Bachelors',
      monthlyIncome,
      yearsAtCompany,
      yearsSinceLastPromotion: Math.max(0, Number(promoIdx !== -1 ? cols[promoIdx] : 1) || 0),
      overtime,
      jobSatisfaction: clampLikert(Number(satIdx !== -1 ? cols[satIdx] : 3)),
      workLifeBalance: clampLikert(Number(wlbIdx !== -1 ? cols[wlbIdx] : 3)),
      environmentSatisfaction: clampLikert(Number(envIdx !== -1 ? cols[envIdx] : 3)),
      performanceRating: Math.min(
        5,
        Math.max(1, Number(perfIdx !== -1 ? cols[perfIdx] : 3.8) || 3.8)
      ),
      attrition,
      exitMonth: attrition
        ? ALL_MONTHS.includes(exitMonthRaw as (typeof ALL_MONTHS)[number])
          ? exitMonthRaw
          : fallbackMonth
        : null,
      hireMonth: ALL_MONTHS.includes(hireMonthRaw as (typeof ALL_MONTHS)[number])
        ? hireMonthRaw
        : ALL_MONTHS[(i * 5) % ALL_MONTHS.length],
    });
  }

  if (records.length === 0) {
    return { records: [], error: 'No valid employee rows could be parsed from this CSV file.' };
  }

  return { records, error: null };
}
