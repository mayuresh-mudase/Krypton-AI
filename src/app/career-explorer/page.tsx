"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  GitCompare,
  History,
  Layers,
  Search,
  Sparkles,
  Target,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { OCCUPATIONAL_PROFILES } from "@/data/occupationalDatabase";
import {
  RECOMMENDATION_DISCLAIMER,
  recommendCareersForStudent,
} from "@/lib/career-engine";
import { RecommendationWeightsPanel } from "@/components/careers/RecommendationWeightsPanel";
import { CareerComparisonView } from "@/components/careers/CareerComparisonView";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { CareerPreference } from "@/types";

type ExplorerTab = "recommended" | "catalog" | "compare";

export default function CareerExplorerPage() {
  const {
    profile,
    resumeReport,
    selectedTargetCareer,
    recommendationWeights,
    recommendationHistory,
    selectTargetCareer,
    setRecommendationWeights,
    saveRecommendationSnapshot,
  } = useStudent();

  const [activeTab, setActiveTab] = useState<ExplorerTab>("recommended");
  const [trackFilter, setTrackFilter] = useState<CareerPreference>(
    profile.careerPreference
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [compareIds, setCompareIds] = useState<string[]>([
    "embedded-systems-engineer",
    "software-developer",
  ]);

  const allEvaluations = useMemo(
    () =>
      recommendCareersForStudent({
        profile,
        resumeReport,
        trackFilter: "both",
        weights: recommendationWeights,
      }),
    [profile, resumeReport, recommendationWeights]
  );

  const trackEvaluations = useMemo(() => {
    const byTrack =
      trackFilter === "both"
        ? allEvaluations
        : allEvaluations.filter((r) => r.career.track === trackFilter);

    return byTrack.filter((r) => {
      const catOk =
        selectedCategory === "All" || r.career.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const queryOk =
        !q ||
        r.career.title.toLowerCase().includes(q) ||
        r.career.category.toLowerCase().includes(q) ||
        r.career.alternativeTitles.some((t) => t.toLowerCase().includes(q)) ||
        r.career.requiredTools.some((t) => t.toLowerCase().includes(q));
      return catOk && queryOk;
    });
  }, [allEvaluations, trackFilter, selectedCategory, searchQuery]);

  const categories = useMemo(() => {
    const pool =
      trackFilter === "both"
        ? OCCUPATIONAL_PROFILES
        : OCCUPATIONAL_PROFILES.filter((c) => c.track === trackFilter);
    return ["All", ...Array.from(new Set(pool.map((c) => c.category)))];
  }, [trackFilter]);

  const comparedRecommendations = useMemo(
    () => allEvaluations.filter((r) => compareIds.includes(r.career.id)),
    [allEvaluations, compareIds]
  );

  const toggleCompare = (careerId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(careerId)) {
        return prev.filter((id) => id !== careerId);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), careerId];
      }
      return [...prev, careerId];
    });
  };

  const primarySufficiency = allEvaluations[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <Card className="border-[#D4E3FF] bg-gradient-to-r from-white via-[#F9FBFF] to-[#EEF4FF]">
        <CardContent className="p-5 sm:p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">
                <Compass className="h-3 w-3" />
                Occupational Intelligence ({OCCUPATIONAL_PROFILES.length} Roles)
              </Badge>
              {selectedTargetCareer && (
                <Badge variant="success">
                  <Target className="h-3 w-3" />
                  Target: {selectedTargetCareer.careerTitle}
                </Badge>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#081B3A]">
              Career Explorer &amp; Recommendation Engine
            </h2>
            <p className="text-xs sm:text-sm text-[#526484] max-w-3xl">
              {RECOMMENDATION_DISCLAIMER}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link href="/skill-gap-analysis">
              <Button variant="secondary" size="sm">
                <Target className="h-4 w-4" />
                Skill Gap Analysis
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Insufficient Evidence Banner if profile is sparse */}
      {primarySufficiency &&
        primarySufficiency.evidenceSufficiency !== "sufficient" && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-bold">
                  {primarySufficiency.evidenceSufficiency === "insufficient"
                    ? "Insufficient Profile Evidence"
                    : "Partial Evidence Notice"}
                </p>
                <p className="mt-0.5 text-amber-900">
                  {primarySufficiency.insufficientEvidenceReason}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link href="/resume-intelligence">
                <Button size="sm" variant="outline">
                  Upload Resume
                </Button>
              </Link>
              <Link href="/profile">
                <Button size="sm">Complete Profile</Button>
              </Link>
            </div>
          </div>
        )}

      {/* Track Filter + Search + Tabs */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#DCE6F7] bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Tabs */}
          <div className="inline-flex rounded-xl bg-[#EEF4FF] p-1 border border-[#D4E3FF] self-start">
            <button
              type="button"
              onClick={() => setActiveTab("recommended")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                activeTab === "recommended"
                  ? "bg-[#1463FF] text-white shadow-sm"
                  : "text-[#081B3A] hover:bg-white/70"
              )}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Recommended ({trackEvaluations.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("catalog")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                activeTab === "catalog"
                  ? "bg-[#1463FF] text-white shadow-sm"
                  : "text-[#081B3A] hover:bg-white/70"
              )}
            >
              <Compass className="h-3.5 w-3.5" />
              Browse All Careers
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("compare")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                activeTab === "compare"
                  ? "bg-[#1463FF] text-white shadow-sm"
                  : "text-[#081B3A] hover:bg-white/70"
              )}
            >
              <GitCompare className="h-3.5 w-3.5" />
              Compare ({compareIds.length})
            </button>
          </div>

          {/* Track Filter */}
          <div className="inline-flex rounded-xl border border-[#DCE6F7] bg-[#F8FBFF] p-1 self-start">
            {(
              [
                { value: "hardware", label: "Hardware", icon: Cpu },
                { value: "software", label: "Software", icon: Code2 },
                { value: "both", label: "Both", icon: Layers },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = trackFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setTrackFilter(opt.value);
                    setSelectedCategory("All");
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                    active
                      ? "bg-[#071736] text-white"
                      : "text-[#526484] hover:text-[#081B3A]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {activeTab !== "compare" && (
          <div className="grid gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-8">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#8A9BB8]" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search careers, tools, or alternative titles (e.g., Verilog, Embedded, Full-Stack, PyTorch)..."
                className="pl-10"
              />
            </div>
            <div className="sm:col-span-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm text-[#081B3A]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Configurable Weights & History on Recommended Tab */}
      {activeTab === "recommended" && (
        <RecommendationWeightsPanel
          weights={recommendationWeights}
          onChangeWeights={setRecommendationWeights}
          onSaveSnapshot={() =>
            saveRecommendationSnapshot(trackEvaluations, recommendationWeights)
          }
        />
      )}

      {/* Tab Content */}
      {activeTab === "compare" ? (
        <CareerComparisonView
          comparedRecommendations={comparedRecommendations}
          onRemoveFromCompare={(id) =>
            setCompareIds((prev) => prev.filter((item) => item !== id))
          }
          onSelectTarget={selectTargetCareer}
          selectedTargetId={selectedTargetCareer?.careerId}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {trackEvaluations.map((rec) => {
            const isTarget = selectedTargetCareer?.careerId === rec.career.id;
            const isCompared = compareIds.includes(rec.career.id);

            return (
              <Card
                key={rec.career.id}
                className={cn(
                  "flex flex-col justify-between transition-all",
                  isTarget && "border-[#1463FF] ring-2 ring-[#1463FF]/15"
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline" className="capitalize">
                          {rec.career.track}
                        </Badge>
                        <Badge variant="default">{rec.career.category}</Badge>
                        {isTarget && (
                          <Badge variant="success">Selected Target</Badge>
                        )}
                      </div>
                      <CardTitle className="mt-2 text-lg">
                        {rec.career.title}
                      </CardTitle>
                      <CardDescription className="mt-0.5 text-xs">
                        Also known as: {rec.career.alternativeTitles.join(" • ")}
                      </CardDescription>
                    </div>

                    <div className="shrink-0 rounded-xl bg-[#071736] px-3 py-2 text-center text-white">
                      <span className="block text-[10px] uppercase tracking-wider text-slate-300">
                        Match
                      </span>
                      <span className="text-lg font-extrabold text-[#60A5FA]">
                        {rec.matchScore}%
                      </span>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <p className="text-xs sm:text-sm leading-relaxed text-[#526484]">
                      {rec.career.description}
                    </p>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold">
                        <span className="text-[#526484]">
                          Skills: {rec.matchingSkills.length} matched •{" "}
                          {rec.partiallyMatchingSkills.length} partial •{" "}
                          {rec.missingSkills.length} missing
                        </span>
                        <span className="text-[#1463FF]">
                          {rec.evidenceSufficiency === "insufficient"
                            ? "Insufficient Evidence"
                            : rec.evidenceSufficiency === "partial"
                            ? "Partial Evidence"
                            : "Evidence-Backed"}
                        </span>
                      </div>
                      <Progress value={rec.matchScore} className="h-2" />
                    </div>

                    {activeTab === "recommended" && (
                      <div className="rounded-xl border border-[#E6EEFC] bg-[#FAFCFF] p-3 space-y-2 text-xs">
                        <div>
                          <span className="font-bold text-[#081B3A]">
                            Why recommended:{" "}
                          </span>
                          <span className="text-[#526484]">
                            {rec.reasonsForRecommendation[0]}
                          </span>
                        </div>
                        {rec.supportingEvidence.length > 0 && (
                          <div>
                            <span className="font-bold text-[#081B3A]">
                              Evidence:{" "}
                            </span>
                            <span className="text-[#526484]">
                              {rec.supportingEvidence.slice(0, 2).join(" • ")}
                            </span>
                          </div>
                        )}
                        {rec.recommendedNextActions[0] && (
                          <div>
                            <span className="font-bold text-[#1463FF]">
                              Next action:{" "}
                            </span>
                            <span className="text-[#081B3A]">
                              {rec.recommendedNextActions[0]}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-1.5">
                      {rec.career.requiredTools.slice(0, 5).map((tool) => (
                        <span
                          key={tool}
                          className="rounded-md bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-medium text-[#1463FF]"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF4FF] pt-3">
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={isTarget ? "navy" : "default"}
                        onClick={() => selectTargetCareer(rec)}
                      >
                        {isTarget ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Target Saved
                          </>
                        ) : (
                          "Select Target"
                        )}
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant={isCompared ? "secondary" : "outline"}
                        onClick={() => toggleCompare(rec.career.id)}
                      >
                        <GitCompare className="h-3.5 w-3.5" />
                        {isCompared ? "In Compare" : "Compare"}
                      </Button>
                    </div>

                    <Link href={`/career-explorer/${rec.career.id}`}>
                      <Button variant="ghost" size="sm" className="text-[#1463FF]">
                        Full Details
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Preserved Recommendation History Comparison */}
      {recommendationHistory.length > 0 && activeTab === "recommended" && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#1463FF]" />
              <div>
                <CardTitle className="text-base">
                  Saved Recommendation Snapshots
                </CardTitle>
                <CardDescription>
                  Compare previous recommendation runs across preference or
                  weight adjustments
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {recommendationHistory.map((snap) => (
              <div
                key={snap.id}
                className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="capitalize">
                    {snap.preference}
                  </Badge>
                  <span className="text-[11px] text-[#526484]">
                    {new Date(snap.savedAt).toLocaleString()}
                  </span>
                </div>
                <p className="font-bold text-[#081B3A]">
                  Top: {snap.topCareerTitle} ({snap.topMatchScore}%)
                </p>
                <div className="space-y-0.5 text-[#526484]">
                  {snap.results.slice(0, 3).map((r) => (
                    <div key={r.careerId} className="flex justify-between">
                      <span>{r.title}</span>
                      <span className="font-semibold text-[#081B3A]">
                        {r.matchScore}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
