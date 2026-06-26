import clsx from "clsx";
import { Loader2, Check, X, Clock, Sparkles, Send } from "lucide-react";
import { EmailStatus } from "@/lib/types";

const STATUS_CONFIG: Record<
  EmailStatus,
  { label: string; dot: string; icon: React.ComponentType<{ className?: string }>; spin?: boolean }
> = {
  pending: { label: "Pending", dot: "bg-text-tertiary", icon: Clock },
  generating: { label: "Generating…", dot: "bg-good", icon: Loader2, spin: true },
  ready: { label: "Ready", dot: "bg-accent", icon: Sparkles },
  sending: { label: "Sending…", dot: "bg-warning", icon: Loader2, spin: true },
  sent: { label: "Sent", dot: "bg-excellent", icon: Check },
  failed: { label: "Failed", dot: "bg-critical", icon: X },
};

export default function EmailStatusBadge({ status }: { status: EmailStatus }) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary">
      <span className={clsx("w-[7px] h-[7px] rounded-full", config.dot)} />
      <Icon className={clsx("w-3 h-3", config.spin && "animate-spin")} />
      {config.label}
    </span>
  );
}
