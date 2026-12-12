"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  FileText,
  ListChecks,
  MessageSquareText,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import {
  OCCUPATIONAL_PROFILES,
  getOccupationalProfileById,
} from "@/data/occupationalDatabase";
import { recommendCareersForStudent } from "@/lib/career-engine";
import { evaluateInternshipReadiness } from "@/lib/readiness-engine";
import { ReadinessOverviewSection } from "@/components/readiness/ReadinessOverviewSection";
import { ImprovementPlanSection } from "@/components/readiness/ImprovementPlanSection";
import { InterviewPrepWorkspace } from "@/components/readiness/InterviewPrepWorkspace";
import { ReadinessReportAndHistoryView } from "@/components/readiness/ReadinessReportAndHistoryView";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ReadinessTab = "overview" | "plan" | "interview" | "report";

export default function ReadinessPage() {
  const {
    profile,
    resumeReport,
    selectedTargetCareer,
    recommendationWeights,
    roadmap,
    learningStudio,
    atsHistory,
    optimizedVersions,
    readinessWeights,
    readinessHistory,
    completedReadinessActions,
    interviewHistory,
    setReadinessWeights,
    saveReadinessSnapshot,
    toggleReadinessAction,
    recordInterviewAttempt,
  } = useStudent();

  const defaultCareerId = useMemo(() => {
    if (selectedTargetCareer?.careerId) return selectedTargetCareer.careerId;
    const topRec = recommendCareersForStudent({
      profile,
      resumeReport,
      trackFilter: profile.careerPreference,
      weights: recommendationWeights,
    })[0];
    return topRec?.career.id ?? OCCUPATIONAL_PROFILES[0].id;
  }, [selectedTargetCareer, profile, resumeReport, recommendationWeights]);

  const [manualCareerId, setManualCareerId] = useState<string | null>(null);
  const chosenCareerId = manualCareerId ?? defaultCareerId;
  const [activeTab, setActiveTab] = useState<ReadinessTab>("overview");

  const activeCareer =
    getOccupationalProfileById(chosenCareerId) ?? OCCUPATIONAL_PROFILES[0];

  const report = useMemo(
    () =>
      evaluateInternshipReadiness({
        career: activeCareer,
        profile,
        resumeReport,
        roadmap,
        learningStudio,
        atsHistory,
        optimizedVersions,
        interviewHistory,
        weights: readinessWeights,
      }),
    [
      activeCareer,
      profile,
      resumeReport,
      roadmap,
      learningStudio,
      atsHistory,
      optimizedVersions,
      interviewHistory,
      readinessWeights,
    ]
  );

  return (
    <div className="space-y-6">
      {/* Header & Target Role Switcher */}
      <Card className="border-[#D4E3FF] bg-white">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1463FF] text-white">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl">
                    Internship Readiness Evaluation
                  </CardTitle>
                  <Badge variant="default">Milestone 7</Badge>
                </div>
                <CardDescription>
                  Unified assessment powered automatically by your Profile,
                  Resume, Skill Gaps, 60-Day Roadmap, Studio Quizzes, and ATS
                  Checks.
                </CardDescription>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label className="text-xs font-semibold text-[#526484]">
                Role:
              </label>
              <select
                value={activeCareer.id}
                onChange={(e) => setManualCareerId(e.target.value)}
                aria-label="Select internship role"
                className="h-10 rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm font-semibold text-[#081B3A]"
              >
                {OCCUPATIONAL_PROFILES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.track === "hardware" ? "HW" : "SW"})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[#DCE6F7] bg-[#F8FBFF] p-1">
            {(
              [
                { id: "overview", label: "Readiness Overview", icon: Award },
                { id: "plan", label: "Improvement Plan", icon: ListChecks },
                {
                  id: "interview",
                  label: "Interview Prep",
                  icon: MessageSquareText,
                },
                {
                  id: "report",
                  label: "Report & History",
                  icon: FileText,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                    active
                      ? "bg-[#1463FF] text-white shadow-xs"
                      : "text-[#526484] hover:text-[#081B3A]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {activeTab === "overview" && (
        <ReadinessOverviewSection
          report={report}
          weights={readinessWeights}
          onChangeWeights={setReadinessWeights}
          onSaveSnapshot={() => saveReadinessSnapshot(report)}
        />
      )}

      {activeTab === "plan" && (
        <ImprovementPlanSection
          careerTitle={report.careerTitle}
          items={report.improvementPlan}
          completedActionIds={completedReadinessActions}
          onToggleAction={toggleReadinessAction}
        />
      )}

      {activeTab === "interview" && (
        <InterviewPrepWorkspace
          career={activeCareer}
          profile={profile}
          resumeReport={resumeReport}
          interviewHistory={interviewHistory}
          onRecordAttempt={recordInterviewAttempt}
        />
      )}

      {activeTab === "report" && (
        <ReadinessReportAndHistoryView
          report={report}
          history={readinessHistory}
        />
      )}
    </div>
  );
}
