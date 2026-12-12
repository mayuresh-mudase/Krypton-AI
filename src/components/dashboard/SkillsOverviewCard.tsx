"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Cpu, Code2 } from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { filterSkillsByPreference } from "@/lib/career-logic";
import { ProficiencyMeter } from "@/components/shared/ProficiencyMeter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function SkillsOverviewCard() {
  const { profile } = useStudent();
  const filteredSkills = filterSkillsByPreference(
    profile.skills,
    profile.careerPreference
  );

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle>Technical Skills Overview</CardTitle>
            <CardDescription>
              Evidence-based 4-tier proficiency scale
            </CardDescription>
          </div>
          <Link href="/profile">
            <Button variant="ghost" size="sm" className="text-[#1463FF]">
              Edit Skills
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        {filteredSkills.slice(0, 6).map((skill) => (
          <div
            key={skill.id}
            className="flex flex-col gap-2 rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {skill.category === "hardware" ? (
                  <Cpu className="h-3.5 w-3.5 shrink-0 text-[#1463FF]" />
                ) : (
                  <Code2 className="h-3.5 w-3.5 shrink-0 text-[#1463FF]" />
                )}
                <span className="text-sm font-semibold text-[#081B3A] truncate">
                  {skill.name}
                </span>
                <Badge variant="outline" className="text-[10px] capitalize">
                  {skill.category}
                </Badge>
              </div>
              {skill.evidence && (
                <p className="mt-0.5 text-xs text-[#526484] truncate">
                  {skill.evidence}
                </p>
              )}
            </div>

            <div className="shrink-0">
              <ProficiencyMeter level={skill.level} compact />
            </div>
          </div>
        ))}

        {filteredSkills.length === 0 && (
          <p className="rounded-xl border border-dashed border-[#DCE6F7] p-6 text-center text-sm text-[#526484]">
            No skills added for this track yet. Add skills in My Profile.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
