import clsx from "clsx";
import { PerformanceTier } from "@/lib/types";
import { TIER_LABELS } from "@/lib/analytics";

const TIER_CLASSES: Record<PerformanceTier, string> = {
  excellent: "bg-excellent-bg text-excellent",
  good: "bg-good-bg text-good",
  needs_improvement: "bg-warning-bg text-warning",
  critical: "bg-critical-bg text-critical",
};

export default function TierBadge({ tier }: { tier: PerformanceTier }) {
  return (
    <span
      className={clsx(
        "inline-flex px-2.5 py-1 rounded text-[11.5px] font-semibold uppercase tracking-wide",
        TIER_CLASSES[tier]
      )}
    >
      {TIER_LABELS[tier]}
    </span>
  );
}
