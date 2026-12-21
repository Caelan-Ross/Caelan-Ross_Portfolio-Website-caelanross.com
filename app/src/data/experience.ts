export interface ExperienceEntry {
  company: string;
  role: string;
  dates: string;
  current: boolean;
  summary: string;
}

export const EXPERIENCE: readonly ExperienceEntry[] = [
  {
    company: "Boeing",
    role: "Greenfield Full Stack Developer",
    dates: "January 2027 – Present",
    current: true,
    summary: "Building greenfield full-stack applications.",
  },
  {
    company: "First Canadian Insurance Group",
    role: "Full Stack Developer",
    dates: "February 2024 – December 2026",
    current: false,
    summary:
      "Delivered insurance products and legacy modernization with Next.js, TypeScript, SQL, and secure APIs.",
  },
  {
    company: "CreativeMITE",
    role: "Junior Full Stack Developer",
    dates: "March 2021 – November 2023",
    current: false,
    summary:
      "Automated reporting and data workflows for hospitality clients, cutting manual processing from hours to minutes.",
  },
];
