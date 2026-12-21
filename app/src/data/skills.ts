export interface Skill {
  name: string;
  years: number;
}

export interface SkillCategory {
  id: string;
  label: string;
  skills: readonly Skill[];
}

/**
 * Explicit years of hands-on use. These replace the previous formula
 * (floor(years since 2024-01-13) + per-skill offset) evaluated in
 * December 2026, so values no longer drift silently.
 */
export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  {
    id: "frontend",
    label: "Frontend",
    skills: [
      { name: "JavaScript", years: 5 },
      { name: "TypeScript", years: 4 },
      { name: "React", years: 4 },
      { name: "Next.js", years: 4 },
      { name: "HTML5", years: 5 },
      { name: "CSS3", years: 5 },
      { name: "Tailwind", years: 1 },
      { name: "MUI", years: 4 },
      { name: "HTMX", years: 1 },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    skills: [
      { name: "C#", years: 3 },
      { name: "ASP.NET Core MVC", years: 3 },
      { name: "Perl", years: 2 },
      { name: "Python", years: 3 },
      { name: "REST API Design", years: 2 },
      { name: "RabbitMQ", years: 1 },
      { name: "ODBC", years: 2 },
      { name: "IBM DB2", years: 2 },
      { name: "SQL", years: 4 },
      { name: "MySQL", years: 4 },
      { name: "MariaDB", years: 4 },
    ],
  },
  {
    id: "infrastructure",
    label: "Infrastructure",
    skills: [
      { name: "Proxmox", years: 1 },
      { name: "TrueNAS", years: 1 },
      { name: "ZFS", years: 1 },
      { name: "Docker", years: 1 },
      { name: "Docker Compose", years: 1 },
      { name: "Ubuntu Server", years: 1 },
      { name: "Linux", years: 2 },
      { name: "IIS", years: 2 },
    ],
  },
  {
    id: "networking-storage",
    label: "Networking & Storage",
    skills: [
      { name: "SMB/CIFS", years: 1 },
      { name: "Pi-hole", years: 1 },
      { name: "NAS Administration", years: 1 },
      { name: "Hardware Troubleshooting", years: 5 },
    ],
  },
  {
    id: "cloud-backup",
    label: "Cloud & Backup",
    skills: [
      { name: "Rclone", years: 1 },
      { name: "Cloud Sync", years: 1 },
    ],
  },
  {
    id: "dev-tools",
    label: "Dev Tools",
    skills: [
      { name: "Git / GitHub", years: 5 },
      { name: "ESLint", years: 4 },
      { name: "Visual Studio Code", years: 5 },
      { name: "Windows Terminal", years: 4 },
    ],
  },
  {
    id: "dev-practices",
    label: "Dev Practices",
    skills: [
      { name: "Agile / SCRUM", years: 2 },
      { name: "Code Reviews", years: 4 },
      { name: "Microservices", years: 1 },
      { name: "Reusable Components", years: 4 },
      { name: "Database Design", years: 4 },
      { name: "Automation", years: 4 },
    ],
  },
  {
    id: "ai-assisted-development",
    label: "AI-Assisted Development",
    skills: [
      { name: "GitHub Copilot", years: 1 },
      { name: "Claude", years: 1 },
    ],
  },
];

export const CORE_SKILLS: ReadonlyArray<{ label: string; detail: string }> = [
  {
    label: "TypeScript / JavaScript",
    detail: "Building typed, production React and Next.js applications.",
  },
  {
    label: "React / Next.js",
    detail: "Component architecture, SSR, SQL-backed APIs, reusable MUI systems.",
  },
  {
    label: "C# / ASP.NET Core",
    detail: "Backend services, REST APIs, Entity Framework, legacy integration.",
  },
  {
    label: "SQL & Databases",
    detail: "Schema design, DB2, MariaDB, MySQL, query tuning, and migrations.",
  },
  {
    label: "Linux & Infrastructure",
    detail: "Proxmox, Docker Compose, TrueNAS, Ubuntu Server, self-hosted stacks.",
  },
];

export function formatYears(years: number): string {
  return `${years} ${years === 1 ? "yr" : "yrs"}`;
}
