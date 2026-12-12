import React from "react";
import { PROFICIENCY_META } from "@/lib/career-logic";
import { cn } from "@/lib/utils";
import type { ProficiencyLevel } from "@/types";

interface ProficiencyMeterProps {
  level: ProficiencyLevel;
  showLabel?: boolean;
  compact?: boolean;
}

export function ProficiencyMeter({
  level,
  showLabel = true,
  compact = false,
}: ProficiencyMeterProps) {
  const meta = PROFICIENCY_META[level];

  return (
    <div className="flex items-center gap-2.5">
      <div
        className="flex items-center gap-1"
        aria-label={`Skill level ${level} of 4: ${meta.label}`}
        title={`${meta.label} — ${meta.description}`}
      >
        {([1, 2, 3, 4] as const).map((step) => (
          <span
            key={step}
            className={cn(
              "rounded-[4px] transition-colors",
              compact ? "h-2.5 w-2.5" : "h-3 w-3",
              step <= level ? "bg-[#1463FF]" : "bg-[#DDE8FA]"
            )}
          />
        ))}
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-[#526484]">
          {compact ? meta.shortLabel : meta.label}
        </span>
      )}
    </div>
  );
}
