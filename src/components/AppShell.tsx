import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { AudioLines, BookOpenCheck, ChevronDown, Compass, LayoutDashboard, LineChart, ListChecks, Menu, Mic, MoreHorizontal, Newspaper, ScanFace, X, AppWindow, Languages, Settings as SettingsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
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

const PRIMARY_PATHS = ["/", "/session", "/study", "/learn-audio", "/progress"] as const;
const PRIMARY_NAV = NAV.filter((item) => PRIMARY_PATHS.some((path) => path === item.to));
const MORE_NAV = NAV.filter((item) => !PRIMARY_PATHS.some((path) => path === item.to));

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
  const path = useRouterState({ select: (state) => state.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
  }, [path]);

  const isActive = (to: string) => (to === "/" ? path === "/" : path.startsWith(to));
  const renderLink = (item: (typeof NAV)[number], compact = false) => {
    const Icon = item.icon;
    const active = isActive(item.to);
    return (
      <Link
        key={item.to}
        to={item.to}
        title={t(item.label)}
        className={cn(
          "group relative flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold transition-colors",
          "text-sidebar-foreground/75 hover:bg-sidebar-accent/75 hover:text-sidebar-accent-foreground",
          active && "bg-sidebar-accent text-sidebar-accent-foreground",
          compact && "w-full justify-start border border-sidebar-border/70 px-3",
        )}
      >
        <Icon className={cn("h-4 w-4 shrink-0", active ? "text-sidebar-primary" : "text-sidebar-foreground/65")} />
        <span>{t(item.label)}</span>
        {active && !compact && <span aria-hidden="true" className="absolute inset-x-3 -bottom-1 h-0.5 rounded-full bg-sidebar-primary" />}
      </Link>
    );
  };

  return (
    <div className="min-h-screen w-full">
      <header className="sticky top-0 z-40 border-b border-sidebar-border bg-sidebar/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto grid min-h-[76px] max-w-[1480px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <Logo size={40} />
            <span className="min-w-0">
              <span className="block truncate font-display text-sm font-bold tracking-[0.04em] text-sidebar-accent-foreground">COGNIFY</span>
              <span className="block truncate text-[10px] font-medium uppercase tracking-[0.1em] text-sidebar-foreground/55">{t("Focus Intelligence")}</span>
            </span>
          </Link>

          <nav aria-label={t("Main navigation")} className="hidden min-w-0 items-center justify-center gap-1 lg:flex">
            {PRIMARY_NAV.map((item) => renderLink(item))}
          </nav>

          <div className="relative hidden lg:block">
            <Button type="button" variant="ghost" aria-expanded={moreOpen} onClick={() => setMoreOpen((open) => !open)}>
              <MoreHorizontal className="h-4 w-4" />{t("More")}<ChevronDown className="h-3 w-3" />
            </Button>
            {moreOpen && (
              <nav aria-label={t("More")} className="absolute end-0 top-full z-50 mt-2 grid w-64 gap-1 rounded-md border border-border bg-popover p-2 text-popover-foreground shadow-lg">
                {MORE_NAV.map((item) => renderLink(item, true))}
              </nav>
            )}
          </div>

          <Button type="button" variant="ghost" size="icon" className="lg:hidden" aria-label="Toggle menu" aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}>
            {mobileOpen ? <X /> : <Menu />}
          </Button>
        </div>

        {mobileOpen && (
          <nav aria-label={t("Main navigation")} className="absolute inset-x-0 top-full border-b border-sidebar-border bg-sidebar/98 p-3 shadow-lg backdrop-blur-md lg:hidden">
            <div className="mx-auto grid max-w-[1480px] grid-cols-2 gap-2 px-1 sm:px-3">
              {NAV.map((item) => renderLink(item, true))}
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1480px] px-4 pb-16 pt-7 sm:px-6 sm:pt-8 lg:px-8">
        {children}
      </main>
    </div>
  );
}