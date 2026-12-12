"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { PROFICIENCY_META } from "@/lib/career-logic";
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
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { ProficiencyLevel, SkillCategory, SkillItem } from "@/types";

export function SkillsManagerCard() {
  const { profile, updateProfile } = useStudent();
  const [name, setName] = useState("");
  const [category, setCategory] = useState<SkillCategory>("hardware");
  const [level, setLevel] = useState<ProficiencyLevel>(2);
  const [evidence, setEvidence] = useState("");

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newSkill: SkillItem = {
      id: `sk-${Date.now()}`,
      name: name.trim(),
      category,
      level,
      evidence: evidence.trim() || undefined,
    };

    updateProfile({
      skills: [newSkill, ...profile.skills],
    });
    setName("");
    setEvidence("");
  };

  const updateSkillLevel = (id: string, nextLevel: ProficiencyLevel) => {
    updateProfile({
      skills: profile.skills.map((s) =>
        s.id === id ? { ...s, level: nextLevel } : s
      ),
    });
  };

  const removeSkill = (id: string) => {
    updateProfile({
      skills: profile.skills.filter((s) => s.id !== id),
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Technical Skills & Evidence</CardTitle>
            <CardDescription>
              Rate your capabilities using Krypton AI&apos;s 4-tier
              evidence-based proficiency model.
            </CardDescription>
          </div>
          <Badge variant="outline">{profile.skills.length} total skills</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <form
          onSubmit={handleAddSkill}
          className="grid gap-3 rounded-2xl border border-[#D4E3FF] bg-[#F8FBFF] p-4 sm:grid-cols-12"
        >
          <div className="sm:col-span-4">
            <label className="mb-1 block text-xs font-semibold text-[#081B3A]">
              Skill Name
            </label>
            <Input
              placeholder="e.g., SystemVerilog, FastAPI"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#081B3A]">
              Track
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as SkillCategory)}
              className="flex h-10 w-full rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm text-[#081B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1463FF]/30"
            >
              <option value="hardware">Hardware</option>
              <option value="software">Software</option>
              <option value="core">Core</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-[#081B3A]">
              Proficiency Tier
            </label>
            <select
              value={level}
              onChange={(e) =>
                setLevel(Number(e.target.value) as ProficiencyLevel)
              }
              className="flex h-10 w-full rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm text-[#081B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1463FF]/30"
            >
              {([1, 2, 3, 4] as ProficiencyLevel[]).map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}/4 — {PROFICIENCY_META[lvl].shortLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3 flex items-end">
            <Button type="submit" className="w-full">
              <Plus className="h-4 w-4" />
              Add Skill
            </Button>
          </div>

          <div className="sm:col-span-12">
            <Input
              placeholder="Supporting project, coursework, or lab evidence (optional)"
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
            />
          </div>
        </form>

        <div className="space-y-2.5">
          {profile.skills.map((skill) => (
            <div
              key={skill.id}
              className="flex flex-col gap-3 rounded-xl border border-[#DCE6F7] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#081B3A]">
                    {skill.name}
                  </span>
                  <Badge variant="outline" className="capitalize text-[10px]">
                    {skill.category}
                  </Badge>
                </div>
                {skill.evidence && (
                  <p className="mt-0.5 text-xs text-[#526484]">
                    {skill.evidence}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <ProficiencyMeter level={skill.level} compact />

                <div className="inline-flex rounded-lg border border-[#DCE6F7] bg-[#F8FBFF] p-0.5">
                  {([1, 2, 3, 4] as ProficiencyLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => updateSkillLevel(skill.id, lvl)}
                      title={PROFICIENCY_META[lvl].label}
                      className={cn(
                        "h-6 w-6 rounded-md text-xs font-bold transition-colors cursor-pointer",
                        skill.level === lvl
                          ? "bg-[#1463FF] text-white"
                          : "text-[#526484] hover:text-[#081B3A]"
                      )}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeSkill(skill.id)}
                  aria-label={`Remove ${skill.name}`}
                  className="h-8 w-8 text-[#526484] hover:text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
