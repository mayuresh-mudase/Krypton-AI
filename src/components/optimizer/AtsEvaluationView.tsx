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
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Scale,
  XCircle,
} from "lucide-react";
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
import type { AtsEvaluationResult } from "@/types";

const emptySubscribe = () => () => {};

interface AtsEvaluationViewProps {
  evaluation: AtsEvaluationResult;
  onOpenOptimizer: () => void;
}

export function AtsEvaluationView({
  evaluation,
  onOpenOptimizer,
}: AtsEvaluationViewProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const chartData = evaluation.categoryScores.map((c) => ({
    dimension:
      c.label.length > 20 ? `${c.label.slice(0, 18)}…` : c.label,
    Score: c.score,
    Weight: c.weight,
  }));

  return (
    <div className="space-y-5">
      {/* Heuristic Disclaimer & Overall Score */}
      <Card className="border-[#D4E3FF] bg-gradient-to-br from-white via-[#F9FBFF] to-[#EEF4FF]">
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">
                  <Scale className="h-3 w-3" />
                  Heuristic ATS Compatibility Estimate
                </Badge>
                <Badge variant="outline">
                  Resume: {evaluation.resumeFileName}
                </Badge>
              </div>
              <h3 className="text-xl font-extrabold text-[#081B3A]">
                Target Role: {evaluation.jobTitle}
              </h3>
              <p className="text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                {evaluation.disclaimer}
              </p>
            </div>

            <div className="flex flex-col items-center gap-2 shrink-0">
              <div className="rounded-2xl bg-[#071736] px-6 py-4 text-center text-white min-w-[160px]">
                <span className="block text-[10px] uppercase tracking-wider text-slate-300">
                  Compatibility Estimate
                </span>
                <span className="text-3xl font-extrabold text-[#60A5FA]">
                  {evaluation.overallScore}%
                </span>
              </div>
              <Button type="button" size="sm" onClick={onOpenOptimizer}>
                Open Resume Optimizer
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {evaluation.jdClarityNotice && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{evaluation.jdClarityNotice}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Category Scores & Chart */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              Category-Wise Score Breakdown
            </CardTitle>
            <CardDescription>
              Weighted evaluation across Skill/Keyword (40%), Project/Experience
              (30%), Education (15%), and Structure (15%)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {evaluation.categoryScores.map((cat) => (
              <div
                key={cat.key}
                className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#081B3A]">
                    {cat.label}{" "}
                    <span className="text-[#526484] font-medium">
                      (Weight: {cat.weight}%)
                    </span>
                  </span>
                  <span className="text-[#1463FF]">{cat.score}/100</span>
                </div>
                <Progress value={cat.score} className="h-2" />
                <div className="space-y-0.5 text-[11px] text-[#526484]">
                  {cat.insights.map((ins, i) => (
                    <p key={i}>{ins}</p>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5 flex flex-col">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Dimension Comparison</CardTitle>
            <CardDescription>Visual breakdown (0–100)</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            <div className="h-72 w-full rounded-xl border border-[#EEF4FF] bg-[#FAFCFF] p-3">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 8, right: 16, left: 10, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="#E4ECF9"
                    />
                    <XAxis
                      type="number"
                      domain={[0, 100]}
                      tick={{ fill: "#8A9BB8", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="dimension"
                      width={120}
                      tick={{ fill: "#081B3A", fontSize: 11, fontWeight: 600 }}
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
                      dataKey="Score"
                      fill="#1463FF"
                      radius={[0, 6, 6, 0]}
                      barSize={24}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-[#526484]">
                  Loading dimension chart...
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Matching, Partial, Missing Keywords */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              <CardTitle className="text-sm">
                Matching Keywords ({evaluation.matchingKeywords.length})
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {evaluation.matchingKeywords.length === 0 ? (
              <p className="text-[#526484]">
                No strongly evidenced keyword matches found yet.
              </p>
            ) : (
              evaluation.matchingKeywords.map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-emerald-200 bg-white p-2.5"
                >
                  <p className="font-bold text-[#081B3A]">{m.keyword}</p>
                  <p className="mt-0.5 text-[#526484]">{m.evidence}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-amber-50/30">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-amber-800">
              <AlertCircle className="h-4 w-4" />
              <CardTitle className="text-sm">
                Partially Matched Skills ({evaluation.partiallyMatchedSkills.length})
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {evaluation.partiallyMatchedSkills.length === 0 ? (
              <p className="text-[#526484]">No partial skill matches flagged.</p>
            ) : (
              evaluation.partiallyMatchedSkills.map((p, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-amber-200 bg-white p-2.5"
                >
                  <p className="font-bold text-[#081B3A]">{p.skill}</p>
                  <p className="mt-0.5 text-[#526484]">{p.gap}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-rose-200 bg-rose-50/30">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-rose-800">
              <XCircle className="h-4 w-4" />
              <CardTitle className="text-sm">
                Missing Keywords ({evaluation.missingKeywords.length})
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {evaluation.missingKeywords.length === 0 ? (
              <p className="text-emerald-700 font-medium">
                No missing technical keywords detected from this JD.
              </p>
            ) : (
              evaluation.missingKeywords.map((m, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-lg border border-rose-200 bg-white p-2.5"
                >
                  <span className="font-bold text-[#081B3A]">{m.keyword}</span>
                  <Badge
                    variant={
                      m.importance === "Required" ? "danger" : "warning"
                    }
                  >
                    {m.importance}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Relevant Projects, Undemonstrated Reqs, Recommendations */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">
              Relevant Projects &amp; Experience
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {evaluation.relevantProjectsAndExperience.length === 0 ? (
              <p className="text-[#526484]">
                No directly matching projects or experience detected for this
                job description.
              </p>
            ) : (
              evaluation.relevantProjectsAndExperience.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#DCE6F7] bg-[#FAFCFF] p-2.5"
                >
                  <p className="font-bold text-[#081B3A]">{item.title}</p>
                  <p className="mt-0.5 text-[#526484]">{item.relevance}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">
              Undemonstrated Requirements
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {evaluation.undemonstratedRequirements.length === 0 ? (
              <p className="text-emerald-700 font-medium">
                All extracted requirements have supporting resume entries.
              </p>
            ) : (
              evaluation.undemonstratedRequirements.map((req, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-amber-200 bg-amber-50/50 p-2.5 text-amber-950"
                >
                  {req}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-sm">
                Improvement Recommendations
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {evaluation.recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-[#D4E3FF] bg-[#EEF4FF]/60 p-2.5 text-[#081B3A]"
              >
                {rec}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
