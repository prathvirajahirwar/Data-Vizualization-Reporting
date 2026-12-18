export type Department =
  | 'Research & Development'
  | 'Sales'
  | 'Human Resources'
  | 'Operations & Finance';

export type Gender = 'Female' | 'Male' | 'Non-Binary';

export type EducationLevel = 'Associate' | 'Bachelors' | 'Masters' | 'PhD';

export type TenureBand = '0–2 yrs' | '3–5 yrs' | '6–9 yrs' | '10+ yrs';

export type SalaryBand = '< $5k' | '$5k–$7.5k' | '$7.5k–$10k' | '$10k+';

export interface EmployeeRecord {
  id: string;
  name: string;
  department: Department;
  jobRole: string;
  gender: Gender;
  age: number;
  education: EducationLevel;
  monthlyIncome: number;
  yearsAtCompany: number;
  yearsSinceLastPromotion: number;
  overtime: boolean;
  jobSatisfaction: number; // 1 to 4
  workLifeBalance: number; // 1 to 4
  environmentSatisfaction: number; // 1 to 4
  performanceRating: number; // 3.0 to 5.0
  attrition: boolean;
  exitMonth: string | null; // 'Jan'..'Dec' if attrition === true
  hireMonth: string; // 'Jan'..'Dec'
}

export interface DashboardFilters {
  department: Department | 'All';
  gender: Gender | 'All';
  overtime: 'All' | 'Yes' | 'No';
  tenureBand: TenureBand | 'All';
}

export interface SummaryKPIs {
  totalEmployees: number;
  activeEmployees: number;
  attritedEmployees: number;
  attritionRate: number; // percentage 0..100
  avgMonthlyIncome: number;
  avgJobSatisfaction: number; // 1..4
  avgTenure: number;
  overtimeShare: number; // percentage 0..100
  overtimeAttritionRate: number; // percentage 0..100
  nonOvertimeAttritionRate: number; // percentage 0..100
  overtimeRiskMultiplier: number;
  avgSalaryActive: number;
  avgSalaryAttrited: number;
}

export interface DepartmentStat {
  department: Department;
  shortName: string;
  headcount: number;
  active: number;
  attrited: number;
  attritionRate: number;
  avgIncome: number;
  avgSatisfaction: number;
  overtimeRate: number;
}

export interface OvertimeRoleStat {
  role: string;
  overtimeAttritionRate: number;
  regularAttritionRate: number;
  overtimeCount: number;
  regularCount: number;
  totalHeadcount: number;
}

export interface MonthlyTrendPoint {
  month: string;
  exits: number;
  hires: number;
  netChange: number;
  attritionRateMonthly: number;
}

export interface BandAttritionStat {
  band: string;
  headcount: number;
  attrited: number;
  attritionRate: number;
  avgIncome: number;
}

export interface SatisfactionComparisonStat {
  metric: string;
  activeAvg: number;
  attritedAvg: number;
  gap: number;
}

export interface HRRecommendation {
  id: string;
  priority: 'High' | 'Medium';
  title: string;
  targetGroup: string;
  evidence: string;
  action: string;
  expectedImpact: string;
}

export interface StudentProfile {
  studentName: string;
  university: string;
  degreeProgram: string;
  internId: string;
  cohortTitle: string;
  githubUrl: string;
  submissionDate: string;
}

export type ActiveView = 'dashboard' | 'report' | 'explorer';
