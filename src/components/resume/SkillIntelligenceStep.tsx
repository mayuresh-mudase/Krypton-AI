"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight, CheckCircle2, Info, Plus, ShieldAlert, Trash2 } from "lucide-react";
import { PROFICIENCY_META } from "@/lib/career-logic";
import { CORE_RESUME_SKILL_CATEGORIES } from "@/lib/resume-taxonomy";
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
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type {
  AnalyzedSkill,
  ProficiencyLevel,
  ResumeAnalysisReport,
} from "@/types";

const emptySubscribe = () => () => {};

interface SkillIntelligenceStepProps {
  report: ResumeAnalysisReport;
  onUpdateReport: (updated: ResumeAnalysisReport) => void;
  onNext: () => void;
}

export function SkillIntelligenceStep({
  report,
  onUpdateReport,
  onNext,
}: SkillIntelligenceStepProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [evidenceFilter, setEvidenceFilter] = useState<
    "all" | "demonstrated" | "self_reported"
  >("all");

  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillCategory, setNewSkillCategory] = useState(
    "Programming Languages"
  );
  const [customCategory, setCustomCategory] = useState("");

  const categories = useMemo(() => {
    const unique = new Set<string>(
      report.skills.map((s) => s.category)
    );
    return ["All", ...Array.from(unique)];
  }, [report.skills]);

  const categoryChartData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of report.skills) {
      counts.set(s.category, (counts.get(s.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([category, count]) => ({
      category:
        category.length > 16 ? `${category.slice(0, 14)}…` : category,
      fullCategory: category,
      count,
    }));
  }, [report.skills]);

  const demonstratedCount = report.skills.filter(
    (s) => s.evidenceType === "demonstrated"
  ).length;
  const selfReportedCount = report.skills.length - demonstratedCount;

  const filteredSkills = report.skills.filter((s) => {
    const catMatch =
      selectedCategory === "All" || s.category === selectedCategory;
    const evMatch =
      evidenceFilter === "all" || s.evidenceType === evidenceFilter;
    return catMatch && evMatch;
  });

  const handleLevelChange = (id: string, level: ProficiencyLevel) => {
    onUpdateReport({
      ...report,
      skills: report.skills.map((s) =>
        s.id === id ? { ...s, proficiencyLevel: level, source: "edited" } : s
      ),
    });
  };

  const handleRemoveSkill = (id: string) => {
    onUpdateReport({
      ...report,
      skills: report.skills.filter((s) => s.id !== id),
    });
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    const finalCat =
      newSkillCategory === "__custom__" && customCategory.trim()
        ? customCategory.trim()
        : newSkillCategory;

    const added: AnalyzedSkill = {
      id: `ask-${Date.now()}`,
      name: newSkillName.trim(),
      category: finalCat,
      evidence: "Manually added during review (self-reported).",
      evidenceType: "self_reported",
      proficiencyLevel: 2,
      confidence: 100,
      source: "edited",
    };

    onUpdateReport({
      ...report,
      skills: [added, ...report.skills],
    });
    setNewSkillName("");
    setCustomCategory("");
  };

  return (
    <div className="space-y-5">
      {/* Top Calibration Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-[#D4E3FF] bg-[#EEF4FF]/60">
          <CardContent className="p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[#1463FF]">
              Total Skills Identified
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {report.skills.length}
            </p>
            <p className="mt-1 text-xs text-[#526484]">
              Across {Math.max(0, categories.length - 1)} categories
            </p>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-emerald-50/40">
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Demonstrated Evidence</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {demonstratedCount}
            </p>
            <p className="mt-1 text-xs text-[#526484]">
              Verified inside projects, internships, or work
            </p>
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-amber-50/40">
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Self-Reported Only</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {selfReportedCount}
            </p>
            <p className="mt-1 text-xs text-[#526484]">
              Capped at Level 1–2 until backed by project proof
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Category Distribution Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Skill Distribution by Category
          </CardTitle>
          <CardDescription>
            Evidence-calibrated classification across hardware, software, and
            cross-functional domains
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-56 w-full rounded-xl border border-[#EEF4FF] bg-[#FAFCFF] p-3">
            {mounted && categoryChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryChartData}
                  margin={{ top: 8, right: 12, left: -18, bottom: 8 }}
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
                    dataKey="count"
                    fill="#1463FF"
                    radius={[6, 6, 0, 0]}
                    barSize={34}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[#526484]">
                No categorized skills available to chart.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Skill List + Filters + Manual Add */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base">
                Extracted Skill Evidence Matrix
              </CardTitle>
              <CardDescription>
                Every skill records category, supporting evidence, 4-tier
                proficiency, and extraction confidence.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="h-9 rounded-xl border border-[#DCE6F7] bg-white px-3 text-xs font-semibold text-[#081B3A]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <select
                value={evidenceFilter}
                onChange={(e) =>
                  setEvidenceFilter(
                    e.target.value as "all" | "demonstrated" | "self_reported"
                  )
                }
                className="h-9 rounded-xl border border-[#DCE6F7] bg-white px-3 text-xs font-semibold text-[#081B3A]"
              >
                <option value="all">All Evidence Types</option>
                <option value="demonstrated">Demonstrated Only</option>
                <option value="self_reported">Self-Reported Only</option>
              </select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <form
            onSubmit={handleAddSkill}
            className="grid gap-2.5 rounded-2xl border border-[#DCE6F7] bg-[#F8FBFF] p-3.5 sm:grid-cols-12"
          >
            <div className="sm:col-span-4">
              <Input
                placeholder="Add missed skill (e.g., KiCad, Zephyr)"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
              />
            </div>
            <div className="sm:col-span-4">
              <select
                value={newSkillCategory}
                onChange={(e) => setNewSkillCategory(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm text-[#081B3A]"
              >
                {CORE_RESUME_SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom__">+ Custom Category...</option>
              </select>
            </div>
            {newSkillCategory === "__custom__" ? (
              <div className="sm:col-span-2">
                <Input
                  placeholder="Custom category"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                />
              </div>
            ) : null}
            <div
              className={
                newSkillCategory === "__custom__"
                  ? "sm:col-span-2"
                  : "sm:col-span-4"
              }
            >
              <Button type="submit" variant="secondary" className="w-full">
                <Plus className="h-4 w-4" />
                Add Skill
              </Button>
            </div>
          </form>

          <div className="flex items-start gap-2 rounded-xl border border-[#D4E3FF] bg-[#EEF4FF]/60 p-3 text-xs text-[#081B3A]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1463FF]" />
            <span>
              <strong>Evidence Rule:</strong> Krypton AI does not assign Working
              (3) or Strong Practical Proficiency (4) merely because a keyword
              appears in a skills list. Practical evidence in projects or roles
              is required.
            </span>
          </div>

          <div className="space-y-2.5">
            {filteredSkills.map((skill) => (
              <div
                key={skill.id}
                className="flex flex-col gap-3 rounded-xl border border-[#DCE6F7] bg-white p-3.5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#081B3A]">
                      {skill.name}
                    </span>
                    <Badge variant="outline">{skill.category}</Badge>
                    <Badge
                      variant={
                        skill.evidenceType === "demonstrated"
                          ? "success"
                          : "warning"
                      }
                    >
                      {skill.evidenceType === "demonstrated"
                        ? "Demonstrated Evidence"
                        : "Self-Reported"}
                    </Badge>
                    <span className="text-[11px] font-medium text-[#526484]">
                      Confidence: {skill.confidence}%
                    </span>
                  </div>
                  <p className="text-xs text-[#526484]">{skill.evidence}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <ProficiencyMeter level={skill.proficiencyLevel} compact />

                  <div className="inline-flex rounded-lg border border-[#DCE6F7] bg-[#F8FBFF] p-0.5">
                    {([1, 2, 3, 4] as ProficiencyLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => handleLevelChange(skill.id, lvl)}
                        title={PROFICIENCY_META[lvl].label}
                        className={cn(
                          "h-6 w-6 rounded-md text-xs font-bold transition-colors cursor-pointer",
                          skill.proficiencyLevel === lvl
                            ? "bg-[#1463FF] text-white"
                            : "text-[#526484] hover:text-[#081B3A]"
                        )}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveSkill(skill.id)}
                    className="h-8 w-8 text-[#526484] hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="button" onClick={onNext}>
          Proceed to Step 4: Intelligence Report &amp; JD Matching
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
