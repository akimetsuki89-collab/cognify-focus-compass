import { useT } from "@/lib/i18n";
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Trash2, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { fmtDuration, sessionPercent, type SessionRecord } from "@/lib/data";

export function PageHeader({ title, subtitle, action, eyebrow }: { title: string; subtitle?: string; action?: ReactNode; eyebrow?: string }) {
  const t = useT();
  return (
    <div className="mb-7 flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-primary"><span aria-hidden="true" className="size-2 rotate-45 rounded-[2px] bg-chart-2" />{t(eyebrow)}</div>}
        <h1 className="text-3xl font-bold leading-tight text-foreground sm:text-4xl">{t(title)}</h1>
        {subtitle && <p className="mt-1.5 text-muted-foreground">{t(subtitle)}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("card-surface p-5", className)}>{children}</div>;
}

export function SectionTitle({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  const t = useT();
  return (
    <div className="mb-5 flex items-baseline justify-between gap-2 border-b border-border/70 pb-3">
      <h2 className="text-lg font-semibold">{typeof children === "string" ? t(children) : children}</h2>
      {hint && <div className="text-xs text-muted-foreground">{typeof hint === "string" ? t(hint) : hint}</div>}
    </div>
  );
}

export function MetricCard({ label, value, sub, icon, muted }: { label: string; value: ReactNode; sub?: ReactNode; icon?: ReactNode; muted?: boolean }) {
  const t = useT();
  const tone = label.toLowerCase().includes("blink")
    ? "bg-chart-2/10 text-chart-2"
    : label.toLowerCase().includes("screen")
      ? "bg-chart-3/10 text-chart-3"
      : label.toLowerCase().includes("status")
        ? "bg-chart-4/15 text-chart-4"
        : label.toLowerCase().includes("saved")
          ? "bg-chart-5/10 text-chart-5"
          : "bg-chart-1/10 text-chart-1";
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{t(label)}</span>
        {icon && <span className={cn("rounded-md p-2", tone)}>{icon}</span>}
      </div>
      <div className={cn("font-mono text-2xl font-semibold", muted && "text-muted-foreground text-lg")}>{value}</div>
      {sub && <div className="text-xs leading-relaxed text-muted-foreground">{sub}</div>}
    </Card>
  );
}

export function ProgressRing({ value, size = 120, stroke = 10, label, tone = "default" }: { value: number | null; size?: number; stroke?: number; label?: string; tone?: "default" | "panel" }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = value ?? 0;
  return (
    <div className={cn("relative inline-flex items-center justify-center", tone === "panel" ? "text-panel-foreground" : "text-foreground")} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" className="stroke-secondary" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          className="stroke-primary transition-[stroke-dashoffset] duration-500"
          strokeDasharray={c}
          strokeDashoffset={c - (pct / 100) * c}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-mono text-2xl font-semibold">{value === null ? "—" : `${Math.round(value)}%`}</div>
        {label && <div className={cn("text-[10px] uppercase tracking-wider", tone === "panel" ? "text-panel-muted" : "text-muted-foreground")}>{label}</div>}
      </div>
    </div>
  );
}

export function Bar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-secondary", className)}>
      <div className="h-full rounded-full bg-gradient-primary transition-[width] duration-300" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-border px-6 py-10 text-center">
      <div className="mb-3 rounded-full bg-secondary p-3 text-primary">{icon}</div>
      <div className="font-semibold">{title}</div>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function AttentionTimeline({ data, height = 220 }: { data: { t: number; score: number | null }[]; height?: number }) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="attFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis dataKey="t" tickFormatter={(t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`} stroke="var(--muted-foreground)" fontSize={11} />
          <YAxis domain={[0, 100]} stroke="var(--muted-foreground)" fontSize={11} />
          <Tooltip
            contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
            formatter={(v) => (v === null ? "Insufficient data" : `${v}%`)}
            labelFormatter={(t) => `${t}s`}
          />
          <Area type="monotone" dataKey="score" stroke="var(--chart-1)" strokeWidth={2} fill="url(#attFill)" connectNulls={false} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SessionTable({ sessions, onDelete }: { sessions: SessionRecord[]; onDelete?: (id: string) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
            <th className="py-2 pr-3 font-medium">Date</th>
            <th className="py-2 pr-3 font-medium">Goal</th>
            <th className="py-2 pr-3 font-medium">Duration</th>
            <th className="py-2 pr-3 font-medium">Est. attention</th>
            <th className="py-2 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((s) => {
            const p = sessionPercent(s);
            return (
              <tr key={s.id} className="border-b border-border/60 last:border-0">
                <td className="py-3 pr-3 whitespace-nowrap">{new Date(s.startedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</td>
                <td className="py-3 pr-3">
                  <div className="font-medium">{s.goal || "Untitled session"}</div>
                  {s.subject && <div className="text-xs text-muted-foreground">{s.subject}</div>}
                </td>
                <td className="py-3 pr-3 font-mono">{fmtDuration(s.totalMs)}</td>
                <td className="py-3 pr-3 font-mono">{!s.cameraUsed ? <span className="text-muted-foreground">Timer only</span> : p === null ? <span className="text-muted-foreground">Insufficient data</span> : `${p}%`}</td>
                <td className="py-3 text-right whitespace-nowrap">
                  <Link to="/sessions/$id" params={{ id: s.id }} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-primary hover:bg-secondary">
                    <Eye className="h-4 w-4" /> View
                  </Link>
                  {onDelete && (
                    <button onClick={() => onDelete(s.id)} className="ml-1 inline-flex items-center rounded-md px-2 py-1 text-destructive hover:bg-secondary" aria-label="Delete session">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
