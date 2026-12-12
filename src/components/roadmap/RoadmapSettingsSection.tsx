"use client";

import React, { useState } from "react";
import { Loader2, RefreshCw, Settings2, Sparkles } from "lucide-react";
import { OCCUPATIONAL_PROFILES } from "@/data/occupationalDatabase";
import { DEFAULT_ROADMAP_SETTINGS } from "@/lib/roadmap-engine";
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
import type {
  LearningPreferenceStyle,
  PersonalizedRoadmap,
  RoadmapSettings,
} from "@/types";

interface RoadmapSettingsSectionProps {
  activeCareerId: string;
  existingRoadmap: PersonalizedRoadmap | null;
  isGenerating: boolean;
  onGenerateRoadmap: (params: {
    careerId: string;
    settings: RoadmapSettings;
  }) => void;
  onSaveSettingsOnly?: (settings: Partial<RoadmapSettings>) => void;
}

export function RoadmapSettingsSection({
  activeCareerId,
  existingRoadmap,
  isGenerating,
  onGenerateRoadmap,
  onSaveSettingsOnly,
}: RoadmapSettingsSectionProps) {
  const [careerId, setCareerId] = useState(
    existingRoadmap?.careerId ?? activeCareerId
  );
  const [dailyStudyMinutes, setDailyStudyMinutes] = useState(
    existingRoadmap?.settings.dailyStudyMinutes ??
      DEFAULT_ROADMAP_SETTINGS.dailyStudyMinutes
  );
  const [startDate, setStartDate] = useState(
    existingRoadmap?.settings.startDate ?? DEFAULT_ROADMAP_SETTINGS.startDate
  );
  const [learningPreference, setLearningPreference] =
    useState<LearningPreferenceStyle>(
      existingRoadmap?.settings.learningPreference ??
        DEFAULT_ROADMAP_SETTINGS.learningPreference
    );
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSavePrefs = () => {
    if (onSaveSettingsOnly && existingRoadmap) {
      onSaveSettingsOnly({
        dailyStudyMinutes,
        startDate,
        learningPreference,
      });
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-[#1463FF]" />
            <div>
              <CardTitle>Roadmap Settings &amp; Generator</CardTitle>
              <CardDescription>
                Configure your target career, daily study capacity, start date,
                and learning style.
              </CardDescription>
            </div>
          </div>
          {savedBanner && <Badge variant="success">Settings Updated</Badge>}
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
              Selected Career
            </label>
            <select
              value={careerId}
              onChange={(e) => setCareerId(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm text-[#081B3A]"
            >
              {OCCUPATIONAL_PROFILES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.track === "hardware" ? "HW" : "SW"})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
              Daily Study Time (minutes)
            </label>
            <Input
              type="number"
              min={30}
              max={240}
              step={15}
              value={dailyStudyMinutes}
              onChange={(e) =>
                setDailyStudyMinutes(
                  Math.min(240, Math.max(30, Number(e.target.value) || 60))
                )
              }
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
              Roadmap Start Date
            </label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
              Learning Preference
            </label>
            <select
              value={learningPreference}
              onChange={(e) =>
                setLearningPreference(
                  e.target.value as LearningPreferenceStyle
                )
              }
              className="flex h-10 w-full rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm text-[#081B3A]"
            >
              <option value="balanced">Balanced (40% Docs / 60% Build)</option>
              <option value="hands_on_first">
                Hands-On First (Exercise Led)
              </option>
              <option value="concept_first">
                Concept First (Theory &amp; Docs Led)
              </option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF4FF] pt-4">
          <p className="text-xs text-[#526484]">
            {existingRoadmap
              ? "Updating settings preserves completed days. Regenerating builds a fresh 60-day schedule for the selected career."
              : "Generates a personalized 60-day, 6-stage roadmap from your profile skills, resume, and career gaps."}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {existingRoadmap && onSaveSettingsOnly && (
              <Button
                type="button"
                variant="outline"
                onClick={handleSavePrefs}
              >
                Save Study Preferences
              </Button>
            )}

            <Button
              type="button"
              disabled={isGenerating}
              onClick={() =>
                onGenerateRoadmap({
                  careerId,
                  settings: {
                    dailyStudyMinutes,
                    startDate,
                    learningPreference,
                  },
                })
              }
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating 60 Days...
                </>
              ) : existingRoadmap ? (
                <>
                  <RefreshCw className="h-4 w-4" />
                  Regenerate 60-Day Roadmap
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Personalized Roadmap
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
