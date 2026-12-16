import {
  SiReact,
  SiNextdotjs,
  SiPython,
  SiFastapi,
} from "react-icons/si";
import { FaJava, FaLaravel, FaVuejs } from "react-icons/fa";

export default function TechIcon({ name, size = 16 }) {
  const common = { size, "aria-hidden": true };
  switch (name) {
    case "Laravel":
      return <FaLaravel size={17} color="#ff4b4b" aria-hidden="true" />;
    case "React":
      return <SiReact {...common} color="#22d3ee" />;
    case "Next.js":
      return (
        <span className="tech-next-icon" aria-hidden="true">
          <SiNextdotjs size={16} color="#ffffff" />
        </span>
      );
    case "Python":
      return <SiPython {...common} color="#ffd43b" />;
    case "Vue.js":
      return <FaVuejs size={17} color="#35d3a7" aria-hidden="true" />;
    case "FastAPI":
      return <SiFastapi {...common} color="#14b8a6" />;
    case "Java":
      return (
        <span className="tech-java-icon" aria-hidden="true">
          <FaJava size={13} color="#f6a13a" />
        </span>
      );
    case "PHP":
      return (
        <span className="tech-php-icon" aria-hidden="true">
          php
        </span>
      );
    default:
      return null;
  }
}
