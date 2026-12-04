import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import { FileText, NotebookPen, Settings } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/BrandIcons";
import { PROJECTS } from "@/data/projects";
import { SITE } from "@/data/site";
import { useTheme } from "@/hooks/useTheme";

type AppProps = { label: string; tile: string; icon: ReactNode; style?: CSSProperties };

function AppIcon({ label, tile, icon, style }: AppProps) {
  return (
    <>
      <span className={`ios-icon ${tile}`} style={style}>
        {icon}
      </span>
      <span className="ios-app-label">{label}</span>
    </>
  );
}

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

// Projects, Experience and Open Source live in the dock; the phone dock is full, so Journal lives here.
// The grid otherwise holds links and live projects.
// Five fixed apps + three projects = two full rows of four.
const PROJECT_APPS = PROJECTS.filter((p) => p.url).slice(0, 3);

/** iOS home-screen app grid. Only shown on phone-sized screens. */
export function HomeApps() {
  const { theme, toggle } = useTheme();

  return (
    <nav className="ios-apps" aria-label="Apps">
      <a className="ios-app" href={SITE.resume} {...external}>
        <AppIcon label="Résumé" tile="t-resume" icon={<FileText strokeWidth={1.8} />} />
      </a>
      <a className="ios-app" href={SITE.github} {...external}>
        <AppIcon label="GitHub" tile="t-github" icon={<GitHubIcon size={30} />} />
      </a>
      <a className="ios-app" href={SITE.linkedin} {...external}>
        <AppIcon label="LinkedIn" tile="t-linkedin" icon={<LinkedInIcon size={28} />} />
      </a>
      <Link className="ios-app" to="/journal">
        <AppIcon label="Journal" tile="t-journal" icon={<NotebookPen strokeWidth={1.8} />} />
      </Link>
      <button type="button" className="ios-app" onClick={toggle} aria-label={`Settings: switch to ${theme === "dark" ? "light" : "dark"} mode`}>
        <AppIcon label={theme === "dark" ? "Light Mode" : "Dark Mode"} tile="t-settings" icon={<Settings strokeWidth={1.7} />} />
      </button>
      {PROJECT_APPS.map((p) => {
        const Icon = p.icon;
        return (
          <a key={p.title} className="ios-app" href={p.url} {...external}>
            <AppIcon
              label={p.title}
              tile="t-project"
              icon={<Icon strokeWidth={1.9} />}
              style={{ background: `linear-gradient(145deg, ${p.tile[0]}, ${p.tile[1]})` }}
            />
          </a>
        );
      })}
    </nav>
  );
}
