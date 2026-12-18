import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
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

export interface DocxReportPayload {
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
}

const NAVY = '1E3A8A';
const SLATE_DARK = '0F172A';
const SLATE_MUTED = '475569';
const BORDER_LIGHT = 'CBD5E1';
const HEADER_FILL = 'EFF6FF';
const ROW_ALT_FILL = 'F8FAFC';

function sectionHeading(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 340, after: 140 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: BORDER_LIGHT, space: 4 },
    },
    children: [
      new TextRun({
        text,
        bold: true,
        color: NAVY,
        size: 28,
        font: 'Calibri',
      }),
    ],
  });
}

function subHeading(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 80 },
    children: [
      new TextRun({
        text,
        bold: true,
        color: SLATE_DARK,
        size: 23,
        font: 'Calibri',
      }),
    ],
  });
}

function bodyParagraph(text: string, boldPrefix?: string): Paragraph {
  const runs: TextRun[] = [];
  if (boldPrefix) {
    runs.push(
      new TextRun({
        text: boldPrefix,
        bold: true,
        color: SLATE_DARK,
        size: 21,
        font: 'Calibri',
      })
    );
  }
  runs.push(
    new TextRun({
      text,
      color: '1E293B',
      size: 21,
      font: 'Calibri',
    })
  );

  return new Paragraph({
    spacing: { after: 120, line: 276 },
    children: runs,
  });
}

function bulletParagraph(lead: string, detail: string): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 90, line: 268 },
    children: [
      new TextRun({ text: `${lead}: `, bold: true, color: SLATE_DARK, size: 21, font: 'Calibri' }),
      new TextRun({ text: detail, color: '1E293B', size: 21, font: 'Calibri' }),
    ],
  });
}

function buildStyledTable(headers: string[], rows: string[][]): Table {
  const cellBorders = {
    top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_LIGHT },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_LIGHT },
    left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_LIGHT },
    right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_LIGHT },
  };

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(
      (header) =>
        new TableCell({
          borders: cellBorders,
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: HEADER_FILL },
          margins: { top: 100, bottom: 100, left: 130, right: 130 },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: header,
                  bold: true,
                  color: NAVY,
                  size: 19,
                  font: 'Calibri',
                }),
              ],
            }),
          ],
        })
    ),
  });

  const dataRows = rows.map(
    (row, idx) =>
      new TableRow({
        children: row.map(
          (val) =>
            new TableCell({
              borders: cellBorders,
              shading:
                idx % 2 === 1
                  ? { type: ShadingType.CLEAR, color: 'auto', fill: ROW_ALT_FILL }
                  : undefined,
              margins: { top: 85, bottom: 85, left: 130, right: 130 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: val,
                      color: SLATE_DARK,
                      size: 19,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            })
        ),
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...dataRows],
  });
}

export async function generateHRReportDocxBlob(payload: DocxReportPayload): Promise<Blob> {
  const {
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
  } = payload;

  const peakMonth = [...monthlyTrend].sort((a, b) => b.exits - a.exits)[0];
  const topDept = [...deptStats].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const safestDept = [...deptStats].sort((a, b) => a.attritionRate - b.attritionRate)[0];

  const doc = new Document({
    creator: profile.studentName || 'HR Analytics Intern',
    title: 'Week 3 Task: HR Data Visualization & Reporting',
    description: 'Comprehensive HR Analytics Data Visualization and Storytelling Report',
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1080, bottom: 1080, left: 1120, right: 1120 },
          },
        },
        children: [
          // Title Banner
          new Paragraph({
            spacing: { before: 120, after: 80 },
            children: [
              new TextRun({
                text: profile.cohortTitle || 'Week 3 Task — Data Visualization & Reporting',
                bold: true,
                color: NAVY,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: 'Workforce Attrition & Retention: HR Data Visualization Report',
                bold: true,
                color: SLATE_DARK,
                size: 40,
                font: 'Calibri',
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 260 },
            children: [
              new TextRun({
                text: 'Translating statistical workforce findings into clear visual stories and actionable recommendations for HR decision-makers.',
                italics: true,
                color: SLATE_MUTED,
                size: 22,
                font: 'Calibri',
              }),
            ],
          }),

          // Metadata block table
          buildStyledTable(
            ['Prepared By', 'Institution & Program', 'Submission Date', 'Dataset Scope'],
            [
              [
                `${profile.studentName}${profile.internId ? ` (${profile.internId})` : ''}`,
                `${profile.university} — ${profile.degreeProgram}`,
                profile.submissionDate,
                `${kpis.totalEmployees} Employees (${activeFilterSummary})`,
              ],
            ]
          ),

          ...(profile.githubUrl
            ? [
                new Paragraph({
                  spacing: { before: 120, after: 80 },
                  children: [
                    new TextRun({
                      text: 'GitHub Repository: ',
                      bold: true,
                      color: SLATE_DARK,
                      size: 19,
                      font: 'Calibri',
                    }),
                    new TextRun({
                      text: profile.githubUrl,
                      color: NAVY,
                      size: 19,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ]
            : []),

          // Section 1: Executive Summary
          sectionHeading('1. Executive Summary'),
          bodyParagraph(
            `This report accompanies our interactive PeoplePulse HR Analytics dashboard built for the Week 3 Data Visualization & Reporting assignment. Analyzing ${kpis.totalEmployees} workforce records across four core business units, we identified an overall voluntary attrition rate of ${kpis.attritionRate}% (${kpis.attritedEmployees} departed employees and ${kpis.activeEmployees} active employees), an average monthly salary of $${kpis.avgMonthlyIncome.toLocaleString()}, and an average job satisfaction score of ${kpis.avgJobSatisfaction} out of 4.0.`
          ),
          bodyParagraph(
            `Our primary goal was to convert statistical outputs into an intuitive, decision-ready visual narrative that HR managers with or without a data science background can read in under five minutes. Three clear drivers explain the majority of voluntary turnover: chronic overtime exposure (${kpis.overtimeAttritionRate}% attrition vs. ${kpis.nonOvertimeAttritionRate}% for standard schedules), departmental workload concentration in ${topDept?.department ?? 'Sales'} (${topDept?.attritionRate ?? 0}% attrition), and early-career compensation gaps among employees earning under $5,000 per month.`
          ),

          // Executive KPI Snapshot Table
          subHeading('Key Workforce Metrics Snapshot'),
          buildStyledTable(
            ['HR Metric', 'Observed Value', 'Business Interpretation for HR Leadership'],
            [
              ['Total Workforce Analyzed', `${kpis.totalEmployees} employees`, `${kpis.activeEmployees} active · ${kpis.attritedEmployees} attrited`],
              ['Overall Attrition Rate', `${kpis.attritionRate}%`, 'Primary retention health benchmark across all departments'],
              ['Overtime vs. Regular Attrition', `${kpis.overtimeAttritionRate}% vs. ${kpis.nonOvertimeAttritionRate}%`, `Overtime staff leave at ${kpis.overtimeRiskMultiplier}x the rate of standard-hour staff`],
              ['Average Monthly Income', `$${kpis.avgMonthlyIncome.toLocaleString()}`, `Active avg $${kpis.avgSalaryActive.toLocaleString()} vs. Departed avg $${kpis.avgSalaryAttrited.toLocaleString()}`],
              ['Average Job Satisfaction', `${kpis.avgJobSatisfaction} / 4.0`, 'Leading sentiment indicator tied directly to retention stability'],
              ['Average Company Tenure', `${kpis.avgTenure} years`, 'Tracks institutional knowledge depth and onboarding durability'],
            ]
          ),

          // Section 2: Visual Design Rationale & Metric Selection
          sectionHeading('2. Visual Design Rationale & Choice of Metrics'),
          bodyParagraph(
            'A dashboard fails if non-technical HR professionals have to decode cluttered charts or statistical jargon. Every visual decision in our dashboard follows four core data storytelling principles:'
          ),
          bulletParagraph(
            'Color Restraint & Semantic Clarity',
            'Neutral slate surfaces keep attention on the data. Deep cobalt blue represents baseline workforce volume and active employees, warm amber flags moderate risk or hiring variance, and crimson red is reserved exclusively for attrition and high-risk alerts. Color is always paired with explicit text labels and legends for accessibility.'
          ),
          bulletParagraph(
            'Chart Selection Matched to the HR Question',
            'Combo bar-and-line charts compare departmental headcount (scale) alongside attrition percentage (rate) without distorting small departments. Grouped bars expose side-by-side overtime gaps within identical job roles. A 12-month dual area/line view highlights seasonal post-appraisal exit spikes.'
          ),
          bulletParagraph(
            'Plain-English Annotations & Legends',
            'Every visualization includes explicit axis titles, units ($, %, years, 1–4 Likert scale), interactive hover tooltips, and a concise "HR Takeaway" callout underneath summarizing the conclusion in everyday business language.'
          ),
          bulletParagraph(
            'Interactive Decision Filtering',
            'HR business partners can slice all five visualizations simultaneously by Department, Gender, Overtime Status, and Tenure Band to test hypotheses during live leadership meetings.'
          ),

          // Section 3: Visualization-by-Visualization Analysis & Insights
          sectionHeading('3. Visualization Findings & Statistical Insights'),

          subHeading('3.1 Department Headcount & Attrition Comparison'),
          bodyParagraph(
            deptStats.length > 1
              ? `Across departments, attrition is unevenly distributed. ${topDept?.department ?? 'Sales'} experiences the highest voluntary exit rate at ${topDept?.attritionRate ?? 0}% (${topDept?.attrited ?? 0} of ${topDept?.headcount ?? 0} employees), while ${safestDept?.department ?? 'Operations & Finance'} shows the strongest retention with ${safestDept?.attritionRate ?? 0}% attrition. Visualizing headcount next to attrition percentage ensures HR leaders balance both high-rate hotspots and high-volume teams.`
              : `Within the filtered ${topDept?.department ?? 'department'} segment, voluntary attrition stands at ${topDept?.attritionRate ?? 0}% (${topDept?.attrited ?? 0} of ${topDept?.headcount ?? 0} employees), paired with ${topDept?.overtimeRate ?? 0}% overtime prevalence and an average monthly salary of $${(topDept?.avgIncome ?? 0).toLocaleString()}.`
          ),
          buildStyledTable(
            ['Department', 'Headcount', 'Exits', 'Attrition Rate', 'Avg. Monthly Pay', 'Overtime Share'],
            deptStats.map((d) => [
              d.department,
              String(d.headcount),
              String(d.attrited),
              `${d.attritionRate}%`,
              `$${d.avgIncome.toLocaleString()}`,
              `${d.overtimeRate}%`,
            ])
          ),

          subHeading('3.2 Overtime Impact Across Job Roles (Primary Risk Driver)'),
          bodyParagraph(
            `Overtime stands out as the clearest controllable predictor of employee exits. Overall, ${kpis.overtimeShare}% of the workforce works overtime, yet their attrition rate is ${kpis.overtimeAttritionRate}%—roughly ${kpis.overtimeRiskMultiplier} times higher than the ${kpis.nonOvertimeAttritionRate}% rate among employees working standard hours. Comparing roles side-by-side confirms this pattern holds even within the exact same job title.`
          ),
          buildStyledTable(
            ['Job Role', 'Total Staff', 'Overtime Attrition %', 'Regular-Hour Attrition %'],
            overtimeRoleStats.map((r) => [
              r.role,
              String(r.totalHeadcount),
              `${r.overtimeAttritionRate}%`,
              `${r.regularAttritionRate}%`,
            ])
          ),

          subHeading('3.3 12-Month Hiring vs. Attrition Seasonality'),
          bodyParagraph(
            `Plotting monthly departures against onboarding flow reveals clear calendar seasonality. Exits peak in ${peakMonth?.month ?? 'Mar'} (${peakMonth?.exits ?? 0} departures), aligning with the period immediately following annual performance appraisals and bonus payouts, followed by a secondary late-summer wave in August–September. HR teams can time retention check-ins 60 days ahead of these predictable windows.`
          ),

          subHeading('3.4 Compensation Bands & Early-Tenure Vulnerability'),
          bodyParagraph(
            `Departed employees earned an average of $${kpis.avgSalaryAttrited.toLocaleString()}/month compared to $${kpis.avgSalaryActive.toLocaleString()}/month for retained staff. Breaking attrition down by pay band and tenure confirms that entry-level employees earning under $5,000/month and employees within their first 0–2 years at the company account for the steepest turnover concentration.`
          ),
          buildStyledTable(
            ['Monthly Salary Band', 'Headcount', 'Departed', 'Attrition Rate', 'Band Avg. Pay'],
            salaryStats.map((b) => [
              b.band,
              String(b.headcount),
              String(b.attrited),
              `${b.attritionRate}%`,
              `$${b.avgIncome.toLocaleString()}`,
            ])
          ),

          new Paragraph({ spacing: { before: 140 }, children: [] }),

          buildStyledTable(
            ['Tenure Band', 'Headcount', 'Departed', 'Attrition Rate', 'Band Avg. Pay'],
            tenureStats.map((t) => [
              t.band,
              String(t.headcount),
              String(t.attrited),
              `${t.attritionRate}%`,
              `$${t.avgIncome.toLocaleString()}`,
            ])
          ),

          subHeading('3.5 Employee Sentiment: Active vs. Departed Comparison'),
          bodyParagraph(
            'Comparing survey averages (1–4 scale) demonstrates a measurable drop across Job Satisfaction, Work-Life Balance, and Work Environment among departed staff—reinforcing that pulse surveys act as reliable early warning indicators before resignations occur.'
          ),
          buildStyledTable(
            ['Survey Dimension (1–4 Scale)', 'Active Employees Avg.', 'Departed Employees Avg.', 'Sentiment Gap'],
            satisfactionStats.map((s) => [
              s.metric,
              s.activeAvg.toFixed(2),
              s.attritedAvg.toFixed(2),
              `+${s.gap.toFixed(2)} pts`,
            ])
          ),

          // Section 4: Actionable HR Recommendations
          sectionHeading('4. Prioritized Data-Driven HR Recommendations'),
          bodyParagraph(
            'Based on the visual evidence above, we propose four practical interventions prioritized by business impact and speed of implementation:'
          ),
          ...recommendations.flatMap((rec, idx) => [
            subHeading(`${idx + 1}. [${rec.priority} Priority] ${rec.title}`),
            bodyParagraph(rec.targetGroup, 'Target Segment: '),
            bodyParagraph(rec.evidence, 'Supporting Data: '),
            bodyParagraph(rec.action, 'Recommended Action: '),
            bodyParagraph(rec.expectedImpact, 'Expected Outcome: '),
          ]),

          // Section 5: Conclusion
          sectionHeading('5. Conclusion'),
          bodyParagraph(
            'Effective HR analytics bridges the gap between raw spreadsheets and people-centered leadership. By pairing an interactive, filterable visual dashboard with clear plain-English storytelling and concrete retention targets, this Week 3 deliverable equips HR decision-makers to shift from reactive backfilling toward proactive retention.'
          ),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 280 },
            children: [
              new TextRun({
                text: `Submitted by ${profile.studentName || 'Student Analyst'} · ${profile.submissionDate}`,
                italics: true,
                color: SLATE_MUTED,
                size: 19,
                font: 'Calibri',
              }),
            ],
          }),
        ],
      },
    ],
  });

  return Packer.toBlob(doc);
}
