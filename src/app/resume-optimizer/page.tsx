"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Download,
  FileSearch,
  FileText,
  History,
  Loader2,
  Sparkles,
  Trash2,
  UploadCloud,
  Wand2,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { exportOptimizedResumeToDocxBlob } from "@/lib/resume-docx-export";
import { AtsEvaluationView } from "@/components/optimizer/AtsEvaluationView";
import { ResumeOptimizerWorkspace } from "@/components/optimizer/ResumeOptimizerWorkspace";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type {
  AtsEvaluationResult,
  OptimizerSuggestion,
  ResumeAnalysisReport,
} from "@/types";

type OptimizerTab = "ats" | "optimizer" | "history";

export default function ResumeOptimizerPage() {
  const {
    resumeReport,
    saveResumeReport,
    atsHistory,
    optimizedVersions,
    saveAtsEvaluation,
    saveOptimizedVersion,
    deleteOptimizedVersion,
  } = useStudent();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [jdText, setJdText] = useState(
    atsHistory[0]?.jobDescriptionText ?? ""
  );
  const [activeEvaluation, setActiveEvaluation] =
    useState<AtsEvaluationResult | null>(atsHistory[0] ?? null);
  const [suggestions, setSuggestions] = useState<OptimizerSuggestion[]>(
    optimizedVersions[0]?.suggestions ?? []
  );
  const [optimizerEngineLabel, setOptimizerEngineLabel] = useState(
    "Deterministic Grounded Optimizer"
  );
  const [fallbackReason, setFallbackReason] = useState<string | undefined>();

  const [activeTab, setActiveTab] = useState<OptimizerTab>("ats");
  const [isUploading, setIsUploading] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUploadNewResume = async (file: File) => {
    setError(null);
    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".docx")) {
      setError(
        "Unsupported file type. Please upload a PDF (.pdf) or Word (.docx) resume."
      );
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/resume/analyze", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        report?: ResumeAnalysisReport;
        error?: string;
      };
      if (!res.ok || !data.report) {
        setError(data.error || "Unable to parse uploaded resume.");
        return;
      }
      saveResumeReport(data.report);
    } catch {
      setError("Network error while uploading resume.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleEvaluateResume = async () => {
    setError(null);
    if (!resumeReport) {
      setError(
        "Please upload or select a parsed resume before running ATS evaluation."
      );
      return;
    }
    if (!jdText.trim()) {
      setError("Please paste or enter a job description before evaluating.");
      return;
    }

    setIsEvaluating(true);
    try {
      const res = await fetch("/api/resume/ats-evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          report: resumeReport,
          jobDescriptionText: jdText,
        }),
      });
      const data = (await res.json()) as {
        atsResult?: AtsEvaluationResult;
        suggestions?: OptimizerSuggestion[];
        optimizerEngine?: string;
        fallbackReason?: string;
        error?: string;
      };

      if (!res.ok || !data.atsResult || !data.suggestions) {
        setError(data.error || "ATS evaluation failed.");
        return;
      }

      setActiveEvaluation(data.atsResult);
      setSuggestions(data.suggestions);
      setOptimizerEngineLabel(
        data.optimizerEngine === "gemini-ai"
          ? "Gemini AI (Factual Guardrails)"
          : "Deterministic Grounded Optimizer"
      );
      setFallbackReason(data.fallbackReason);
      saveAtsEvaluation(data.atsResult);
      setActiveTab("ats");
    } catch {
      setError("Network error while evaluating resume.");
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleExportSavedVersion = async (
    version: (typeof optimizedVersions)[number]
  ) => {
    const blob = await exportOptimizedResumeToDocxBlob(version.composedResume);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${version.versionName.replace(/[^a-z0-9]+/gi, "_")}.docx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Input Workspace */}
      <Card className="border-[#D4E3FF] bg-gradient-to-r from-white via-[#F9FBFF] to-[#EEF4FF]">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1463FF] text-white">
                <Wand2 className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl">
                    ATS Resume Evaluation &amp; Optimizer
                  </CardTitle>
                  <Badge variant="default">Milestone 6</Badge>
                </div>
                <CardDescription>
                  Compare your resume against a specific job description and
                  refine wording strictly from verified evidence.
                </CardDescription>
              </div>
            </div>

            <Link href="/resume-intelligence">
              <Button variant="outline" size="sm">
                <FileSearch className="h-4 w-4 text-[#1463FF]" />
                Resume Intelligence
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Step 1: Resume Selection / Upload */}
          <div className="rounded-2xl border border-[#DCE6F7] bg-white p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#1463FF]">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-[#526484]">
                  1. Active Source Resume (Original Preserved)
                </p>
                {resumeReport ? (
                  <p className="text-sm font-bold text-[#081B3A] truncate">
                    {resumeReport.fileMeta.fileName} •{" "}
                    {resumeReport.skills.length} skills •{" "}
                    {resumeReport.projects.length} projects
                  </p>
                ) : (
                  <p className="text-sm text-[#526484]">
                    No resume uploaded yet. Upload a PDF or DOCX below.
                  </p>
                )}
              </div>
            </div>

            <div className="shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadNewResume(file);
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Parsing...
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-4 w-4 text-[#1463FF]" />
                    {resumeReport ? "Upload Different Resume" : "Upload Resume"}
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Step 2: Job Description Input */}
          <div className="space-y-2.5">
            <label className="block text-xs font-bold uppercase tracking-wide text-[#081B3A]">
              2. Target Job Description
            </label>
            <Textarea
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste the job description (role title, required skills, qualifications, responsibilities)..."
              className="min-h-[130px] bg-white"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#526484]">
                Transparent rubric: Skills/Keywords (40%) • Projects/Experience
                (30%) • Education (15%) • Structure (15%)
              </span>
              <Button
                type="button"
                disabled={isEvaluating}
                onClick={handleEvaluateResume}
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Evaluating Resume...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Evaluate Resume
                  </>
                )}
              </Button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Workspace Navigation Tabs */}
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#DCE6F7] bg-white p-1.5 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab("ats")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
            activeTab === "ats"
              ? "bg-[#1463FF] text-white"
              : "text-[#526484] hover:text-[#081B3A]"
          )}
        >
          <FileSearch className="h-4 w-4" />
          ATS Evaluation
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("optimizer")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
            activeTab === "optimizer"
              ? "bg-[#1463FF] text-white"
              : "text-[#526484] hover:text-[#081B3A]"
          )}
        >
          <Wand2 className="h-4 w-4" />
          Resume Optimizer &amp; Export
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
            activeTab === "history"
              ? "bg-[#1463FF] text-white"
              : "text-[#526484] hover:text-[#081B3A]"
          )}
        >
          <History className="h-4 w-4" />
          Saved Versions &amp; History ({optimizedVersions.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "ats" &&
        (activeEvaluation ? (
          <AtsEvaluationView
            evaluation={activeEvaluation}
            onOpenOptimizer={() => setActiveTab("optimizer")}
          />
        ) : (
          <Card>
            <CardContent className="p-8 text-center text-sm text-[#526484]">
              Upload or select a resume, paste a job description above, and
              click <strong>Evaluate Resume</strong> to view your heuristic ATS
              compatibility breakdown.
            </CardContent>
          </Card>
        ))}

      {activeTab === "optimizer" &&
        (resumeReport && activeEvaluation && suggestions.length > 0 ? (
          <ResumeOptimizerWorkspace
            report={resumeReport}
            atsResult={activeEvaluation}
            suggestions={suggestions}
            optimizerEngineLabel={optimizerEngineLabel}
            fallbackReason={fallbackReason}
            onUpdateSuggestions={setSuggestions}
            onSaveVersion={saveOptimizedVersion}
          />
        ) : (
          <Card>
            <CardContent className="p-8 text-center text-sm text-[#526484]">
              Run <strong>Evaluate Resume</strong> first to generate
              evidence-grounded optimization suggestions for your resume.
            </CardContent>
          </Card>
        ))}

      {activeTab === "history" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Saved Optimized Resume Versions ({optimizedVersions.length})
              </CardTitle>
              <CardDescription>
                Original uploaded resumes are never overwritten.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {optimizedVersions.length === 0 ? (
                <p className="text-xs text-[#526484]">
                  No optimized versions saved yet.
                </p>
              ) : (
                optimizedVersions.map((ver) => (
                  <div
                    key={ver.id}
                    className="flex flex-col gap-2 rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-[#081B3A]">
                          {ver.versionName}
                        </p>
                        <p className="text-[#526484]">
                          {ver.jobTitle} • ATS Est: {ver.atsScoreSnapshot}% •{" "}
                          {new Date(ver.savedAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleExportSavedVersion(ver)}
                        >
                          <Download className="h-3.5 w-3.5" />
                          DOCX
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => deleteOptimizedVersion(ver.id)}
                          className="h-8 w-8 text-[#526484] hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                ATS Evaluation History ({atsHistory.length})
              </CardTitle>
              <CardDescription>
                Persisted heuristic compatibility evaluations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {atsHistory.length === 0 ? (
                <p className="text-xs text-[#526484]">
                  No evaluations recorded yet.
                </p>
              ) : (
                atsHistory.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => {
                      setActiveEvaluation(ev);
                      setJdText(ev.jobDescriptionText);
                      setActiveTab("ats");
                    }}
                    className="w-full text-left flex items-center justify-between rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5 text-xs hover:border-[#1463FF] cursor-pointer"
                  >
                    <div>
                      <p className="font-bold text-[#081B3A]">{ev.jobTitle}</p>
                      <p className="text-[#526484]">
                        {ev.resumeFileName} •{" "}
                        {new Date(ev.evaluatedAt).toLocaleString()}
                      </p>
                    </div>
                    <Badge variant="default">{ev.overallScore}%</Badge>
                  </button>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
