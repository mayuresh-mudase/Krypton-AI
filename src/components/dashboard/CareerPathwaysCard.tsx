"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, Cpu, Code2 } from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { recommendCareersForStudent } from "@/lib/career-engine";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function CareerPathwaysCard() {
  const {
    profile,
    resumeReport,
    recommendationWeights,
    selectedTargetCareer,
  } = useStudent();

  const recommendations = useMemo(
    () =>
      recommendCareersForStudent({
        profile,
        resumeReport,
        trackFilter: profile.careerPreference,
        weights: recommendationWeights,
      }).slice(0, 4),
    [profile, resumeReport, recommendationWeights]
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Recommended Career Pathways</CardTitle>
            <CardDescription>
              Calculated from your profile, skills, projects, and{" "}
              {profile.careerPreference} preference
            </CardDescription>
          </div>
          <Link href="/career-explorer">
            <Button variant="outline" size="sm">
              <Compass className="h-3.5 w-3.5 text-[#1463FF]" />
              Career Explorer
            </Button>
          </Link>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid gap-4 md:grid-cols-2">
          {recommendations.map((rec) => {
            const isTarget = selectedTargetCareer?.careerId === rec.career.id;

            return (
              <div
                key={rec.career.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#DCE6F7] bg-[#FAFCFF] p-4 transition-all hover:border-[#9CC0FF] hover:bg-white"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#1463FF]">
                        {rec.career.track === "hardware" ? (
                          <Cpu className="h-4 w-4" />
                        ) : (
                          <Code2 className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[#081B3A]">
                          {rec.career.title}
                        </h4>
                        <span className="text-[11px] font-medium text-[#526484]">
                          {rec.career.category}
                        </span>
                      </div>
                    </div>
                    <Badge variant={isTarget ? "success" : "default"}>
                      {rec.matchScore}% Match
                    </Badge>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-[#526484] line-clamp-2">
                    {rec.career.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {rec.career.requiredTools.slice(0, 4).map((tool) => (
                      <span
                        key={tool}
                        className="rounded-md bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-medium text-[#1463FF]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-3.5 flex items-center justify-between border-t border-[#E6EEFC] pt-3 text-xs">
                  <span className="text-[#526484]">
                    {rec.matchingSkills.length} verified •{" "}
                    {rec.missingSkills.length} missing
                  </span>
                  <Link
                    href={`/career-explorer/${rec.career.id}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#1463FF] hover:underline"
                  >
                    {isTarget ? (
                      <>
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        Target Role
                      </>
                    ) : (
                      "Inspect Role"
                    )}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
