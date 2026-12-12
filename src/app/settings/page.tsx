"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Database,
  Download,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { CareerPreferenceSelector } from "@/components/profile/CareerPreferenceSelector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useStudent } from "@/context/StudentContext";
import { NAVIGATION_ITEMS } from "@/data/navigation";

interface HealthPayload {
  status: string;
  milestone: string;
  integrations: {
    gemini: { configured: boolean; provider: string };
    supabase: {
      configured: boolean;
      urlPresent: boolean;
      anonKeyPresent: boolean;
    };
  };
  timestamp: string;
}

export default function SettingsPage() {
  const {
    profile,
    resumeReport,
    jobMatch,
    selectedTargetCareer,
    roadmap,
    learningStudio,
    atsHistory,
    optimizedVersions,
    readinessHistory,
    interviewHistory,
    updateProfile,
    resetToDemo,
    startFreshProfile,
  } = useStudent();

  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmMode, setConfirmMode] = useState<"reset-demo" | "fresh" | null>(
    null
  );

  const loadHealth = async () => {
    setHealthLoading(true);
    setHealthError(null);
    try {
      const res = await fetch("/api/health");
      if (!res.ok) throw new Error("Health endpoint returned an error.");
      const data = (await res.json()) as HealthPayload;
      setHealth(data);
    } catch (err) {
      setHealthError(
        err instanceof Error ? err.message : "Unable to check backend status."
      );
    } finally {
      setHealthLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Failed"))))
      .then((data: HealthPayload) => {
        if (active) setHealth(data);
      })
      .catch(() => {
        if (active) setHealthError("Unable to reach /api/health diagnostics.");
      });
    return () => {
      active = false;
    };
  }, []);

  const handleWeeklyHoursChange = (hours: number) => {
    const clamped = Math.min(40, Math.max(4, hours));
    updateProfile({ weeklyStudyHours: clamped });
    setStatusMessage(`Weekly study cadence updated to ${clamped} hrs/week.`);
  };

  const handleExportBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      platform: "Krypton AI",
      profile,
      resumeReport,
      jobMatch,
      selectedTargetCareer,
      roadmap,
      learningStudio,
      atsHistory,
      optimizedVersions,
      readinessHistory,
      interviewHistory,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `krypton-ai-workspace-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage("Exported complete workspace JSON backup.");
  };

  const completedRoadmapDays =
    roadmap?.days.filter((d) => d.status === "completed").length ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-[#D4E3FF] bg-white">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1463FF] text-white">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl">
                    Workspace Settings & Diagnostics
                  </CardTitle>
                  <Badge variant="default">Milestone 8</Badge>
                </div>
                <CardDescription>
                  Manage career preferences, study cadence, server integration
                  status, JSON backups, and demo/clean profile state.
                </CardDescription>
              </div>
            </div>
            <Badge variant={profile.isDemo ? "warning" : "success"}>
              {profile.isDemo ? "Demo Student Active" : "Custom Student Profile"}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {statusMessage && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            {statusMessage}
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Career Preference & Study Cadence */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CareerPreferenceSelector />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                Study Cadence & Profile Mode
              </CardTitle>
              <CardDescription>
                Calibrates weekly workload recommendations across the 60-Day
                Roadmap and Dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#081B3A]">
                  <label htmlFor="weekly-study-hours">
                    Weekly Study Commitment
                  </label>
                  <span className="text-[#1463FF]">
                    {profile.weeklyStudyHours} hrs / week
                  </span>
                </div>
                <input
                  id="weekly-study-hours"
                  type="range"
                  min={4}
                  max={40}
                  step={1}
                  value={profile.weeklyStudyHours}
                  onChange={(e) =>
                    handleWeeklyHoursChange(Number(e.target.value))
                  }
                  className="mt-2 w-full accent-[#1463FF]"
                />
                <div className="mt-1 flex justify-between text-[11px] text-[#526484]">
                  <span>4 hrs (Light)</span>
                  <span>20 hrs (Standard)</span>
                  <span>40 hrs (Intensive)</span>
                </div>
              </div>

              <div className="rounded-xl border border-[#DCE6F7] bg-[#F8FBFF] p-3.5 text-xs space-y-1.5">
                <p className="font-bold text-[#081B3A]">
                  Active Student Summary
                </p>
                <p className="text-[#526484]">
                  Name:{" "}
                  <strong className="text-[#081B3A]">
                    {profile.fullName.trim() || "Not provided yet"}
                  </strong>
                </p>
                <p className="text-[#526484]">
                  Target Career:{" "}
                  <strong className="text-[#081B3A]">
                    {selectedTargetCareer?.careerTitle ??
                      "Auto-ranked from profile"}
                  </strong>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Backend & Security Diagnostics */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#1463FF]" />
                  <CardTitle className="text-base">
                    AI & Backend Diagnostics
                  </CardTitle>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={loadHealth}
                  disabled={healthLoading}
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${healthLoading ? "animate-spin" : ""}`}
                  />
                  Refresh
                </Button>
              </div>
              <CardDescription>
                Live server-side check via{" "}
                <code className="text-xs">/api/health</code>. API secrets stay
                strictly on the server.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {healthError && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800">
                  {healthError}
                </p>
              )}
              {health && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] px-3 py-2">
                    <span className="flex items-center gap-2 font-medium text-[#081B3A]">
                      <Sparkles className="h-3.5 w-3.5 text-[#1463FF]" />
                      Gemini AI Engine
                    </span>
                    <Badge
                      variant={
                        health.integrations.gemini.configured
                          ? "success"
                          : "warning"
                      }
                    >
                      {health.integrations.gemini.configured
                        ? "Server Key Active"
                        : "Deterministic Fallback"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] px-3 py-2">
                    <span className="flex items-center gap-2 font-medium text-[#081B3A]">
                      <Database className="h-3.5 w-3.5 text-[#1463FF]" />
                      Supabase Config
                    </span>
                    <Badge
                      variant={
                        health.integrations.supabase.configured
                          ? "success"
                          : "outline"
                      }
                    >
                      {health.integrations.supabase.configured
                        ? "Configured"
                        : "Browser Storage Mode"}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-[#526484]">
                    Server status: <strong>{health.status}</strong> •{" "}
                    {health.milestone}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Stored Workspace State & Data Management */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Workspace Persistence & Data Controls
          </CardTitle>
          <CardDescription>
            All progress below is stored locally in this browser
            (independent per browser, no cross-device sync).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3">
              <p className="text-[#526484]">Skills & Projects</p>
              <p className="mt-1 text-base font-extrabold text-[#081B3A]">
                {profile.skills.length} skills • {profile.projects.length}{" "}
                projects
              </p>
            </div>
            <div className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3">
              <p className="text-[#526484]">Resume & ATS</p>
              <p className="mt-1 text-base font-extrabold text-[#081B3A]">
                {resumeReport ? "Parsed" : "None"} • {atsHistory.length} ATS
                check(s)
              </p>
            </div>
            <div className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3">
              <p className="text-[#526484]">60-Day Roadmap & Studio</p>
              <p className="mt-1 text-base font-extrabold text-[#081B3A]">
                {roadmap ? `${completedRoadmapDays}/60 days` : "No roadmap"} •{" "}
                {learningStudio.assessmentHistory.length} quiz(zes)
              </p>
            </div>
            <div className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3">
              <p className="text-[#526484]">Readiness & Versions</p>
              <p className="mt-1 text-base font-extrabold text-[#081B3A]">
                {readinessHistory.length} snapshot(s) •{" "}
                {interviewHistory.length} interview(s)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button type="button" variant="outline" onClick={handleExportBackup}>
              <Download className="h-4 w-4" />
              Export Workspace JSON
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setConfirmMode("reset-demo")}
            >
              <RotateCcw className="h-4 w-4" />
              Reset Demo Workspace
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmMode("fresh")}
              className="border-rose-200 text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
              Start Clean Student Profile
            </Button>
          </div>

          {confirmMode && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs space-y-2.5">
              <p className="font-bold text-amber-950">
                {confirmMode === "reset-demo"
                  ? "Confirm restoring fictional Demo Student data? This will overwrite your current edits, resume report, roadmap, and history."
                  : "Confirm clearing all demo/saved records to start an empty student profile from scratch?"}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    if (confirmMode === "reset-demo") {
                      resetToDemo();
                      setStatusMessage(
                        "Restored fictional Demo Student workspace."
                      );
                    } else {
                      startFreshProfile();
                      setStatusMessage(
                        "Cleared workspace to a clean blank student profile."
                      );
                    }
                    setConfirmMode(null);
                  }}
                >
                  Confirm
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmMode(null)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Complete Module Quick Index */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Platform Modules (All 11 Sections Live)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {NAVIGATION_ITEMS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="flex items-center justify-between rounded-xl border border-[#DCE6F7] bg-white px-3.5 py-2.5 hover:border-[#1463FF] hover:bg-[#F8FBFF] transition-colors"
              >
                <span className="font-semibold text-[#081B3A]">
                  {item.label}
                </span>
                <Badge variant="success">{item.milestone}</Badge>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
