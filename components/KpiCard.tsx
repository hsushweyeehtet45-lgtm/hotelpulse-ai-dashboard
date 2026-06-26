import clsx from "clsx";

export default function KpiCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="bg-surface border border-border-subtle rounded-md p-5 transition-shadow duration-150 hover:shadow-md">
      <div className="text-xs font-medium text-text-tertiary uppercase tracking-wide mb-2">
        {label}
      </div>
      <div className="text-[28px] font-bold tracking-tight tabular-nums">{value}</div>
      <div className="text-xs text-text-tertiary mt-1">{sub}</div>
    </div>
  );
}

export function KpiCardAccent({
  label,
  value,
  sub,
  tone = "neutral",
}: {
  label: string;
  value: string;
  sub: string;
  tone?: "neutral" | "warning";
}) {
  return (
    <div
      className={clsx(
        "bg-surface border rounded-md p-5 transition-shadow duration-150 hover:shadow-md",
        tone === "warning" ? "border-warning-bg" : "border-border-subtle"
      )}
    >
      <div className="text-xs font-medium text-text-tertiary uppercase tracking-wide mb-2">
        {label}
      </div>
      <div
        className={clsx(
          "text-[28px] font-bold tracking-tight tabular-nums",
          tone === "warning" && "text-warning"
        )}
      >
        {value}
      </div>
      <div className="text-xs text-text-tertiary mt-1">{sub}</div>
    </div>
  );
}
