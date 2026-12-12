"use client";

import React, { useState } from "react";
import { FileSearch, RotateCcw } from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { ResumeStepper } from "@/components/resume/ResumeStepper";
import { ResumeUploadStep } from "@/components/resume/ResumeUploadStep";
import { ExtractedInfoStep } from "@/components/resume/ExtractedInfoStep";
import { SkillIntelligenceStep } from "@/components/resume/SkillIntelligenceStep";
import { IntelligenceReportAndJdStep } from "@/components/resume/IntelligenceReportAndJdStep";
import { ProfileSyncStep } from "@/components/resume/ProfileSyncStep";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { JobMatchResult, ResumeAnalysisReport } from "@/types";

export default function ResumeIntelligencePage() {
  const { resumeReport, jobMatch, saveResumeReport, saveJobMatch } =
    useStudent();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(
    resumeReport ? 4 : 1
  );

  const handleAnalysisComplete = (report: ResumeAnalysisReport) => {
    saveResumeReport(report);
    saveJobMatch(null);
    setStep(2);
  };

  const handleUpdateReport = (updated: ResumeAnalysisReport) => {
    saveResumeReport(updated);
  };

  const handleJobMatchComplete = (match: JobMatchResult) => {
    saveJobMatch(match);
  };

  const handleClearSaved = () => {
    saveResumeReport(null);
    saveJobMatch(null);
    setStep(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1463FF] text-white">
              <FileSearch className="h-4 w-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#081B3A]">
              Krypton AI Resume Intelligence
            </h2>
            <Badge variant="default">Milestone 2</Badge>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#526484]">
            Upload your PDF or DOCX resume for evidence-calibrated skill
            extraction, intelligence reporting, and job-description matching.
          </p>
        </div>

        {resumeReport && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClearSaved}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Upload New Resume
          </Button>
        )}
      </div>

      <ResumeStepper
        currentStep={step}
        hasReport={Boolean(resumeReport)}
        onSelectStep={setStep}
      />

      {step === 1 && (
        <ResumeUploadStep
          existingReport={resumeReport}
          onAnalysisComplete={handleAnalysisComplete}
          onContinueExisting={() => setStep(4)}
        />
      )}

      {step === 2 && resumeReport && (
        <ExtractedInfoStep
          report={resumeReport}
          onUpdateReport={handleUpdateReport}
          onNext={() => setStep(3)}
        />
      )}

      {step === 3 && resumeReport && (
        <SkillIntelligenceStep
          report={resumeReport}
          onUpdateReport={handleUpdateReport}
          onNext={() => setStep(4)}
        />
      )}

      {step === 4 && resumeReport && (
        <IntelligenceReportAndJdStep
          report={resumeReport}
          jobMatch={jobMatch}
          onJobMatchComplete={handleJobMatchComplete}
          onNext={() => setStep(5)}
        />
      )}

      {step === 5 && resumeReport && (
        <ProfileSyncStep report={resumeReport} />
      )}
    </div>
  );
}
