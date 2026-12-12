"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  Printer,
  RotateCcw,
  Save,
  ShieldCheck,
  X,
} from "lucide-react";
import { composeOptimizedResume } from "@/lib/resume-optimizer";
import { exportOptimizedResumeToDocxBlob } from "@/lib/resume-docx-export";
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
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type {
  AtsEvaluationResult,
  OptimizedResumeVersion,
  OptimizerSuggestion,
  ResumeAnalysisReport,
} from "@/types";

interface ResumeOptimizerWorkspaceProps {
  report: ResumeAnalysisReport;
  atsResult: AtsEvaluationResult;
  suggestions: OptimizerSuggestion[];
  optimizerEngineLabel: string;
  fallbackReason?: string;
  onUpdateSuggestions: (next: OptimizerSuggestion[]) => void;
  onSaveVersion: (version: OptimizedResumeVersion) => void;
}

export function ResumeOptimizerWorkspace({
  report,
  atsResult,
  suggestions,
  optimizerEngineLabel,
  fallbackReason,
  onUpdateSuggestions,
  onSaveVersion,
}: ResumeOptimizerWorkspaceProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState("");
  const [versionName, setVersionName] = useState(
    `${atsResult.jobTitle} — Tailored v1`
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [showPrintablePreview, setShowPrintablePreview] = useState(true);

  const composed = useMemo(
    () => composeOptimizedResume(report, suggestions),
    [report, suggestions]
  );

  const acceptedCount = suggestions.filter((s) => s.status === "accepted").length;

  const setSuggestionStatus = (
    id: string,
    status: OptimizerSuggestion["status"]
  ) => {
    onUpdateSuggestions(
      suggestions.map((s) => (s.id === id ? { ...s, status } : s))
    );
  };

  const restoreOriginal = (id: string) => {
    onUpdateSuggestions(
      suggestions.map((s) =>
        s.id === id
          ? { ...s, editedText: undefined, status: "pending" }
          : s
      )
    );
    if (editingId === id) setEditingId(null);
  };

  const startEditing = (item: OptimizerSuggestion) => {
    setEditingId(item.id);
    setDraftText(item.editedText ?? item.suggestedText);
  };

  const commitEdit = (id: string) => {
    onUpdateSuggestions(
      suggestions.map((s) =>
        s.id === id
          ? { ...s, editedText: draftText.trim(), status: "accepted" }
          : s
      )
    );
    setEditingId(null);
  };

  const handleSaveVersion = (e: React.FormEvent) => {
    e.preventDefault();
    const version: OptimizedResumeVersion = {
      id: `optver-${Date.now()}`,
      versionName:
        versionName.trim() || `${atsResult.jobTitle} — Optimized Version`,
      savedAt: new Date().toISOString(),
      sourceResumeId: report.id,
      sourceResumeFileName: report.fileMeta.fileName,
      jobTitle: atsResult.jobTitle,
      atsScoreSnapshot: atsResult.overallScore,
      suggestions,
      composedResume: composed,
    };
    onSaveVersion(version);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleDownloadDocx = async () => {
    setIsExportingDocx(true);
    try {
      const blob = await exportOptimizedResumeToDocxBlob(composed);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safeName = (composed.fullName || "Krypton_Optimized_Resume")
        .replace(/[^a-z0-9]+/gi, "_")
        .replace(/^_|_$/g, "");
      a.href = url;
      a.download = `${safeName}_Optimized.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handlePrintPdf = () => {
    setShowPrintablePreview(true);
    setTimeout(() => window.print(), 100);
  };

  return (
    <div className="space-y-6">
      {/* Guardrail Banner */}
      <Card className="border-[#D4E3FF] bg-[#EEF4FF]/60">
        <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1463FF]" />
            <div className="text-xs text-[#081B3A]">
              <p className="font-bold">
                Factual Accuracy Guardrails Active ({optimizerEngineLabel})
              </p>
              <p className="text-[#526484] mt-0.5">
                Every suggestion cites supporting evidence from{" "}
                <strong>{report.fileMeta.fileName}</strong>. No skills,
                employers, or metrics are fabricated, and your original uploaded
                resume remains untouched.
              </p>
              {fallbackReason && (
                <p className="text-amber-800 mt-1">{fallbackReason}</p>
              )}
            </div>
          </div>

          <Badge variant="default" className="shrink-0">
            {acceptedCount}/{suggestions.length} accepted
          </Badge>
        </CardContent>
      </Card>

      {/* Suggestion Cards (Original vs Suggested + Interactive Controls) */}
      <div className="space-y-4">
        {suggestions.map((item) => {
          const isAccepted = item.status === "accepted";
          const isRejected = item.status === "rejected";
          const isEditing = editingId === item.id;
          const activeText = item.editedText ?? item.suggestedText;

          return (
            <Card
              key={item.id}
              className={cn(
                "transition-all",
                isAccepted && "border-emerald-300 bg-emerald-50/20",
                isRejected && "opacity-75 bg-slate-50/70"
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-base">
                        {item.sectionLabel}
                      </CardTitle>
                      {item.targetItemTitle && (
                        <Badge variant="outline">{item.targetItemTitle}</Badge>
                      )}
                      <Badge
                        variant={
                          isAccepted
                            ? "success"
                            : isRejected
                            ? "danger"
                            : "default"
                        }
                        className="capitalize"
                      >
                        {item.status}
                      </Badge>
                    </div>
                    <CardDescription className="mt-1 text-xs">
                      <strong>Supporting Evidence:</strong>{" "}
                      {item.supportingResumeEvidence}
                    </CardDescription>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant={isAccepted ? "navy" : "default"}
                      onClick={() => setSuggestionStatus(item.id, "accepted")}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Accept
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setSuggestionStatus(item.id, "rejected")}
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => startEditing(item)}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => restoreOriginal(item.id)}
                      title="Restore original suggestion & reset status"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restore
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#526484]">
                      Original Resume Content
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#081B3A] whitespace-pre-wrap">
                      {item.originalText}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#BCD4FF] bg-white p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#1463FF]">
                      {item.editedText
                        ? "Manually Edited Optimization"
                        : "Grounded Improvement Suggestion"}
                    </p>

                    {isEditing ? (
                      <div className="mt-2 space-y-2">
                        <Textarea
                          value={draftText}
                          onChange={(e) => setDraftText(e.target.value)}
                          className="min-h-[90px] text-xs"
                        />
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => commitEdit(item.id)}
                          >
                            Apply Edit
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#081B3A] whitespace-pre-wrap">
                        {activeText}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 text-[11px]">
                  <p className="text-[#526484]">
                    <ShieldCheck className="inline h-3.5 w-3.5 mr-1 text-[#1463FF]" />
                    <strong>Guardrail:</strong> {item.factualGuardrailNote}
                  </p>
                  {item.missingInfoPrompt && (
                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-950">
                      <AlertCircle className="inline h-3.5 w-3.5 mr-1 text-amber-600" />
                      <strong>Student Input Requested:</strong>{" "}
                      {item.missingInfoPrompt}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Save Version & Export Controls */}
      <Card className="border-[#BCD4FF]">
        <CardHeader>
          <CardTitle>Save Optimized Version &amp; Export</CardTitle>
          <CardDescription>
            Save your tailored resume snapshot and export it as a formatted
            Word document (.docx) or printable PDF.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <form
            onSubmit={handleSaveVersion}
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Input
              value={versionName}
              onChange={(e) => setVersionName(e.target.value)}
              placeholder="Version label (e.g., Embedded Intern — Optimized)"
              className="flex-1"
            />
            <Button type="submit" variant="secondary">
              <Save className="h-4 w-4" />
              Save Optimized Version
            </Button>
            <Button
              type="button"
              disabled={isExportingDocx}
              onClick={handleDownloadDocx}
            >
              <Download className="h-4 w-4" />
              {isExportingDocx ? "Generating DOCX..." : "Download DOCX"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handlePrintPdf}
            >
              <Printer className="h-4 w-4" />
              Print / Save PDF
            </Button>
          </form>

          {savedNotice && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>
                Optimized resume version saved persistently. Your original
                resume remains preserved.
              </span>
            </div>
          )}

          {/* Formatted Printable Resume Preview */}
          {showPrintablePreview && (
            <div
              id="krypton-printable-resume"
              className="rounded-2xl border border-[#DCE6F7] bg-white p-6 sm:p-8 shadow-xs space-y-4 text-[#081B3A]"
            >
              <div className="border-b-2 border-[#1463FF] pb-3">
                <h2 className="text-xl font-extrabold">{composed.fullName}</h2>
                {composed.contactLine && (
                  <p className="mt-1 text-xs text-[#526484]">
                    {composed.contactLine}
                  </p>
                )}
              </div>

              {composed.summary && (
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1463FF]">
                    Professional Summary
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed">
                    {composed.summary}
                  </p>
                </div>
              )}

              {composed.educationLines.length > 0 && (
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1463FF]">
                    Education
                  </h3>
                  <ul className="mt-1 space-y-0.5 text-xs">
                    {composed.educationLines.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}

              {composed.skillsLine && (
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1463FF]">
                    Technical Skills
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed">
                    {composed.skillsLine}
                  </p>
                </div>
              )}

              {composed.experienceBlocks.length > 0 && (
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1463FF]">
                    Experience
                  </h3>
                  <div className="mt-1.5 space-y-2.5 text-xs">
                    {composed.experienceBlocks.map((exp, i) => (
                      <div key={i}>
                        <p className="font-bold">{exp.header}</p>
                        <ul className="list-disc pl-5 mt-0.5 space-y-0.5">
                          {exp.bullets.map((b, bi) => (
                            <li key={bi}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {composed.projectBlocks.length > 0 && (
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1463FF]">
                    Projects
                  </h3>
                  <div className="mt-1.5 space-y-2.5 text-xs">
                    {composed.projectBlocks.map((proj, i) => (
                      <div key={i}>
                        <p className="font-bold">{proj.title}</p>
                        <ul className="list-disc pl-5 mt-0.5 space-y-0.5">
                          {proj.bullets.map((b, bi) => (
                            <li key={bi}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {composed.certifications.length > 0 && (
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1463FF]">
                    Certifications
                  </h3>
                  <ul className="list-disc pl-5 mt-1 space-y-0.5 text-xs">
                    {composed.certifications.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}

              {composed.achievements.length > 0 && (
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1463FF]">
                    Achievements
                  </h3>
                  <ul className="list-disc pl-5 mt-1 space-y-0.5 text-xs">
                    {composed.achievements.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
