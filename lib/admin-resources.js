const projectFields = {
  title: { type: "string", required: true, max: 190 },
  category: { type: "string", max: 120, default: "" },
  description: { type: "string", required: true, max: 5000 },
  stack: { type: "string", max: 255, default: "" },
  badge: { type: "string", max: 60, nullable: true },
  image: { type: "string", max: 255, nullable: true },
  href: { type: "string", max: 255, nullable: true },
  featured: { type: "bool", default: 1 },
  published: { type: "bool", default: 1 },
  sort_order: { type: "int", default: 0 },
};

const serviceFields = {
  title: { type: "string", required: true, max: 160 },
  tag: { type: "string", max: 80, default: "" },
  description: { type: "string", required: true, max: 5000 },
  icon: { type: "string", max: 60, default: "code" },
  published: { type: "bool", default: 1 },
  sort_order: { type: "int", default: 0 },
};

const skillFields = {
  name: { type: "string", required: true, max: 120 },
  group_name: { type: "string", max: 80, default: "Frontend" },
  value: { type: "int", default: 80, min: 0, max: 100 },
  published: { type: "bool", default: 1 },
  sort_order: { type: "int", default: 0 },
};

const messageFields = {
  is_read: { type: "bool", default: 0 },
};

export const RESOURCES = {
  projects: {
    table: "projects",
    fields: projectFields,
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    orderBy: "sort_order ASC, id ASC",
  },
  services: {
    table: "services",
    fields: serviceFields,
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    orderBy: "sort_order ASC, id ASC",
  },
  skills: {
    table: "skills",
    fields: skillFields,
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    orderBy: "sort_order ASC, id ASC",
  },
  messages: {
    table: "messages",
    fields: messageFields,
    allowCreate: false,
    allowUpdate: true,
    allowDelete: true,
    orderBy: "created_at DESC, id DESC",
  },
};

export const SETTING_KEYS = [
  "profile_name",
  "profile_title",
  "profile_email",
  "profile_location",
  "profile_website",
  "profile_bio",
  "profile_about",
  "social_github",
  "social_linkedin",
  "social_youtube",
  "availability",
];

function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function sanitizeValue(field, raw) {
  if (field.type === "bool") {
    return raw === true || raw === 1 || raw === "1" || raw === "true" ? 1 : 0;
  }

  if (field.type === "int") {
    const number = Number.parseInt(raw, 10);
    if (!Number.isFinite(number)) return field.default ?? 0;
    const min = field.min ?? -2147483648;
    const max = field.max ?? 2147483647;
    return Math.min(max, Math.max(min, number));
  }

  const text = String(raw ?? "").trim();
  if (!text) {
    if (field.nullable) return null;
    if (field.required) throw new Error(`${field.label || "This field"} is required.`);
    return field.default ?? "";
  }
  return text.slice(0, field.max ?? 5000);
}

export function normalizeCreate(resource, body) {
  const data = {};
  for (const [name, field] of Object.entries(resource.fields)) {
    const hasValue = Object.prototype.hasOwnProperty.call(body, name);
    if (!hasValue) {
      if (field.required) throw new Error(`${name.replace(/_/g, " ")} is required.`);
      data[name] = field.default ?? (field.nullable ? null : 0);
      continue;
    }
    data[name] = sanitizeValue(field, body[name]);
  }
  return data;
}

export function normalizeUpdate(resource, body) {
  const data = {};
  for (const [name, field] of Object.entries(resource.fields)) {
    if (!Object.prototype.hasOwnProperty.call(body, name)) continue;
    data[name] = sanitizeValue(field, body[name]);
  }
  return data;
}

export function getResource(name) {
  return RESOURCES[name] || null;
}

export function getRecordId(raw) {
  return parseId(raw);
}

export function normalizeSettings(body) {
  const entries = {};
  for (const key of SETTING_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(body, key)) continue;
    const value = String(body[key] ?? "").trim();
    const max = key === "profile_bio" || key === "profile_about" ? 5000 : 500;
    entries[key] = value.slice(0, max);
  }
  return entries;
}
