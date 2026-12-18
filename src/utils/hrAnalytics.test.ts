import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_HR_DATASET } from '../data/hrDataset';
import {
  computeDepartmentStats,
  computeMonthlyTrend,
  computeOvertimeByRoleStats,
  computeRecommendations,
  computeSalaryBandStats,
  computeSatisfactionComparison,
  computeSummaryKPIs,
  computeTenureBandStats,
  countWords,
  exportEmployeesToCSV,
  filterEmployees,
  generateSubmissionDescription,
  parseEmployeeCSV,
} from './hrAnalytics';

test('default HR dataset has 320 deterministic records with realistic attrition patterns', () => {
  assert.equal(DEFAULT_HR_DATASET.length, 320);
  const kpis = computeSummaryKPIs(DEFAULT_HR_DATASET);
  assert.equal(kpis.totalEmployees, 320);
  assert.equal(kpis.activeEmployees + kpis.attritedEmployees, 320);
  assert.ok(kpis.attritionRate > 10 && kpis.attritionRate < 35, `Expected realistic attrition, got ${kpis.attritionRate}%`);
  assert.ok(
    kpis.overtimeAttritionRate > kpis.nonOvertimeAttritionRate,
    `Overtime attrition (${kpis.overtimeAttritionRate}%) should exceed non-overtime (${kpis.nonOvertimeAttritionRate}%)`
  );
});

test('filterEmployees narrows records accurately across all filter dimensions', () => {
  const salesOnly = filterEmployees(DEFAULT_HR_DATASET, {
    department: 'Sales',
    gender: 'All',
    overtime: 'All',
    tenureBand: 'All',
  });
  assert.ok(salesOnly.length > 0 && salesOnly.length < DEFAULT_HR_DATASET.length);
  assert.ok(salesOnly.every((e) => e.department === 'Sales'));

  const overtimeOnly = filterEmployees(DEFAULT_HR_DATASET, {
    department: 'All',
    gender: 'All',
    overtime: 'Yes',
    tenureBand: 'All',
  });
  assert.ok(overtimeOnly.every((e) => e.overtime === true));
});

test('empty dataset returns clean zeroed KPIs without NaN', () => {
  const kpis = computeSummaryKPIs([]);
  assert.equal(kpis.totalEmployees, 0);
  assert.equal(kpis.attritionRate, 0);
  assert.equal(kpis.avgMonthlyIncome, 0);
  assert.equal(Number.isNaN(kpis.overtimeRiskMultiplier), false);
});

test('chart aggregations cover departments, roles, 12 months, bands, and satisfaction gaps', () => {
  const deptStats = computeDepartmentStats(DEFAULT_HR_DATASET);
  assert.equal(deptStats.length, 4);

  const roleStats = computeOvertimeByRoleStats(DEFAULT_HR_DATASET);
  assert.equal(roleStats.length, 6);

  const monthly = computeMonthlyTrend(DEFAULT_HR_DATASET);
  assert.equal(monthly.length, 12);

  const salaryBands = computeSalaryBandStats(DEFAULT_HR_DATASET);
  assert.equal(salaryBands.length, 4);

  const tenureBands = computeTenureBandStats(DEFAULT_HR_DATASET);
  assert.equal(tenureBands.length, 4);

  const satisfaction = computeSatisfactionComparison(DEFAULT_HR_DATASET);
  assert.equal(satisfaction.length, 3);
  assert.ok(satisfaction[0].activeAvg > satisfaction[0].attritedAvg);
});

test('submission description satisfies minimum 200-word requirement', () => {
  const kpis = computeSummaryKPIs(DEFAULT_HR_DATASET);
  const deptStats = computeDepartmentStats(DEFAULT_HR_DATASET);
  const tenureStats = computeTenureBandStats(DEFAULT_HR_DATASET);
  const salaryStats = computeSalaryBandStats(DEFAULT_HR_DATASET);
  const description = generateSubmissionDescription(
    {
      studentName: 'Prithviraj Ahirwar',
      university: 'Sagar Institute of Science and Technology',
      degreeProgram: 'B.Tech — Data & HR Analytics',
      internId: '',
      cohortTitle: 'Week 3 Task — Data Visualization & Reporting',
      githubUrl: '',
      submissionDate: '2026-12-18',
    },
    kpis,
    deptStats,
    tenureStats,
    salaryStats
  );
  const words = countWords(description);
  assert.ok(words >= 200, `Expected >= 200 words for submission requirement, got ${words}`);

  const recs = computeRecommendations(kpis, deptStats, salaryStats, tenureStats);
  assert.equal(recs.length, 4);
});

test('CSV export and parse round-trip preserves records and rejects invalid headers', () => {
  const sample = DEFAULT_HR_DATASET.slice(0, 10);
  const csv = exportEmployeesToCSV(sample);
  const parsed = parseEmployeeCSV(csv);
  assert.equal(parsed.error, null);
  assert.equal(parsed.records.length, 10);
  assert.equal(parsed.records[0].id, sample[0].id);
  assert.equal(parsed.records[0].monthlyIncome, sample[0].monthlyIncome);

  const bad = parseEmployeeCSV('Foo,Bar\n1,2');
  assert.ok(bad.error !== null);
  assert.equal(bad.records.length, 0);
});
