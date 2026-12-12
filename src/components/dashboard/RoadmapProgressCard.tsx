"use client";

import React from "react";
import Link from "next/link";
import { CalendarRange, CheckCircle2, CircleDot, ArrowRight } from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import {
  DEMO_DASHBOARD_SUMMARY,
  DEMO_ROADMAP_PHASES,
} from "@/data/demoStudent";
import { calculateRoadmapMetrics } from "@/lib/roadmap-engine";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export function RoadmapProgressCard() {
  const { roadmap } = useStudent();

  const metrics = roadmap ? calculateRoadmapMetrics(roadmap) : null;
  const completedDays = metrics
    ? metrics.completedCount
    : DEMO_DASHBOARD_SUMMARY.currentRoadmapDay;
  const totalDays = DEMO_DASHBOARD_SUMMARY.totalRoadmapDays;
  const percent = metrics
    ? metrics.overallPercent
    : Math.round((completedDays / totalDays) * 100);

  const phases = metrics
    ? metrics.stageStats.map((s) => ({
        id: `stage-${s.stageNumber}`,
        phaseNumber: s.stageNumber,
        dayRange: s.dayRange,
        title: s.title,
        focus: s.focus,
        progress: s.percent,
        status:
          s.completedDays === s.totalDays
            ? ("completed" as const)
            : s.completedDays > 0
            ? ("active" as const)
            : ("upcoming" as const),
      }))
    : DEMO_ROADMAP_PHASES;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>60-Day Learning Roadmap Progress</CardTitle>
              <Badge variant="default">
                {metrics
                  ? `${completedDays} of ${totalDays} Completed`
                  : `Day ${completedDays} of ${totalDays} (Demo)`}
              </Badge>
              {roadmap && (
                <Badge variant="outline">{roadmap.careerTitle}</Badge>
              )}
            </div>
            <CardDescription className="mt-1">
              {roadmap
                ? "Live 6-stage roadmap progress persisted from your daily completions"
                : "Structured 6-phase adaptive progression (generate your personalized plan in Roadmap)"}
            </CardDescription>
          </div>
          <Link href="/roadmap">
            <Button variant="outline" size="sm">
              <CalendarRange className="h-3.5 w-3.5 text-[#1463FF]" />
              {roadmap ? "Open Roadmap" : "Generate Roadmap"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="rounded-2xl border border-[#D4E3FF] bg-[#F8FBFF] p-4">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className="text-[#081B3A]">
              Overall 60-Day Completion ({completedDays}/{totalDays} days)
            </span>
            <span className="text-[#1463FF] font-bold">{percent}%</span>
          </div>
          <Progress value={percent} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {phases.map((phase) => {
            const isCompleted = phase.status === "completed";
            const isActive = phase.status === "active";

            return (
              <div
                key={phase.id}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border p-3.5 transition-all",
                  isActive
                    ? "border-[#1463FF] bg-[#EEF4FF]/70 shadow-xs"
                    : isCompleted
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-[#DCE6F7] bg-white"
                )}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "inline-flex h-6 w-6 items-center justify-center rounded-lg text-xs font-bold",
                        isActive
                          ? "bg-[#1463FF] text-white"
                          : isCompleted
                          ? "bg-emerald-600 text-white"
                          : "bg-[#EEF4FF] text-[#1463FF]"
                      )}
                    >
                      {phase.phaseNumber}
                    </span>
                    {isCompleted ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : isActive ? (
                      <CircleDot className="h-4 w-4 text-[#1463FF]" />
                    ) : null}
                  </div>

                  <p className="mt-2.5 text-[11px] font-bold uppercase tracking-wide text-[#1463FF]">
                    {phase.dayRange}
                  </p>
                  <h4 className="mt-0.5 text-sm font-bold text-[#081B3A]">
                    {phase.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#526484]">
                    {phase.focus}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#E6EEFC]">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-[#526484] capitalize">
                      {phase.status}
                    </span>
                    <span className="text-[#081B3A]">{phase.progress}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
