"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Hammer,
  Target,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import {
  OCCUPATIONAL_PROFILES,
  getOccupationalProfileById,
} from "@/data/occupationalDatabase";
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

const emptySubscribe = () => () => {};

export default function SkillGapAnalysisPage() {
  const {
    profile,
    resumeReport,
    selectedTargetCareer,
    recommendationWeights,
    selectTargetCareer,
  } = useStudent();

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const rankedCareers = useMemo(
    () =>
      recommendCareersForStudent({
        profile,
        resumeReport,
        trackFilter: "both",
        weights: recommendationWeights,
      }),
    [profile, resumeReport, recommendationWeights]
  );

  const defaultCareerId =
    selectedTargetCareer?.careerId ??
    rankedCareers[0]?.career.id ??
    "embedded-systems-engineer";

  const [chosenCareerId, setChosenCareerId] = useState<string>(defaultCareerId);

  const activeCareer =
    getOccupationalProfileById(chosenCareerId) ?? OCCUPATIONAL_PROFILES[0];

  const evaluation = useMemo(
    () =>
      evaluateCareerRecommendation({
        career: activeCareer,
        profile,
        resumeReport,
        weights: recommendationWeights,
      }),
    [activeCareer, profile, resumeReport, recommendationWeights]
  );

  const allSkills = [
    ...evaluation.missingSkills,
    ...evaluation.partiallyMatchingSkills,
    ...evaluation.matchingSkills,
  ];

  const chartData = allSkills.map((item) => ({
    skill:
      item.skill.length > 16 ? `${item.skill.slice(0, 14)}…` : item.skill,
    Demonstrated: item.demonstratedLevel,
    Required: item.requiredLevel,
  }));

  const isSelectedTarget = selectedTargetCareer?.careerId === activeCareer.id;

  return (
    <div className="space-y-6">
      {/* Header & Role Selector */}
      <Card className="border-[#D4E3FF] bg-gradient-to-r from-white via-[#F9FBFF] to-[#EEF4FF]">
        <CardContent className="p-5 sm:p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">
                <Target className="h-3 w-3" />
                4-Tier Evidence-Based Gap Engine
              </Badge>
              <Badge variant="outline">
                Alignment: {evaluation.matchScore}%
              </Badge>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#081B3A]">
              Skill Gap Intelligence: {activeCareer.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#526484]">
              Compares required role competencies against demonstrated project
              and experience evidence. Keyword-only skills never receive Strong
              Practical Proficiency.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <select
              value={activeCareer.id}
              onChange={(e) => setChosenCareerId(e.target.value)}
              aria-label="Select career for skill gap analysis"
              className="h-10 rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm font-semibold text-[#081B3A]"
            >
              {OCCUPATIONAL_PROFILES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.track === "hardware" ? "HW" : "SW"})
                </option>
              ))}
            </select>

            <Button
              type="button"
              variant={isSelectedTarget ? "navy" : "default"}
              onClick={() => selectTargetCareer(evaluation)}
            >
              {isSelectedTarget ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Target Saved
                </>
              ) : (
                "Set as Target Career"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {evaluation.evidenceSufficiency !== "sufficient" && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <span>{evaluation.insufficientEvidenceReason}</span>
        </div>
      )}

      {/* Summary KPIs + Gap Chart */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4 grid gap-3">
          <Card className="border-emerald-200 bg-emerald-50/40">
            <CardContent className="p-4">
              <p className="text-xs font-bold uppercase text-emerald-800">
                Verified Matches
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
                {evaluation.matchingSkills.length}
              </p>
              <p className="text-xs text-[#526484]">
                Demonstrated at or above required proficiency
              </p>
            </CardContent>
          </Card>

          <Card className="border-amber-200 bg-amber-50/40">
            <CardContent className="p-4">
              <p className="text-xs font-bold uppercase text-amber-800">
                Partial / Unverified
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
                {evaluation.partiallyMatchingSkills.length}
              </p>
              <p className="text-xs text-[#526484]">
                Self-reported or below target tier
              </p>
            </CardContent>
          </Card>

          <Card className="border-rose-200 bg-rose-50/40">
            <CardContent className="p-4">
              <p className="text-xs font-bold uppercase text-rose-800">
                Missing Competencies
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
                {evaluation.missingSkills.length}
              </p>
              <p className="text-xs text-[#526484]">
                Not demonstrated in profile or resume
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="lg:col-span-8">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              Demonstrated vs. Required Proficiency (1–4 Scale)
            </CardTitle>
            <CardDescription>
              1: Not Demonstrated • 2: Basic Understanding • 3: Working
              Proficiency • 4: Strong Practical Proficiency
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full rounded-xl border border-[#EEF4FF] bg-[#FAFCFF] p-3">
              {mounted && chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 8, right: 12, left: -20, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E4ECF9"
                    />
                    <XAxis
                      dataKey="skill"
                      tick={{ fill: "#526484", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 4]}
                      ticks={[1, 2, 3, 4]}
                      tick={{ fill: "#8A9BB8", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "#EEF4FF" }}
                      contentStyle={{
                        backgroundColor: "#071736",
                        border: "none",
                        borderRadius: "10px",
                        color: "#FFFFFF",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar
                      dataKey="Demonstrated"
                      fill="#1463FF"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="Required"
                      fill="#93C5FD"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-[#526484]">
                  Loading skill gap chart...
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Competency Breakdown & Practical Recommendations */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Competency Gap Breakdown &amp; Proof Plan</CardTitle>
              <CardDescription>
                Actionable practical work to close missing and self-reported
                competencies
              </CardDescription>
            </div>
            <Link href="/career-explorer">
              <Button variant="outline" size="sm">
                <Compass className="h-3.5 w-3.5 text-[#1463FF]" />
                Compare Careers
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {allSkills.map((item) => (
            <div
              key={item.skill}
              className="rounded-2xl border border-[#DCE6F7] bg-[#FAFCFF] p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="space-y-1.5 max-w-2xl">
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
                      ? "Verified Match"
                      : item.status === "partial"
                      ? item.isSelfReportedOnly
                        ? "Self-Reported Only"
                        : "Needs Deeper Practice"
                      : "Missing Competency"}
                  </Badge>
                </div>

                <p className="text-xs text-[#526484]">
                  <strong>Evidence:</strong> {item.evidenceText}
                </p>

                {item.status !== "matched" && (
                  <div className="flex items-start gap-1.5 text-xs font-medium text-[#1463FF]">
                    <Hammer className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      <strong>Recommended Practical Proof:</strong>{" "}
                      {item.practicalRecommendation}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5 shrink-0 rounded-xl border border-[#E6EEFC] bg-white p-3">
                <div className="flex items-center justify-between gap-4 text-xs">
                  <span className="text-[#526484]">Demonstrated:</span>
                  <ProficiencyMeter level={item.demonstratedLevel} compact />
                </div>
                <div className="flex items-center justify-between gap-4 text-xs">
                  <span className="text-[#526484]">Required:</span>
                  <ProficiencyMeter level={item.requiredLevel} compact />
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-end pt-2">
            <Link href="/roadmap">
              <Button variant="secondary">
                Continue to 60-Day Roadmap
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
