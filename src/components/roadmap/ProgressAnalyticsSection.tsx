"use client";

import React, { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  History,
  Sparkles,
} from "lucide-react";
import { calculateRoadmapMetrics } from "@/lib/roadmap-engine";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PersonalizedRoadmap } from "@/types";

const emptySubscribe = () => () => {};

interface ProgressAnalyticsSectionProps {
  roadmap: PersonalizedRoadmap;
}

export function ProgressAnalyticsSection({
  roadmap,
}: ProgressAnalyticsSectionProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const metrics = calculateRoadmapMetrics(roadmap);

  const stageChartData = metrics.stageStats.map((s) => ({
    stage: `S${s.stageNumber}`,
    fullTitle: s.title,
    Completed: s.completedDays,
    Remaining: s.totalDays - s.completedDays,
  }));

  const assessedDays = roadmap.days.filter(
    (d) => typeof d.assessment.latestScore === "number"
  );

  return (
    <div className="space-y-5">
      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-[#D4E3FF] bg-[#EEF4FF]/60">
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#1463FF]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Completed vs Pending</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {metrics.completedCount} / {metrics.pendingCount}
            </p>
            <p className="text-xs text-[#526484]">
              {metrics.inProgressCount} in progress • {metrics.overallPercent}%
              overall
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#526484]">
              <ClipboardCheck className="h-4 w-4 text-[#1463FF]" />
              <span>Assessment Performance</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {metrics.averageAssessmentScore !== null
                ? `${metrics.averageAssessmentScore}%`
                : "No Attempts"}
            </p>
            <p className="text-xs text-[#526484]">
              {metrics.assessmentsAttempted} day quiz(zes) completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#526484]">
              <FileCheck2 className="h-4 w-4 text-[#1463FF]" />
              <span>Deliverables Logged</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {metrics.deliverablesSubmitted}
            </p>
            <p className="text-xs text-[#526484]">
              Verified exercise/project artifacts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#526484]">
              <Clock className="h-4 w-4 text-[#1463FF]" />
              <span>Learning Time Logged</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {(metrics.totalMinutesLogged / 60).toFixed(1)} hrs
            </p>
            <p className="text-xs text-[#526484]">
              Target total: {(metrics.estimatedTotalMinutes / 60).toFixed(0)} hrs
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Stage-wise Progress Chart & Skill Focus */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              Stage-Wise Completion (Stages 1–6)
            </CardTitle>
            <CardDescription>
              Completed vs remaining learning days across the fixed 6-stage
              framework
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full rounded-xl border border-[#EEF4FF] bg-[#FAFCFF] p-3">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stageChartData}
                    margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E4ECF9"
                    />
                    <XAxis
                      dataKey="stage"
                      tick={{ fill: "#526484", fontSize: 12, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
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
                    <Bar
                      dataKey="Completed"
                      stackId="a"
                      fill="#1463FF"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="Remaining"
                      stackId="a"
                      fill="#DCE6F7"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-[#526484]">
                  Loading stage analytics...
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              Skill Development &amp; Quiz Log
            </CardTitle>
            <CardDescription>
              Prioritized gaps and verified assessment outcomes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div>
              <p className="font-bold text-[#081B3A] mb-1.5">
                Prioritized Gap Focus
              </p>
              <div className="flex flex-wrap gap-1.5">
                {roadmap.personalizationSummary.prioritizedGaps.map((gap) => (
                  <Badge key={gap} variant="default">
                    {gap}
                  </Badge>
                ))}
              </div>
            </div>

            {roadmap.personalizationSummary.validatedStrengths.length > 0 && (
              <div>
                <p className="font-bold text-[#081B3A] mb-1.5">
                  Already Demonstrated (Validation Mode)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {roadmap.personalizationSummary.validatedStrengths.map(
                    (st) => (
                      <Badge key={st} variant="success">
                        {st}
                      </Badge>
                    )
                  )}
                </div>
              </div>
            )}

            <div>
              <p className="font-bold text-[#081B3A] mb-1.5">
                Recent Assessment Results
              </p>
              {assessedDays.length === 0 ? (
                <p className="text-[#526484]">
                  No assessments submitted yet. Complete a Day quiz in Daily
                  Learning Plan to record real performance.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {assessedDays.map((d) => (
                    <div
                      key={d.dayNumber}
                      className="flex items-center justify-between rounded-lg border border-[#DCE6F7] bg-[#FAFCFF] px-3 py-2"
                    >
                      <span className="font-medium text-[#081B3A] truncate pr-2">
                        Day {d.dayNumber}: {d.targetedCompetency}
                      </span>
                      <Badge
                        variant={
                          (d.assessment.latestScore ?? 0) >= 70
                            ? "success"
                            : "warning"
                        }
                      >
                        {d.assessment.latestScore}%
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Adaptive Revision History */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#1463FF]" />
            <div>
              <CardTitle className="text-base">
                Adaptive Roadmap Revision History
              </CardTitle>
              <CardDescription>
                Automatic schedule adjustments triggered by assessment results
                without erasing completed work
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {roadmap.revisionLog.length === 0 ? (
            <p className="text-xs text-[#526484]">
              No adaptive revisions triggered yet. If an assessment scores below
              70%, Krypton AI automatically reinforces upcoming days and logs
              the change here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {roadmap.revisionLog.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 text-xs space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#081B3A] flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                      {rev.summary}
                    </span>
                    <span className="text-[11px] text-[#526484]">
                      {new Date(rev.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[#526484]">
                    <strong>Trigger:</strong> {rev.trigger} •{" "}
                    <strong>Impact:</strong> {rev.impactExplanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
