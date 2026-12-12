import React, { Suspense } from "react";
import { LearningStudioShell } from "@/components/learning/LearningStudioShell";

export default function ResourcesPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#526484]">Loading Learning Studio...</div>}>
      <LearningStudioShell defaultTab="resources" />
    </Suspense>
  );
}
