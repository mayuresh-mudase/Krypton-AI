"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarRange,
  ClipboardCheck,
  Hammer,
  History,
  Layers,
  Sparkles,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { ResourceLibraryView } from "@/components/learning/ResourceLibraryView";
import { FlashcardsView } from "@/components/learning/FlashcardsView";
import { KnowledgeAssessmentsView } from "@/components/learning/KnowledgeAssessmentsView";
import { PracticalExercisesView } from "@/components/learning/PracticalExercisesView";
import {
  AssessmentHistoryView,
  LearningProgressView,
} from "@/components/learning/AssessmentHistoryAndProgressView";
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

export type StudioTab =
  | "overview"
  | "resources"
  | "flashcards"
  | "assessments"
  | "exercises"
  | "history"
  | "progress";

interface LearningStudioShellProps {
  defaultTab: StudioTab;
  initialTopic?: string;
  initialDayNumber?: number;
}

const STUDIO_TABS: {
  id: StudioTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "overview", label: "Studio Overview", icon: Sparkles },
  { id: "resources", label: "Resource Library", icon: BookOpen },
  { id: "flashcards", label: "Flashcards", icon: Layers },
  { id: "assessments", label: "Knowledge Assessments", icon: ClipboardCheck },
  { id: "exercises", label: "Practical Exercises", icon: Hammer },
  { id: "history", label: "Assessment History", icon: History },
  { id: "progress", label: "Learning Progress", icon: BarChart3 },
];

export function LearningStudioShell({
  defaultTab,
  initialTopic,
  initialDayNumber,
}: LearningStudioShellProps) {
  const { roadmap, selectedTargetCareer, learningStudio } = useStudent();
  const [activeTab, setActiveTab] = useState<StudioTab>(defaultTab);

  const flashcardCount = Object.keys(learningStudio.flashcardStatuses).length;
  const quizCount = learningStudio.assessmentHistory.length;
  const exerciseCount = Object.keys(learningStudio.exerciseSubmissions).length;

  return (
    <div className="space-y-5">
      {/* Studio Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#DCE6F7] bg-white p-2 shadow-xs">
        {STUDIO_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all cursor-pointer",
                active
                  ? "bg-[#1463FF] text-white shadow-xs"
                  : "text-[#526484] hover:bg-[#EEF4FF] hover:text-[#081B3A]"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Learning Studio Overview */}
      {activeTab === "overview" && (
        <div className="space-y-5">
          <Card className="border-[#D4E3FF] bg-gradient-to-br from-white via-[#F9FBFF] to-[#EEF4FF]">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default">Krypton AI Learning Studio</Badge>
                    {(roadmap?.careerTitle || selectedTargetCareer?.careerTitle) && (
                      <Badge variant="outline">
                        Target:{" "}
                        {roadmap?.careerTitle ||
                          selectedTargetCareer?.careerTitle}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="mt-2 text-xl sm:text-2xl">
                    Resources, Active Recall, Assessments &amp; Practical Labs
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Connected directly to your 60-day roadmap and 4-tier skill
                    proficiency profile.
                  </CardDescription>
                </div>

                <Link href="/roadmap">
                  <Button variant="secondary" size="sm">
                    <CalendarRange className="h-4 w-4" />
                    60-Day Roadmap
                  </Button>
                </Link>
              </div>
            </CardHeader>

            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => setActiveTab("resources")}
                className="text-left rounded-2xl border border-[#DCE6F7] bg-white p-4 hover:border-[#1463FF] transition-all cursor-pointer"
              >
                <BookOpen className="h-5 w-5 text-[#1463FF]" />
                <h4 className="mt-2.5 text-sm font-bold text-[#081B3A]">
                  Resource Library
                </h4>
                <p className="mt-1 text-xs text-[#526484]">
                  {learningStudio.bookmarkedResourceIds.length} bookmarked •{" "}
                  {learningStudio.recentlyViewedResources.length} viewed
                </p>
                <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#1463FF]">
                  Browse Resources <ArrowRight className="h-3 w-3" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("flashcards")}
                className="text-left rounded-2xl border border-[#DCE6F7] bg-white p-4 hover:border-[#1463FF] transition-all cursor-pointer"
              >
                <Layers className="h-5 w-5 text-[#1463FF]" />
                <h4 className="mt-2.5 text-sm font-bold text-[#081B3A]">
                  Flashcards
                </h4>
                <p className="mt-1 text-xs text-[#526484]">
                  {flashcardCount} cards reviewed &amp; tracked
                </p>
                <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#1463FF]">
                  Practice Recall <ArrowRight className="h-3 w-3" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("assessments")}
                className="text-left rounded-2xl border border-[#DCE6F7] bg-white p-4 hover:border-[#1463FF] transition-all cursor-pointer"
              >
                <ClipboardCheck className="h-5 w-5 text-[#1463FF]" />
                <h4 className="mt-2.5 text-sm font-bold text-[#081B3A]">
                  Knowledge Assessments
                </h4>
                <p className="mt-1 text-xs text-[#526484]">
                  {quizCount} attempt(s) saved across 4 question types
                </p>
                <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#1463FF]">
                  Start Assessment <ArrowRight className="h-3 w-3" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("exercises")}
                className="text-left rounded-2xl border border-[#DCE6F7] bg-white p-4 hover:border-[#1463FF] transition-all cursor-pointer"
              >
                <Hammer className="h-5 w-5 text-[#1463FF]" />
                <h4 className="mt-2.5 text-sm font-bold text-[#081B3A]">
                  Practical Exercises
                </h4>
                <p className="mt-1 text-xs text-[#526484]">
                  {exerciseCount} practical deliverable(s) submitted
                </p>
                <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#1463FF]">
                  Open Exercises <ArrowRight className="h-3 w-3" />
                </span>
              </button>
            </CardContent>
          </Card>

          <LearningProgressView />
        </div>
      )}

      {activeTab === "resources" && <ResourceLibraryView />}
      {activeTab === "flashcards" && <FlashcardsView />}
      {activeTab === "assessments" && (
        <KnowledgeAssessmentsView
          initialTopic={initialTopic}
          initialDayNumber={initialDayNumber}
        />
      )}
      {activeTab === "exercises" && <PracticalExercisesView />}
      {activeTab === "history" && <AssessmentHistoryView />}
      {activeTab === "progress" && <LearningProgressView />}
    </div>
  );
}
