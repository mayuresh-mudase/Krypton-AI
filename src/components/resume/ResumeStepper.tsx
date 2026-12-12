"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepDefinition {
  step: 1 | 2 | 3 | 4 | 5;
  label: string;
  shortLabel: string;
}

export const RESUME_STEPS: StepDefinition[] = [
  { step: 1, label: "Upload Resume", shortLabel: "Upload" },
  { step: 2, label: "Extract Information", shortLabel: "Extract" },
  { step: 3, label: "Analyse Skills", shortLabel: "Skills" },
  { step: 4, label: "Intelligence Report & JD", shortLabel: "Report & JD" },
  { step: 5, label: "Save to Profile", shortLabel: "Save" },
];

interface ResumeStepperProps {
  currentStep: 1 | 2 | 3 | 4 | 5;
  hasReport: boolean;
  onSelectStep: (step: 1 | 2 | 3 | 4 | 5) => void;
}

export function ResumeStepper({
  currentStep,
  hasReport,
  onSelectStep,
}: ResumeStepperProps) {
  return (
    <div className="rounded-2xl border border-[#DCE6F7] bg-white p-3.5 sm:p-4 shadow-[0_8px_24px_-12px_rgba(8,27,58,0.08)]">
      <div className="grid grid-cols-5 gap-2">
        {RESUME_STEPS.map((item) => {
          const isCurrent = currentStep === item.step;
          const isCompleted = hasReport && item.step < currentStep;
          const isClickable = item.step === 1 || hasReport;

          return (
            <button
              key={item.step}
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onSelectStep(item.step)}
              className={cn(
                "flex flex-col items-center sm:flex-row sm:justify-center gap-1.5 sm:gap-2.5 rounded-xl px-2 py-2.5 text-center transition-all",
                isClickable ? "cursor-pointer" : "cursor-not-allowed opacity-50",
                isCurrent
                  ? "bg-[#1463FF] text-white shadow-sm"
                  : isCompleted
                  ? "bg-[#EEF4FF] text-[#1463FF] hover:bg-[#E0ECFF]"
                  : "bg-[#F8FBFF] text-[#526484] hover:bg-[#EEF4FF]/60"
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  isCurrent
                    ? "bg-white text-[#1463FF]"
                    : isCompleted
                    ? "bg-[#1463FF] text-white"
                    : "bg-[#DCE6F7] text-[#081B3A]"
                )}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" /> : item.step}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold leading-tight">
                <span className="hidden md:inline">{item.label}</span>
                <span className="md:hidden">{item.shortLabel}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
