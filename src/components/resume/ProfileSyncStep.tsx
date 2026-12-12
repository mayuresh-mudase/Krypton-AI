"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { ProfileApprovalOptions } from "@/context/StudentContext";
import { useStudent } from "@/context/StudentContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ResumeAnalysisReport } from "@/types";

interface ProfileSyncStepProps {
  report: ResumeAnalysisReport;
}

export function ProfileSyncStep({ report }: ProfileSyncStepProps) {
  const { profile, applyResumeToProfile } = useStudent();
  const [options, setOptions] = useState<ProfileApprovalOptions>({
    applyContact: true,
    applyEducation: report.education.length > 0,
    applySkills: report.skills.length > 0,
    applyProjects: report.projects.length > 0,
    applyExperience:
      report.experiences.length > 0 ||
      report.certifications.length > 0 ||
      report.achievements.length > 0,
    preserveManualItems: true,
  });
  const [saved, setSaved] = useState(false);

  const toggle = (key: keyof ProfileApprovalOptions) => {
    setSaved(false);
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleApproveAndSave = () => {
    applyResumeToProfile(report, options);
    setSaved(true);
  };

  const approvalRows: {
    key: keyof ProfileApprovalOptions;
    title: string;
    currentSummary: string;
    extractedSummary: string;
  }[] = [
    {
      key: "applyContact",
      title: "Identity & Contact Details",
      currentSummary: `${profile.fullName} (${profile.email})`,
      extractedSummary: `${report.contact.fullName || "Not detected"} (${
        report.contact.email || "No email"
      })`,
    },
    {
      key: "applyEducation",
      title: "Education Credentials",
      currentSummary: `${profile.degree} ${profile.branch} • ${profile.university}`,
      extractedSummary:
        report.education.length > 0
          ? `${report.education[0].degree} ${report.education[0].branch} • ${report.education[0].institution}`
          : "No education section detected",
    },
    {
      key: "applySkills",
      title: "Technical & Soft Skills",
      currentSummary: `${profile.skills.length} existing skill(s) in profile`,
      extractedSummary: `${report.skills.length} calibrated skill(s) extracted`,
    },
    {
      key: "applyProjects",
      title: "Projects",
      currentSummary: `${profile.projects.length} existing project(s) in profile`,
      extractedSummary: `${report.projects.length} project(s) extracted`,
    },
    {
      key: "applyExperience",
      title: "Experience, Certifications & Achievements",
      currentSummary: `${profile.experiences?.length ?? 0} experience(s) stored`,
      extractedSummary: `${report.experiences.length} experience(s), ${report.certifications.length} certification(s)`,
    },
  ];

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Step 5: Review &amp; Approve Profile Integration</CardTitle>
              <CardDescription>
                Select which extracted sections should update your Krypton AI
                student profile. Nothing overwrites your profile without
                approval.
              </CardDescription>
            </div>
            <Badge variant="default">
              <UserCheck className="h-3.5 w-3.5" />
              Selective Sync
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-3">
            {approvalRows.map((row) => {
              const checked = options[row.key];
              return (
                <button
                  key={row.key}
                  type="button"
                  onClick={() => toggle(row.key)}
                  className={cn(
                    "w-full text-left flex items-start gap-3 rounded-xl border p-4 transition-all cursor-pointer",
                    checked
                      ? "border-[#1463FF] bg-[#EEF4FF]/60"
                      : "border-[#DCE6F7] bg-white hover:border-[#9CC0FF]"
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                      checked
                        ? "border-[#1463FF] bg-[#1463FF] text-white"
                        : "border-[#CBD9F2] bg-white text-transparent"
                    )}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>

                  <div className="grid flex-1 gap-2 sm:grid-cols-2">
                    <div>
                      <p className="text-sm font-bold text-[#081B3A]">
                        {row.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#526484]">
                        <strong>Current:</strong> {row.currentSummary}
                      </p>
                    </div>
                    <div className="sm:border-l sm:border-[#DCE6F7] sm:pl-4">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#1463FF]">
                        From Resume
                      </p>
                      <p className="mt-0.5 text-xs text-[#081B3A]">
                        {row.extractedSummary}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => toggle("preserveManualItems")}
            className="w-full text-left flex items-start gap-3 rounded-xl border border-[#D4E3FF] bg-[#F8FBFF] p-3.5 cursor-pointer"
          >
            <span
              className={cn(
                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                options.preserveManualItems
                  ? "border-[#1463FF] bg-[#1463FF] text-white"
                  : "border-[#CBD9F2] bg-white text-transparent"
              )}
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <div className="text-xs text-[#081B3A]">
              <div className="flex items-center gap-1.5 font-bold">
                <ShieldCheck className="h-4 w-4 text-[#1463FF]" />
                <span>Preserve manually entered skills &amp; projects</span>
              </div>
              <p className="mt-0.5 text-[#526484]">
                When enabled, any custom skills or projects you manually added
                in My Profile remain intact alongside newly extracted resume
                entries.
              </p>
            </div>
          </button>

          {saved && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                <span>
                  Approved resume intelligence has been saved to your Student
                  Profile and persists across browser refreshes.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link href="/profile">
                  <Button variant="outline" size="sm">
                    View My Profile
                  </Button>
                </Link>
                <Link href="/">
                  <Button size="sm">
                    Go to Dashboard
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <Button type="button" size="lg" onClick={handleApproveAndSave}>
              Approve &amp; Save to Student Profile
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
