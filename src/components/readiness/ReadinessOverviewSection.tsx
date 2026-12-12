"use client";

import React, { useState, useSyncExternalStore } from "react";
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
  Award,
  BookmarkPlus,
  CheckCircle2,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { DEFAULT_READINESS_WEIGHTS } from "@/lib/readiness-engine";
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
import { cn } from "@/lib/utils";
import type {
  InternshipReadinessReport,
  ReadinessWeights,
} from "@/types";

const emptySubscribe = () => () => {};

interface ReadinessOverviewSectionProps {
  report: InternshipReadinessReport;
  weights: ReadinessWeights;
  onChangeWeights: (weights: ReadinessWeights) => void;
  onSaveSnapshot: () => void;
}

const WEIGHT_LABELS: { key: keyof ReadinessWeights; label: string }[] = [
  { key: "technical_skills", label: "Technical Skills" },
  { key: "practical_experience", label: "Practical Experience" },
  { key: "resume_quality", label: "Resume Quality" },
  { key: "learning_progress", label: "Learning Progress" },
  { key: "interview_preparation", label: "Interview Prep" },
  { key: "application_preparedness", label: "Application Prep" },
];

export function ReadinessOverviewSection({
  report,
  weights,
  onChangeWeights,
  onSaveSnapshot,
}: ReadinessOverviewSectionProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [showWeights, setShowWeights] = useState(false);
  const [snapshotSaved, setSnapshotSaved] = useState(false);

  const chartData = report.categories.map((c) => ({
    category: c.label.split(" ")[0],
    Score: c.score ?? 0,
    assessed: c.assessmentStatus !== "not_assessed",
  }));

  const handleSave = () => {
    onSaveSnapshot();
    setSnapshotSaved(true);
    setTimeout(() => setSnapshotSaved(false), 3000);
  };

  return (
    <div className="space-y-5">
      {/* Score & Explanation Hero */}
      <Card className="border-[#D4E3FF] bg-gradient-to-br from-white via-[#F9FBFF] to-[#EEF4FF]">
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">
                  <Award className="h-3 w-3" />
                  {report.assessedCategoriesCount} of{" "}
                  {report.totalCategoriesCount} Categories Assessed
                </Badge>
                <Badge variant="outline" className="capitalize">
                  {report.track} Track
                </Badge>
                {snapshotSaved && (
                  <Badge variant="success">Readiness Snapshot Saved</Badge>
                )}
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-[#081B3A]">
                {report.careerTitle}
              </h3>

              <p className="text-xs text-[#526484]">
                <strong>How this score is calculated:</strong>{" "}
                {report.calculationExplanation}
              </p>

              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-950">
                {report.disclaimer}
              </p>
            </div>

            <div className="flex flex-col items-center gap-2.5 shrink-0">
              <div className="rounded-2xl bg-[#071736] px-7 py-4 text-center text-white min-w-[175px]">
                <span className="block text-[10px] uppercase tracking-wider text-slate-300">
                  Internship Readiness
                </span>
                <span className="text-3xl font-extrabold text-[#60A5FA]">
                  {report.overallScore !== null
                    ? `${report.overallScore}/100`
                    : "Not assessed"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setShowWeights((v) => !v)}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Weights
                </Button>
                <Button type="button" size="sm" onClick={handleSave}>
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save Snapshot
                </Button>
              </div>
            </div>
          </div>

          {showWeights && (
            <div className="rounded-2xl border border-[#DCE6F7] bg-white p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#081B3A]">
                  Configurable Category Weights (Normalized across assessed
                  dimensions)
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => onChangeWeights(DEFAULT_READINESS_WEIGHTS)}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Defaults
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                {WEIGHT_LABELS.map((w) => (
                  <div
                    key={w.key}
                    className="rounded-xl border border-[#EEF4FF] bg-[#FAFCFF] p-2.5"
                  >
                    <div className="flex justify-between text-[11px] font-semibold">
                      <span className="text-[#081B3A]">{w.label}</span>
                      <span className="text-[#1463FF]">{weights[w.key]}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={50}
                      step={5}
                      value={weights[w.key]}
                      onChange={(e) =>
                        onChangeWeights({
                          ...weights,
                          [w.key]: Number(e.target.value),
                        })
                      }
                      aria-label={w.label}
                      className="mt-1.5 w-full accent-[#1463FF] cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 6 Category Breakdown Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {report.categories.map((cat) => {
          const isUnassessed = cat.assessmentStatus === "not_assessed";

          return (
            <Card
              key={cat.key}
              className={cn(
                isUnassessed && "border-dashed border-[#BFD3F5] bg-[#FAFCFF]"
              )}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{cat.label}</CardTitle>
                    <CardDescription className="text-[11px]">
                      Weight: {cat.weight}%
                    </CardDescription>
                  </div>
                  <Badge
                    variant={
                      isUnassessed
                        ? "outline"
                        : (cat.score ?? 0) >= 75
                        ? "success"
                        : (cat.score ?? 0) >= 50
                        ? "default"
                        : "warning"
                    }
                  >
                    {isUnassessed ? "Not assessed" : `${cat.score}%`}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-3 text-xs">
                {!isUnassessed && (
                  <Progress value={cat.score ?? 0} className="h-2" />
                )}

                <p className="text-[#526484] leading-relaxed">{cat.summary}</p>

                {cat.strengths.length > 0 && (
                  <div className="space-y-1">
                    {cat.strengths.slice(0, 2).map((s, i) => (
                      <p
                        key={i}
                        className="flex items-start gap-1.5 text-emerald-800"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{s}</span>
                      </p>
                    ))}
                  </div>
                )}

                {cat.missingEvidence.length > 0 && (
                  <div className="space-y-1">
                    {cat.missingEvidence.slice(0, 2).map((m, i) => (
                      <p
                        key={i}
                        className="flex items-start gap-1.5 text-amber-900"
                      >
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span>{m}</span>
                      </p>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Category Chart + Strengths / Weaknesses / Application Checklist */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              Category Readiness Profile
            </CardTitle>
            <CardDescription>
              Unassessed categories display at 0 until evidence is provided
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-60 w-full rounded-xl border border-[#EEF4FF] bg-[#FAFCFF] p-3">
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
                      dataKey="category"
                      tick={{ fill: "#526484", fontSize: 11 }}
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
                    />
                    <Bar
                      dataKey="Score"
                      fill="#1463FF"
                      radius={[8, 8, 0, 0]}
                      barSize={32}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-[#526484]">
                  Loading readiness chart...
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              Strengths, Missing Evidence &amp; Application Checklist
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div>
              <p className="font-bold text-[#081B3A] mb-1.5">
                Application Preparedness Checklist
              </p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {report.applicationChecklist.map((item) => (
                  <div
                    key={item.label}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-3 py-2",
                      item.completed
                        ? "border-emerald-200 bg-emerald-50/40 text-emerald-900"
                        : "border-[#DCE6F7] bg-[#FAFCFF] text-[#526484]"
                    )}
                  >
                    <span className="font-bold">
                      {item.completed ? "✓" : "○"}
                    </span>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="font-bold text-emerald-800 mb-1">
                  Demonstrated Strengths
                </p>
                {report.demonstratedStrengths.length === 0 ? (
                  <p className="text-[#526484]">
                    Add skills and projects to establish verified strengths.
                  </p>
                ) : (
                  <ul className="space-y-1 text-[#081B3A]">
                    {report.demonstratedStrengths.slice(0, 4).map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <p className="font-bold text-amber-800 mb-1">
                  Weak Areas &amp; Missing Evidence
                </p>
                {[...report.weakAreas, ...report.missingEvidence]
                  .slice(0, 4)
                  .map((w, i) => (
                    <p key={i} className="text-[#526484] mb-1">
                      • {w}
                    </p>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
