import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  AudioLines,
  LayoutDashboard,
  ScanFace,
  BookOpenCheck,
  Newspaper,
  Compass,
  LineChart,
  Settings as SettingsIcon,
  Menu,
  ListChecks,
  AppWindow,
  X,
  Languages,
  Mic,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettings } from "@/lib/data";
import { Logo } from "./Logo";
import { useApplyLang, useT } from "@/lib/i18n";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/session", label: "Focus Session", icon: ScanFace },
  { to: "/study", label: "Study", icon: BookOpenCheck },
  { to: "/articles", label: "Articles", icon: Newspaper },
  { to: "/learn-audio", label: "Learn About Audio", icon: AudioLines },
  { to: "/self-test", label: "Self-Test", icon: ListChecks },
  { to: "/apps", label: "App Log", icon: AppWindow },
  { to: "/profile", label: "Learning Profile", icon: Compass },
  { to: "/progress", label: "Progress", icon: LineChart },
  { to: "/assistant", label: "Voice Assistant", icon: Mic },
  { to: "/languages", label: "Languages", icon: Languages },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
] as const;

function useTheme() {
  const [settings] = useSettings();
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = settings.theme === "dark" || (settings.theme === "system" && mq.matches);
      document.documentElement.classList.toggle("dark", dark);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [settings.theme]);
}

export function AppShell({ children }: { children: ReactNode }) {
  useTheme();
  useApplyLang();
  const t = useT();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => setMobileOpen(false), [path]);

  const isActive = (to: string) => (to === "/" ? path === "/" : path.startsWith(to));

  const nav = (compact: boolean) => (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          title={t(label)}
          className={cn(
            "group relative flex items-center gap-3 rounded-md border border-transparent px-3 py-2.5 text-sm font-medium transition-all duration-200",
            "text-sidebar-foreground/75 hover:bg-sidebar-accent/80 hover:text-sidebar-accent-foreground",
            isActive(to) && "border-sidebar-border bg-sidebar-accent text-sidebar-accent-foreground shadow-sm",
            compact && "justify-center px-0",
          )}
        >
          {isActive(to) && <span className="absolute start-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-e bg-sidebar-primary" />}
          <Icon className={cn("h-[18px] w-[18px] shrink-0", isActive(to) && "text-sidebar-primary")} />
          {!compact && <span>{t(label)}</span>}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full">
      {/* Desktop / tablet sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-e border-sidebar-border bg-sidebar p-3 transition-[width] duration-200 md:flex",
          collapsed ? "w-[72px]" : "w-[72px] lg:w-64",
        )}
      >
        <div className={cn("mb-6 flex items-center gap-2 px-2 pt-2", collapsed && "justify-center px-0")}>
          <Logo />
          {!collapsed && (
            <div className="hidden lg:block">
              <div className="font-display text-base font-bold tracking-wide text-sidebar-accent-foreground">COGNIFY</div>
              <div className="text-[11px] text-sidebar-foreground/60">{t("Focus Intelligence")}</div>
            </div>
          )}
        </div>
        <div className="lg:hidden">{nav(true)}</div>
        <div className="hidden lg:block">{nav(collapsed)}</div>
        <div className="mt-auto space-y-3">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden w-full items-center justify-center gap-2 rounded-lg py-2 text-xs text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground lg:flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <><PanelLeftClose className="h-4 w-4" /> {t("Collapse")}</>}
          </button>
          {!collapsed && (
            <div className="hidden rounded-lg border border-sidebar-border p-3 lg:block">
              <div className="font-mono text-[11px] text-sidebar-primary">COGNIFY v0.1</div>
              <div className="text-[11px] text-sidebar-foreground/60">Focus Intelligence</div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-sidebar-border bg-sidebar/95 px-4 shadow-sm backdrop-blur-md md:hidden">
        <Link to="/" className="flex items-center gap-2">
          <Logo />
          <span className="font-display font-bold tracking-wide text-sidebar-accent-foreground">COGNIFY</span>
        </Link>
        <button onClick={() => setMobileOpen((o) => !o)} className="rounded-md p-2 text-sidebar-accent-foreground" aria-label="Toggle menu">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {mobileOpen && (
        <div className="fixed inset-x-0 top-14 z-30 border-b border-sidebar-border bg-sidebar/98 p-3 shadow-lg backdrop-blur-md md:hidden">
          {nav(false)}
          <div className="mt-3 px-3 font-mono text-[11px] text-sidebar-foreground/60">COGNIFY v0.1 · Focus Intelligence</div>
        </div>
      )}

      <main className="min-w-0 flex-1 px-4 pb-16 pt-20 sm:px-6 md:pt-8 lg:px-10">
        <div className="mx-auto w-full max-w-[1480px]">{children}</div>
      </main>
    </div>
  );
}
