export type ProjectCategory = "professional" | "personal";

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  date: string;
  status: "Internal" | "Public";
  overview: string;
  tech: string[];
  details?: string;
  link?: string;
}

/**
 * Ordered newest first by start date. Every surface (home feature,
 * projects page, tests) reads from this single list.
 */
export const PROJECTS: readonly Project[] = [
  {
    id: "job-application-status-ai",
    title: "Job Application Status AI Classifier",
    subtitle: "Personal project",
    category: "personal",
    date: "July 2026 – Present",
    status: "Public",
    link: "https://github.com/Caelan-Ross/job-application-status-ai",
    overview:
      "Local-first automation that monitors an email inbox, classifies job-application messages with a locally-run LLM, and keeps a Google Sheet in sync with each application's status (applied, interview, offer, rejected) — with no cloud AI dependencies.",
    tech: [
      "n8n",
      "llama.cpp / Ollama",
      "Qwen3-4B",
      "Docker Compose",
      "IMAP",
      "Google Sheets API",
      "JSON Schema",
    ],
    details:
      "An n8n pipeline runs IMAP inbox → keyword filter → local LLM classify → parse → Google Sheet upsert. Classification requests hit an OpenAI-compatible endpoint (localhost:8082/v1/chat/completions) served by a quantized Qwen3-4B-Instruct model (Q8_0, ~4GB), using JSON-schema structured output for consistent parsing. The model server can run on a separate LAN machine, keeping the whole flow self-hosted.",
  },
  {
    id: "pre-authorized-credit",
    title: "Pre-Authorized Credit Modernization",
    subtitle: "First Canadian Insurance",
    category: "professional",
    date: "January 2026 – June 2026",
    status: "Internal",
    overview:
      "Expanded a legacy pre-authorized credit system from 10 to 20 columns while maintaining full backward compatibility. Added a modern UI layer and secure cross-origin API access for the legacy frontend.",
    tech: ["JavaScript", "HTMX", "SQL", "REST API"],
    details:
      "Designed 6 DB2 value-definition lookup tables to support the schema expansion. Built a vanilla JavaScript popup consuming internal APIs with no framework dependency. Developed an API endpoint using HMAC-based key pairs and request timestamps for cross-origin authentication.",
  },
  {
    id: "self-hosted-homelab",
    title: "Self-Hosted Homelab Infrastructure",
    subtitle: "Personal project",
    category: "personal",
    date: "August 2025 – Present",
    status: "Internal",
    overview:
      "Runs production-grade self-hosted services across multiple Proxmox hypervisors with 5+ VMs and LXC containers. Manages ~16TB of NAS-backed storage and multi-service Docker stacks including Jellyfin, Paperless-ngx, and Immich.",
    tech: [
      "Proxmox",
      "TrueNAS SCALE",
      "ZFS",
      "Docker Compose",
      "Ubuntu Server",
      "Linux",
      "Rclone",
      "SMB/CIFS",
    ],
    details:
      "TrueNAS SCALE handles storage via ZFS RAIDZ1 and SMB shares, with automated cloud backup via Rclone. Docker Compose stacks map persistent volumes to NAS storage. Diagnosed a hardware-level NIC instability bug (Intel I219-LM) by disabling offloading via bridge config to eliminate recurring network drops.",
  },
  {
    id: "platinum-appearance-service-plan",
    title: "Platinum Appearance Service Plan",
    subtitle: "First Canadian Insurance",
    category: "professional",
    date: "May – July 2025",
    status: "Internal",
    overview:
      "Compliance-driven project combining two existing sub-products into a new PASP to meet insurance regulator requirements for Alberta sales, requiring significantly more complex business logic than the two sub-products individually.",
    tech: ["TypeScript", "Next.js", "ESLint", "SQL", "JavaScript", "Perl", "VS Code"],
    details:
      "The front end uses the standard entry form to collect dealer and customer information, processed by a complex set of business rules to determine PASP eligibility. Data is passed to the backend for processing into the database for later use in remittances.",
  },
  {
    id: "protection-product-cost-sheets",
    title: "Protection Product Cost Sheets",
    subtitle: "First Canadian Insurance",
    category: "professional",
    date: "June 2024 – January 2025",
    status: "Internal",
    overview:
      "Eliminated manual PDF updates by converting static cost sheets into a Next.js-connected database system supporting 10+ product variants. Enabled real-time dealer pricing lookup without touching a file.",
    tech: ["Next.js (TS)", "SQL", "ESLint", "MUI", "VS Code"],
    details:
      "Built reusable Next.js components for each cost sheet variant. Dealer-specific data is fetched at render time via URL-based query selectors backed by SQL APIs. Data parsers and field mappings handle 10+ product sheet variants with minimal per-variant code, reducing update effort by 100%.",
  },
  {
    id: "capstone-project",
    title: "Capstone Project",
    subtitle: "University of Alberta — Full-Stack Web Development",
    category: "personal",
    date: "July – August 2023",
    status: "Public",
    link: "https://github.com/Caelan-Ross/FSWD-Capstone-Project",
    overview:
      "Group project for local business 'The Battery Doctor', a full invoice and customer management system built as the final capstone for the Full-Stack Web Development program.",
    tech: ["C#", "ASP.NET Core", "Next.js", "MariaDB", "Entity Framework", "Axios", "MUI"],
    details:
      "Users can create and manage customers, inventory, and invoices. Each operation triggers CRUD calls to the C# API connected to MariaDB. The invoice system uses unique serials to link customers to hardware, and supports warranty tracking and data exports.",
  },
  {
    id: "monthly-report-generator",
    title: "Monthly Report Generator",
    subtitle: "CreativeMITE",
    category: "professional",
    date: "September – December 2022",
    status: "Internal",
    overview:
      "Cut reporting time from 6 hours to under 5 minutes per cycle across 8+ hotel properties, saving $1,500+ per month. Fully automated: ZIP extraction, Excel processing, and Word population with minimal manual input.",
    tech: ["C#", "VBA", "Crazy Egg", "Visual Studio", "Windows Terminal"],
    details:
      "Consumes Crazy Egg ZIP exports, unpacks and processes the Excel files inside, then aggregates analytics across hotel properties into structured tables and graphs. Outputs formatted data into a Word template.",
  },
];

export const FEATURED_PROJECT_IDS = [
  "job-application-status-ai",
  "pre-authorized-credit",
] as const;

export const FEATURED_PROJECTS: readonly Project[] = FEATURED_PROJECT_IDS.map((id) => {
  const project = PROJECTS.find((item) => item.id === id);
  if (!project) {
    throw new Error(`Featured project "${id}" does not exist in PROJECTS.`);
  }
  return project;
});

export type ProjectFilter = "all" | ProjectCategory;

export function filterProjects(filter: ProjectFilter): readonly Project[] {
  if (filter === "all") return PROJECTS;
  return PROJECTS.filter((project) => project.category === filter);
}
