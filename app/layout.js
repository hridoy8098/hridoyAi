import "@fontsource/poppins/300.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "./globals.css";

export const metadata = {
  title: "Hridoy AI — Personal AI Learning & Development Assistant",
  description:
    "Hridoy Hussain's personal AI assistant and developer dashboard. Explore his portfolio, projects, skills, services and more.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000b22",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script
          src="/analytics.js"
          defer
          data-config='{"heartbeatInterval":30000,"maxBatchSize":10,"trackLocalStorage":true,"respectDNT":true,"apiEndpoint":"/api/admin/analytics/track","heartbeatEndpoint":"/api/admin/analytics/heartbeat"}'
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
