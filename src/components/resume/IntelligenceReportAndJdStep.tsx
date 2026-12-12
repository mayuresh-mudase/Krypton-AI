"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileSearch,
  FolderGit2,
  GraduationCap,
  Lightbulb,
  Loader2,
  Scale,
  Sparkles,
  XCircle,
} from "lucide-react";
import { getCareerPreferenceLabel } from "@/lib/career-logic";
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
import { Textarea } from "@/components/ui/textarea";
import type { JobMatchResult, ResumeAnalysisReport } from "@/types";

interface IntelligenceReportAndJdStepProps {
  report: ResumeAnalysisReport;
  jobMatch: JobMatchResult | null;
  onJobMatchComplete: (match: JobMatchResult) => void;
  onNext: () => void;
}

export function IntelligenceReportAndJdStep({
  report,
  jobMatch,
  onJobMatchComplete,
  onNext,
}: IntelligenceReportAndJdStepProps) {
  const [jdText, setJdText] = useState(jobMatch?.jobDescriptionText ?? "");
  const [isMatching, setIsMatching] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);

  const demonstratedSkills = report.skills.filter(
    (s) => s.evidenceType === "demonstrated"
  );
  const selfReportedSkills = report.skills.filter(
    (s) => s.evidenceType === "self_reported"
  );

  const handleRunJdMatch = async () => {
    setMatchError(null);
    if (jdText.trim().length < 30) {
      setMatchError(
        "Please paste at least 30 characters of a real job description."
      );
      return;
    }

    setIsMatching(true);
    try {
      const res = await fetch("/api/resume/match-jd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          report,
          jobDescriptionText: jdText,
        }),
      });
      const data = (await res.json()) as {
        match?: JobMatchResult;
        error?: string;
      };
      if (!res.ok || !data.match) {
        setMatchError(data.error || "Unable to evaluate job description match.");
        return;
      }
      onJobMatchComplete(data.match);
    } catch {
      setMatchError("Network error while matching job description.");
    } finally {
      setIsMatching(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Resume Overview */}
      <Card className="border-[#D4E3FF] bg-gradient-to-br from-white via-[#F9FBFF] to-[#EEF4FF]">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">Resume Intelligence Report</Badge>
                <Badge variant="outline">
                  Inferred Track:{" "}
                  {getCareerPreferenceLabel(report.summary.inferredTrack)}
                </Badge>
              </div>
              <CardTitle className="mt-2 text-xl">
                {report.contact.fullName || report.fileMeta.fileName}
              </CardTitle>
              <CardDescription className="mt-1">
                {report.summary.overview}
              </CardDescription>
            </div>
            <Button type="button" onClick={onNext}>
              Step 5: Save to Student Profile
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#DCE6F7] bg-white p-3.5">
            <p className="text-xs font-semibold text-[#526484]">
              Document Parsed
            </p>
            <p className="mt-1 text-sm font-bold text-[#081B3A] truncate">
              {report.fileMeta.fileName}
            </p>
            <p className="text-xs text-[#526484]">
              {report.fileMeta.fileType.toUpperCase()} •{" "}
              {report.fileMeta.wordCount} words
            </p>
          </div>

          <div className="rounded-xl border border-[#DCE6F7] bg-white p-3.5">
            <p className="text-xs font-semibold text-[#526484]">
              Skills Calibration
            </p>
            <p className="mt-1 text-sm font-bold text-[#081B3A]">
              {demonstratedSkills.length} demonstrated /{" "}
              {selfReportedSkills.length} self-reported
            </p>
            <p className="text-xs text-[#526484]">
              {report.skills.length} total identified
            </p>
          </div>

          <div className="rounded-xl border border-[#DCE6F7] bg-white p-3.5">
            <p className="text-xs font-semibold text-[#526484]">
              Projects &amp; Experience
            </p>
            <p className="mt-1 text-sm font-bold text-[#081B3A]">
              {report.projects.length} projects • {report.experiences.length}{" "}
              roles
            </p>
            <p className="text-xs text-[#526484]">
              {report.education.length} education entry(ies)
            </p>
          </div>

          <div className="rounded-xl border border-[#DCE6F7] bg-white p-3.5">
            <p className="text-xs font-semibold text-[#526484]">
              Missing Signals
            </p>
            <p className="mt-1 text-sm font-bold text-[#081B3A]">
              {report.missingInformation.length} item(s) flagged
            </p>
            <p className="text-xs text-[#526484]">
              {report.recommendations.length} recommendations
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Education, Experience, Project Analyses */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-base">Education Analysis</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {report.education.length === 0 ? (
              <p className="text-[#526484]">
                No formal education block extracted. Add academic credentials in
                Step 2.
              </p>
            ) : (
              report.education.map((edu) => (
                <div
                  key={edu.id}
                  className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3"
                >
                  <p className="font-bold text-[#081B3A]">
                    {edu.degree || "Degree"} {edu.branch ? `• ${edu.branch}` : ""}
                  </p>
                  <p className="text-[#526484] mt-0.5">{edu.institution}</p>
                  <p className="text-[#1463FF] font-semibold mt-1">
                    {edu.graduationYear || "Year not specified"}
                    {edu.gpaOrScore ? ` • Score: ${edu.gpaOrScore}` : ""}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-base">Experience Analysis</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {report.experiences.length === 0 ? (
              <p className="text-[#526484]">
                No internships or work history detected. Projects serve as your
                primary practical evidence.
              </p>
            ) : (
              report.experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-[#081B3A]">{exp.role}</p>
                    <Badge variant="outline" className="capitalize text-[10px]">
                      {exp.type}
                    </Badge>
                  </div>
                  <p className="text-[#526484]">
                    {exp.organization || "Organization"} •{" "}
                    {exp.duration || "Duration not listed"}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-base">Project Analysis</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {report.projects.length === 0 ? (
              <p className="text-[#526484]">
                No projects detected — add hands-on projects so skills can be
                verified beyond self-reporting.
              </p>
            ) : (
              report.projects.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-[#081B3A]">{p.title}</p>
                    <Badge variant="default" className="capitalize text-[10px]">
                      {p.domain}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[#526484] line-clamp-2">
                    {p.summary}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Missing Info & Recommendations */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <CardTitle className="text-base">Missing Information</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {report.missingInformation.length === 0 ? (
              <p className="text-emerald-700 font-medium">
                All core resume sections were detected cleanly.
              </p>
            ) : (
              report.missingInformation.map((item, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-lg bg-amber-50/70 border border-amber-200 p-2.5 text-amber-950"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>{item}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-base">
                Improvement Recommendations
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {report.recommendations.map((rec, i) => (
              <div
                key={i}
                className="flex items-start gap-2 rounded-lg bg-[#EEF4FF]/70 border border-[#D4E3FF] p-2.5 text-[#081B3A]"
              >
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1463FF]" />
                <span>{rec}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Job Description Matching Engine */}
      <Card className="border-[#BCD4FF]">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileSearch className="h-5 w-5 text-[#1463FF]" />
              <div>
                <CardTitle>Job Description Matching</CardTitle>
                <CardDescription>
                  Paste a target internship or entry-level job description for
                  a transparent, rubric-weighted alignment analysis.
                </CardDescription>
              </div>
            </div>
            <Badge variant="outline">
              <Scale className="h-3 w-3" />
              Weighted Rubric (Not an Employer ATS)
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="space-y-3">
            <Textarea
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste the full job description here (role title, required skills, preferred qualifications, education, responsibilities)..."
              className="min-h-[140px]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#526484]">
                Rubric Weights: Required Skills (45%) • Project Relevance (20%)
                • Preferred Skills (15%) • Experience (10%) • Education (10%)
              </p>
              <Button
                type="button"
                onClick={handleRunJdMatch}
                disabled={isMatching}
              >
                {isMatching ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Matching JD...
                  </>
                ) : (
                  "Analyse Job Match"
                )}
              </Button>
            </div>

            {matchError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
              >
                {matchError}
              </div>
            )}
          </div>

          {jobMatch && (
            <div className="space-y-5 border-t border-[#DCE6F7] pt-5">
              {/* Disclaimer + Overall Score */}
              <div className="rounded-2xl border border-[#D4E3FF] bg-[#F8FBFF] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-[#081B3A]">
                        {jobMatch.jobTitle}
                      </h4>
                      <Badge variant="outline">
                        {jobMatch.analysisEngine === "gemini-ai"
                          ? "Gemini AI"
                          : "Weighted Rubric"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs font-medium text-amber-800">
                      {jobMatch.disclaimer}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#071736] px-4 py-2 text-center text-white">
                    <span className="block text-[10px] uppercase tracking-wider text-slate-300">
                      Rubric Alignment
                    </span>
                    <span className="text-2xl font-extrabold text-[#60A5FA]">
                      {jobMatch.overallMatchScore}%
                    </span>
                  </div>
                </div>

                {/* Rubric Breakdown */}
                <div className="grid gap-2.5 sm:grid-cols-5">
                  {jobMatch.rubricBreakdown.map((item) => (
                    <div
                      key={item.criterion}
                      className="rounded-xl border border-[#DCE6F7] bg-white p-3"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#081B3A]">
                        <span>{item.weight}%</span>
                        <span className="text-[#1463FF]">{item.score}/100</span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[#081B3A]">
                        {item.criterion}
                      </p>
                      <Progress value={item.score} className="mt-2 h-1.5" />
                      <p className="mt-1.5 text-[11px] text-[#526484]">
                        {item.notes}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Matching / Partial / Missing */}
              <div className="grid gap-4 lg:grid-cols-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      Matching ({jobMatch.matchingRequirements.length})
                    </span>
                  </div>
                  {jobMatch.matchingRequirements.length === 0 ? (
                    <p className="text-xs text-[#526484]">
                      No strongly evidenced matches found yet.
                    </p>
                  ) : (
                    jobMatch.matchingRequirements.map((m, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-white border border-emerald-200 p-2.5 text-xs"
                      >
                        <p className="font-bold text-[#081B3A]">
                          {m.requirement}
                        </p>
                        <p className="mt-0.5 text-[#526484]">{m.evidence}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-amber-800">
                    <AlertCircle className="h-4 w-4" />
                    <span>
                      Partially Matching (
                      {jobMatch.partiallyMatchingRequirements.length})
                    </span>
                  </div>
                  {jobMatch.partiallyMatchingRequirements.length === 0 ? (
                    <p className="text-xs text-[#526484]">
                      No partial skill gaps flagged.
                    </p>
                  ) : (
                    jobMatch.partiallyMatchingRequirements.map((p, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-white border border-amber-200 p-2.5 text-xs"
                      >
                        <p className="font-bold text-[#081B3A]">
                          {p.requirement}
                        </p>
                        <p className="mt-0.5 text-[#526484]">{p.gapNote}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-rose-800">
                    <XCircle className="h-4 w-4" />
                    <span>Missing ({jobMatch.missingRequirements.length})</span>
                  </div>
                  {jobMatch.missingRequirements.length === 0 ? (
                    <p className="text-xs text-emerald-700 font-medium">
                      No missing JD requirements detected!
                    </p>
                  ) : (
                    jobMatch.missingRequirements.map((m, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-white border border-rose-200 p-2.5 text-xs flex items-center justify-between gap-2"
                      >
                        <span className="font-bold text-[#081B3A]">
                          {m.requirement}
                        </span>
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
                </div>
              </div>

              {/* Relevant Projects & JD Recommendations */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[#DCE6F7] bg-white p-4 space-y-2">
                  <h5 className="text-xs font-bold uppercase tracking-wide text-[#526484]">
                    Supporting Project Evidence
                  </h5>
                  {jobMatch.relevantProjects.length === 0 ? (
                    <p className="text-xs text-[#526484]">
                      No directly overlapping projects found for this JD.
                    </p>
                  ) : (
                    jobMatch.relevantProjects.map((rp, idx) => (
                      <div key={idx} className="text-xs">
                        <p className="font-bold text-[#081B3A]">
                          {rp.projectTitle}
                        </p>
                        <p className="text-[#526484]">{rp.relevanceReason}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="rounded-xl border border-[#DCE6F7] bg-white p-4 space-y-2">
                  <h5 className="text-xs font-bold uppercase tracking-wide text-[#526484]">
                    JD Alignment Recommendations
                  </h5>
                  <ul className="space-y-1.5 text-xs text-[#081B3A]">
                    {jobMatch.recommendations.map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#1463FF] font-bold">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
