"use client";

import React, { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, BookCheck, CheckCircle2, FileText } from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { DEMO_DASHBOARD_SUMMARY } from "@/data/demoStudent";
import {
  OCCUPATIONAL_PROFILES,
  getOccupationalProfileById,
} from "@/data/occupationalDatabase";
import { recommendCareersForStudent } from "@/lib/career-engine";
import {
  calculateOverallReadiness,
  getCareerPreferenceLabel,
} from "@/lib/career-logic";
import { evaluateInternshipReadiness } from "@/lib/readiness-engine";
import { calculateRoadmapMetrics } from "@/lib/roadmap-engine";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const emptySubscribe = () => () => {};

export function ReadinessOverviewCard() {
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
    interviewHistory,
  } = useStudent();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const activeCareer = useMemo(() => {
    if (selectedTargetCareer) {
      const found = getOccupationalProfileById(selectedTargetCareer.careerId);
      if (found) return found;
    }
    return (
      recommendCareersForStudent({
        profile,
        resumeReport,
        trackFilter: profile.careerPreference,
        weights: recommendationWeights,
      })[0]?.career ?? OCCUPATIONAL_PROFILES[0]
    );
  }, [selectedTargetCareer, profile, resumeReport, recommendationWeights]);

  const liveReadiness = useMemo(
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

  const hasLiveEvidence =
    !profile.isDemo ||
    Boolean(roadmap) ||
    atsHistory.length > 0 ||
    learningStudio.assessmentHistory.length > 0 ||
    interviewHistory.length > 0;

  const readiness = calculateOverallReadiness(
    profile,
    DEMO_DASHBOARD_SUMMARY.currentRoadmapDay,
    DEMO_DASHBOARD_SUMMARY.totalRoadmapDays
  );

  const roadmapMetrics = roadmap ? calculateRoadmapMetrics(roadmap) : null;
  const displayedReadinessScore = hasLiveEvidence
    ? liveReadiness.overallScore ?? readiness.overallScore
    : readiness.overallScore;
  const displayedAtsScore =
    atsHistory[0]?.overallScore ?? DEMO_DASHBOARD_SUMMARY.atsScore;
  const displayedModules = roadmapMetrics
    ? roadmapMetrics.completedCount
    : DEMO_DASHBOARD_SUMMARY.completedModules;
  const displayedAssessments = hasLiveEvidence
    ? learningStudio.assessmentHistory.length +
      (roadmapMetrics?.assessmentsAttempted ?? 0)
    : DEMO_DASHBOARD_SUMMARY.completedAssessments;

  const chartData = [
    { metric: "Technical", score: readiness.technicalScore },
    { metric: "Domain Fit", score: readiness.domainFitScore },
    { metric: "ATS Score", score: displayedAtsScore },
    {
      metric: "Momentum",
      score: roadmapMetrics
        ? Math.min(100, roadmapMetrics.overallPercent + 35)
        : Math.min(100, readiness.roadmapMomentum + 45),
    },
  ];

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>Overall Career Readiness</CardTitle>
            <CardDescription>
              Composite internship readiness for{" "}
              {getCareerPreferenceLabel(profile.careerPreference)}
            </CardDescription>
          </div>
          <Link href="/readiness">
            <Badge variant={hasLiveEvidence ? "default" : "success"}>
              {hasLiveEvidence ? "Live Evaluation" : "Demo Benchmark"}
            </Badge>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col justify-between space-y-5">
        {/* Top KPI Row */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#D4E3FF] bg-[#EEF4FF] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1463FF]">
              <Award className="h-3.5 w-3.5" />
              <span>Readiness</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {displayedReadinessScore}
              <span className="text-xs font-semibold text-[#526484]">/100</span>
            </p>
          </div>

          <div className="rounded-xl border border-[#DCE6F7] bg-[#F8FBFF] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#526484]">
              <FileText className="h-3.5 w-3.5 text-[#1463FF]" />
              <span>ATS Baseline</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {displayedAtsScore}
              <span className="text-xs font-semibold text-[#526484]">/100</span>
            </p>
          </div>

          <div className="rounded-xl border border-[#DCE6F7] bg-[#F8FBFF] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#526484]">
              <BookCheck className="h-3.5 w-3.5 text-[#1463FF]" />
              <span>Modules</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {displayedModules}
              <span className="text-xs font-semibold text-[#526484]"> done</span>
            </p>
          </div>

          <div className="rounded-xl border border-[#DCE6F7] bg-[#F8FBFF] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#526484]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1463FF]" />
              <span>Assessments</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {displayedAssessments}
              <span className="text-xs font-semibold text-[#526484]">
                {hasLiveEvidence ? " taken" : " passed"}
              </span>
            </p>
          </div>
        </div>

        {/* Readiness Breakdown Chart */}
        <div className="h-52 w-full rounded-xl border border-[#EEF4FF] bg-[#FAFCFF] p-3">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E4ECF9"
                />
                <XAxis
                  dataKey="metric"
                  tick={{ fill: "#526484", fontSize: 12, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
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
                  formatter={(value: number) => [`${value}%`, "Score"]}
                />
                <Bar
                  dataKey="score"
                  fill="#1463FF"
                  radius={[8, 8, 0, 0]}
                  barSize={38}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-[#526484]">
              Loading readiness visualization...
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
