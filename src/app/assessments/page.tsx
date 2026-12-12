"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { LearningStudioShell } from "@/components/learning/LearningStudioShell";

function AssessmentsContent() {
  const params = useSearchParams();
  const topic = params.get("topic") ?? undefined;
  const dayRaw = params.get("day");
  const dayNum = dayRaw ? Number(dayRaw) : undefined;

  return (
    <LearningStudioShell
      defaultTab="assessments"
      initialTopic={topic}
      initialDayNumber={
        dayNum && Number.isInteger(dayNum) ? dayNum : undefined
      }
    />
  );
}

export default function AssessmentsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#526484]">Loading Assessments...</div>}>
      <AssessmentsContent />
    </Suspense>
  );
}
