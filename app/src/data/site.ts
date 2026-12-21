export const SITE = {
  name: "Caelan Ross",
  role: "Greenfield Full Stack Developer",
  company: "Boeing",
  location: "Richmond, BC",
  email: "caelan.ross@gmail.com",
  phone: { display: "+1 (780) 554-8861", href: "tel:+17805548861" },
  github: "https://github.com/Caelan-Ross",
  repoUrl:
    "https://github.com/Caelan-Ross/Caelan-Ross_Portfolio-Website-caelanross.com",
  resumeUrl: "/resume.pdf",
  liveUrl: "https://caelanross.netlify.app",
  education: "Full Stack Web Development Diploma, University of Alberta",
  yearsExperience: "5+ years",
  lede: "I build reliable software — greenfield products, modernized legacy systems, and the infrastructure they run on.",
  about: [
    "I'm a Greenfield Full Stack Developer at Boeing, based in Richmond, BC, with over 5 years of professional experience in full stack development and a Full Stack Web Development Diploma from the University of Alberta.",
    "My work spans greenfield application development, legacy system modernization, backend services, and self-hosted Linux infrastructure — focused on building reliable, maintainable software with teams that care about craft.",
  ],
} as const;

export const DOSSIER: ReadonlyArray<{ label: string; value: string }> = [
  { label: "Currently", value: `${SITE.role} @ ${SITE.company}` },
  { label: "Experience", value: SITE.yearsExperience },
  { label: "Education", value: SITE.education },
  { label: "Based in", value: SITE.location },
];
