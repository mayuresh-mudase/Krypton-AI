"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Target } from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { getOccupationalProfileById } from "@/data/occupationalDatabase";
import {
  evaluateCareerRecommendation,
  recommendCareersForStudent,
} from "@/lib/career-engine";
import { ProficiencyMeter } from "@/components/shared/ProficiencyMeter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function SkillGapsCard() {
  const {
    profile,
    resumeReport,
    selectedTargetCareer,
    recommendationWeights,
  } = useStudent();

  const activeEvaluation = useMemo(() => {
    if (selectedTargetCareer) {
      const targetProfile = getOccupationalProfileById(
        selectedTargetCareer.careerId
      );
      if (targetProfile) {
        return evaluateCareerRecommendation({
          career: targetProfile,
          profile,
          resumeReport,
          weights: recommendationWeights,
        });
      }
    }
    return recommendCareersForStudent({
      profile,
      resumeReport,
      trackFilter: profile.careerPreference,
      weights: recommendationWeights,
    })[0];
  }, [profile, resumeReport, selectedTargetCareer, recommendationWeights]);

  const gaps = activeEvaluation
    ? [
        ...activeEvaluation.missingSkills,
        ...activeEvaluation.partiallyMatchingSkills,
      ].slice(0, 4)
    : [];

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle>Current Skill Gaps</CardTitle>
            <CardDescription>
              {activeEvaluation
                ? `Against ${activeEvaluation.career.title}`
                : "Priority competencies for target roles"}
            </CardDescription>
          </div>
          <Link href="/skill-gap-analysis">
            <Button variant="ghost" size="sm" className="text-[#1463FF]">
              <Target className="h-3.5 w-3.5" />
              Gap Report
            </Button>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        {gaps.length === 0 ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 text-xs text-emerald-900">
            All essential competencies for{" "}
            <strong>{activeEvaluation?.career.title}</strong> are backed by
            practical evidence!
          </div>
        ) : (
          gaps.map((gap) => (
            <div
              key={gap.skill}
              className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#1463FF]" />
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-[#081B3A] leading-snug">
                      {gap.skill}
                    </h4>
                    <p className="text-xs text-[#526484] truncate">
                      {gap.evidenceText}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={gap.status === "missing" ? "danger" : "warning"}
                >
                  {gap.status === "missing" ? "Missing" : "Partial"}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-[#526484]">Current:</span>
                  <ProficiencyMeter level={gap.demonstratedLevel} compact />
                </div>
                <div className="flex items-center gap-1.5 text-[#081B3A] font-medium">
                  <span>Required:</span>
                  <span>Level {gap.requiredLevel}/4</span>
                </div>
              </div>
            </div>
          ))
        )}

        <div className="pt-1">
          <Link href="/skill-gap-analysis" className="block">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-between"
            >
              <span>Inspect Full Skill Gap Proof Plan</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
