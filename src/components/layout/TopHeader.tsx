"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, UserCheck } from "lucide-react";
import { NAVIGATION_ITEMS } from "@/data/navigation";
import { useStudent } from "@/context/StudentContext";
import { getCareerPreferenceLabel } from "@/lib/career-logic";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { KryptonLogo } from "@/components/layout/KryptonLogo";

interface TopHeaderProps {
  onOpenMobileMenu: () => void;
}

export function TopHeader({ onOpenMobileMenu }: TopHeaderProps) {
  const pathname = usePathname();
  const { profile } = useStudent();

  const currentNav =
    NAVIGATION_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    ) ?? NAVIGATION_ITEMS[0];

  const initials = profile.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#DCE6F7] bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="lg:hidden shrink-0"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="lg:hidden">
          <Link href="/">
            <KryptonLogo variant="dark" />
          </Link>
        </div>

        <div className="hidden lg:flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-[#081B3A] truncate">
              {currentNav.label}
            </h1>
            <Badge
              variant={profile.isDemo ? "default" : "outline"}
              className="text-[11px]"
            >
              <Sparkles className="h-3 w-3" />
              {profile.isDemo ? "Sample Demo Data" : "Local Workspace"}
            </Badge>
          </div>
          <p className="text-xs text-[#526484] truncate">
            {currentNav.description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <Link
          href="/profile"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#D4E3FF] bg-[#EEF4FF] px-3 py-1 text-xs font-semibold text-[#1463FF] hover:bg-[#E0ECFF] transition-colors"
        >
          <UserCheck className="h-3.5 w-3.5" />
          <span>{getCareerPreferenceLabel(profile.careerPreference)}</span>
        </Link>

        <Link
          href="/profile"
          className="flex items-center gap-2.5 rounded-xl border border-[#DCE6F7] bg-[#F8FBFF] px-2.5 py-1.5 hover:border-[#BFD3F5] transition-colors"
          title="Open My Profile"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1463FF] text-xs font-bold text-white">
            {initials || "KA"}
          </div>
          <div className="hidden md:flex flex-col text-left leading-tight">
            <span className="text-xs font-semibold text-[#081B3A]">
              {profile.fullName}
            </span>
            <span className="text-[11px] text-[#526484]">
              {profile.degree} • {profile.graduationYear}
            </span>
          </div>
        </Link>
      </div>
    </header>
  );
}
