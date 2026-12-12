"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Search,
} from "lucide-react";
import { ROADMAP_STAGES } from "@/lib/roadmap-engine";
import { ActivityDetailPanel } from "@/components/roadmap/ActivityDetailPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { PersonalizedRoadmap, RoadmapRevisionEntry } from "@/types";

interface DailyLearningPlanSectionProps {
  roadmap: PersonalizedRoadmap;
  selectedStageFilter: number | "all";
  onChangeStageFilter: (stage: number | "all") => void;
  onToggleComplete: (dayNumber: number, actualMinutes?: number) => void;
  onSubmitDeliverable: (dayNumber: number, note: string) => void;
  onSubmitAssessment: (
    dayNumber: number,
    selectedAnswers: number[]
  ) => {
    score: number;
    passed: boolean;
    revisionCreated: RoadmapRevisionEntry | null;
  } | null;
}

export function DailyLearningPlanSection({
  roadmap,
  selectedStageFilter,
  onChangeStageFilter,
  onToggleComplete,
  onSubmitDeliverable,
  onSubmitAssessment,
}: DailyLearningPlanSectionProps) {
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "completed"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);

  const filteredDays = useMemo(() => {
    return roadmap.days.filter((day) => {
      const stageOk =
        selectedStageFilter === "all" ||
        day.stageNumber === selectedStageFilter;
      const statusOk =
        statusFilter === "all" ||
        (statusFilter === "completed"
          ? day.status === "completed"
          : day.status !== "completed");
      const q = searchQuery.trim().toLowerCase();
      const queryOk =
        !q ||
        day.topic.toLowerCase().includes(q) ||
        day.subtopic.toLowerCase().includes(q) ||
        day.targetedCompetency.toLowerCase().includes(q);
      return stageOk && statusOk && queryOk;
    });
  }, [roadmap.days, selectedStageFilter, statusFilter, searchQuery]);

  const activeDay =
    roadmap.days.find((d) => d.dayNumber === selectedDayNum) ??
    filteredDays[0] ??
    roadmap.days[0];

  return (
    <div className="space-y-5">
      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>Daily Learning Plan (Days 1–60)</CardTitle>
              <CardDescription>
                Click any day to open its full explanation, resources, practical
                exercise, quiz, and deliverable submission.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedStageFilter}
                onChange={(e) =>
                  onChangeStageFilter(
                    e.target.value === "all" ? "all" : Number(e.target.value)
                  )
                }
                aria-label="Filter by stage"
                className="h-9 rounded-xl border border-[#DCE6F7] bg-white px-3 text-xs font-semibold text-[#081B3A]"
              >
                <option value="all">All 6 Stages (60 Days)</option>
                {ROADMAP_STAGES.map((st) => (
                  <option key={st.stageNumber} value={st.stageNumber}>
                    Stage {st.stageNumber}: {st.title} ({st.dayRange})
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as "all" | "pending" | "completed"
                  )
                }
                aria-label="Filter by completion status"
                className="h-9 rounded-xl border border-[#DCE6F7] bg-white px-3 text-xs font-semibold text-[#081B3A]"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending / In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="relative mt-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#8A9BB8]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics, competencies, or exercises..."
              className="pl-10"
            />
          </div>
        </CardHeader>

        <CardContent className="grid gap-5 lg:grid-cols-12">
          {/* Day List */}
          <div className="lg:col-span-5 max-h-[760px] overflow-y-auto pr-1 space-y-2.5">
            {filteredDays.map((day) => {
              const isSelected = activeDay?.dayNumber === day.dayNumber;
              const isCompleted = day.status === "completed";

              return (
                <div
                  key={day.dayNumber}
                  onClick={() => setSelectedDayNum(day.dayNumber)}
                  className={cn(
                    "rounded-2xl border p-3.5 transition-all cursor-pointer",
                    isSelected
                      ? "border-[#1463FF] bg-[#EEF4FF]/80 shadow-xs"
                      : isCompleted
                      ? "border-emerald-200 bg-emerald-50/30 hover:border-emerald-300"
                      : "border-[#DCE6F7] bg-white hover:border-[#9CC0FF]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex h-6 px-2 items-center justify-center rounded-lg text-[11px] font-bold",
                          isCompleted
                            ? "bg-emerald-600 text-white"
                            : isSelected
                            ? "bg-[#1463FF] text-white"
                            : "bg-[#EEF4FF] text-[#1463FF]"
                        )}
                      >
                        Day {day.dayNumber}
                      </span>
                      <span className="text-[11px] font-semibold text-[#526484]">
                        Stage {day.stageNumber}
                      </span>
                      {day.adaptiveNote && (
                        <AlertTriangle
                          className="h-3.5 w-3.5 text-amber-600"
                          aria-label="Adapted day"
                        />
                      )}
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      variant={isCompleted ? "navy" : "outline"}
                      className="h-7 px-2 text-[11px]"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleComplete(day.dayNumber);
                      }}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {isCompleted ? "Done" : "Complete"}
                    </Button>
                  </div>

                  <h4 className="mt-2 text-sm font-bold text-[#081B3A]">
                    {day.topic}
                  </h4>
                  <p className="mt-0.5 text-xs text-[#526484] line-clamp-2">
                    {day.learningObjective}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#526484]">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[#1463FF]" />
                        {day.estimatedMinutes}m
                      </span>
                      {day.resources[0] && (
                        <span className="inline-flex items-center gap-1 text-[#1463FF]">
                          <ExternalLink className="h-3 w-3" />
                          {day.resources[0].provider}
                        </span>
                      )}
                    </div>

                    {typeof day.assessment.latestScore === "number" && (
                      <Badge
                        variant={
                          day.assessment.latestScore >= 70
                            ? "success"
                            : "warning"
                        }
                        className="text-[10px]"
                      >
                        <ClipboardCheck className="h-3 w-3" />
                        {day.assessment.latestScore}%
                      </Badge>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Learning Activity Detail */}
          <div className="lg:col-span-7">
            {activeDay && (
              <ActivityDetailPanel
                key={activeDay.dayNumber}
                day={activeDay}
                onToggleComplete={onToggleComplete}
                onSubmitDeliverable={onSubmitDeliverable}
                onSubmitAssessment={onSubmitAssessment}
              />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
