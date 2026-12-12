"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  CheckCircle2,
  FolderGit2,
  GraduationCap,
  Layers,
  Target,
  Wrench,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { getOccupationalProfileById } from "@/data/occupationalDatabase";
import {
  RECOMMENDATION_DISCLAIMER,
  evaluateCareerRecommendation,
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

export default function CareerDetailsPage() {
  const params = useParams<{ id: string }>();
  const {
    profile,
    resumeReport,
    recommendationWeights,
    selectedTargetCareer,
    selectTargetCareer,
  } = useStudent();

  const career = getOccupationalProfileById(params.id);

  const recommendation = useMemo(() => {
    if (!career) return null;
    return evaluateCareerRecommendation({
      career,
      profile,
      resumeReport,
      weights: recommendationWeights,
    });
  }, [career, profile, resumeReport, recommendationWeights]);

  if (!career || !recommendation) {
    return (
      <Card>
        <CardContent className="p-8 text-center space-y-4">
          <h2 className="text-lg font-bold text-[#081B3A]">
            Career profile not found
          </h2>
          <Link href="/career-explorer">
            <Button>
              <ArrowLeft className="h-4 w-4" />
              Back to Career Explorer
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const isTarget = selectedTargetCareer?.careerId === career.id;
  const allEvaluations = [
    ...recommendation.matchingSkills,
    ...recommendation.partiallyMatchingSkills,
    ...recommendation.missingSkills,
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/career-explorer">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Career Explorer
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/skill-gap-analysis">
            <Button variant="secondary" size="sm">
              <Target className="h-4 w-4" />
              Open Skill Gap Analysis
            </Button>
          </Link>
          <Button
            type="button"
            size="sm"
            variant={isTarget ? "navy" : "default"}
            onClick={() => selectTargetCareer(recommendation)}
          >
            {isTarget ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Target Career Saved
              </>
            ) : (
              "Select as Target Career"
            )}
          </Button>
        </div>
      </div>

      {/* Role Header */}
      <Card className="border-[#D4E3FF] bg-gradient-to-br from-white via-[#F9FBFF] to-[#EEF4FF]">
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="capitalize">
                  {career.track} Engineering
                </Badge>
                <Badge variant="default">{career.category}</Badge>
              </div>
              <CardTitle className="text-2xl">{career.title}</CardTitle>
              <p className="text-xs font-medium text-[#526484]">
                Alternative titles: {career.alternativeTitles.join(" • ")}
              </p>
              <CardDescription className="text-sm text-[#081B3A]/85 max-w-3xl">
                {career.description}
              </CardDescription>
            </div>

            <div className="shrink-0 rounded-2xl bg-[#071736] p-4 text-center text-white min-w-[140px]">
              <p className="text-[11px] uppercase tracking-wider text-slate-300">
                Profile Alignment
              </p>
              <p className="mt-1 text-3xl font-extrabold text-[#60A5FA]">
                {recommendation.matchScore}%
              </p>
              <p className="mt-1 text-[10px] text-slate-300">
                {recommendation.evidenceSufficiency === "sufficient"
                  ? "Evidence-backed"
                  : "Conservative score"}
              </p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-[#526484]">
            {RECOMMENDATION_DISCLAIMER}
          </p>
        </CardHeader>
      </Card>

      {/* Responsibilities & Expectations */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-base">Core Responsibilities</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-xs sm:text-sm text-[#081B3A]">
              {career.responsibilities.map((resp) => (
                <li key={resp} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#1463FF] shrink-0" />
                  <span>{resp}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-base">
                Education &amp; Entry-Level Expectations
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-xs sm:text-sm">
            <div className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5">
              <p className="font-bold text-[#081B3A]">
                Educational Expectations
              </p>
              <p className="mt-1 text-[#526484]">
                {career.educationalExpectations}
              </p>
            </div>
            <div className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5">
              <p className="font-bold text-[#081B3A]">
                Entry-Level / Internship Expectations
              </p>
              <p className="mt-1 text-[#526484]">
                {career.entryLevelExpectations}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Essential Competencies & Evidence Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Essential Competencies vs. Your Demonstrated Evidence
          </CardTitle>
          <CardDescription>
            Each requirement compares your verified practical evidence against
            role expectations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {allEvaluations.map((item) => (
            <div
              key={item.skill}
              className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#081B3A]">
                    {item.skill}
                  </span>
                  <Badge variant="outline">{item.category}</Badge>
                  <Badge
                    variant={
                      item.status === "matched"
                        ? "success"
                        : item.status === "partial"
                        ? "warning"
                        : "danger"
                    }
                  >
                    {item.status === "matched"
                      ? "Matched"
                      : item.status === "partial"
                      ? "Partial / Needs Proof"
                      : "Missing"}
                  </Badge>
                </div>
                <p className="text-xs text-[#526484]">{item.evidenceText}</p>
                {item.status !== "matched" && (
                  <p className="text-xs font-medium text-[#1463FF]">
                    How to demonstrate: {item.practicalRecommendation}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5 shrink-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="w-20 text-[#526484]">Your Level:</span>
                  <ProficiencyMeter level={item.demonstratedLevel} compact />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="w-20 text-[#526484]">Required:</span>
                  <ProficiencyMeter level={item.requiredLevel} compact />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Tools, Optional Skills, Projects, Framework Reference */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-base">
                Required Tools &amp; Optional Skills
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div>
              <p className="font-bold text-[#081B3A] mb-1.5">Required Tools</p>
              <div className="flex flex-wrap gap-1.5">
                {career.requiredTools.map((tool) => (
                  <Badge key={tool} variant="default">
                    {tool}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="font-bold text-[#081B3A] mb-1.5">
                Optional / Plus Competencies
              </p>
              <div className="flex flex-wrap gap-1.5">
                {career.optionalCompetencies.map((opt) => (
                  <Badge key={opt} variant="outline">
                    {opt}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-base">
                Relevant Practical Projects
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-xs text-[#081B3A]">
              {career.relevantPracticalProjects.map((proj) => (
                <li
                  key={proj}
                  className="rounded-lg border border-[#DCE6F7] bg-[#FAFCFF] p-2.5"
                >
                  {proj}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-base">
                Occupational Reference Alignment
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {career.referenceFrameworks.map((fw) => (
                <Badge key={fw} variant="outline">
                  <Layers className="h-3 w-3" />
                  {fw}
                </Badge>
              ))}
            </div>
            <p className="leading-relaxed text-[#526484]">
              {career.taxonomyReferenceNote}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
