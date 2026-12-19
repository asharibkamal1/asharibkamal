// Static portfolio content that rarely changes. Projects, experience and testimonials live in the database (see repo.ts).
import type { Service, SkillGroup, Stat } from "./types";

export const stats: Stat[] = [
  { value: "5+", label: "Years building .NET systems" },
  { value: "4", label: "Companies & industries" },
  { value: "2", label: "Products launched" },
  { value: "3", label: "Industries: tax, insurance, manufacturing" },
];

export const skillGroups: SkillGroup[] = [
  { title: "Languages", skills: ["C#", "JavaScript", "SQL"] },
  { title: "Frameworks", skills: [".NET Core", "ASP.NET MVC", "ASP.NET Web Forms", ".NET Framework", "Entity Framework Core"] },
  { title: "Architecture", skills: ["Clean Architecture", "Microservices", "REST APIs", "Background Services", "Integrations"] },
  { title: "Data & Reporting", skills: ["SQL Server", "Oracle", "RDLC Reports", "Crystal Reports"] },
  { title: "DevOps & Tools", skills: ["Git", "Azure", "CI/CD", "Azure DevOps", "Visual Studio"] },
  { title: "Apps", skills: ["Full-Stack Web", "Desktop (WinForms)", "SaaS Products"] },
];

export const services: Service[] = [
  {
    title: ".NET Web Apps & APIs",
    description: "Secure, scalable ASP.NET Core applications and REST APIs built with Clean Architecture.",
    icon: "server",
  },
  {
    title: "SaaS / MVP Building",
    description: "Turn your idea into a launched product — scoped, built and shipped, like AppraisalKaro.",
    icon: "rocket",
  },
  {
    title: "Legacy Modernisation",
    description: "Upgrade Web Forms, WinForms or old .NET Framework apps to modern .NET and the web.",
    icon: "refresh",
  },
  {
    title: "ERP & Business Systems",
    description: "Custom ERP modules, reporting (RDLC/Crystal), POS and tax integrations.",
    icon: "building",
  },
];

