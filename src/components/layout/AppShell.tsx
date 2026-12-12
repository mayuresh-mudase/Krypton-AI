"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopHeader } from "@/components/layout/TopHeader";
import { MobileBottomNav, MobileNavDrawer } from "@/components/layout/MobileNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F4F7FC] text-[#081B3A]">
      {/* Fixed desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-68">
        <Sidebar />
      </div>

      {/* Mobile slide-over drawer */}
      <MobileNavDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* Main content area */}
      <div className="flex flex-1 flex-col lg:pl-68 min-w-0">
        <TopHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 px-4 py-5 pb-24 sm:px-6 sm:py-6 lg:px-8 lg:pb-10">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>

        <footer className="hidden lg:flex items-center justify-between border-t border-[#DCE6F7] bg-white/70 px-8 py-3.5 text-xs text-[#526484]">
          <span>
            <strong className="text-[#081B3A]">Krypton AI</strong> — Bridging the
            gap between student capabilities and industry expectations.
          </span>
          <span>
            Local browser storage only (no cross-device sync) • Integrated
            Platform
          </span>
        </footer>
      </div>

      <MobileBottomNav />
    </div>
  );
}
