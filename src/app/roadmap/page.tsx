"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BarChart3,
  CalendarRange,
  Compass,
  ListChecks,
  Settings2,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { recommendCareersForStudent } from "@/lib/career-engine";
import { DEFAULT_ROADMAP_SETTINGS } from "@/lib/roadmap-engine";
import { RoadmapOverviewSection } from "@/components/roadmap/RoadmapOverviewSection";
import { DailyLearningPlanSection } from "@/components/roadmap/DailyLearningPlanSection";
import { ProgressAnalyticsSection } from "@/components/roadmap/ProgressAnalyticsSection";
import { RoadmapSettingsSection } from "@/components/roadmap/RoadmapSettingsSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { PersonalizedRoadmap, RoadmapSettings } from "@/types";

type RoadmapTab = "plan" | "analytics" | "settings";

export default function RoadmapPage() {
  const {
    profile,
    resumeReport,
    selectedTargetCareer,
    recommendationWeights,
    roadmap,
    saveRoadmap,
    toggleRoadmapDayCompletion,
    submitDayDeliverable,
    submitDayAssessment,
    updateRoadmapSettings,
  } = useStudent();

  const [activeTab, setActiveTab] = useState<RoadmapTab>("plan");
  const [selectedStageFilter, setSelectedStageFilter] = useState<
    number | "all"
  >("all");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const defaultCareerId = useMemo(() => {
    if (selectedTargetCareer?.careerId) return selectedTargetCareer.careerId;
    const topRec = recommendCareersForStudent({
      profile,
      resumeReport,
      trackFilter: profile.careerPreference,
      weights: recommendationWeights,
    })[0];
    return topRec?.career.id ?? "embedded-systems-engineer";
  }, [selectedTargetCareer, profile, resumeReport, recommendationWeights]);

  const handleGenerate = async (params: {
    careerId: string;
    settings: RoadmapSettings;
  }) => {
    setError(null);
    setIsGenerating(true);

    const previousAssessments =
      roadmap?.days
        .filter((d) => typeof d.assessment.latestScore === "number")
        .map((d) => ({
          competency: d.targetedCompetency,
          score: d.assessment.latestScore ?? 100,
        })) ?? [];

    try {
      const res = await fetch("/api/roadmap/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          careerId: params.careerId,
          profile,
          resumeReport,
          settings: params.settings,
          previousAssessments,
        }),
      });

      const data = (await res.json()) as {
        roadmap?: PersonalizedRoadmap;
        error?: string;
      };

      if (!res.ok || !data.roadmap) {
        setError(data.error || "Unable to generate personalized roadmap.");
        return;
      }

      saveRoadmap(data.roadmap);
      setActiveTab("plan");
      setSelectedStageFilter("all");
    } catch {
      setError("Network error while generating your 60-day roadmap.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (!roadmap) {
    return (
      <div className="space-y-6">
        <Card className="border-[#D4E3FF] bg-gradient-to-br from-white via-[#F9FBFF] to-[#EEF4FF]">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1463FF] text-white">
                  <CalendarRange className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-xl">
                      Personalized 60-Day Learning Roadmap
                    </CardTitle>
                    <Badge variant="default">Milestone 4</Badge>
                  </div>
                  <CardDescription className="mt-1">
                    Generate an adaptive 6-stage, 60-day roadmap calibrated to
                    your profile, resume evidence, skill gaps, and daily study
                    schedule.
                  </CardDescription>
                </div>
              </div>

              <Link href="/career-explorer">
                <Button variant="outline" size="sm">
                  <Compass className="h-4 w-4 text-[#1463FF]" />
                  Change Target Career
                </Button>
              </Link>
            </div>
          </CardHeader>
        </Card>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <RoadmapSettingsSection
          activeCareerId={defaultCareerId}
          existingRoadmap={null}
          isGenerating={isGenerating}
          onGenerateRoadmap={handleGenerate}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* A. Roadmap Overview */}
      <RoadmapOverviewSection
        roadmap={roadmap}
        selectedTargetCareer={selectedTargetCareer}
        isGenerating={isGenerating}
        onRegenerateForNewCareer={(careerId) =>
          handleGenerate({
            careerId,
            settings: roadmap.settings ?? DEFAULT_ROADMAP_SETTINGS,
          })
        }
        onSelectStage={(stageNum) => {
          setSelectedStageFilter(stageNum);
          setActiveTab("plan");
        }}
      />

      {/* Section Switcher */}
      <div className="inline-flex rounded-xl bg-white p-1 border border-[#DCE6F7] shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab("plan")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
            activeTab === "plan"
              ? "bg-[#1463FF] text-white"
              : "text-[#526484] hover:text-[#081B3A]"
          )}
        >
          <ListChecks className="h-4 w-4" />
          Daily Plan &amp; Activity Detail
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("analytics")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
            activeTab === "analytics"
              ? "bg-[#1463FF] text-white"
              : "text-[#526484] hover:text-[#081B3A]"
          )}
        >
          <BarChart3 className="h-4 w-4" />
          Progress Analytics
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("settings")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
            activeTab === "settings"
              ? "bg-[#1463FF] text-white"
              : "text-[#526484] hover:text-[#081B3A]"
          )}
        >
          <Settings2 className="h-4 w-4" />
          Roadmap Settings
        </button>
      </div>

      {/* B & C: Daily Learning Plan + Learning Activity Detail */}
      {activeTab === "plan" && (
        <DailyLearningPlanSection
          roadmap={roadmap}
          selectedStageFilter={selectedStageFilter}
          onChangeStageFilter={setSelectedStageFilter}
          onToggleComplete={toggleRoadmapDayCompletion}
          onSubmitDeliverable={submitDayDeliverable}
          onSubmitAssessment={submitDayAssessment}
        />
      )}

      {/* D: Progress Analytics */}
      {activeTab === "analytics" && (
        <ProgressAnalyticsSection roadmap={roadmap} />
      )}

      {/* E: Roadmap Settings */}
      {activeTab === "settings" && (
        <RoadmapSettingsSection
          activeCareerId={defaultCareerId}
          existingRoadmap={roadmap}
          isGenerating={isGenerating}
          onGenerateRoadmap={handleGenerate}
          onSaveSettingsOnly={updateRoadmapSettings}
        />
      )}
    </div>
  );
}
