import { dbQuery } from "@/lib/db";
import { PROJECTS, SERVICES, SKILL_GROUPS, PROFILE } from "@/lib/data";

const PROJECT_GRADIENTS = [
  "linear-gradient(135deg,#3b1d9e 0%,#6d28d9 52%,#a855f7 100%)",
  "linear-gradient(135deg,#0e7490 0%,#0891b2 50%,#22d3ee 100%)",
  "linear-gradient(135deg,#022c22 0%,#065f46 55%,#14b8a6 100%)",
  "linear-gradient(135deg,#0c4a6e 0%,#0284c7 55%,#38bdf8 100%)",
  "linear-gradient(135deg,#1e3a8a 0%,#2563eb 55%,#60a5fa 100%)",
  "linear-gradient(135deg,#4c1d95 0%,#7c3aed 55%,#c084fc 100%)",
];

const GROUP_COLORS = {
  Frontend: "#22d3ee",
  Backend: "#3b82f6",
  "AI/ML": "#a78bfa",
  "AI & Data": "#a78bfa",
  Tools: "#34d399",
};

const GROUP_ORDER = ["Backend", "Frontend", "AI/ML", "AI & Data", "Tools"];

function splitStack(stack) {
  return String(stack || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function initials(title) {
  return String(title || "Project")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

function mapProject(row, index) {
  return {
    id: row.id,
    title: row.title,
    category: row.category || "Project",
    description: row.description || "",
    stack: splitStack(row.stack),
    gradient: PROJECT_GRADIENTS[index % PROJECT_GRADIENTS.length],
    glyph: initials(row.title),
    badge: row.badge || null,
    image: row.image || null,
    href: row.href || null,
    featured: Boolean(row.featured),
  };
}

function mapServices(rows) {
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    desc: row.description,
    tag: row.tag,
    icon: row.icon || "code",
  }));
}

function groupSkills(rows) {
  const groups = new Map();
  for (const row of rows) {
    const title = row.group_name || "Skills";
    if (!groups.has(title)) groups.set(title, []);
    groups.get(title).push({
      name: row.name,
      value: Number(row.value) || 0,
      sort: Number(row.sort_order) || 0,
    });
  }

  return [...groups.entries()]
    .sort(([a], [b]) => {
      const ai = GROUP_ORDER.indexOf(a);
      const bi = GROUP_ORDER.indexOf(b);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi) || a.localeCompare(b);
    })
    .map(([title, items]) => ({
      title,
      color: GROUP_COLORS[title] || "#60a5fa",
      items: items
        .sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name))
        .map(({ name, value }) => ({ name, value })),
    }));
}

function mapProfile(rows) {
  const values = Object.fromEntries(rows.map((row) => [row.setting_key, row.setting_value]));
  return {
    name: values.profile_name || PROFILE.name,
    shortName: (values.profile_name || PROFILE.shortName).split(" ")[0],
    title: values.profile_title || PROFILE.title,
    email: values.profile_email || PROFILE.email,
    location: values.profile_location || PROFILE.location,
    website: values.profile_website || PROFILE.website,
    bio: values.profile_bio || "",
    about: values.profile_about || "",
    availability: values.availability || "Available for freelance work",
    social: {
      github: values.social_github || "https://github.com/",
      linkedin: values.social_linkedin || "https://www.linkedin.com/",
      youtube: values.social_youtube || "https://www.youtube.com/",
    },
  };
}

function fallbackContent() {
  return {
    projects: PROJECTS.map((project, index) => ({
      ...project,
      stack: [...project.stack],
      featured: true,
      gradient: project.gradient || PROJECT_GRADIENTS[index % PROJECT_GRADIENTS.length],
    })),
    services: SERVICES.map((service, index) => ({ ...service, id: index + 1 })),
    skillGroups: SKILL_GROUPS,
    profile: {
      ...PROFILE,
      bio: "",
      about: "",
      availability: "Available for freelance work",
      social: {
        github: "https://github.com/hridoy8098",
        linkedin: "https://linkedin.com/in/hridoy-hussain-1610a5331",
        youtube: "https://www.youtube.com/",
      },
    },
    source: "fallback",
  };
}

export async function getPublicContent() {
  try {
    const [projectRows, serviceRows, skillRows, settingRows] = await Promise.all([
      dbQuery(
        `SELECT id, title, category, description, stack, badge, image, href, featured, sort_order
         FROM projects WHERE published = 1
         ORDER BY sort_order ASC, id ASC`
      ),
      dbQuery(
        `SELECT id, title, description, tag, icon, sort_order
         FROM services WHERE published = 1
         ORDER BY sort_order ASC, id ASC`
      ),
      dbQuery(
        `SELECT id, name, group_name, value, sort_order
         FROM skills WHERE published = 1
         ORDER BY sort_order ASC, id ASC`
      ),
      dbQuery("SELECT setting_key, setting_value FROM settings"),
    ]);

    return {
      projects: projectRows.map(mapProject),
      services: mapServices(serviceRows),
      skillGroups: groupSkills(skillRows),
      profile: mapProfile(settingRows),
      source: "mysql",
    };
  } catch (error) {
    console.warn(
      `[content] MySQL is unavailable (${error.message}). Falling back to bundled portfolio data.`
    );
    return fallbackContent();
  }
}

export async function getAdminSettings() {
  const rows = await dbQuery("SELECT setting_key, setting_value FROM settings ORDER BY setting_key");
  return Object.fromEntries(rows.map((row) => [row.setting_key, row.setting_value]));
}
