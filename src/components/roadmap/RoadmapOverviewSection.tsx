"use client";

import React from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  CircleDot,
  Clock,
  Flame,
  RefreshCw,
  Sparkles,
} from "lucide-react";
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
import type { PersonalizedRoadmap, SelectedTargetCareer } from "@/types";

interface RoadmapOverviewSectionProps {
  roadmap: PersonalizedRoadmap;
  selectedTargetCareer: SelectedTargetCareer | null;
  isGenerating: boolean;
  onRegenerateForNewCareer: (careerId: string) => void;
  onSelectStage: (stageNumber: number) => void;
}

export function RoadmapOverviewSection({
  roadmap,
  selectedTargetCareer,
  isGenerating,
  onRegenerateForNewCareer,
  onSelectStage,
}: RoadmapOverviewSectionProps) {
  const metrics = calculateRoadmapMetrics(roadmap);
  const careerMismatch =
    selectedTargetCareer &&
    selectedTargetCareer.careerId !== roadmap.careerId;

  return (
    <div className="space-y-5">
      {careerMismatch && selectedTargetCareer && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">
                Target career changed to {selectedTargetCareer.careerTitle}
              </p>
              <p className="text-amber-900">
                Your active roadmap for {roadmap.careerTitle} and completed
                progress have been preserved. Generate a revised 60-day roadmap
                only when ready.
              </p>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            disabled={isGenerating}
            onClick={() =>
              onRegenerateForNewCareer(selectedTargetCareer.careerId)
            }
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Generate Revised Roadmap
          </Button>
        </div>
      )}

      {/* Top Overview Card */}
      <Card className="border-[#D4E3FF] bg-gradient-to-br from-white via-[#F9FBFF] to-[#EEF4FF]">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">
                  <Sparkles className="h-3 w-3" />
                  60-Day Personalized Roadmap
                </Badge>
                <Badge variant="outline" className="capitalize">
                  {roadmap.track} Track
                </Badge>
                <Badge variant="outline">
                  {roadmap.generationEngine === "gemini-ai"
                    ? "Gemini AI Enriched"
                    : "Deterministic Gap Scheduler"}
                </Badge>
              </div>
              <CardTitle className="text-xl sm:text-2xl">
                {roadmap.careerTitle}
              </CardTitle>
              <CardDescription>
                Prioritized skill gaps:{" "}
                {roadmap.personalizationSummary.prioritizedGaps
                  .slice(0, 4)
                  .join(" • ") || "All essential competencies covered"}
              </CardDescription>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
              <div className="rounded-xl border border-[#DCE6F7] bg-white px-3.5 py-2.5">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#526484]">
                  <Calendar className="h-3 w-3 text-[#1463FF]" />
                  <span>Start Date</span>
                </div>
                <p className="mt-0.5 text-xs font-bold text-[#081B3A]">
                  {roadmap.settings.startDate}
                </p>
              </div>

              <div className="rounded-xl border border-[#DCE6F7] bg-white px-3.5 py-2.5">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#526484]">
                  <Calendar className="h-3 w-3 text-[#1463FF]" />
                  <span>Target Finish</span>
                </div>
                <p className="mt-0.5 text-xs font-bold text-[#081B3A]">
                  {metrics.targetCompletionDate || "Day 60"}
                </p>
              </div>

              <div className="rounded-xl border border-[#DCE6F7] bg-white px-3.5 py-2.5">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#526484]">
                  <Clock className="h-3 w-3 text-[#1463FF]" />
                  <span>Daily Pace</span>
                </div>
                <p className="mt-0.5 text-xs font-bold text-[#081B3A]">
                  {roadmap.settings.dailyStudyMinutes} min/day
                </p>
              </div>

              <div className="rounded-xl border border-[#DCE6F7] bg-white px-3.5 py-2.5">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#526484]">
                  <Flame className="h-3 w-3 text-[#1463FF]" />
                  <span>Streak</span>
                </div>
                <p className="mt-0.5 text-xs font-bold text-[#081B3A]">
                  {metrics.currentStreak} day(s)
                </p>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="rounded-2xl border border-[#D4E3FF] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold mb-2">
              <span className="text-[#081B3A]">
                Overall Progress: {metrics.completedCount} of 60 days completed
                ({metrics.inProgressCount} in progress)
              </span>
              <span className="text-sm font-extrabold text-[#1463FF]">
                {metrics.overallPercent}%
              </span>
            </div>
            <Progress value={metrics.overallPercent} />
          </div>

          {/* Fixed Six-Stage Timeline */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {metrics.stageStats.map((stage) => {
              const isCompleted = stage.completedDays === stage.totalDays;
              const isActive =
                stage.completedDays > 0 && stage.completedDays < stage.totalDays;

              return (
                <button
                  key={stage.stageNumber}
                  type="button"
                  onClick={() => onSelectStage(stage.stageNumber)}
                  className={cn(
                    "text-left flex flex-col justify-between rounded-2xl border p-3.5 transition-all cursor-pointer hover:border-[#1463FF]",
                    isCompleted
                      ? "border-emerald-200 bg-emerald-50/50"
                      : isActive
                      ? "border-[#1463FF] bg-[#EEF4FF]/70"
                      : "border-[#DCE6F7] bg-white"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "inline-flex h-6 w-6 items-center justify-center rounded-lg text-xs font-bold",
                          isCompleted
                            ? "bg-emerald-600 text-white"
                            : isActive
                            ? "bg-[#1463FF] text-white"
                            : "bg-[#EEF4FF] text-[#1463FF]"
                        )}
                      >
                        {stage.stageNumber}
                      </span>
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : isActive ? (
                        <CircleDot className="h-4 w-4 text-[#1463FF]" />
                      ) : null}
                    </div>
                    <p className="mt-2.5 text-[11px] font-bold uppercase tracking-wide text-[#1463FF]">
                      {stage.dayRange}
                    </p>
                    <h4 className="mt-0.5 text-sm font-bold text-[#081B3A]">
                      {stage.title}
                    </h4>
                    <p className="mt-1 text-[11px] text-[#526484] line-clamp-2">
                      {stage.focus}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#E6EEFC] flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-[#526484]">
                      {stage.completedDays}/{stage.totalDays} days
                    </span>
                    <span className="text-[#081B3A]">{stage.percent}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
