# Hridoy AI — Personal AI Assistant Dashboard

A pixel-detailed, fully responsive recreation of the **Hridoy AI** dashboard built with **Next.js (App Router)**, **React**, and **plain CSS**.

![Hridoy AI Dashboard](public/ref/reference.jpg)

## Highlights

- Interactive AI chat with realistic replies, typing state, quick prompts and rich response widgets (portfolio, skills, resume, contact, topic meters)
- Animated voice-over waveform audio player with play / pause and elapsed progress
- Search command palette (`Ctrl/⌘ + K`), notifications panel, contact modal and section sheets (Portfolio, Projects, Skills, Resume, Services, Blog, Testimonials, Settings, Contact)
- Live goal checklist, learning progress bars, weekly streak chart and ambient glow toggle
- File attachment support in the composer and downloadable resume
- Responsive layout with an off-canvas sidebar drawer on mobile

## Tech Stack

- [Next.js 15](https://nextjs.org/) — App Router, JavaScript (`.jsx`)
- [React 19](https://react.dev/)
- [Lucide React](https://lucide.dev/) & [React Icons](https://react-icons.github.io/react-icons/)
- [Fontsource Poppins](https://fontsource.org/fonts/poppins)
- Plain CSS (no UI framework)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Build

```bash
npm run build
npm start
```

## Project Structure

```text
app/
  layout.js          Root layout and metadata
  page.js            Entry page
  globals.css        Complete design system and responsive styles
components/
  Dashboard.jsx      Application state and layout orchestration
  Sidebar.jsx        Navigation, quick links and profile card
  HeroCard.jsx       Greeting card with topic chips
  TopBar.jsx         Search, notifications and glow controls
  ChatPanel.jsx      Chat messages, portfolio widget and audio player
  Composer.jsx       Message input, attachments and quick actions
  RightRail.jsx      Learning progress, goals and streak cards
  Overlays.jsx       Command palette, notifications, modals and section sheets
  BrandLogo.jsx      Custom animated-gradient H logo
  TechIcon.jsx       Technology skill icons
lib/
  data.js            Profile, projects, skills, goals, replies and content data
public/
  assets/            Dashboard artwork and portraits
  ref/               Design reference
```

## License

This project is personal work by [Hridoy Hussain](https://github.com/hridoy8098).
