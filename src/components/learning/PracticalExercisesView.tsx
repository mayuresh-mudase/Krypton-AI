"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Code2,
  Cpu,
  Hammer,
  Info,
  Loader2,
  Send,
  Sparkles,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { PRACTICAL_EXERCISES } from "@/data/learningStudioData";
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
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { PracticalExerciseItem } from "@/types";

export function PracticalExercisesView() {
  const {
    profile,
    roadmap,
    selectedTargetCareer,
    learningStudio,
    submitPracticalExercise,
  } = useStudent();

  const [trackFilter, setTrackFilter] = useState<"all" | "hardware" | "software">(
    profile.careerPreference === "both" ? "all" : profile.careerPreference
  );
  const [aiExercise, setAiExercise] = useState<PracticalExerciseItem | null>(
    null
  );
  const [isGenerating, setIsGenerating] = useState(false);

  const roadmapExercises = useMemo<PracticalExerciseItem[]>(() => {
    if (!roadmap) return [];
    const nextDays = roadmap.days
      .filter((d) => d.status !== "completed")
      .slice(0, 3);
    return nextDays.map((d) => ({
      id: `ex-rm-day-${d.dayNumber}`,
      title: `Roadmap Day ${d.dayNumber}: ${d.practicalExercise.title}`,
      track: roadmap.track,
      domainTag: d.targetedCompetency,
      problemStatement: d.learningObjective,
      learningObjective: d.whyItMatters,
      difficulty:
        d.stageNumber <= 1
          ? "Beginner"
          : d.stageNumber <= 3
          ? "Intermediate"
          : "Advanced",
      requiredSkills: [d.targetedCompetency],
      instructions: [
        d.practicalExercise.instructions,
        `Produce deliverable: ${d.expectedDeliverable.description}`,
      ],
      expectedDeliverable: d.expectedDeliverable.description,
      evaluationCriteria: [
        "Addresses the core problem statement completely",
        "Includes reproducible output, test log, or measurement notes",
        "Explains edge cases or design trade-offs clearly",
      ],
      linkedRoadmapDay: d.dayNumber,
      origin: "roadmap_derived",
    }));
  }, [roadmap]);

  const exercises = useMemo(() => {
    const combined = [
      ...(aiExercise ? [aiExercise] : []),
      ...roadmapExercises,
      ...PRACTICAL_EXERCISES,
    ];
    if (trackFilter === "all") return combined;
    return combined.filter((e) => e.track === trackFilter);
  }, [aiExercise, roadmapExercises, trackFilter]);

  const [selectedId, setSelectedId] = useState<string>(
    exercises[0]?.id ?? PRACTICAL_EXERCISES[0].id
  );

  const activeExercise =
    exercises.find((e) => e.id === selectedId) ?? exercises[0];

  const existingSubmission = activeExercise
    ? learningStudio.exerciseSubmissions[activeExercise.id]
    : undefined;

  const [submissionText, setSubmissionText] = useState(
    existingSubmission?.submissionText ?? ""
  );
  const [artifactUrl, setArtifactUrl] = useState(
    existingSubmission?.artifactUrl ?? ""
  );
  const [checkedCriteria, setCheckedCriteria] = useState<number[]>([]);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSelectExercise = (ex: PracticalExerciseItem) => {
    setSelectedId(ex.id);
    const prev = learningStudio.exerciseSubmissions[ex.id];
    setSubmissionText(prev?.submissionText ?? "");
    setArtifactUrl(prev?.artifactUrl ?? "");
    setCheckedCriteria([]);
    setSavedNotice(false);
  };

  const handleGenerateExercise = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/learning/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "exercise",
          topic:
            selectedTargetCareer?.careerTitle ??
            roadmap?.careerTitle ??
            "Embedded Systems",
          difficulty: "Intermediate",
          careerTitle:
            selectedTargetCareer?.careerTitle ??
            roadmap?.careerTitle ??
            "Engineering Intern",
          track:
            trackFilter === "all"
              ? selectedTargetCareer?.track ?? "hardware"
              : trackFilter,
        }),
      });
      const data = (await res.json()) as { exercise?: PracticalExerciseItem };
      if (data.exercise) {
        setAiExercise(data.exercise);
        handleSelectExercise(data.exercise);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeExercise || !submissionText.trim()) return;

    submitPracticalExercise({
      exerciseId: activeExercise.id,
      exerciseTitle: activeExercise.title,
      track: activeExercise.track,
      submissionText: submissionText.trim(),
      artifactUrl: artifactUrl.trim() || undefined,
      submittedAt: new Date().toISOString(),
      linkedRoadmapDay: activeExercise.linkedRoadmapDay,
      rubricChecklistPassed: checkedCriteria.length,
      totalCriteria: activeExercise.evaluationCriteria.length,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Career-Specific Practical Exercises</CardTitle>
              <CardDescription>
                Hardware &amp; Software engineering challenges with deliverables
                and self-checked evaluation criteria.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-[#DCE6F7] bg-[#F8FBFF] p-1">
                {(["all", "hardware", "software"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTrackFilter(t)}
                    className={cn(
                      "rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-colors cursor-pointer",
                      trackFilter === t
                        ? "bg-[#1463FF] text-white"
                        : "text-[#526484] hover:text-[#081B3A]"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={isGenerating}
                onClick={handleGenerateExercise}
              >
                {isGenerating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                New Challenge
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="grid gap-5 lg:grid-cols-12">
          {/* Exercise List */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
            {exercises.map((ex) => {
              const isSelected = activeExercise?.id === ex.id;
              const isSubmitted = Boolean(
                learningStudio.exerciseSubmissions[ex.id]
              );

              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => handleSelectExercise(ex)}
                  className={cn(
                    "w-full text-left rounded-2xl border p-3.5 transition-all cursor-pointer",
                    isSelected
                      ? "border-[#1463FF] bg-[#EEF4FF]/80"
                      : isSubmitted
                      ? "border-emerald-200 bg-emerald-50/40"
                      : "border-[#DCE6F7] bg-white hover:border-[#9CC0FF]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {ex.track === "hardware" ? (
                        <Cpu className="h-3.5 w-3.5 text-[#1463FF]" />
                      ) : (
                        <Code2 className="h-3.5 w-3.5 text-[#1463FF]" />
                      )}
                      <Badge variant="outline">{ex.domainTag}</Badge>
                    </div>
                    {isSubmitted ? (
                      <Badge variant="success">Submitted</Badge>
                    ) : (
                      <Badge variant="default">{ex.difficulty}</Badge>
                    )}
                  </div>
                  <h4 className="mt-2 text-sm font-bold text-[#081B3A]">
                    {ex.title}
                  </h4>
                  <p className="mt-1 text-xs text-[#526484] line-clamp-2">
                    {ex.problemStatement}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Exercise Detail & Submission */}
          {activeExercise && (
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-2xl border border-[#BCD4FF] bg-[#FAFCFF] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="navy" className="capitalize">
                      {activeExercise.track} Track
                    </Badge>
                    <Badge variant="default">{activeExercise.difficulty}</Badge>
                    {activeExercise.linkedRoadmapDay && (
                      <Badge variant="success">
                        Linked to Day {activeExercise.linkedRoadmapDay}
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs font-medium text-[#526484] capitalize">
                    {activeExercise.origin.replace("_", " ")}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#081B3A]">
                    {activeExercise.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#081B3A]">
                    {activeExercise.problemStatement}
                  </p>
                </div>

                <div className="rounded-xl border border-[#DCE6F7] bg-white p-3.5 text-xs space-y-1">
                  <p className="font-bold text-[#1463FF]">Learning Objective</p>
                  <p className="text-[#526484]">
                    {activeExercise.learningObjective}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {activeExercise.requiredSkills.map((sk) => (
                    <Badge key={sk} variant="outline">
                      {sk}
                    </Badge>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-[#081B3A] flex items-center gap-1.5">
                    <Hammer className="h-3.5 w-3.5 text-[#1463FF]" />
                    Step-by-Step Instructions
                  </h4>
                  <ol className="list-decimal pl-5 space-y-1 text-xs text-[#081B3A]">
                    {activeExercise.instructions.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-xl border border-[#D4E3FF] bg-[#EEF4FF]/60 p-3 text-xs">
                  <strong className="text-[#081B3A]">
                    Expected Deliverable:{" "}
                  </strong>
                  <span className="text-[#526484]">
                    {activeExercise.expectedDeliverable}
                  </span>
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-[#DCE6F7] bg-white p-3 text-[11px] text-[#526484]">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1463FF]" />
                  <span>
                    Krypton AI logs your written architecture, code explanation,
                    and repository links against the evaluation rubric—live code
                    or hardware execution is not simulated in the browser.
                  </span>
                </div>

                {/* Submission Form */}
                <form onSubmit={handleSubmit} className="space-y-3 pt-2 border-t border-[#DCE6F7]">
                  <div>
                    <p className="mb-1.5 text-xs font-bold text-[#081B3A]">
                      Self-Verify Evaluation Criteria
                    </p>
                    <div className="space-y-1.5">
                      {activeExercise.evaluationCriteria.map((crit, idx) => {
                        const checked = checkedCriteria.includes(idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setCheckedCriteria((prev) =>
                                prev.includes(idx)
                                  ? prev.filter((i) => i !== idx)
                                  : [...prev, idx]
                              )
                            }
                            className="w-full text-left flex items-start gap-2 rounded-lg border border-[#DCE6F7] bg-white px-3 py-2 text-xs cursor-pointer"
                          >
                            <span
                              className={cn(
                                "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                                checked
                                  ? "border-[#1463FF] bg-[#1463FF] text-white"
                                  : "border-[#CBD9F2]"
                              )}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </span>
                            <span className="text-[#081B3A]">{crit}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#081B3A]">
                      Written Solution / Engineering Notes
                    </label>
                    <Textarea
                      value={submissionText}
                      onChange={(e) => setSubmissionText(e.target.value)}
                      placeholder="Describe your implementation, test results, measurements, or key logic..."
                      className="min-h-[100px] bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#081B3A]">
                      GitHub / Project Artifact URL (Optional)
                    </label>
                    <Input
                      value={artifactUrl}
                      onChange={(e) => setArtifactUrl(e.target.value)}
                      placeholder="https://github.com/..."
                      className="bg-white text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {savedNotice ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Exercise deliverable saved persistently!
                      </span>
                    ) : (
                      <span className="text-xs text-[#526484]">
                        {existingSubmission
                          ? `Last submitted: ${new Date(
                              existingSubmission.submittedAt
                            ).toLocaleString()}`
                          : "Not submitted yet"}
                      </span>
                    )}

                    <Button type="submit" disabled={!submissionText.trim()}>
                      <Send className="h-4 w-4" />
                      Submit Practical Deliverable
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
