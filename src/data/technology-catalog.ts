export type TechnologyCatalogEntry = {
  label: string;
  iconId?: string;
  aliases?: readonly string[];
};

// Keep this list aligned with the IDs in the official Skill Icons README.
const officialIconIds = [
  "ableton", "activitypub", "actix", "adonis", "ae", "aiscript", "alpinejs", "anaconda", "androidstudio", "angular",
  "ansible", "apollo", "apple", "appwrite", "arch", "arduino", "astro", "atom", "au", "autocad", "aws", "azul",
  "azure", "babel", "bash", "bevy", "bitbucket", "blender", "bootstrap", "bsd", "bun", "c", "cs", "cpp", "crystal",
  "cassandra", "clion", "clojure", "cloudflare", "cmake", "codepen", "coffeescript", "css", "cypress", "d3", "dart",
  "debian", "deno", "devto", "discord", "bots", "discordjs", "django", "docker", "dotnet", "dynamodb", "eclipse",
  "elasticsearch", "electron", "elixir", "elysia", "emacs", "ember", "emotion", "express", "fastapi", "fediverse",
  "figma", "firebase", "flask", "flutter", "forth", "fortran", "gamemakerstudio", "gatsby", "gcp", "git", "github",
  "githubactions", "gitlab", "gmail", "gherkin", "go", "gradle", "godot", "grafana", "graphql", "gtk", "gulp", "haskell",
  "haxe", "haxeflixel", "heroku", "hibernate", "html", "htmx", "idea", "ai", "instagram", "ipfs", "java", "js", "jenkins",
  "jest", "jquery", "kafka", "kali", "kotlin", "ktor", "kubernetes", "laravel", "latex", "less", "linkedin", "linux", "lit",
  "lua", "md", "mastodon", "materialui", "matlab", "maven", "mint", "misskey", "mongodb", "mysql", "neovim", "nestjs",
  "netlify", "nextjs", "nginx", "nim", "nix", "nodejs", "notion", "npm", "nuxtjs", "obsidian", "ocaml", "octave", "opencv",
  "openshift", "openstack", "p5js", "perl", "ps", "php", "phpstorm", "pinia", "pkl", "plan9", "planetscale", "pnpm",
  "postgres", "postman", "powershell", "pr", "prisma", "processing", "prometheus", "pug", "pycharm", "py", "pytorch", "qt",
  "r", "rabbitmq", "rails", "raspberrypi", "react", "reactivex", "redhat", "redis", "redux", "regex", "remix", "replit", "rider",
  "robloxstudio", "rocket", "rollupjs", "ros", "ruby", "rust", "sass", "spring", "sqlite", "stackoverflow", "styledcomponents",
  "sublime", "supabase", "scala", "sklearn", "selenium", "sentry", "sequelize", "sketchup", "solidity", "solidjs", "svelte", "svg",
  "swift", "symfony", "tailwind", "tauri", "tensorflow", "terraform", "threejs", "twitter", "ts", "ubuntu", "unity", "unreal", "v",
  "vala", "vercel", "vim", "visualstudio", "vite", "vitest", "vscode", "vscodium", "vue", "vuetify", "wasm", "webflow", "webpack",
  "webstorm", "windicss", "windows", "wordpress", "workers", "xd", "yarn", "yew", "zig",
] as const;

export const officialTechnologyCount = officialIconIds.length;

const preferredIds = [
  "react", "nextjs", "vue", "tailwind", "html", "css", "js", "ts", "figma", "django", "postgres", "mongodb", "nodejs", "py", "vite", "git", "github",
] as const;

const displayLabels: Record<string, string> = {
  ableton: "Ableton Live", activitypub: "ActivityPub", actix: "Actix", adonis: "AdonisJS", ae: "After Effects",
  aiscript: "AI Script", alpinejs: "Alpine.js", androidstudio: "Android Studio", arch: "Arch Linux", autocad: "AutoCAD", aws: "AWS",
  bsd: "BSD", bots: "Discord Bots", c: "C", cs: "C#", cpp: "C++", clion: "CLion", cmake: "CMake", codepen: "CodePen",
  coffeescript: "CoffeeScript", d3: "D3.js", deno: "Deno", devto: "Dev.to", discord: "Discord", discordjs: "Discord.js",
  dotnet: ".NET", dynamodb: "DynamoDB", fastapi: "FastAPI", gamemakerstudio: "GameMaker Studio", gcp: "Google Cloud", github: "GitHub",
  githubactions: "GitHub Actions", gitlab: "GitLab", gmail: "Gmail", go: "Go", graphql: "GraphQL", gtk: "GTK", haxeflixel: "HaxeFlixel",
  html: "HTML", htmx: "HTMX", idea: "IntelliJ IDEA", ai: "Adobe Illustrator", ipfs: "IPFS", js: "JavaScript", jquery: "jQuery",
  ktor: "Ktor", latex: "LaTeX", linkedin: "LinkedIn", md: "Markdown", materialui: "Material UI", matlab: "MATLAB", mongodb: "MongoDB",
  mysql: "MySQL", nestjs: "NestJS", nextjs: "Next.js", nginx: "NGINX", nodejs: "Node.js", npm: "npm", nuxtjs: "Nuxt.js",
  ocaml: "OCaml", octave: "GNU Octave", opencv: "OpenCV", openshift: "OpenShift", openstack: "OpenStack", p5js: "p5.js", ps: "Photoshop",
  php: "PHP", phpstorm: "PhpStorm", pkl: "Pkl", planetscale: "PlanetScale", pnpm: "pnpm", postgres: "PostgreSQL", powershell: "PowerShell",
  pr: "Premiere Pro", py: "Python", pycharm: "PyCharm", pytorch: "PyTorch", qt: "Qt", r: "R", rabbitmq: "RabbitMQ", raspberrypi: "Raspberry Pi",
  react: "React", reactivex: "ReactiveX", redhat: "Red Hat", redis: "Redis", robloxstudio: "Roblox Studio", rollupjs: "Rollup.js", ros: "ROS",
  sass: "Sass", sklearn: "scikit-learn", sqlite: "SQLite", stackoverflow: "Stack Overflow", styledcomponents: "Styled Components", solidjs: "SolidJS",
  supabase: "Supabase", svg: "SVG", tailwind: "Tailwind CSS", tensorflow: "TensorFlow", threejs: "Three.js", ts: "TypeScript", v: "V",
  vercel: "Vercel", visualstudio: "Visual Studio", vite: "Vite", vitest: "Vitest", vscode: "VS Code", vscodium: "VSCodium", vue: "Vue",
  vuetify: "Vuetify", wasm: "WebAssembly", webflow: "Webflow", webstorm: "WebStorm", windicss: "Windi CSS", wordpress: "WordPress",
  workers: "Cloudflare Workers", xd: "Adobe XD", yew: "Yew", zig: "Zig",
};

const aliasesById: Record<string, readonly string[]> = {
  react: ["reactjs", "react.js"],
  nextjs: ["next", "next.js"],
  vue: ["vuejs", "vue.js"],
  tailwind: ["tailwindcss", "tailwind css"],
  html: ["html5"],
  css: ["css3"],
  js: ["javascript", "ecmascript"],
  ts: ["typescript"],
  postgres: ["postgresql", "postgres", "pg"],
  mongodb: ["mongo"],
  nodejs: ["node", "node.js"],
  py: ["python3"],
  cs: ["csharp", "c sharp"],
  cpp: ["cplusplus", "c plus plus"],
  discordjs: ["discord.js"],
  dotnet: ["dot net", ".net"],
  githubactions: ["github actions"],
  nestjs: ["nest.js"],
  nuxtjs: ["nuxt", "nuxt.js"],
  p5js: ["p5.js"],
  pr: ["premiere", "adobe premiere"],
  sklearn: ["scikit learn", "scikit-learn", "sci-kit learn"],
  styledcomponents: ["styled-components", "styled components"],
  threejs: ["three.js", "three js"],
  vscode: ["visual studio code"],
  vscodium: ["vs codium"],
  workers: ["cloudflare workers", "cloudflareworkers"],
};

const preferredSet = new Set<string>(preferredIds);
const orderedIconIds: readonly string[] = [
  ...preferredIds,
  ...officialIconIds.filter((iconId) => !preferredSet.has(iconId)),
];

export const technologyCatalog: readonly TechnologyCatalogEntry[] = orderedIconIds.map((iconId) => ({
    label: displayLabels[iconId] ?? `${iconId.charAt(0).toUpperCase()}${iconId.slice(1)}`,
    iconId,
    ...(aliasesById[iconId] ? { aliases: aliasesById[iconId] } : {}),
  }));

// Preserve this established project label even though it has no official Skill Icon.
const legacyTechnologyEntries: readonly TechnologyCatalogEntry[] = [
  { label: "Framer Motion", aliases: ["framer", "motion"] },
];
const searchableTechnologies = [...technologyCatalog, ...legacyTechnologyEntries];

export function normalizeTechnologyName(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function searchKey(value: string) {
  return normalizeTechnologyName(value).toLocaleLowerCase("en-US").replace(/[^a-z0-9]+/g, "");
}

function searchTerms(entry: TechnologyCatalogEntry) {
  return [entry.label, entry.iconId, ...(entry.aliases ?? [])].filter((term): term is string => !!term).map(searchKey);
}

export function findTechnology(value: string) {
  const rawKey = normalizeTechnologyName(value).toLocaleLowerCase("en-US").replace(/\s+/g, "");
  if (!rawKey) return undefined;
  const literalMatch = searchableTechnologies.find((entry) => [entry.label, entry.iconId, ...(entry.aliases ?? [])]
    .some((term) => term?.toLocaleLowerCase("en-US").replace(/\s+/g, "") === rawKey));
  if (literalMatch) return literalMatch;
  const key = searchKey(value);
  if (!key) return undefined;
  return searchableTechnologies.find((entry) => searchTerms(entry).some((term) => term === key));
}

export function technologyKey(value: string) {
  const technology = findTechnology(value);
  return technology?.iconId ?? (technology ? searchKey(technology.label) : searchKey(value));
}

export function searchTechnologies(value: string) {
  const key = searchKey(value);
  if (!key) return searchableTechnologies;
  const rawKey = normalizeTechnologyName(value).toLocaleLowerCase("en-US").replace(/\s+/g, "");
  return searchableTechnologies
    .map((entry, index) => {
      const terms = searchTerms(entry);
      const literalTerms = [entry.label, entry.iconId, ...(entry.aliases ?? [])]
        .filter((term): term is string => !!term)
        .map((term) => term.toLocaleLowerCase("en-US").replace(/\s+/g, ""));
      const rank = literalTerms.some((term) => term === rawKey) ? 0
        : terms.some((term) => term === key) ? 1
          : terms.some((term) => term.startsWith(key)) ? 2
            : terms.some((term) => term.includes(key)) ? 3 : 4;
      return { entry, index, rank };
    })
    .filter(({ rank }) => rank < 4)
    .sort((left, right) => left.rank - right.rank || left.index - right.index)
    .map(({ entry }) => entry);
}

export function technologyIconUrl(entry: TechnologyCatalogEntry) {
  return entry.iconId ? `https://skillicons.dev/icons?i=${entry.iconId}` : undefined;
}
