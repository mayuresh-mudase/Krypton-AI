"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { NavIcon } from "@/components/layout/NavIcon";
import { NAVIGATION_ITEMS } from "@/data/navigation";
import { cn } from "@/lib/utils";

interface MobileNavDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNavDrawer({ open, onClose }: MobileNavDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-[#071736]/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <div className="relative flex h-full w-72 max-w-[85vw] flex-col">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="absolute right-3 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-[#0E2552] text-slate-200 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
        <Sidebar onNavigate={onClose} className="w-full" />
      </div>
    </div>
  );
}

const MOBILE_BOTTOM_ITEMS = NAVIGATION_ITEMS.filter((item) =>
  ["dashboard", "profile", "career-explorer", "roadmap"].includes(item.id)
);

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 inset-x-0 z-30 flex h-16 items-center justify-around border-t border-[#DCE6F7] bg-white/95 px-2 backdrop-blur-md lg:hidden"
    >
      {MOBILE_BOTTOM_ITEMS.map((item) => {
        const isActive =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

        return (
          <Link
            key={item.id}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-colors",
              isActive ? "text-[#1463FF]" : "text-[#526484] hover:text-[#081B3A]"
            )}
          >
            <NavIcon
              name={item.iconName}
              className={cn("h-4 w-4", isActive && "text-[#1463FF]")}
            />
            <span className="truncate max-w-[74px]">
              {item.id === "roadmap"
                ? "Roadmap"
                : item.id === "career-explorer"
                ? "Careers"
                : item.id === "profile"
                ? "Profile"
                : "Home"}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
