export const APP_NAME = "HotelPulse";
export const APP_SUFFIX = "AI";
export const APP_SUBTITLE = "Hotel Performance Intelligence Platform";

export const NAV_SECTIONS = [
  {
    label: "Main",
    items: [
      { href: "/", label: "Dashboard", icon: "dashboard" },
      { href: "/hotels", label: "Hotels", icon: "hotels" },
      { href: "/analytics", label: "Analytics", icon: "analytics" },
    ],
  },
  {
    label: "Automation",
    items: [
      { href: "/automation", label: "Automation", icon: "automation" },
      { href: "/email-reports", label: "Email Reports", icon: "email" },
      { href: "/settings", label: "Settings", icon: "settings" },
    ],
  },
] as const;

export const CHART_TIER_COLORS: Record<string, string> = {
  excellent: "#1a9d6c",
  good: "#3b7fc4",
  needs_improvement: "#c47d2e",
  critical: "#c44040",
};

export const DONUT_PALETTE = [
  "#1a9d6c",
  "#3b7fc4",
  "#5b6abf",
  "#8b5fc4",
  "#c47d2e",
  "#c46b3b",
  "#7c8a94",
  "#5a9d8e",
  "#9d5a7a",
  "#4f5bd5",
];

export function formatCurrency(value: number): string {
  return `NT$${value.toLocaleString()}`;
}

export function formatCompactCurrency(value: number): string {
  if (value >= 1_000_000) return `NT$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `NT$${Math.round(value / 1000)}K`;
  return `NT$${value}`;
}
