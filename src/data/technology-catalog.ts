export type TechnologyCatalogEntry = {
  label: string;
  iconId?: string;
  aliases?: readonly string[];
};

export const technologyCatalog: readonly TechnologyCatalogEntry[] = [
  { label: "React", iconId: "react", aliases: ["reactjs"] },
  { label: "Next.js", iconId: "nextjs", aliases: ["next", "nextjs"] },
  { label: "Vue", iconId: "vue", aliases: ["vuejs", "vue.js"] },
  { label: "Tailwind CSS", iconId: "tailwind", aliases: ["tailwind", "tailwindcss"] },
  { label: "HTML", iconId: "html", aliases: ["html5"] },
  { label: "CSS", iconId: "css", aliases: ["css3"] },
  { label: "JavaScript", iconId: "js", aliases: ["js", "ecmascript"] },
  { label: "TypeScript", iconId: "ts", aliases: ["ts"] },
  { label: "Figma", iconId: "figma" },
  { label: "Django", iconId: "django" },
  { label: "PostgreSQL", iconId: "postgres", aliases: ["postgres", "pg"] },
  { label: "MongoDB", iconId: "mongodb", aliases: ["mongo"] },
  { label: "Node.js", iconId: "nodejs", aliases: ["node", "nodejs"] },
  { label: "Python", iconId: "py", aliases: ["python3"] },
  { label: "Vite", iconId: "vite" },
  { label: "Framer Motion", aliases: ["framer", "motion"] },
  { label: "Git", iconId: "git" },
  { label: "GitHub", iconId: "github" },
];

export function normalizeTechnologyName(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function searchKey(value: string) {
  return normalizeTechnologyName(value).toLocaleLowerCase("en-US").replace(/[^a-z0-9]+/g, "");
}

export function findTechnology(value: string) {
  const key = searchKey(value);
  if (!key) return undefined;
  return technologyCatalog.find((entry) => [entry.label, ...(entry.aliases ?? [])].some((name) => searchKey(name) === key));
}

export function technologyKey(value: string) {
  return findTechnology(value)?.label.toLocaleLowerCase("en-US") ?? normalizeTechnologyName(value).toLocaleLowerCase("en-US");
}

export function searchTechnologies(value: string) {
  const key = searchKey(value);
  if (!key) return technologyCatalog;
  return technologyCatalog.filter((entry) => [entry.label, ...(entry.aliases ?? [])].some((name) => searchKey(name).includes(key)));
}

export function technologyIconUrl(entry: TechnologyCatalogEntry) {
  return entry.iconId ? `https://skillicons.dev/icons?i=${entry.iconId}` : undefined;
}
