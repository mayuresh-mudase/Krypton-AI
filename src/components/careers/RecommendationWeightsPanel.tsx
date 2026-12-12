"use client";

import React from "react";
import { BookmarkPlus, RotateCcw, SlidersHorizontal } from "lucide-react";
import { DEFAULT_RECOMMENDATION_WEIGHTS } from "@/lib/career-engine";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { RecommendationWeights } from "@/types";

interface RecommendationWeightsPanelProps {
  weights: RecommendationWeights;
  onChangeWeights: (weights: RecommendationWeights) => void;
  onSaveSnapshot: () => void;
}

const WEIGHT_FIELDS: {
  key: keyof RecommendationWeights;
  label: string;
}[] = [
  { key: "technicalSkills", label: "Technical Skill Alignment" },
  { key: "projectEvidence", label: "Practical Project Evidence" },
  { key: "educationAlignment", label: "Education Alignment" },
  { key: "careerInterests", label: "Career Interests" },
  { key: "certificationsAndExperience", label: "Certifications & Experience" },
];

export function RecommendationWeightsPanel({
  weights,
  onChangeWeights,
  onSaveSnapshot,
}: RecommendationWeightsPanelProps) {
  const totalWeight =
    weights.technicalSkills +
    weights.projectEvidence +
    weights.educationAlignment +
    weights.careerInterests +
    weights.certificationsAndExperience;

  return (
    <Card className="border-[#D4E3FF] bg-[#F8FBFF]">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#1463FF]" />
            <div>
              <CardTitle className="text-sm sm:text-base">
                Configurable Scoring Weights
              </CardTitle>
              <CardDescription className="text-xs">
                Adjust how each dimension contributes to your transparent
                alignment score (automatically normalized).
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={totalWeight === 100 ? "success" : "outline"}>
              Sum: {totalWeight}%
            </Badge>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onChangeWeights(DEFAULT_RECOMMENDATION_WEIGHTS)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Default
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onSaveSnapshot}
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save Snapshot
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {WEIGHT_FIELDS.map((field) => (
          <div
            key={field.key}
            className="rounded-xl border border-[#DCE6F7] bg-white p-3"
          >
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[#081B3A] truncate pr-2">
                {field.label}
              </span>
              <span className="text-[#1463FF] font-bold">
                {weights[field.key]}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={70}
              step={5}
              value={weights[field.key]}
              onChange={(e) =>
                onChangeWeights({
                  ...weights,
                  [field.key]: Number(e.target.value),
                })
              }
              aria-label={field.label}
              className="mt-2 w-full accent-[#1463FF] cursor-pointer"
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
