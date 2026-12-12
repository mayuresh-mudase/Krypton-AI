"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Compass,
  FileSearch,
  PlayCircle,
  UserCircle,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import {
  DEMO_LEARNING_ACTIVITIES,
  DEMO_MILESTONES,
} from "@/data/demoStudent";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { MilestoneItem } from "@/types";

export function ActivityAndMilestonesSection() {
  const { roadmap } = useStudent();
  const [milestones, setMilestones] =
    useState<MilestoneItem[]>(DEMO_MILESTONES);

  const toggleMilestone = (id: string) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, completed: !m.completed } : m))
    );
  };

  const liveActivities = roadmap
    ? [
        ...roadmap.days.filter((d) => d.status !== "completed").slice(0, 2),
        ...roadmap.days
          .filter((d) => d.status === "completed")
          .slice(-2)
          .reverse(),
      ].map((d) => ({
        id: `rm-act-${d.dayNumber}`,
        title: `Day ${d.dayNumber}: ${d.topic}`,
        module: `Stage ${d.stageNumber} • ${d.estimatedMinutes} min`,
        timestamp:
          d.status === "completed" && d.completedAt
            ? `Completed ${new Date(d.completedAt).toLocaleDateString()}`
            : d.targetedCompetency,
        status:
          d.status === "completed"
            ? ("Completed" as const)
            : ("In Progress" as const),
      }))
    : DEMO_LEARNING_ACTIVITIES;

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Recent Learning Activities */}
      <Card className="lg:col-span-5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Learning Activities</CardTitle>
              <CardDescription>
                {roadmap
                  ? `Active queue for ${roadmap.careerTitle}`
                  : "Continue where you left off across modules"}
              </CardDescription>
            </div>
            <Link href="/roadmap">
              <Button variant="ghost" size="sm" className="text-[#1463FF]">
                <BookOpen className="h-3.5 w-3.5" />
                Roadmap
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {liveActivities.map((activity, idx) => (
            <div
              key={activity.id}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors",
                idx === 0
                  ? "border-[#BCD4FF] bg-[#EEF4FF]/60"
                  : "border-[#DCE6F7] bg-[#FAFCFF]"
              )}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={cn(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                    idx === 0
                      ? "bg-[#1463FF] text-white"
                      : "bg-white border border-[#DCE6F7] text-[#1463FF]"
                  )}
                >
                  {activity.status === "In Progress" ? (
                    <PlayCircle className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#081B3A] truncate">
                    {activity.title}
                  </p>
                  <p className="text-xs text-[#526484] truncate">
                    {activity.module} • {activity.timestamp}
                  </p>
                </div>
              </div>

              {idx === 0 ? (
                <Link href="/roadmap" className="shrink-0">
                  <Button size="sm">Resume</Button>
                </Link>
              ) : (
                <Badge
                  variant={
                    activity.status === "Completed" ? "success" : "outline"
                  }
                  className="shrink-0"
                >
                  {activity.status === "Completed" ? "Done" : "Queued"}
                </Badge>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Upcoming Milestones */}
      <Card className="lg:col-span-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Upcoming Milestones</CardTitle>
              <CardDescription>
                Interactive demo checkpoint tracker
              </CardDescription>
            </div>
            <CalendarCheck2 className="h-4 w-4 text-[#1463FF]" />
          </div>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {milestones.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleMilestone(item.id)}
              className={cn(
                "w-full text-left flex items-start gap-3 rounded-xl border p-3 transition-all cursor-pointer",
                item.completed
                  ? "border-emerald-200 bg-emerald-50/40"
                  : "border-[#DCE6F7] bg-white hover:border-[#9CC0FF]"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs font-bold transition-colors",
                  item.completed
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-[#BFD3F5] bg-[#F8FBFF]"
                )}
              >
                {item.completed ? "✓" : ""}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "text-sm font-semibold leading-snug",
                    item.completed
                      ? "line-through text-[#526484]"
                      : "text-[#081B3A]"
                  )}
                >
                  {item.title}
                </p>
                <div className="mt-1 flex items-center gap-2 text-xs text-[#526484]">
                  <Clock className="h-3 w-3 text-[#1463FF]" />
                  <span>{item.dueDateLabel}</span>
                  <span>•</span>
                  <span>{item.category}</span>
                </div>
              </div>
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Quick Access Actions */}
      <Card className="lg:col-span-3 bg-gradient-to-b from-[#071736] to-[#0D244D] text-white border-[#122A57]">
        <CardHeader className="pb-3">
          <CardTitle className="text-white">Quick Access</CardTitle>
          <CardDescription className="text-slate-300">
            Jump directly to core Krypton AI workflows
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Link
            href="/resume-intelligence"
            className="flex items-center justify-between rounded-xl bg-white/10 p-3.5 hover:bg-[#1463FF] transition-colors group"
          >
            <div className="flex items-center gap-3">
              <FileSearch className="h-5 w-5 text-[#60A5FA] group-hover:text-white" />
              <div>
                <p className="text-sm font-semibold">Resume Analysis</p>
                <p className="text-[11px] text-slate-300">
                  PDF/DOCX parsing &amp; JD matching
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-white" />
          </Link>

          <Link
            href="/career-explorer"
            className="flex items-center justify-between rounded-xl bg-white/10 p-3.5 hover:bg-[#1463FF] transition-colors group"
          >
            <div className="flex items-center gap-3">
              <Compass className="h-5 w-5 text-[#60A5FA] group-hover:text-white" />
              <div>
                <p className="text-sm font-semibold">Career Exploration</p>
                <p className="text-[11px] text-slate-300">
                  Compare 18 hardware &amp; software roles
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-white" />
          </Link>

          <Link
            href="/profile"
            className="flex items-center justify-between rounded-xl bg-white/10 p-3.5 hover:bg-[#1463FF] transition-colors group"
          >
            <div className="flex items-center gap-3">
              <UserCircle className="h-5 w-5 text-[#60A5FA] group-hover:text-white" />
              <div>
                <p className="text-sm font-semibold">Student Profile</p>
                <p className="text-[11px] text-slate-300">
                  Edit skills, projects &amp; preferences
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-white" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
