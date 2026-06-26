"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  BarChart3,
  Workflow,
  Mail,
  Settings,
} from "lucide-react";
import { NAV_SECTIONS } from "@/lib/constants";
import clsx from "clsx";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  hotels: Building2,
  analytics: BarChart3,
  automation: Workflow,
  email: Mail,
  settings: Settings,
};

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="bg-sidebar px-4 py-6 flex flex-col gap-1 sticky top-0 h-screen overflow-y-auto shrink-0 w-[240px]">
      <div className="text-text-inverse text-lg font-bold tracking-tight px-3 pb-6">
        Hotel<span className="text-[#8b92e8]">Pulse</span>
      </div>

      {NAV_SECTIONS.map((section) => (
        <div key={section.label}>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6b7094] px-3 pt-4 pb-2">
            {section.label}
          </div>
          {section.items.map((item) => {
            const Icon = ICONS[item.icon];
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "flex items-center gap-2.5 px-3 py-2.5 rounded-sm text-[13.5px] font-medium transition-all duration-150",
                  active
                    ? "bg-[#2d3250] text-text-inverse"
                    : "text-[#a0a4b8] hover:bg-sidebar-hover hover:text-text-inverse"
                )}
              >
                <Icon className="w-[18px] h-[18px] opacity-70" />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}

      <div className="mt-auto pt-4 px-3 border-t border-[#2d3250]">
        <div className="flex items-center gap-2.5 text-[#a0a4b8] text-[13px]">
          <div className="w-8 h-8 rounded-full bg-[#3d47b8] flex items-center justify-center font-semibold text-xs text-[#c8cbf0]">
            H
          </div>
          <div>
            <div className="font-medium text-[13px] text-text-inverse">Hsu</div>
            <div className="text-[11px] opacity-60">Partner Ops</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
