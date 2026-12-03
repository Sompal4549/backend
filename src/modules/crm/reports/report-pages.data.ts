type Tone = string;
type StatusIconKind = string;
type ReportKey = string;
type ReportCell = any;
type ReportPage = any;

const base = { from: "2026-10-01", to: "2026-10-14", asOf: "2026-10-14" };
const branch = { key: "branch", label: "Branch", options: ["All Branches", "Ghaziabad", "Noida", "Jaipur"] };
const department = {
  key: "department",
  label: "Department",
  options: ["All Departments", "Sales", "Projects", "Production", "Purchase", "Accounts", "Service"],
};

const pct = (value: number): ReportCell => ({ text: `${value}%`, bar: value, sort: value });
const link = (text: string, href: string): ReportCell => ({ text, href, tone: "info" });
const st = (text: string, tone: Tone, status: StatusIconKind): ReportCell => ({ text, tone, status });
const bold = (text: string | number, tone?: "brand" | "danger"): ReportCell => ({
  text: String(text),
  bold: true,
  tone,
});

export const reportPagesMock: Record<ReportKey, ReportPage> = {
  /* 085 */
  sales: {
    key: "sales",
    title: "Sales Conversion Report",
    description: "Conversion performance from leads to closed deals.",
    ...base,
    filters: [
      branch,
      department,
      { key: "owner", label: "Owner", options: ["All Owners", "Simran Kaur", "Amit Mehta", "Ritu Sharma"] },
    ],
    applyLabel: "Apply",
    kpiStyle: "cards",
    kpis: [
      { label: "Revenue", value: "₹18.4L", icon: "coins" },
      { label: "Target", value: "₹25L", icon: "target" },
      { label: "Achievement", value: "74%", icon: "chart" },
      { label: "Closed Won", value: "18", icon: "trophy" },
      { label: "Closed Lost", value: "5", icon: "x-circle" },
    ],
    layout: [
      {
        cols: "xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
        blocks: [
          {
            kind: "table",
            title: "Performance by Business Type",
            icon: "chart",
            columns: [
              { key: "type", label: "Business Type" },
              { key: "won", label: "Won (Deals)", align: "right" },
              { key: "revenue", label: "Revenue (₹)", align: "right" },
              { key: "target", label: "Target (₹)", align: "right" },
              { key: "achievement", label: "Achievement" },
              { key: "action", label: "Action", align: "right" },
            ],
            rows: [
              {
                type: link("Equipment", "/sales/leads/pipeline"),
                won: 8,
                revenue: "₹8,00,000.00",
                target: "₹10,00,000.00",
                achievement: pct(80),
                action: link("View Deals", "/sales/leads/pipeline"),
              },
              {
                type: link("Turnkey", "/sales/leads/pipeline"),
                won: 4,
                revenue: "₹8,40,000.00",
                target: "₹12,00,000.00",
                achievement: pct(70),
                action: link("View Deals", "/sales/leads/pipeline"),
              },
              {
                type: link("Consultancy", "/sales/leads/pipeline"),
                won: 6,
                revenue: "₹2,00,000.00",
                target: "₹3,00,000.00",
                achievement: pct(67),
                action: link("View Deals", "/sales/leads/pipeline"),
              },
            ],
            total: {
              type: bold("Total"),
              won: bold(18),
              revenue: bold("₹18,40,000.00"),
              target: bold("₹25,00,000.00"),
              achievement: pct(74),
              action: "-",
            },
          },
          {
            kind: "funnel",
            title: "Sales Funnel",
            icon: "funnel",
            steps: [
              { label: "Leads", value: 128 },
              { label: "Qualified", value: 32 },
              { label: "Won", value: 18 },
            ],
          },
        ],
      },
      {
        cols: "xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
        blocks: [
          {
            kind: "metrics",
            title: "Conversion Metrics",
            icon: "percent",
            items: [
              { label: "Closed Deal Win Rate", value: "78%", sub: "18 / (18 + 5)", icon: "trophy" },
              { label: "Lead-to-Won Conversion", value: "14.1%", sub: "18 / 128", icon: "users" },
            ],
          },
        ],
      },
    ],
  },

  /* 086 */
  "lead-sources": {
    key: "lead-sources",
    title: "Lead Sources Report",
    description: "Lead generation performance by source with conversion insights.",
    ...base,
    filters: [
      branch,
      department,
      { key: "owner", label: "Owner", options: ["All Owners", "Simran Kaur", "Amit Mehta"] },
      { key: "status", label: "Status", options: ["All Statuses", "New", "Qualified", "Won", "Lost"] },
    ],
    applyLabel: "Apply",
    kpiStyle: "cards",
    kpis: [
      { label: "Total Leads", value: "128", icon: "users" },
      { label: "Qualified Leads", value: "32", icon: "funnel" },
      { label: "Won Leads", value: "18", icon: "trophy" },
      { label: "Lead-to-Won Conversion", value: "14.1%", icon: "chart" },
    ],
    layout: [
      {
        cols: "xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]",
        blocks: [
          {
            kind: "table",
            title: "Lead Performance by Source",
            icon: "layers",
            meta: "Period: 1 – 14 Oct 2026 | As of: 14 Oct 2026",
            columns: [
              { key: "source", label: "Source" },
              { key: "leads", label: "Leads", align: "right", sortable: true },
              { key: "qualified", label: "Qualified", align: "right", sortable: true },
              { key: "won", label: "Won", align: "right", sortable: true },
              { key: "conversion", label: "Conversion", align: "right", sortable: true },
              { key: "share", label: "Lead Share" },
            ],
            rows: [
              {
                source: "Website",
                leads: 52,
                qualified: 14,
                won: 8,
                conversion: { text: "15.4%", sort: 15.4 },
                share: { text: "40.6%", bar: 40.6, sort: 40.6 },
              },
              {
                source: "Social",
                leads: 38,
                qualified: 9,
                won: 5,
                conversion: { text: "13.2%", sort: 13.2 },
                share: { text: "29.7%", bar: 29.7, sort: 29.7 },
              },
              {
                source: "Existing Database",
                leads: 24,
                qualified: 5,
                won: 3,
                conversion: { text: "12.5%", sort: 12.5 },
                share: { text: "18.8%", bar: 18.8, sort: 18.8 },
              },
              {
                source: "Referral",
                leads: 14,
                qualified: 4,
                won: 2,
                conversion: { text: "14.3%", sort: 14.3 },
                share: { text: "10.9%", bar: 10.9, sort: 10.9 },
              },
            ],
            total: {
              source: bold("Total"),
              leads: bold(128),
              qualified: bold(32),
              won: bold(18),
              conversion: bold("14.1%"),
              share: { text: "100.0%", bar: 100, bold: true },
            },
          },
          {
            kind: "table",
            title: "New Leads Today",
            icon: "calendar",
            meta: "Today: 14 Oct 2026",
            columns: [
              { key: "source", label: "Source" },
              { key: "count", label: "New Leads", align: "right" },
            ],
            rows: [
              { source: "Website", count: 12 },
              { source: "Social", count: 7 },
              { source: "Existing Database", count: 3 },
              { source: "Referral", count: 2 },
            ],
            total: { source: bold("Total"), count: bold(24) },
          },
        ],
      },
      {
        blocks: [
          {
            kind: "insights",
            title: "Key Insights",
            icon: "trend",
            items: [
              "Total leads in the selected period: 128, with 32 qualified and 18 won.",
              "Overall lead-to-won conversion: 14.1%.",
              "Website contributed the highest share of leads (40.6%) and highest conversion (15.4%).",
            ],
          },
        ],
      },
    ],
  },

  /* 087 */
  quotations: {
    key: "quotations",
    title: "Quotations & Orders Report",
    description: "Historical quotation performance and linked order conversion.",
    ...base,
    filters: [branch, department],
    applyLabel: "Run Report",
    kpiStyle: "cards",
    kpis: [
      { label: "Quotation count", value: "34", icon: "file" },
      { label: "Accepted", value: "8", icon: "check" },
      { label: "Converted orders", value: "8", icon: "layers" },
      { label: "Acceptance", value: "23.5%", sub: "(8 of 34 quotations)", icon: "chart" },
    ],
    layout: [
      {
        blocks: [
          {
            kind: "table",
            title: "Quotation status breakdown",
            icon: "layers",
            columns: [
              { key: "status", label: "Status" },
              { key: "count", label: "Count", align: "right" },
              { key: "share", label: "% of total", align: "right" },
              { key: "bar", label: "Share (of 34)" },
              { key: "ratio", label: "", align: "right" },
            ],
            rows: [
              {
                status: st("Draft", "neutral", "dot"),
                count: 5,
                share: "14.7%",
                bar: { text: "", bar: 14.7 },
                ratio: "5 / 34",
              },
              {
                status: st("Approval", "neutral", "clock"),
                count: 2,
                share: "5.9%",
                bar: { text: "", bar: 5.9 },
                ratio: "2 / 34",
              },
              {
                status: st("Sent", "neutral", "sync"),
                count: 12,
                share: "35.3%",
                bar: { text: "", bar: 35.3 },
                ratio: "12 / 34",
              },
              {
                status: st("Negotiation", "neutral", "sync"),
                count: 7,
                share: "20.6%",
                bar: { text: "", bar: 20.6 },
                ratio: "7 / 34",
              },
              {
                status: st("Accepted", "success", "check"),
                count: 8,
                share: "23.5%",
                bar: { text: "", bar: 23.5 },
                ratio: "8 / 34",
              },
            ],
            total: { status: bold("Total"), count: bold(34), share: bold("100.0%"), bar: "", ratio: "" },
          },
        ],
      },
      {
        blocks: [
          {
            kind: "table",
            title: "Quotation details (Historical)",
            icon: "file",
            meta: "Showing 4 of 34",
            subset: { shown: 4, total: 34, noun: "quotations" },
            columns: [
              { key: "date", label: "Date", sortable: true },
              { key: "quote", label: "Quote", sortable: true },
              { key: "client", label: "Client", sortable: true },
              { key: "owner", label: "Owner", sortable: true },
              { key: "value", label: "Value (₹)", align: "right", sortable: true },
              { key: "status", label: "Status", sortable: true },
              { key: "order", label: "Linked Order", sortable: true },
              { key: "revision", label: "Revision", sortable: true },
            ],
            rows: [
              {
                date: { text: "02 Oct 2026", sort: "2026-10-02" },
                quote: link("QT-0124", "/sales/quotations/QT-0124"),
                client: "Aarogya",
                owner: "Simran Kaur",
                value: { text: "₹2,40,000.00", sort: 240000 },
                status: st("Accepted", "success", "check"),
                order: link("SO-0086", "/sales/orders/SO-0086"),
                revision: "Rev. 0",
              },
              {
                date: { text: "03 Oct 2026", sort: "2026-10-03" },
                quote: link("QT-0125", "/sales/quotations/QT-0125"),
                client: "Wellness Clinic",
                owner: "Neha Verma",
                value: { text: "₹3,20,000.00", sort: 320000 },
                status: st("Sent", "info", "sync"),
                order: "-",
                revision: "Rev. 0",
              },
              {
                date: { text: "06 Oct 2026", sort: "2026-10-06" },
                quote: link("QT-0126", "/sales/quotations/QT-0126"),
                client: "Sattva Wellness",
                owner: "Simran Kaur",
                value: { text: "₹1,80,000.00", sort: 180000 },
                status: st("Negotiation", "accent", "sync"),
                order: "-",
                revision: "Rev. 0",
              },
              {
                date: { text: "10 Oct 2026", sort: "2026-10-10" },
                quote: link("QT-0127", "/sales/quotations/QT-0127"),
                client: "Prana Centre",
                owner: "Neha Verma",
                value: { text: "₹1,50,000.00", sort: 150000 },
                status: st("Draft", "neutral", "dot"),
                order: "-",
                revision: "Rev. 0",
              },
            ],
          },
        ],
      },
    ],
  },

  /* 088 */
  projects: {
    key: "projects",
    title: "Project Progress Report",
    description: "Track project status, progress and key milestones for the selected period.",
    ...base,
    filters: [branch, department],
    applyLabel: "Apply",
    kpiStyle: "cards",
    kpis: [
      { label: "Active", value: "12", icon: "box" },
      { label: "At Risk", value: "2", icon: "alert", tone: "accent" },
      { label: "Handover due", value: "1", icon: "calendar", tone: "accent" },
      { label: "Completed MTD", value: "5", icon: "check" },
    ],
    layout: [
      {
        blocks: [
          {
            kind: "table",
            title: "Project details",
            icon: "layers",
            meta: "(4 of 12 active)",
            subset: { shown: 4, total: 12, noun: "active projects" },
            columns: [
              { key: "project", label: "Project" },
              { key: "client", label: "Client" },
              { key: "manager", label: "Manager" },
              { key: "progress", label: "Progress" },
              { key: "next", label: "Next milestone" },
              { key: "end", label: "Planned end" },
              { key: "status", label: "Status" },
              { key: "blocker", label: "Blocker" },
            ],
            rows: [
              {
                project: { text: "PJ0018", bold: true, href: "/operations/projects/PJ-0018" },
                client: "Aarogya Clinic",
                manager: "Sandeep",
                progress: pct(68),
                next: "17 Oct 2026",
                end: "31 Oct 2026",
                status: st("At Risk", "accent", "warning"),
                blocker: "Pending electrical clearance",
              },
              {
                project: { text: "PJ0019", bold: true, href: "/operations/projects/PJ-0019" },
                client: "Wellness Clinic",
                manager: "Sandeep",
                progress: pct(45),
                next: "20 Oct 2026",
                end: "28 Nov 2026",
                status: st("On Track", "success", "check"),
                blocker: "–",
              },
              {
                project: { text: "PJ0020", bold: true, href: "/operations/projects/PJ-0020" },
                client: "Sattva Wellness",
                manager: "Sandeep",
                progress: pct(30),
                next: "18 Oct 2026",
                end: "25 Nov 2026",
                status: st("On Track", "success", "check"),
                blocker: "–",
              },
              {
                project: { text: "PJ0021", bold: true, href: "/operations/projects/PJ-0021" },
                client: "Prana Centre",
                manager: "Sandeep",
                progress: pct(80),
                next: "16 Oct 2026",
                end: "29 Nov 2026",
                status: st("At Risk", "accent", "warning"),
                blocker: "Vendor confirmation",
              },
            ],
          },
        ],
      },
      {
        blocks: [
          {
            kind: "table",
            title: "Pending milestones",
            icon: "flag",
            subtitle: "Key milestones pending for active projects.",
            columns: [
              { key: "milestone", label: "Milestone" },
              { key: "project", label: "Project" },
              { key: "target", label: "Target date" },
              { key: "status", label: "Status" },
            ],
            rows: [
              {
                milestone: "Electrical clearance",
                project: "PJ0018",
                target: "17 Oct 2026",
                status: st("Pending", "accent", "warning"),
              },
              {
                milestone: "Vendor confirmation",
                project: "PJ0021",
                target: "16 Oct 2026",
                status: st("Pending", "accent", "warning"),
              },
            ],
          },
        ],
      },
    ],
  },

  /* 089 */
  production: {
    key: "production",
    title: "Production & Dispatch Report",
    description: "Production job progress, issues and dispatch schedule for the selected period.",
    ...base,
    filters: [branch, department],
    applyLabel: "Apply",
    kpiStyle: "strip",
    kpis: [
      { label: "Active Jobs", value: "18", icon: "box" },
      { label: "Blocked", value: "2", icon: "alert", tone: "danger" },
      { label: "Awaiting QC", value: "3", icon: "search", tone: "accent" },
      { label: "Dispatch Due", value: "3", icon: "truck" },
    ],
    layout: [
      {
        blocks: [
          {
            kind: "table",
            title: "Production jobs",
            icon: "box",
            meta: "(4 of 18)",
            subset: { shown: 4, total: 18, noun: "active jobs" },
            viewAll: { label: "View All (18) →", href: "/operations/production" },
            columns: [
              { key: "job", label: "Job / Order" },
              { key: "client", label: "Client" },
              { key: "stage", label: "Stage" },
              { key: "progress", label: "Progress" },
              { key: "assignee", label: "Assignee" },
              { key: "target", label: "Target" },
              { key: "issue", label: "Issue" },
            ],
            rows: [
              {
                job: link("JB0086", "/operations/production/jobs/JB0086"),
                client: "Aarogya",
                stage: "Assembly",
                progress: pct(67),
                assignee: "R. Mehta",
                target: "19 Oct 2026",
                issue: st("On track", "success", "check"),
              },
              {
                job: link("JB0087", "/operations/production/jobs/JB0087"),
                client: "Wellness Clinic",
                stage: "QC",
                progress: pct(82),
                assignee: "S. Kulkarni",
                target: "16 Oct 2026",
                issue: st("QC Pending", "accent", "clock"),
              },
              {
                job: link("JB0088", "/operations/production/jobs/JB0088"),
                client: "Sattva",
                stage: "Fabrication",
                progress: pct(15),
                assignee: "A. Desai",
                target: "18 Oct 2026",
                issue: st("Blocked - material", "danger", "alert"),
              },
              {
                job: link("JB0089", "/operations/production/jobs/JB0089"),
                client: "Prana",
                stage: "Packing",
                progress: pct(95),
                assignee: "K. Sharma",
                target: "15 Oct 2026",
                issue: st("Dispatch Ready", "success", "check"),
              },
            ],
          },
        ],
      },
      {
        blocks: [
          {
            kind: "table",
            title: "Dispatch schedule",
            icon: "truck",
            columns: [
              { key: "date", label: "Dispatch Date" },
              { key: "job", label: "Jobs / Orders" },
              { key: "client", label: "Clients" },
              { key: "items", label: "Items (Qty)" },
              { key: "status", label: "Dispatch Status" },
            ],
            rows: [
              {
                date: "15 Oct 2026",
                job: "JB0089",
                client: "Prana",
                items: "1 (12 Nos.)",
                status: st("Ready for Dispatch", "success", "check"),
              },
              {
                date: "16 Oct 2026",
                job: "JB0087",
                client: "Wellness Clinic",
                items: "1 (8 Nos.)",
                status: st("Pending QC", "accent", "clock"),
              },
              {
                date: "19 Oct 2026",
                job: "JB0086",
                client: "Aarogya",
                items: "5 (5 Nos.)",
                status: st("Planned", "neutral", "clock"),
              },
            ],
          },
        ],
      },
    ],
  },

  /* 090 */
  purchase: {
    key: "purchase",
    title: "Purchase & Stock Report",
    description: "Purchase order status and stock position for the selected period.",
    ...base,
    filters: [{ ...branch, required: true }, department],
    applyLabel: "Generate Report",
    kpiStyle: "cards",
    kpis: [],
    layout: [
      {
        blocks: [
          {
            kind: "table",
            title: "Purchase (Orders)",
            icon: "box",
            stats: [
              { label: "Open PO", value: "4", tone: "brand" },
              { label: "Total (Open PO)", value: "₹1,14,000.00", tone: "brand" },
            ],
            columns: [
              { key: "po", label: "PO No." },
              { key: "supplier", label: "Supplier" },
              { key: "value", label: "PO Value (₹)", align: "right" },
              { key: "due", label: "Due Date" },
              { key: "status", label: "Status" },
              { key: "receipt", label: "Receipt Progress" },
            ],
            rows: [
              {
                po: link("PO0064", "/operations/purchase"),
                supplier: "Raj Traders",
                value: "30,000.00",
                due: "12 Oct 2026",
                status: st("Overdue by 2 days", "danger", "alert"),
                receipt: "–",
              },
              {
                po: link("PO0065", "/operations/purchase"),
                supplier: "Wellness Components",
                value: "24,000.00",
                due: "13 Oct 2026",
                status: st("Overdue by 1 day", "danger", "alert"),
                receipt: "–",
              },
              {
                po: link("PO0068", "/operations/purchase"),
                supplier: "Wellness Components",
                value: "42,000.00",
                due: "17 Oct 2026",
                status: st("Received 20/50", "neutral", "sync"),
                receipt: pct(40),
              },
              {
                po: link("PO0069", "/operations/purchase"),
                supplier: "Raj Traders",
                value: "18,000.00",
                due: "15 Oct 2026",
                status: st("Received 0/50", "neutral", "dot"),
                receipt: pct(0),
              },
            ],
          },
        ],
      },
      {
        blocks: [
          {
            kind: "table",
            title: "Stock",
            icon: "layers",
            stats: [
              { label: "Stock value", value: "₹8,40,000.00", tone: "brand" },
              { label: "Reserved value", value: "₹1,80,000.00", tone: "brand" },
              { label: "Low stock", value: "5", tone: "brand" },
            ],
            subtitle: "Low stock items (Showing 3 of 5)",
            subset: { shown: 3, total: 5, noun: "low-stock items" },
            columns: [
              { key: "item", label: "Item" },
              { key: "id", label: "Item ID" },
              { key: "onHand", label: "On Hand", align: "right" },
              { key: "reserved", label: "Reserved", align: "right" },
              { key: "available", label: "Available", align: "right" },
              { key: "reorder", label: "Reorder Level", align: "right" },
            ],
            rows: [
              { item: bold("Brass"), id: "BF12", onHand: 40, reserved: 30, available: bold(10, "danger"), reorder: 15 },
              {
                item: bold("Steam Controller"),
                id: "SC08",
                onHand: 12,
                reserved: 8,
                available: bold(4, "danger"),
                reorder: 5,
              },
              { item: bold("Heater"), id: "HE06", onHand: 18, reserved: 10, available: bold(8, "danger"), reorder: 10 },
            ],
            note: "Reorder based on available stock (Available = On Hand – Reserved).",
          },
        ],
      },
    ],
  },

  /* 091 */
  receivables: {
    key: "receivables",
    title: "Receivables Ageing Report",
    description: "Ageing analysis of outstanding receivables as of the selected date.",
    ...base,
    filters: [
      branch,
      department,
      { key: "client", label: "Client", options: ["All Clients", "Aarogya", "Wellness Clinic", "Sattva"] },
      {
        key: "bucket",
        label: "Ageing bucket",
        options: ["All Buckets", "Not due", "1 – 30 days", "31 – 60 days", "61 – 90 days", "90+ days"],
      },
    ],
    applyLabel: "View Report",
    kpiStyle: "strip",
    kpis: [
      { label: "Total outstanding", value: "₹6,80,000.00", icon: "coins", tone: "brand" },
      { label: "Not due", value: "₹5,60,000.00", icon: "file", tone: "brand", progress: 82.4 },
      { label: "Overdue", value: "₹1,20,000.00", icon: "alert", tone: "accent", progress: 17.6 },
    ],
    layout: [
      {
        cols: "xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]",
        blocks: [
          {
            kind: "table",
            title: "Ageing summary",
            icon: "sheet",
            columns: [
              { key: "bucket", label: "Ageing bucket" },
              { key: "amount", label: "Outstanding (₹)", align: "right" },
              { key: "share", label: "% of total", align: "right" },
            ],
            rows: [
              { bucket: "Not due", amount: "5,60,000.00", share: "82.4%" },
              { bucket: "1 – 30 days", amount: "90,000.00", share: "13.2%" },
              { bucket: "31 – 60 days", amount: "20,000.00", share: "2.9%" },
              { bucket: "61 – 90 days", amount: "10,000.00", share: "1.5%" },
              { bucket: "90+ days", amount: "0", share: "0.0%" },
            ],
            total: { bucket: bold("Total"), amount: bold("6,80,000"), share: bold("100.0%") },
            stats: [{ label: "Overdue total", value: "₹1,20,000.00", tone: "brand" }],
          },
          {
            kind: "table",
            title: "Outstanding invoices",
            icon: "file",
            meta: "(Showing 3 of many)",
            subset: { shown: 3, total: null, noun: "outstanding invoices" },
            columns: [
              { key: "invoice", label: "Invoice No." },
              { key: "client", label: "Client" },
              { key: "owner", label: "Owner" },
              { key: "date", label: "Invoice date" },
              { key: "due", label: "Due date" },
              { key: "status", label: "Ageing status" },
              { key: "amount", label: "Outstanding (₹)", align: "right" },
            ],
            rows: [
              {
                invoice: link("INV0142", "/management/accounts/statement"),
                client: "Aarogya",
                owner: "Simran",
                date: "28 Sep 2026",
                due: "18 Oct 2026",
                status: st("Not due", "success", "check"),
                amount: "85,000.00",
              },
              {
                invoice: link("INV0143", "/management/accounts/statement"),
                client: "Wellness Clinic",
                owner: "Simran",
                date: "27 Sep 2026",
                due: "17 Oct 2026",
                status: st("Not due", "success", "check"),
                amount: "1,60,000.00",
              },
              {
                invoice: link("INV0138", "/management/accounts/statement"),
                client: "Sattva",
                owner: "Simran",
                date: "20 Sep 2026",
                due: "13 Oct 2026",
                status: st("1 day overdue", "danger", "alert"),
                amount: "45,000.00",
              },
            ],
            total: {
              invoice: bold("Total (3 invoices)"),
              client: "",
              owner: "",
              date: "",
              due: "",
              status: "",
              amount: bold("2,90,000"),
            },
          },
        ],
      },
    ],
  },

  /* 092 */
  expenses: {
    key: "expenses",
    title: "Expenses & Cash Flow Report",
    description: "Analyse expenses and cash position for the selected period.",
    ...base,
    filters: [
      branch,
      department,
      { key: "mode", label: "Payment mode", options: ["All payment modes", "Bank", "Cash", "UPI"] },
      { key: "account", label: "Account", options: ["All accounts", "HDFC - 9876", "Petty Cash"] },
      {
        key: "category",
        label: "Category",
        options: ["All categories", "Materials", "Staff costs", "Transport", "Utilities"],
      },
    ],
    applyLabel: "Generate Report",
    kpiStyle: "cards",
    kpis: [],
    layout: [
      {
        blocks: [
          {
            kind: "metrics",
            title: "Cash flow summary",
            icon: "coins",
            meta: "(1 – 14 Oct 2026, as of 14 Oct 2026)",
            operators: ["+", "−", "=", ""],
            items: [
              { label: "Opening cash & bank", value: "₹5,20,000.00", icon: "file" },
              { label: "Collections", value: "₹12,80,000.00", icon: "arrow-down" },
              { label: "Expenses", value: "₹8,60,000.00", icon: "arrow-up", tone: "accent" },
              { label: "Closing cash & bank", value: "₹9,40,000.00", icon: "coins" },
              { label: "Net cash inflow", value: "₹4,20,000.00", icon: "trend" },
            ],
          },
        ],
      },
      {
        cols: "xl:grid-cols-2",
        blocks: [
          {
            kind: "table",
            title: "Expenses by category",
            icon: "box",
            exportable: true,
            columns: [
              { key: "n", label: "#" },
              { key: "category", label: "Expense category" },
              { key: "amount", label: "Amount (₹)", align: "right" },
            ],
            rows: [
              { n: 1, category: "Materials", amount: "4,20,000.00" },
              { n: 2, category: "Staff costs", amount: "2,80,000.00" },
              { n: 3, category: "Transport", amount: "60,000.00" },
              { n: 4, category: "Utilities", amount: "50,000.00" },
              { n: 5, category: "Office & Other", amount: "50,000.00" },
            ],
            total: { n: "", category: bold("Total expenses", "brand"), amount: bold("₹8,60,000.00", "brand") },
          },
          {
            kind: "table",
            title: "Cash position",
            icon: "coins",
            meta: "(as of 14 Oct 2026)",
            columns: [
              { key: "n", label: "#" },
              { key: "account", label: "Account" },
              { key: "amount", label: "Amount (₹)", align: "right" },
            ],
            rows: [
              { n: 1, account: "Closing cash", amount: "40,000.00" },
              { n: 2, account: "Closing bank", amount: "9,00,000.00" },
            ],
            total: {
              n: "",
              account: bold("Closing cash & bank (A+B)", "brand"),
              amount: bold("₹9,40,000.00", "brand"),
            },
          },
          {
            kind: "table",
            title: "Cash movement ledger",
            icon: "sheet",
            columns: [
              { key: "n", label: "#" },
              { key: "particulars", label: "Particulars" },
              { key: "type", label: "Type" },
              { key: "amount", label: "Amount (₹)", align: "right" },
              { key: "balance", label: "Running balance (₹)", align: "right" },
            ],
            rows: [
              {
                n: 1,
                particulars: "Opening cash & bank (1 Oct 2026)",
                type: { text: "Opening", pill: true },
                amount: "5,20,000.00",
                balance: "5,20,000.00",
              },
              {
                n: 2,
                particulars: "Collections (1 – 14 Oct 2026)",
                type: { text: "Inflow", pill: true, tone: "success" },
                amount: "12,80,000.00",
                balance: "18,00,000.00",
              },
              {
                n: 3,
                particulars: "Expenses (1 – 14 Oct 2026)",
                type: { text: "Outflow", pill: true, tone: "danger" },
                amount: "8,60,000.00",
                balance: "9,40,000.00",
              },
              {
                n: 4,
                particulars: "Closing cash & bank (14 Oct 2026)",
                type: { text: "Closing", pill: true, tone: "success" },
                amount: "9,40,000.00",
                balance: "9,40,000.00",
              },
            ],
          },
          {
            kind: "pairs",
            title: "Summary insights",
            icon: "chart",
            items: [
              { label: "Total collections", value: "₹12,80,000.00" },
              { label: "Total expenses", value: "₹8,60,000.00" },
              { label: "Net cash inflow", value: "₹4,20,000.00", tone: "brand", bold: true },
              { label: "Opening cash & bank", value: "₹5,20,000.00" },
              { label: "Closing cash & bank", value: "₹9,40,000.00" },
            ],
          },
        ],
      },
    ],
  },

  /* 093 */
  team: {
    key: "team",
    title: "Team Productivity Report",
    ...base,
    filters: [branch, department, { key: "role", label: "My Work Role", options: ["All Roles", "Managers", "Staff"] }],
    applyLabel: "Apply",
    kpiStyle: "cards",
    kpis: [],
    layout: [
      {
        blocks: [
          {
            kind: "metrics",
            title: "Team summary",
            icon: "users",
            meta: "(1–14 Oct 2026, as of 14 Oct 2026)",
            items: [
              { label: "Assigned", value: "120", sub: "Team", icon: "users" },
              { label: "Completed", value: "96", icon: "check", ring: 80 },
              { label: "Overdue", value: "12", icon: "alert", tone: "danger" },
              { label: "Blocked", value: "4", icon: "alert", tone: "accent" },
              { label: "Daily reports", value: "9 / 11", icon: "file" },
            ],
          },
        ],
      },
      {
        blocks: [
          {
            kind: "table",
            title: "Department-wise productivity",
            icon: "layers",
            columns: [
              { key: "n", label: "#" },
              { key: "dept", label: "Department" },
              { key: "assigned", label: "Assigned", align: "right", sortable: true },
              { key: "completed", label: "Completed", align: "right", sortable: true },
              { key: "progress", label: "Progress", sortable: true },
              { key: "overdue", label: "Overdue", align: "right", sortable: true },
              { key: "blocked", label: "Blocked", align: "right", sortable: true },
              { key: "report", label: "Report" },
            ],
            rows: [
              ["Sales", 18, 15, 83, 2, 0, true],
              ["Marketing", 10, 8, 80, 1, 0, true],
              ["Design", 10, 8, 80, 1, 0, true],
              ["Projects", 16, 12, 75, 2, 1, true],
              ["Production", 20, 15, 75, 3, 2, false],
              ["Purchase", 8, 6, 75, 1, 1, false],
              ["Inventory", 8, 7, 88, 0, 0, true],
              ["Accounts", 10, 8, 80, 1, 0, true],
              ["Office Admin", 6, 5, 83, 0, 0, true],
              ["Service", 8, 7, 88, 1, 0, true],
              ["Management", 6, 5, 83, 0, 0, true],
            ].map(([dept, assigned, completed, progress, overdue, blocked, submitted], i) => ({
              n: i + 1,
              dept: bold(dept as string),
              assigned: assigned as number,
              completed: completed as number,
              progress: pct(progress as number),
              overdue: {
                text: String(overdue),
                tone: (overdue as number) > 0 ? "danger" : undefined,
                sort: overdue as number,
              },
              blocked: {
                text: String(blocked),
                tone: (blocked as number) > 0 ? "danger" : undefined,
                sort: blocked as number,
              },
              report: submitted ? st("Submitted", "success", "check") : st("Missing", "danger", "alert"),
            })),
            total: {
              n: "",
              dept: bold("Total"),
              assigned: bold(120),
              completed: bold(96),
              progress: { text: "80%", bar: 80, bold: true },
              overdue: bold(12),
              blocked: bold(4),
              report: { text: "9 Submitted, 2 Missing", bold: true },
            },
          },
        ],
      },
      {
        blocks: [
          {
            kind: "drilldown",
            title: "Drilldown & details",
            icon: "search",
            description: "View detailed productivity for a department or team member.",
            viewBy: ["Department", "Team member"],
            options: {
              Department: [
                "All Departments",
                "Sales",
                "Marketing",
                "Design",
                "Projects",
                "Production",
                "Purchase",
                "Inventory",
                "Accounts",
                "Office Admin",
                "Service",
                "Management",
              ],
              "Team member": ["All Members", "Simran Kaur", "Amit Kumar", "Rajesh Kumar", "Mohit Gupta", "Udit Sharma"],
            },
          },
        ],
      },
    ],
  },

  /* 094 */
  service: {
    key: "service",
    title: "Service Performance Report",
    description: "Service request performance, closures and engineer-wise productivity.",
    ...base,
    filters: [branch, department],
    applyLabel: "Apply",
    kpiStyle: "cards",
    kpis: [
      { label: "Open", value: "4", icon: "headset" },
      { label: "Due today", value: "2", icon: "clock", tone: "accent" },
      { label: "Escalated", value: "1", icon: "alert", tone: "danger" },
      { label: "Closed (MTD)", value: "18", icon: "check" },
      { label: "On-time closure", value: "16 / 18 = 89%", icon: "target" },
    ],
    layout: [
      {
        blocks: [
          {
            kind: "table",
            title: "Open Service Requests",
            icon: "file",
            meta: "(4)",
            columns: [
              { key: "ticket", label: "Ticket" },
              { key: "client", label: "Client" },
              { key: "equipment", label: "Equipment" },
              { key: "issue", label: "Issue" },
              { key: "priority", label: "Priority" },
              { key: "engineer", label: "Engineer" },
              { key: "due", label: "Due" },
              { key: "status", label: "Status" },
            ],
            rows: [
              {
                ticket: link("SR-0042", "/management/service/tickets/SR-0042"),
                client: bold("Aarogya Ayurveda"),
                equipment: "Steam chamber",
                issue: "Temperature fluctuation",
                priority: st("High", "danger", "alert"),
                engineer: "Udit Sharma",
                due: { text: "Today 3:00 PM", tone: "danger" },
                status: { text: "In progress", tone: "info", status: "dot" },
              },
              {
                ticket: link("SR-0043", "/management/service/tickets/SR-0043"),
                client: bold("Wellness Spa"),
                equipment: "Shirodhara unit",
                issue: "Flow adjustment",
                priority: st("Normal", "success", "dot"),
                engineer: "Karan Singh",
                due: { text: "Today 5:00 PM", tone: "danger" },
                status: { text: "Scheduled", tone: "violet", status: "dot" },
              },
              {
                ticket: link("SR-0044", "/management/service/tickets/SR-0044"),
                client: bold("Veda Clinic"),
                equipment: "Therapy table",
                issue: "Surface repair",
                priority: st("High", "danger", "alert"),
                engineer: "Udit Sharma",
                due: { text: "Overdue 2 hours", tone: "danger" },
                status: st("Escalated", "danger", "warning"),
              },
              {
                ticket: link("SR-0045", "/management/service/tickets/SR-0045"),
                client: bold("Healing Centre"),
                equipment: "Steam generator",
                issue: "Preventive service",
                priority: st("Normal", "success", "dot"),
                engineer: "Karan Singh",
                due: "16 Oct 2026",
                status: { text: "Open", tone: "neutral", status: "dot" },
              },
            ],
          },
        ],
      },
      {
        cols: "xl:grid-cols-2",
        blocks: [
          {
            kind: "table",
            title: "Engineer Performance",
            icon: "users",
            columns: [
              { key: "engineer", label: "Engineer" },
              { key: "closures", label: "Closures", align: "right" },
              { key: "ontime", label: "On-time", align: "right" },
              { key: "pct", label: "On-time %" },
            ],
            rows: [
              { engineer: link("Udit Sharma", "/management/team"), closures: 10, ontime: 9, pct: pct(90) },
              { engineer: link("Karan Singh", "/management/team"), closures: 8, ontime: 7, pct: pct(87.5) },
            ],
            total: {
              engineer: bold("Total"),
              closures: bold(18),
              ontime: bold(16),
              pct: { text: "89%", bar: 89, bold: true },
            },
          },
          {
            kind: "table",
            title: "Issue Category (Closed)",
            icon: "tag",
            columns: [
              { key: "category", label: "Issue Category" },
              { key: "closed", label: "Closed", align: "right" },
              { key: "ontime", label: "On-time", align: "right" },
              { key: "pct", label: "On-time %" },
            ],
            rows: [
              { category: "Preventive service", closed: 7, ontime: 6, pct: pct(85.7) },
              { category: "Repair", closed: 6, ontime: 5, pct: pct(83.3) },
              { category: "Installation & setup", closed: 3, ontime: 3, pct: pct(100) },
              { category: "Others", closed: 2, ontime: 2, pct: pct(100) },
            ],
            total: {
              category: bold("Total"),
              closed: bold(18),
              ontime: bold(16),
              pct: { text: "89%", bar: 89, bold: true },
            },
          },
        ],
      },
    ],
  },
};
