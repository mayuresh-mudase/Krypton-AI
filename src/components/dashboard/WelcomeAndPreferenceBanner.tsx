"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Code2,
  HardDrive,
  Layers,
  RotateCcw,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { calculateProfileCompletion } from "@/lib/career-logic";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { CareerPreference } from "@/types";

const PREFERENCE_OPTIONS: {
  value: CareerPreference;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: "hardware", label: "Hardware", icon: Cpu },
  { value: "software", label: "Software", icon: Code2 },
  { value: "both", label: "Both", icon: Layers },
];

export function WelcomeAndPreferenceBanner() {
  const { profile, setCareerPreference, resetToDemo } = useStudent();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const completion = calculateProfileCompletion(profile);
  const firstName = profile.fullName.split(" ")[0] || "Student";

  return (
    <div className="space-y-4">
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Welcome & Career Preference Hero */}
        <Card className="lg:col-span-8 overflow-hidden border-[#D4E3FF] bg-gradient-to-br from-white via-[#F9FBFF] to-[#EEF4FF]">
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={profile.isDemo ? "default" : "success"}>
                  <Sparkles className="h-3 w-3" />
                  {profile.isDemo
                    ? "Sample Demo Workspace (Fictional Data)"
                    : "Local Custom Workspace"}
                </Badge>
                <span className="text-xs font-medium text-[#526484]">
                  {profile.branch || "Engineering"} •{" "}
                  {profile.semester || "Active Track"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#1463FF]">
                  {profile.weeklyStudyHours} hrs/week study pace
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setConfirmReset((prev) => !prev);
                    setResetDone(false);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo Workspace
                </Button>
              </div>
            </div>

            {confirmReset && (
              <div className="mt-3 flex flex-col gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
                <span className="font-medium text-amber-950">
                  Restore the original fictional Demo Workspace (profile, sample
                  resume analysis, roadmap progress, and assessments)? Your
                  current local browser edits will be replaced.
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      resetToDemo();
                      setConfirmReset(false);
                      setResetDone(true);
                    }}
                  >
                    Confirm Reset
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {resetDone && (
              <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-900">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Original Demo Workspace restored in this browser.
                </span>
                <button
                  type="button"
                  onClick={() => setResetDone(false)}
                  className="text-emerald-700 hover:underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div className="mt-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#081B3A]">
                Welcome back,{" "}
                <span className="text-[#1463FF]">{firstName}</span>
              </h2>
              <p className="mt-1 text-sm text-[#526484]">
                Bridging the gap between student capabilities and industry
                expectations.
              </p>
              <p className="mt-2 text-xs sm:text-sm font-medium text-[#081B3A]/85">
                {profile.headline ||
                  "Edit sample data or upload your resume to personalize every module."}
              </p>
            </div>

          {/* Interactive Career Preference Switcher */}
          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-[#DCE6F7] bg-white/90 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#526484]">
                Active Career Preference
              </p>
              <p className="text-xs text-[#526484] mt-0.5">
                Switch tracks to dynamically filter skills, pathways, and gaps.
              </p>
            </div>
            <div
              role="group"
              aria-label="Career preference selection"
              className="inline-flex rounded-xl bg-[#EEF4FF] p-1 border border-[#D4E3FF]"
            >
              {PREFERENCE_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = profile.careerPreference === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setCareerPreference(option.value)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                      active
                        ? "bg-[#1463FF] text-white shadow-sm"
                        : "text-[#081B3A] hover:bg-white/70"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Completion Card */}
      <Card className="lg:col-span-4 flex flex-col justify-between bg-white">
        <CardContent className="p-5 sm:p-6 flex flex-col h-full justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#1463FF]">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#081B3A]">
                    Student Profile Completion
                  </h3>
                  <p className="text-xs text-[#526484]">
                    {completion.completedChecks} of {completion.totalChecks}{" "}
                    sections verified
                  </p>
                </div>
              </div>
              <span className="text-xl font-extrabold text-[#1463FF]">
                {completion.percentage}%
              </span>
            </div>

            <Progress value={completion.percentage} className="mt-4" />

            <div className="mt-4 space-y-1.5 text-xs text-[#526484]">
              <div className="flex items-center justify-between gap-2">
                <span>Resume Status</span>
                <span className="font-semibold text-[#081B3A] truncate max-w-[160px]">
                  {profile.isDemo
                    ? "Demo PDF Attached"
                    : profile.resumeFileName || "Analyzed"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Target Domains Selected</span>
                <span className="font-semibold text-[#081B3A]">
                  {profile.targetDomains.length} domains
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Verified Skills & Projects</span>
                <span className="font-semibold text-[#081B3A]">
                  {profile.skills.length} skills • {profile.projects.length}{" "}
                  projects
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#EEF4FF]">
            <Link href="/profile" className="block">
              <Button variant="secondary" className="w-full justify-between">
                <span>Update Profile & Preferences</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>

      <div className="flex items-center gap-2 rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] px-3.5 py-2 text-xs text-[#526484]">
        <HardDrive className="h-3.5 w-3.5 shrink-0 text-[#1463FF]" />
        <span>
          <strong className="text-[#081B3A]">Local Browser Workspace:</strong>{" "}
          Data in this workspace is stored independently in your browser
          (<code className="text-[11px]">localStorage</code>) and does not
          synchronize across devices.
        </span>
      </div>
    </div>
  );
}
