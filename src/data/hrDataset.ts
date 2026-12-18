import { Department, EducationLevel, EmployeeRecord, Gender } from '../types/hr';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

const FIRST_NAMES = [
  'Aarav', 'Ananya', 'Rohan', 'Priya', 'Kabir', 'Meera', 'Vikram', 'Neha',
  'Siddharth', 'Kavya', 'Arjun', 'Ishita', 'Dev', 'Sneha', 'Aditya', 'Riya',
  'Hannah', 'Daniel', 'Maya', 'Lucas', 'Chloe', 'Ethan', 'Sophia', 'Liam',
  'Noah', 'Olivia', 'Nadia', 'Omar', 'Elena', 'Marcus', 'Tanya', 'Rahul',
  'Divya', 'Karan', 'Shreya', 'Nikhil', 'Pooja', 'Varun', 'Zoya', 'Samir',
];

const LAST_NAMES = [
  'Sharma', 'Patel', 'Verma', 'Nair', 'Kulkarni', 'Mehta', 'Reddy', 'Iyer',
  'Gupta', 'Kapoor', 'Menon', 'Joshi', 'Rao', 'Desai', 'Bose', 'Singh',
  'Chen', 'Miller', 'Brooks', 'Kim', 'Rivera', 'Foster', 'Hayes', 'Bennett',
  'Park', 'Carter', 'Silva', 'Morgan', 'Shah', 'Choudhary',
];

interface RoleConfig {
  department: Department;
  jobRole: string;
  baseIncome: number;
  overtimeProb: number;
  baseAttritionProb: number;
  weight: number;
}

const ROLE_CONFIGS: RoleConfig[] = [
  { department: 'Research & Development', jobRole: 'Software Engineer', baseIncome: 8200, overtimeProb: 0.32, baseAttritionProb: 0.09, weight: 20 },
  { department: 'Research & Development', jobRole: 'Research Scientist', baseIncome: 7800, overtimeProb: 0.25, baseAttritionProb: 0.08, weight: 16 },
  { department: 'Research & Development', jobRole: 'Lab Technician', baseIncome: 4600, overtimeProb: 0.34, baseAttritionProb: 0.14, weight: 14 },
  { department: 'Sales', jobRole: 'Sales Executive', baseIncome: 6900, overtimeProb: 0.38, baseAttritionProb: 0.14, weight: 16 },
  { department: 'Sales', jobRole: 'Sales Representative', baseIncome: 4200, overtimeProb: 0.44, baseAttritionProb: 0.22, weight: 12 },
  { department: 'Sales', jobRole: 'Account Manager', baseIncome: 8900, overtimeProb: 0.30, baseAttritionProb: 0.10, weight: 8 },
  { department: 'Human Resources', jobRole: 'HR Specialist', baseIncome: 5300, overtimeProb: 0.35, baseAttritionProb: 0.15, weight: 8 },
  { department: 'Human Resources', jobRole: 'Talent Partner', baseIncome: 6400, overtimeProb: 0.32, baseAttritionProb: 0.12, weight: 6 },
  { department: 'Operations & Finance', jobRole: 'Operations Analyst', baseIncome: 6200, overtimeProb: 0.26, baseAttritionProb: 0.09, weight: 12 },
  { department: 'Operations & Finance', jobRole: 'Financial Analyst', baseIncome: 7600, overtimeProb: 0.24, baseAttritionProb: 0.08, weight: 10 },
];

// Deterministic PRNG (Mulberry32) so charts & unit tests are 100% reproducible
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted<T extends { weight: number }>(items: T[], rand: () => number): T {
  const total = items.reduce((acc, item) => acc + item.weight, 0);
  let threshold = rand() * total;
  for (const item of items) {
    threshold -= item.weight;
    if (threshold <= 0) return item;
  }
  return items[items.length - 1];
}

// Weighted exit month distribution reflecting Q1 post-appraisal & Q3 seasonal peaks
const EXIT_MONTH_WEIGHTS = [
  { month: 'Jan', weight: 6 },
  { month: 'Feb', weight: 11 },
  { month: 'Mar', weight: 15 },
  { month: 'Apr', weight: 10 },
  { month: 'May', weight: 7 },
  { month: 'Jun', weight: 7 },
  { month: 'Jul', weight: 8 },
  { month: 'Aug', weight: 12 },
  { month: 'Sep', weight: 11 },
  { month: 'Oct', weight: 6 },
  { month: 'Nov', weight: 4 },
  { month: 'Dec', weight: 3 },
];

const HIRE_MONTH_WEIGHTS = [
  { month: 'Jan', weight: 10 },
  { month: 'Feb', weight: 8 },
  { month: 'Mar', weight: 7 },
  { month: 'Apr', weight: 9 },
  { month: 'May', weight: 10 },
  { month: 'Jun', weight: 11 },
  { month: 'Jul', weight: 12 },
  { month: 'Aug', weight: 10 },
  { month: 'Sep', weight: 9 },
  { month: 'Oct', weight: 6 },
  { month: 'Nov', weight: 5 },
  { month: 'Dec', weight: 3 },
];

export function generateDefaultHRDataset(count = 320): EmployeeRecord[] {
  const rand = createRng(20260319);
  const records: EmployeeRecord[] = [];

  for (let i = 0; i < count; i++) {
    const roleCfg = pickWeighted(ROLE_CONFIGS, rand);
    const firstName = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
    const lastName = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];

    const genderRoll = rand();
    const gender: Gender =
      genderRoll < 0.47 ? 'Female' : genderRoll < 0.96 ? 'Male' : 'Non-Binary';

    // Tenure distribution skewed realistic (more 0-6 year employees)
    const tenureRaw = Math.pow(rand(), 1.55) * 16;
    const yearsAtCompany = Math.round(tenureRaw * 10) / 10;
    const age = Math.min(60, Math.max(22, Math.round(23 + yearsAtCompany + rand() * 18)));

    const eduRoll = rand();
    const education: EducationLevel =
      roleCfg.jobRole === 'Research Scientist'
        ? eduRoll < 0.45
          ? 'PhD'
          : 'Masters'
        : eduRoll < 0.14
          ? 'Associate'
          : eduRoll < 0.64
            ? 'Bachelors'
            : eduRoll < 0.92
              ? 'Masters'
              : 'PhD';

    const eduBonus =
      education === 'PhD' ? 1400 : education === 'Masters' ? 650 : education === 'Bachelors' ? 150 : -350;
    const tenureBonus = yearsAtCompany * 260;
    const noise = (rand() - 0.5) * 1400;
    const monthlyIncome = Math.max(3100, Math.round((roleCfg.baseIncome + eduBonus + tenureBonus + noise) / 50) * 50);

    const yearsSinceLastPromotion = Math.min(
      Math.floor(yearsAtCompany),
      Math.floor(rand() * Math.min(8, Math.max(2, yearsAtCompany + 1)))
    );

    const overtime = rand() < roleCfg.overtimeProb;

    // Attrition probability model driven by real HR statistical patterns
    let attritionProb = roleCfg.baseAttritionProb;
    if (overtime) attritionProb += 0.19;
    if (yearsAtCompany <= 2.2) attritionProb += 0.11;
    if (monthlyIncome < 5200) attritionProb += 0.08;
    if (yearsSinceLastPromotion >= 3 && yearsAtCompany >= 3) attritionProb += 0.07;
    if (yearsAtCompany >= 9) attritionProb -= 0.05;
    attritionProb = Math.min(0.68, Math.max(0.03, attritionProb));

    const attrition = rand() < attritionProb;

    // Satisfaction & WLB scores reflect realistic divergence between active vs departed employees
    const sampleLikert = (meanShift: number): number => {
      const base = 2.85 + meanShift + (rand() - 0.5) * 2.1;
      return Math.min(4, Math.max(1, Math.round(base)));
    };

    const jobSatisfaction = sampleLikert(attrition ? -0.68 : 0.12);
    const workLifeBalance = sampleLikert((attrition ? -0.58 : 0.1) + (overtime ? -0.45 : 0.18));
    const environmentSatisfaction = sampleLikert(attrition ? -0.5 : 0.15);

    const perfBase = 3.55 + (overtime ? 0.15 : 0) + (rand() - 0.4) * 1.1;
    const performanceRating = Math.min(5.0, Math.max(2.6, Math.round(perfBase * 10) / 10));

    const exitMonth = attrition ? pickWeighted(EXIT_MONTH_WEIGHTS, rand).month : null;
    const hireMonth = pickWeighted(HIRE_MONTH_WEIGHTS, rand).month;

    records.push({
      id: `EMP-${1001 + i}`,
      name: `${firstName} ${lastName}`,
      department: roleCfg.department,
      jobRole: roleCfg.jobRole,
      gender,
      age,
      education,
      monthlyIncome,
      yearsAtCompany,
      yearsSinceLastPromotion,
      overtime,
      jobSatisfaction,
      workLifeBalance,
      environmentSatisfaction,
      performanceRating,
      attrition,
      exitMonth,
      hireMonth,
    });
  }

  return records;
}

export const DEFAULT_HR_DATASET: EmployeeRecord[] = generateDefaultHRDataset(320);

export const ALL_MONTHS = [...MONTHS];
