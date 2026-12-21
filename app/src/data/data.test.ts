import { describe, expect, it } from "vitest";
import { FEATURED_PROJECTS, PROJECTS, filterProjects } from "./projects";
import { EXPERIENCE } from "./experience";
import { CORE_SKILLS, SKILL_CATEGORIES, formatYears } from "./skills";
import { DOSSIER, SITE } from "./site";

describe("projects data", () => {
  it("contains all seven projects with unique ids", () => {
    expect(PROJECTS).toHaveLength(7);
    const ids = PROJECTS.map((project) => project.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every project complete, displayable content", () => {
    for (const project of PROJECTS) {
      expect(project.title.trim().length).toBeGreaterThan(0);
      expect(project.subtitle.trim().length).toBeGreaterThan(0);
      expect(project.overview.trim().length).toBeGreaterThan(40);
      expect(project.tech.length).toBeGreaterThan(0);
      expect(project.details?.trim().length ?? 0).toBeGreaterThan(40);
      expect(["Internal", "Public"]).toContain(project.status);
    }
  });

  it("links exactly the public projects and never an internal one", () => {
    for (const project of PROJECTS) {
      if (project.status === "Public") {
        expect(project.link).toMatch(/^https:\/\/github\.com\/Caelan-Ross\//);
      } else {
        expect(project.link).toBeUndefined();
      }
    }
  });

  it("does not point the homelab project at an unrelated repository", () => {
    const homelab = PROJECTS.find((project) => project.id === "self-hosted-homelab");
    expect(homelab).toBeDefined();
    expect(homelab?.link).toBeUndefined();
  });

  it("splits projects into 4 professional and 3 personal entries", () => {
    expect(filterProjects("professional")).toHaveLength(4);
    expect(filterProjects("personal")).toHaveLength(3);
    expect(filterProjects("all")).toHaveLength(7);
    expect(filterProjects("professional").every((p) => p.category === "professional")).toBe(
      true,
    );
    expect(filterProjects("personal").every((p) => p.category === "personal")).toBe(true);
  });

  it("features two distinct projects that exist in the full list", () => {
    expect(FEATURED_PROJECTS).toHaveLength(2);
    const featuredIds = FEATURED_PROJECTS.map((project) => project.id);
    expect(new Set(featuredIds).size).toBe(2);
    for (const id of featuredIds) {
      expect(PROJECTS.some((project) => project.id === id)).toBe(true);
    }
  });
});

describe("experience data", () => {
  it("lists three roles in reverse-chronological order with one current role", () => {
    expect(EXPERIENCE).toHaveLength(3);
    expect(EXPERIENCE.filter((entry) => entry.current)).toHaveLength(1);
    expect(EXPERIENCE[0].current).toBe(true);
    expect(EXPERIENCE[0].company).toBe("Boeing");
  });

  it("gives every role a company, role, dates and summary", () => {
    for (const entry of EXPERIENCE) {
      expect(entry.company.length).toBeGreaterThan(0);
      expect(entry.role.length).toBeGreaterThan(0);
      expect(entry.dates.length).toBeGreaterThan(0);
      expect(entry.summary.length).toBeGreaterThan(10);
    }
  });
});

describe("skills data", () => {
  it("has eight unique categories and 46 skills with positive integer years", () => {
    expect(SKILL_CATEGORIES).toHaveLength(8);
    const ids = SKILL_CATEGORIES.map((category) => category.id);
    expect(new Set(ids).size).toBe(ids.length);

    const skills = SKILL_CATEGORIES.flatMap((category) => category.skills);
    expect(skills).toHaveLength(46);
    for (const skill of skills) {
      expect(skill.name.trim().length).toBeGreaterThan(0);
      expect(Number.isInteger(skill.years)).toBe(true);
      expect(skill.years).toBeGreaterThanOrEqual(1);
    }
    const names = skills.map((skill) => skill.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("formats singular and plural year labels", () => {
    expect(formatYears(1)).toBe("1 yr");
    expect(formatYears(2)).toBe("2 yrs");
    expect(formatYears(5)).toBe("5 yrs");
  });

  it("keeps the five home-page core skills", () => {
    expect(CORE_SKILLS).toHaveLength(5);
    expect(CORE_SKILLS.map((skill) => skill.label)).toEqual([
      "TypeScript / JavaScript",
      "React / Next.js",
      "C# / ASP.NET Core",
      "SQL & Databases",
      "Linux & Infrastructure",
    ]);
  });
});

describe("site data", () => {
  it("has working contact and profile targets", () => {
    expect(SITE.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(SITE.github).toBe("https://github.com/Caelan-Ross");
    expect(SITE.linkedin).toBe("https://www.linkedin.com/in/caelan-ross");
    expect(SITE.resumeUrl).toBe("/resume.pdf");
    expect(SITE.repoUrl).toContain("github.com/Caelan-Ross/");
  });

  it("builds a four-row dossier", () => {
    expect(DOSSIER).toHaveLength(4);
    expect(DOSSIER[0]).toEqual({
      label: "Currently",
      value: "Greenfield Full Stack Developer @ Boeing",
    });
    expect(DOSSIER[3]).toEqual({ label: "Based in", value: "Richmond, BC" });
  });

  it("contains no em dashes or semicolons in display copy", () => {
    const copyStrings: string[] = [
      SITE.name,
      SITE.role,
      SITE.company,
      SITE.location,
      SITE.education,
      SITE.yearsExperience,
      SITE.lede,
      ...SITE.about,
      ...DOSSIER.flatMap((row) => [row.label, row.value]),
      ...EXPERIENCE.flatMap((entry) => [entry.company, entry.role, entry.dates, entry.summary]),
      ...PROJECTS.flatMap((project) => [
        project.title,
        project.subtitle,
        project.date,
        project.overview,
        project.details ?? "",
        ...project.tech,
      ]),
      ...SKILL_CATEGORIES.flatMap((cat) => [cat.label, ...cat.skills.map((s) => s.name)]),
      ...CORE_SKILLS.flatMap((skill) => [skill.label, skill.detail]),
    ];

    for (const text of copyStrings) {
      expect(text, `Found em dash in: "${text}"`).not.toContain("\u2014");
      expect(text, `Found semicolon in: "${text}"`).not.toContain(";");
    }
  });
});
