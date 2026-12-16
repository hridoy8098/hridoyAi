# Hridoy AI — Portfolio Dashboard & Admin Panel

A responsive recreation of the **Hridoy AI** dashboard, now backed by MySQL with a full admin
panel. The public chat experience, portfolio content, contact form and admin console are all part of
one Next.js app.

![Hridoy AI Dashboard](public/ref/reference.jpg)

## Highlights

- Interactive AI chat with realistic replies, typing state, quick prompts and rich response widgets
  (portfolio, skills, resume, contact, topic meters)
- Portfolio, projects, skills, resume, services, blog and contact panels
- Live MySQL content: projects, services, skills, profile settings and contact messages
- Admin console at `/admin` with session authentication:
  - Overview with content stats, latest inquiries and a project pipeline
  - Full CRUD for projects, services and skills (publish/draft + featured toggles)
  - Inbox for contact-form submissions with read/unread states and email replies
  - Profile, bio, website and social-link settings that update the public site immediately
  - Real CV download, external case-study links and mobile admin drawer
- Search command palette (`Ctrl/⌘ + K`), notifications, contact modal and section sheets
- Animated voice-over waveform player, live goal checklist and ambient glow toggle
- Responsive public site with an off-canvas sidebar drawer on mobile

## Tech Stack

- [Next.js 15](https://nextjs.org/) — App Router, JavaScript (`.jsx`)
- [React 19](https://react.dev/)
- [MySQL](https://www.mysql.com/) + [mysql2](https://github.com/sidorares/node-mysql2)
- [bcryptjs](https://github.com/dcodeIO/bcrypt.js) — admin password hashing
- [Lucide React](https://lucide.dev/) & [React Icons](https://react-icons.github.io/react-icons/)
- [Fontsource Poppins](https://fontsource.org/fonts/poppins)
- Plain CSS (no UI framework)

## Getting Started

### 1. Start MySQL

Use XAMPP, Laragon, WAMP or any local MySQL/MariaDB server on port `3306`.

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your database credentials:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=hridoy_ai
AUTH_SECRET=replace-with-a-long-random-secret
ADMIN_EMAIL=admin@hridoyai.local
ADMIN_PASSWORD=choose-a-strong-password
```

Generate a strong secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`.env.local` is git-ignored — never commit your real credentials.

### 3. Install and seed the database

```bash
npm install
npm run db:setup
```

`db:setup` creates the `hridoy_ai` database, runs `database/schema.sql`, seeds the portfolio
content and creates the admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

To rotate the admin password, update `ADMIN_PASSWORD` in `.env.local` and run `npm run db:setup`
again — it safely updates the existing admin account without duplicating content.

### 4. Run the app

```bash
npm run dev
```

- Public dashboard: [http://localhost:3000](http://localhost:3000)
- Admin console: [http://localhost:3000/admin](http://localhost:3000/admin)

Sign in with the admin credentials you set in `.env.local`.

If MySQL is unavailable, the public site falls back to the bundled content in `lib/data.js`; the
admin panel shows a database warning with a retry button.

## Admin Panel

| Area | What you can do |
| --- | --- |
| Overview | See content totals, unread messages, latest inquiries and project status |
| Projects | Create/edit/delete case studies, set covers, links, featured + published state |
| Services | Manage service cards and icons shown in the services panel |
| Skills | Organize skills by group, set proficiency and publish state |
| Messages | Read contact submissions, mark read/unread, reply by email, delete |
| Settings | Update profile, bio, website, social links and availability |

The public site is server-rendered on every request, so saved changes appear immediately after a
refresh.

## Production Build

```bash
npm run build
npm start
```

For deployment, provide the same environment variables on the host and run `npm run db:setup`
against the production database once. Keep `AUTH_SECRET`, admin credentials and database access
private.

## Project Structure

```text
app/
  admin/                Admin login + dashboard pages and styles
  api/
    admin/              Session-protected CRUD, settings and data APIs
    contact/            Public contact-form endpoint (saves to MySQL)
  layout.js             Root layout and metadata
  page.js               Public dashboard entry (loads content from MySQL)
  globals.css           Public design system and responsive styles
  robots.js             Blocks crawlers from /admin and /api
components/
  admin/                Admin shell, tabs, forms, modals and login
  ContentContext.jsx    Server-loaded content provider
  Dashboard.jsx         Public app state and layout orchestration
  Sidebar.jsx           Navigation, quick links and profile card
  ChatPanel.jsx         Chat messages, portfolio widget and audio player
  Overlays.jsx          Command palette, modals and section sheets
database/
  schema.sql            MySQL schema for admins, content and messages
lib/
  admin-data.js         Admin queries (normalized timestamps)
  admin-resources.js    Whitelisted fields and validation for CRUD
  auth.js               HMAC-signed admin sessions
  content.js            Public content queries with bundled fallback
  db.js                 MySQL connection pool
  data.js               Profile, projects, skills and chat content
scripts/
  seed-db.mjs           Database setup + admin/content seeding
public/
  assets/               Dashboard artwork, project covers and CV
  ref/                  Design reference
```

## License

This project is personal work by [Hridoy Hussain](https://github.com/hridoy8098).
