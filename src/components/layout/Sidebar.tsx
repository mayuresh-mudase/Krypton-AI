"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { NAVIGATION_ITEMS } from "@/data/navigation";
import { KryptonLogo } from "@/components/layout/KryptonLogo";
import { NavIcon } from "@/components/layout/NavIcon";
import { cn } from "@/lib/utils";

interface SidebarProps {
  onNavigate?: () => void;
  className?: string;
}

export function Sidebar({ onNavigate, className }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex h-full w-68 flex-col bg-[#071736] text-white border-r border-[#122A57]",
        className
      )}
    >
      <div className="flex h-16 items-center justify-between px-5 border-b border-[#122A57]">
        <Link
          href="/"
          onClick={onNavigate}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-lg"
        >
          <KryptonLogo variant="light" showTagline />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Career Platform
        </p>
        <nav aria-label="Primary navigation" className="space-y-1">
          {NAVIGATION_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-[#1463FF] text-white shadow-[0_6px_16px_-4px_rgba(20,99,255,0.6)]"
                    : "text-slate-300 hover:bg-[#0E2552] hover:text-white"
                )}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <NavIcon
                    name={item.iconName}
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive
                        ? "text-white"
                        : "text-slate-400 group-hover:text-[#60A5FA]"
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {!item.live && (
                  <span
                    className={cn(
                      "ml-2 shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[#0F2A5C] text-slate-400 group-hover:text-slate-200"
                    )}
                  >
                    Soon
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-3.5 border-t border-[#122A57]">
        <div className="rounded-xl bg-[#0D244D] p-3.5 border border-[#193A75]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#60A5FA]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Platform Ready • M8</span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
            Bridging student capabilities and industry expectations.
          </p>
        </div>
      </div>
    </aside>
  );
}
