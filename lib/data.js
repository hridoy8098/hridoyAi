export const PROFILE = {
  name: "Hridoy Hussain",
  shortName: "Hridoy",
  title: "Full-Stack Developer & AI/ML Engineer",
  email: "hello@hridoyhussain.dev",
  location: "Dhaka, Bangladesh",
  website: "hridoyhussain.vercel.app",
};

export const INITIAL_MESSAGES = [
  {
    id: "initial-user",
    role: "user",
    text: "Show me my portfolio and latest projects",
    time: "08:45 PM",
  },
  {
    id: "initial-ai",
    role: "ai",
    text: "Here is your portfolio overview:",
    widget: "portfolio",
    audio: true,
    time: "08:45 PM",
    feedback: null,
    suggestions: [],
  },
];

export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "portfolio", label: "My Portfolio" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "resume", label: "Resume" },
  { id: "services", label: "Services" },
  { id: "blog", label: "Blog & Articles" },
  { id: "testimonials", label: "Testimonials" },
  { id: "settings", label: "Settings" },
  { id: "contact", label: "Contact" },
];

export const QUICK_LINKS = [
  { id: "github", label: "GitHub", href: "https://github.com/hridoy8098" },
  { id: "linkedin", label: "LinkedIn", href: "https://linkedin.com/in/hridoy-hussain-1610a5331" },
  { id: "youtube", label: "YouTube", href: "https://www.youtube.com/" },
  { id: "website", label: "My Website", href: "https://hridoyhussain.vercel.app/" },
];

export const HERO_TOPICS = [
  { label: "Development", prompt: "What kind of development work do you do?" },
  { label: "AI & ML", prompt: "Tell me about your AI & ML experience" },
  { label: "Web Development", prompt: "Show me your web development work" },
  { label: "Portfolio", prompt: "Show me my portfolio and latest projects" },
  { label: "Tech Tips", prompt: "Share a quick tech tip for developers" },
];

export const SKILL_GROUPS = [
  {
    title: "Backend",
    color: "#3b82f6",
    items: [
      { name: "Laravel", value: 90 },
      { name: "PHP", value: 86 },
      { name: "Python", value: 88 },
      { name: "FastAPI", value: 82 },
      { name: "REST API", value: 85 },
      { name: "MySQL", value: 84 },
    ],
  },
  {
    title: "Frontend",
    color: "#22d3ee",
    items: [
      { name: "HTML", value: 92 },
      { name: "CSS", value: 90 },
      { name: "JavaScript", value: 86 },
      { name: "Bootstrap", value: 82 },
      { name: "Vue.js", value: 84 },
      { name: "Next.js", value: 86 },
    ],
  },
  {
    title: "AI/ML",
    color: "#a78bfa",
    items: [
      { name: "Machine Learning", value: 82 },
      { name: "Computer Vision", value: 80 },
      { name: "YOLO", value: 76 },
      { name: "CNN", value: 78 },
      { name: "Transfer Learning", value: 74 },
      { name: "Grad-CAM", value: 72 },
      { name: "AI Integration", value: 84 },
      { name: "AI Automation", value: 80 },
    ],
  },
  {
    title: "Tools",
    color: "#34d399",
    items: [
      { name: "Git", value: 88 },
      { name: "GitHub", value: 88 },
      { name: "Docker", value: 75 },
      { name: "Hugging Face", value: 78 },
      { name: "Vercel", value: 82 },
      { name: "Cloudflare", value: 74 },
    ],
  },
];

export const TECH_SKILLS = [
  { name: "Laravel" },
  { name: "React" },
  { name: "Next.js" },
  { name: "Python" },
  { name: "Vue.js" },
  { name: "FastAPI" },
  { name: "Java" },
  { name: "PHP" },
];

export const LEARNING_ROWS = [
  { name: "Laravel", value: 90, fill: 80.5, gradient: "linear-gradient(90deg,#065ff3 0%,#0a69fc 100%)" },
  { name: "React", value: 85, fill: 75, gradient: "linear-gradient(90deg,#fdb016 0%,#ffb81f 100%)" },
  { name: "Next.js", value: 80, fill: 67.5, gradient: "linear-gradient(90deg,#671aff 0%,#6a22f5 100%)" },
  { name: "Python", value: 75, fill: 59.5, gradient: "linear-gradient(90deg,#01ee94 0%,#03eb98 100%)" },
];

export const DEFAULT_GOALS = [
  { id: "laravel", label: "Complete Laravel Tutorial", done: true },
  { id: "portfolio", label: "Build Portfolio Website", done: true },
  { id: "nextjs", label: "Learn Next.js Basics", done: true },
  { id: "ai-tutorial", label: "Watch AI Tutorial", done: false },
  { id: "docs", label: "Read Documentation", done: true },
];

export const STREAK_DAYS = [
  { day: "M", height: 48, gradient: "linear-gradient(180deg,#2c4dfc 0%,#2e54fd 100%)" },
  { day: "T", height: 63, gradient: "linear-gradient(180deg,#7531fa 0%,#7336f5 100%)" },
  { day: "W", height: 51, gradient: "linear-gradient(180deg,#b43cd2 0%,#c253d6 100%)" },
  { day: "T", height: 74, gradient: "linear-gradient(180deg,#f95343 0%,#fc917f 100%)" },
  { day: "F", height: 58, gradient: "linear-gradient(180deg,#fc8036 0%,#ffa962 100%)" },
  { day: "S", height: 49, gradient: "linear-gradient(180deg,#fbad41 0%,#fcb355 100%)" },
  { day: "S", height: 66, gradient: "linear-gradient(180deg,#f9b522 0%,#fbbe27 100%)" },
];

export const QUICK_ACTIONS = [
  { id: "projects", label: "View My Projects" },
  { id: "skills", label: "Show My Skills" },
  { id: "resume", label: "Download Resume" },
  { id: "contact", label: "Contact Me" },
  { id: "more", label: "More Options" },
];

export const PROJECTS = [
  {
    id: 1,
    title: "Atlas Learn (EduAmy)",
    category: "AI Learning Platform",
    description:
      "AI-powered English learning platform with an AI tutor named Amy, Duolingo-style gamification and bKash/Nagad payments. FastAPI backend with Vue.js and Next.js frontends.",
    stack: ["FastAPI", "Python", "Vue.js", "Next.js", "MySQL"],
    gradient: "linear-gradient(135deg,#3b1d9e 0%,#6d28d9 52%,#a855f7 100%)",
    glyph: "AL",
    badge: "Ongoing",
    image: "/assets/project-atlas.jpg",
    href: "https://hridoyhussain.vercel.app/projects/atlas-learn",
  },
  {
    id: 2,
    title: "ML Platform",
    category: "AI/ML Platform",
    description:
      "Kaggle-style machine learning platform with 13+ workflow tabs, including a computer vision module with CNN transfer learning and Grad-CAM visualizations.",
    stack: ["Python", "FastAPI", "Computer Vision", "CNN"],
    gradient: "linear-gradient(135deg,#0e7490 0%,#0891b2 50%,#22d3ee 100%)",
    glyph: "ML",
    badge: "13+ tabs",
    image: "/assets/project-ml.jpg",
    href: "https://hridoyhussain.vercel.app/projects/ml-platform",
  },
  {
    id: 3,
    title: "EncryptTechBD",
    category: "Full Stack / Migration",
    description:
      "Migrated a single-page sci-fi/HUD style website into a structured Laravel Blade project, with a full admin panel and a clean MySQL database schema.",
    stack: ["Laravel", "PHP", "MySQL", "Blade", "Bootstrap"],
    gradient: "linear-gradient(135deg,#022c22 0%,#065f46 55%,#14b8a6 100%)",
    glyph: "ET",
    badge: "Admin panel",
    image: "/assets/project-encrypt.jpg",
    href: "https://hridoyhussain.vercel.app/projects/encrypttechbd",
  },
  {
    id: 4,
    title: "Fish Farm Monitoring",
    category: "IoT + ML System",
    description:
      "Scoped IoT + ML system for fish farm sustainability monitoring — FastAPI backend, ML prediction models, a Vue.js dashboard and Telegram alerts.",
    stack: ["FastAPI", "Python", "Vue.js", "ML", "REST API"],
    gradient: "linear-gradient(135deg,#0c4a6e 0%,#0284c7 55%,#38bdf8 100%)",
    glyph: "FF",
    badge: "Capstone",
    image: "/assets/project-fish.jpg",
    href: "https://hridoyhussain.vercel.app/projects/fish-farm-monitoring",
  },
];

export const SERVICES = [
  {
    title: "Full-Stack Web Development",
    desc: "Complete web applications built end-to-end — Laravel/FastAPI backends, Vue.js/Next.js frontends and database design that scales.",
    tag: "Web",
  },
  {
    title: "AI/ML Integration",
    desc: "Real AI value in products — AI assistants, recommendation systems, computer vision and ML-powered tools.",
    tag: "AI / ML",
  },
  {
    title: "AI Automation",
    desc: "Automating repetitive workflows with LLM-driven pipelines and integrations with your existing tools.",
    tag: "Automation",
  },
  {
    title: "REST API Development",
    desc: "Clean, documented APIs with authentication, versioning and maintainable contracts for web and mobile clients.",
    tag: "API",
  },
  {
    title: "Admin Dashboard Development",
    desc: "Custom admin panels for content, orders, users and analytics — so you can run your own product confidently.",
    tag: "Dashboards",
  },
  {
    title: "Freelance Web Development",
    desc: "Website migrations, custom platforms, admin panels and ongoing maintenance for small businesses.",
    tag: "Freelance",
  },
];

export const ARTICLES = [
  {
    title: "Building a Personal AI Assistant with Next.js",
    tag: "AI",
    date: "May 24, 2026",
    read: "6 min read",
    excerpt: "How to design a fast, streaming chat experience that feels truly personal.",
  },
  {
    title: "Laravel + Vue: The Practical Full-Stack Workflow",
    tag: "Laravel",
    date: "Apr 12, 2026",
    read: "8 min read",
    excerpt: "A calm, repeatable process for shipping modern full-stack products.",
  },
  {
    title: "Streaming UI Patterns for Modern Dashboards",
    tag: "Frontend",
    date: "Mar 03, 2026",
    read: "5 min read",
    excerpt: "Small motion details that make complex interfaces feel effortless.",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "Hridoy turned our rough idea into a fast, polished platform in a few weeks. The attention to detail is unreal.",
    name: "Sarah Mitchell",
    role: "Founder, Brightlane",
  },
  {
    quote:
      "He blends engineering depth with genuine design taste. Our AI workflow is now three times faster.",
    name: "Daniel Ahmed",
    role: "Product Lead, Nexa",
  },
  {
    quote:
      "Clear communication, clean code and always ahead of schedule. Easily one of the best developers we've worked with.",
    name: "Maria Lopez",
    role: "CTO, Corevance",
  },
];

export const NOTIFICATIONS = [
  {
    id: 1,
    title: "AI Assistant is online",
    body: "Your personal assistant is ready to help you build.",
    time: "Just now",
    tone: "green",
  },
  {
    id: 2,
    title: "Learning streak: 24 days",
    body: "Keep going! You're 85% through this week's lessons.",
    time: "12 min ago",
    tone: "blue",
  },
  {
    id: 3,
    title: "New portfolio project added",
    body: "Hridoy AI Assistant was added to the showcase.",
    time: "1 hr ago",
    tone: "purple",
  },
];

export const SEARCH_INDEX = [
  ...NAV_ITEMS.map((n) => ({
    id: `nav-${n.id}`,
    type: "Section",
    title: n.label,
    hint: `Open ${n.label}`,
    action: { kind: "section", value: n.id },
  })),
  ...HERO_TOPICS.map((t) => ({
    id: `topic-${t.label}`,
    type: "Ask AI",
    title: t.label,
    hint: t.prompt,
    action: { kind: "ask", value: t.prompt },
  })),
  ...PROJECTS.map((p) => ({
    id: `project-${p.id}`,
    type: "Project",
    title: p.title,
    hint: p.category,
    action: { kind: "section", value: "projects" },
  })),
  ...TECH_SKILLS.map((s) => ({
    id: `skill-${s.name}`,
    type: "Skill",
    title: s.name,
    hint: `Ask about ${s.name}`,
    action: { kind: "ask", value: `Tell me about ${s.name}` },
  })),
];

export const RESUME_TEXT = `HRIDOY HUSSAIN
Full-Stack Developer & AI/ML Engineer
${PROFILE.location} | ${PROFILE.email} | ${PROFILE.website}

SUMMARY
Full-stack developer and AI/ML engineer building complete products end-to-end — Laravel/FastAPI backends, Vue.js/Next.js frontends and AI features designed to work reliably in production.

CORE SKILLS
Frontend: HTML, CSS, JavaScript, Vue.js, Next.js, Bootstrap
Backend: Laravel, PHP, Python, FastAPI, REST API, MySQL
AI / ML: Machine Learning, Computer Vision, YOLO, CNN, Transfer Learning, Grad-CAM, AI Integration, AI Automation
Tools: Git, GitHub, Docker, Hugging Face, Vercel, Cloudflare

SELECTED PROJECTS
- Atlas Learn (EduAmy) - AI-powered English learning platform with an AI tutor, gamification and bKash/Nagad payments (FastAPI, Vue.js, Next.js, MySQL)
- ML Platform - Kaggle-style ML platform with 13+ workflow tabs, CNN transfer learning and Grad-CAM visualizations (Python, FastAPI, Computer Vision)
- EncryptTechBD - Sci-fi/HUD site migrated to a structured Laravel Blade project with an admin panel and MySQL schema (Laravel, PHP, MySQL)
- Fish Farm Monitoring - IoT + ML capstone for aquaculture sustainability with a Vue.js dashboard and Telegram alerts (FastAPI, Python, Vue.js)

EXPERIENCE
Full-Stack Developer & AI/ML Engineer - Freelance / Remote (2023 - Present)
- Built full-stack platforms, admin dashboards and AI/ML features for startups and founders.
- Delivered responsive interfaces, scalable APIs and automated data pipelines.

EDUCATION
B.Sc. in Computer Science & Engineering

References and portfolio available on request.
`;

export function getFormattedTime() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function buildReply(rawInput) {
  const q = rawInput.toLowerCase();

  if (/(hi|hello|hey|salam|assalam|কেমন|হাই|হ্যালো)\b/.test(q) && q.length < 40) {
    return {
      text: "Hello! 👋 Great to see you here. I'm Hridoy AI — ask me about Hridoy's portfolio, projects, skills, services or tech stack, and I'll walk you through it.",
      widget: null,
      audio: false,
    };
  }

  if (q.includes("portfolio") || q.includes("latest project") || q.includes("show me my")) {
    return {
      text: "Here is your portfolio overview:",
      widget: "portfolio",
      audio: true,
    };
  }

  if (q.includes("project")) {
    return {
      text: "Here is your portfolio overview:",
      widget: "portfolio",
      audio: true,
    };
  }

  if (q.includes("skill") || q.includes("stack") || q.includes("technology") || q.includes("tech")) {
    return {
      text: "Here's a snapshot of Hridoy's core technical skills:",
      widget: "skills",
      audio: true,
    };
  }

  if (q.includes("resume") || q.includes("cv") || q.includes("experience")) {
    return {
      text: "Hridoy has 3+ years of experience shipping web and AI products. Here's a quick resume preview you can download:",
      widget: "resume",
      audio: false,
    };
  }

  if (q.includes("contact") || q.includes("hire") || q.includes("email") || q.includes("reach")) {
    return {
      text: "Let's connect! Hridoy is currently available for freelance projects and full-time opportunities.",
      widget: "contact",
      audio: false,
    };
  }

  if (q.includes("laravel")) {
    return {
      text: "Laravel is one of Hridoy's strongest backend tools — 90% learning progress. He uses it to build clean, scalable APIs and full-stack platforms.",
      widget: "topic",
      topic: { name: "Laravel", value: 90, color: "#ff4d4d" },
      audio: false,
    };
  }

  if (q.includes("next.js") || q.includes("nextjs") || q.includes("next js")) {
    return {
      text: "Next.js is Hridoy's go-to framework for fast, SEO-friendly React apps — 80% learning progress. This very dashboard is built with Next.js!",
      widget: "topic",
      topic: { name: "Next.js", value: 80, color: "#a78bfa" },
      audio: false,
    };
  }

  if (q.includes("react")) {
    return {
      text: "Hridoy builds interactive interfaces with React and modern hooks — 85% learning progress, with several production apps shipped.",
      widget: "topic",
      topic: { name: "React", value: 85, color: "#22d3ee" },
      audio: false,
    };
  }

  if (q.includes("python") || q.includes("ai") || q.includes("ml") || q.includes("machine")) {
    return {
      text: "Hridoy works with Python, FastAPI and modern LLM tooling to build AI assistants, RAG pipelines and automation. Python progress: 75% and climbing.",
      widget: "topic",
      topic: { name: "Python & AI", value: 75, color: "#fbbf24" },
      audio: false,
    };
  }

  if (q.includes("goal") || q.includes("progress") || q.includes("learning")) {
    return {
      text: "You're doing great! Today's goals are nearly complete and your learning progress is 85 / 100 — 24 days of streak and counting. Keep it up! 🚀",
      widget: null,
      audio: false,
    };
  }

  if (q.includes("service") || q.includes("offer") || q.includes("work with")) {
    return {
      text: "Hridoy offers full-stack web development, custom AI solutions, UI/UX engineering and cloud/DevOps support. Tell me which one you'd like to explore!",
      widget: null,
      audio: false,
    };
  }

  if (q.includes("tech tip") || q.includes("tip")) {
    return {
      text: "Tech tip: keep components small and data-driven. A single well-structured data model makes your UI easier to animate, test and scale. ⚡",
      widget: null,
      audio: false,
    };
  }

  if (q.includes("development") || q.includes("web")) {
    return {
      text: "Hridoy specializes in end-to-end web development — from pixel-perfect React and Next.js interfaces to Laravel, FastAPI and PHP backends.",
      widget: null,
      audio: false,
    };
  }

  return {
    text: "Great question! I can help you explore Hridoy's portfolio, latest projects, technical skills, services, resume and contact details — or dive into Laravel, React, Next.js, Python and AI. What would you like to see first?",
    widget: null,
    audio: false,
  };
}
