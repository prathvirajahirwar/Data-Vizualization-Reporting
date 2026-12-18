# PeoplePulse HR — Workforce Attrition & Retention Analytics Dashboard

**Week 3 Task: Data Visualization & Reporting**  
**Author:** Prithviraj Ahirwar  
**Institution:** Sagar Institute of Science and Technology  

---

## Project Overview

PeoplePulse HR is an interactive HR analytics dashboard and automated reporting tool built to transform statistical workforce findings into clear, executive-ready visualizations. Designed for both technical analysts and non-technical HR professionals, the application pairs interactive data slicing with plain-English takeaways and a one-click Microsoft Word (`.docx`) analytical report export.

### Key Objectives Addressed
- **Data Storytelling:** Presents complex HR attrition patterns using clear visual hierarchy, consistent semantic color coding, full axis labels, legends, and concise HR Takeaways under every visualization.
- **Interactive Decision Support:** Allows HR managers to filter all KPIs, charts, and exported reports live by Department, Gender, Tenure Band, and Overtime Schedule.
- **Automated Reporting:** Generates a formatted Microsoft Word (`.docx`) report and a print-ready PDF view covering visual design rationale, metric selection, statistical breakdown tables, and prioritized retention recommendations.
- **Custom Dataset Support:** Includes a deterministic 320-employee HR benchmark dataset and supports uploading custom HR `.csv` datasets directly in the Workforce Explorer.

---

## Key Analytical Findings (Benchmark Dataset — 320 Employees)

| HR Metric | Observed Value | Key Insight |
| :--- | :--- | :--- |
| **Total Workforce Analyzed** | 320 employees | 248 active · 72 voluntary exits |
| **Voluntary Attrition Rate** | 22.5% | Above the standard 15% HR retention benchmark |
| **Average Monthly Income** | $8,753 | Active avg. $8,957 vs. Departed avg. $8,049 |
| **Overtime Attrition Risk** | 2.5x higher | Overtime staff leave at 37.4% vs. 15.0% for standard hours |
| **Highest-Risk Department** | Sales (25.0%) | Followed closely by HR; Operations & Finance shows lowest attrition |
| **Compensation Vulnerability** | < $5k/mo (54.5%) | Entry-level pay band exhibits the sharpest voluntary exit rate |
| **Sentiment Gap (1–4 Scale)** | +0.75 pts | Active employees score noticeably higher on Job Satisfaction & Work-Life Balance |

---

## Dashboard Visualizations Included

1. **Department Headcount vs. Attrition Rate** — Dual-axis combo bar and line chart comparing team scale against voluntary turnover rate and organizational benchmark.
2. **Monthly Hiring vs. Voluntary Exits (12-Month Seasonality)** — Area and line trend chart highlighting seasonal exit clusters against hiring volume.
3. **Overtime vs. Standard Schedule Attrition by Job Role** — Horizontal grouped bar chart isolating burnout-driven exits within identical job roles.
4. **Employee Sentiment: Active vs. Departed** — Side-by-side comparison across Job Satisfaction, Work-Life Balance, and Work Environment against a 3.0/4.0 target line.
5. **Retention Vulnerability by Compensation & Tenure Band** — Interactive switcher analyzing attrition risk across monthly salary brackets and company tenure groups.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Data Visualization:** Recharts
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Word Document Export:** `docx` (OOXML `.docx` generation in the browser)
- **Testing:** Node built-in test runner (`node:test`) with `tsx`

---

## Repository Structure

```text
├── index.html                        # HTML entry point & typography setup
├── package.json                      # Project metadata, scripts, and dependencies
├── tsconfig.json                     # TypeScript compiler configuration
├── vite.config.ts                    # Vite build & React/Tailwind setup
├── .gitignore                        # Excludes node_modules, dist, and local files
├── README.md                         # Project documentation
└── src/
    ├── main.tsx                      # React application bootstrap
    ├── index.css                     # Tailwind CSS & print-to-PDF styling
    ├── App.tsx                       # Workspace layout, filters, and .docx export handler
    ├── types/
    │   └── hr.ts                     # TypeScript interfaces for HR metrics & records
    ├── data/
    │   └── hrDataset.ts              # Deterministic 320-employee HR analytics dataset
    ├── utils/
    │   ├── hrAnalytics.ts            # Pure KPI, chart aggregation, insights & CSV logic
    │   ├── hrAnalytics.test.ts       # Unit tests for analytics and CSV parsing
    │   └── docxReportGenerator.ts    # Client-side Microsoft Word (.docx) report builder
    └── components/
        ├── Sidebar.tsx               # Navigation sidebar and author attribution
        ├── HeaderBar.tsx             # Breadcrumb header and Word report export action
        ├── DashboardView.tsx         # Filter bar, KPI strip, and 5 interactive charts
        ├── ReportView.tsx            # Full narrative analytical report & print view
        └── ExplorerView.tsx          # Searchable employee table & CSV import/export
```

---

## Getting Started Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Run unit tests for the analytics engine
npx tsx --test src/utils/hrAnalytics.test.ts

# 4. Build for production
npm run build
```

---

## Author

**Prithviraj Ahirwar**  
Sagar Institute of Science and Technology
