"use client";

import { Menu } from "lucide-react";
import { useUiStore } from "@/store/useUiStore";

/**
 * Visible only below the lg breakpoint. On desktop the sidebar is always
 * on-screen so this renders nothing there (lg:hidden) — desktop layout is
 * untouched.
 */
export default function MobileTopBar() {
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);

  return (
    <div className="lg:hidden sticky top-0 z-30 bg-sidebar px-4 py-3 flex items-center gap-3">
      <button
        onClick={toggleSidebar}
        className="text-[#a0a4b8] hover:text-text-inverse p-1"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>
      <div className="text-text-inverse text-[15px] font-bold tracking-tight">
        Hotel<span className="text-[#8b92e8]">Pulse</span>
      </div>
    </div>
  );
}
