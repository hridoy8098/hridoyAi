import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dbName = (process.env.DB_NAME || "hridoy_ai").replace(/[^a-zA-Z0-9_]/g, "");
const adminEmail = (process.env.ADMIN_EMAIL || "admin@hridoyai.local").toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;

if (!adminPassword || adminPassword.length < 8) {
  console.error(
    "Set ADMIN_PASSWORD (at least 8 characters) in .env.local before running npm run db:setup."
  );
  process.exit(1);
}

const projects = [
  {
    title: "Atlas Learn (EduAmy)",
    category: "AI Learning Platform",
    description:
      "AI-powered English learning platform with an AI tutor named Amy, Duolingo-style gamification and bKash/Nagad payments. FastAPI backend with Vue.js and Next.js frontends.",
    stack: "FastAPI, Python, Vue.js, Next.js, MySQL",
    badge: "Ongoing",
    image: "/assets/project-atlas.jpg",
    href: "https://hridoyhussain.vercel.app/projects/atlas-learn",
    featured: 1,
    sort_order: 1,
  },
  {
    title: "ML Platform",
    category: "AI/ML Platform",
    description:
      "Kaggle-style machine learning platform with 13+ workflow tabs, including a computer vision module with CNN transfer learning and Grad-CAM visualizations.",
    stack: "Python, FastAPI, Computer Vision, CNN",
    badge: "13+ tabs",
    image: "/assets/project-ml.jpg",
    href: "https://hridoyhussain.vercel.app/projects/ml-platform",
    featured: 1,
    sort_order: 2,
  },
  {
    title: "EncryptTechBD",
    category: "Full Stack / Migration",
    description:
      "Migrated a single-page sci-fi/HUD style website into a structured Laravel Blade project, with a full admin panel and a clean MySQL database schema.",
    stack: "Laravel, PHP, MySQL, Blade, Bootstrap",
    badge: "Admin panel",
    image: "/assets/project-encrypt.jpg",
    href: "https://hridoyhussain.vercel.app/projects/encrypttechbd",
    featured: 1,
    sort_order: 3,
  },
  {
    title: "Fish Farm Monitoring",
    category: "IoT + ML System",
    description:
      "Scoped IoT + ML system for fish farm sustainability monitoring — FastAPI backend, ML prediction models, a Vue.js dashboard and Telegram alerts.",
    stack: "FastAPI, Python, Vue.js, ML, REST API",
    badge: "Capstone",
    image: "/assets/project-fish.jpg",
    href: "https://hridoyhussain.vercel.app/projects/fish-farm-monitoring",
    featured: 1,
    sort_order: 4,
  },
];

const services = [
  {
    title: "Full-Stack Web Development",
    tag: "Web",
    description:
      "Complete web applications built end-to-end — Laravel/FastAPI backends, Vue.js/Next.js frontends and database design that scales.",
    icon: "code",
    sort_order: 1,
  },
  {
    title: "AI/ML Integration",
    tag: "AI / ML",
    description:
      "Real AI value in products — AI assistants, recommendation systems, computer vision and ML-powered tools.",
    icon: "brain",
    sort_order: 2,
  },
  {
    title: "AI Automation",
    tag: "Automation",
    description:
      "Automating repetitive workflows with LLM-driven pipelines and integrations with your existing tools.",
    icon: "bot",
    sort_order: 3,
  },
  {
    title: "REST API Development",
    tag: "API",
    description:
      "Clean, documented APIs with authentication, versioning and maintainable contracts for web and mobile clients.",
    icon: "network",
    sort_order: 4,
  },
  {
    title: "Admin Dashboard Development",
    tag: "Dashboards",
    description:
      "Custom admin panels for content, orders, users and analytics — so you can run your own product confidently.",
    icon: "dashboard",
    sort_order: 5,
  },
  {
    title: "Freelance Web Development",
    tag: "Freelance",
    description:
      "Website migrations, custom platforms, admin panels and ongoing maintenance for small businesses.",
    icon: "briefcase",
    sort_order: 6,
  },
];

const skills = [
  // Backend
  ["Laravel", "Backend", 90],
  ["PHP", "Backend", 86],
  ["Python", "Backend", 88],
  ["FastAPI", "Backend", 82],
  ["REST API", "Backend", 85],
  ["MySQL", "Backend", 84],
  // Frontend
  ["HTML", "Frontend", 92],
  ["CSS", "Frontend", 90],
  ["JavaScript", "Frontend", 86],
  ["Bootstrap", "Frontend", 82],
  ["Vue.js", "Frontend", 84],
  ["Next.js", "Frontend", 86],
  // AI / ML
  ["Machine Learning", "AI/ML", 82],
  ["Computer Vision", "AI/ML", 80],
  ["YOLO", "AI/ML", 76],
  ["CNN", "AI/ML", 78],
  ["Transfer Learning", "AI/ML", 74],
  ["Grad-CAM", "AI/ML", 72],
  ["AI Integration", "AI/ML", 84],
  ["AI Automation", "AI/ML", 80],
  // Tools
  ["Git", "Tools", 88],
  ["GitHub", "Tools", 88],
  ["Docker", "Tools", 75],
  ["Hugging Face", "Tools", 78],
  ["Vercel", "Tools", 82],
  ["Cloudflare", "Tools", 74],
].map(([name, group_name, value], index) => ({
  name,
  group_name,
  value,
  sort_order: index + 1,
}));

const settings = {
  profile_name: "Hridoy Hussain",
  profile_title: "Full-Stack Developer & AI/ML Engineer",
  profile_email: "hello@hridoyhussain.dev",
  profile_location: "Dhaka, Bangladesh",
  profile_website: "hridoyhussain.vercel.app",
  profile_bio:
    "A CSE graduate specializing in full-stack web development and AI/ML integration — building products end-to-end, from database to dashboard.",
  profile_about:
    "I build complete products end-to-end — Laravel/FastAPI backends, Vue.js/Next.js frontends and AI/ML features designed to work reliably in production.",
  social_github: "https://github.com/hridoy8098",
  social_linkedin: "https://linkedin.com/in/hridoy-hussain-1610a5331",
  social_youtube: "https://www.youtube.com/",
  availability: "Available for freelance work",
};

const sampleMessages = [
  {
    name: "Ayesha Rahman",
    email: "ayesha@brightlabs.co",
    subject: "AI tutor for our learning app",
    message:
      "Hi Hridoy, we are building an English learning app for students in Dhaka and would love to add an AI tutor with instant feedback. Could we discuss scope, timeline and budget this week?",
    is_read: 0,
    daysAgo: 0,
    hoursAgo: 3,
  },
  {
    name: "Daniel Ahmed",
    email: "daniel@nexa.studio",
    subject: "Laravel + Vue admin dashboard",
    message:
      "We need a clean admin dashboard for our booking platform. It currently runs on Laravel with a Vue frontend, and we need better reporting and role management. Are you available for a short project?",
    is_read: 0,
    daysAgo: 1,
    hoursAgo: 2,
  },
  {
    name: "Maria Lopez",
    email: "maria@corevance.io",
    subject: "Computer vision prototype",
    message:
      "Hello! We are exploring a CNN + Grad-CAM prototype for quality inspection. Your ML Platform work looks relevant. Can you share how you would approach a first proof of concept?",
    is_read: 1,
    daysAgo: 3,
    hoursAgo: 5,
  },
];

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true,
  });

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await connection.query(`USE \`${dbName}\``);

    const schema = readFileSync(path.join(root, "database", "schema.sql"), "utf8");
    await connection.query(schema);

    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await connection.execute(
      `INSERT INTO admin_users (name, email, password_hash)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), name = VALUES(name)`,
      ["Hridoy Admin", adminEmail, passwordHash]
    );

    const [[projectCount]] = await connection.query("SELECT COUNT(*) AS total FROM projects");
    if (projectCount.total === 0) {
      for (const item of projects) {
        await connection.execute(
          `INSERT INTO projects (title, category, description, stack, badge, image, href, featured, published, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
          [
            item.title,
            item.category,
            item.description,
            item.stack,
            item.badge,
            item.image,
            item.href,
            item.featured,
            item.sort_order,
          ]
        );
      }
    }

    const [[serviceCount]] = await connection.query("SELECT COUNT(*) AS total FROM services");
    if (serviceCount.total === 0) {
      for (const item of services) {
        await connection.execute(
          `INSERT INTO services (title, tag, description, icon, published, sort_order)
           VALUES (?, ?, ?, ?, 1, ?)`,
          [item.title, item.tag, item.description, item.icon, item.sort_order]
        );
      }
    }

    const [[skillCount]] = await connection.query("SELECT COUNT(*) AS total FROM skills");
    if (skillCount.total === 0) {
      for (const item of skills) {
        await connection.execute(
          `INSERT INTO skills (name, group_name, value, published, sort_order)
           VALUES (?, ?, ?, 1, ?)`,
          [item.name, item.group_name, item.value, item.sort_order]
        );
      }
    }

    for (const [key, value] of Object.entries(settings)) {
      await connection.execute(
        "INSERT IGNORE INTO settings (setting_key, setting_value) VALUES (?, ?)",
        [key, value]
      );
    }

    const [[messageCount]] = await connection.query("SELECT COUNT(*) AS total FROM messages");
    if (messageCount.total === 0) {
      for (const item of sampleMessages) {
        await connection.execute(
          `INSERT INTO messages (name, email, subject, message, is_read, created_at)
           VALUES (?, ?, ?, ?, ?, DATE_SUB(NOW(), INTERVAL ? DAY) - INTERVAL ? HOUR)`,
          [item.name, item.email, item.subject, item.message, item.is_read, item.daysAgo, item.hoursAgo]
        );
      }
    }

    const [[totals]] = await connection.query(
      `SELECT
        (SELECT COUNT(*) FROM projects) AS projects,
        (SELECT COUNT(*) FROM services) AS services,
        (SELECT COUNT(*) FROM skills) AS skills,
        (SELECT COUNT(*) FROM messages) AS messages`
    );

    console.log(`Database "${dbName}" is ready.`);
    console.log(
      `Seeded: ${totals.projects} projects, ${totals.services} services, ${totals.skills} skills, ${totals.messages} messages.`
    );
    console.log(`Admin login: ${adminEmail} (password from ADMIN_PASSWORD in .env.local)`);
    console.log(
      "To rotate the admin password, update ADMIN_PASSWORD in .env.local and rerun npm run db:setup."
    );
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error("Database setup failed:", error.message);
  process.exit(1);
});
