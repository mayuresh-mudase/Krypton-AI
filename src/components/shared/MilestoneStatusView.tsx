import React from "react";
import Link from "next/link";
import { ArrowLeft, CalendarClock, Layers, UserCircle } from "lucide-react";
import { NAVIGATION_ITEMS } from "@/data/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { NavIcon } from "@/components/layout/NavIcon";

interface MilestoneStatusViewProps {
  routeId: string;
}

export function MilestoneStatusView({ routeId }: MilestoneStatusViewProps) {
  const navItem =
    NAVIGATION_ITEMS.find((item) => item.id === routeId) ?? NAVIGATION_ITEMS[0];

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-[#D4E3FF] bg-gradient-to-br from-white via-[#F8FBFF] to-[#EEF4FF]">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1463FF] text-white shadow-sm">
                <NavIcon name={navItem.iconName} className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl">{navItem.label}</CardTitle>
                  <Badge variant="default">
                    Scheduled for Milestone {navItem.milestone.replace("M", "")}
                  </Badge>
                </div>
                <CardDescription className="mt-1">
                  {navItem.description}
                </CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="rounded-2xl border border-[#DCE6F7] bg-white p-5">
            <div className="flex items-start gap-3">
              <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-[#1463FF]" />
              <div className="space-y-1.5">
                <h2 className="text-sm font-bold text-[#081B3A]">
                  Navigation Route Ready — Implementation Deferred by Milestone Plan
                </h2>
                <p className="text-sm leading-relaxed text-[#526484]">
                  This route is wired into the Krypton AI application shell so
                  navigation works seamlessly across desktop and mobile. In
                  accordance with Milestone 1 scope, AI workflows and interactive
                  module functionality for <strong>{navItem.label}</strong>{" "}
                  will be built in upcoming development milestones without mock
                  placeholders.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#DCE6F7] bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#1463FF]">
                <Layers className="h-3.5 w-3.5" />
                <span>Available Now in Milestone 1</span>
              </div>
              <p className="mt-1.5 text-sm text-[#526484]">
                Explore the live student dashboard, inspect fictional demo
                readiness analytics, and configure your Hardware / Software
                career preference.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-start sm:justify-end gap-3 rounded-xl border border-[#DCE6F7] bg-white p-4">
              <Link href="/">
                <Button variant="default">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Dashboard
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="outline">
                  <UserCircle className="h-4 w-4" />
                  My Profile
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
