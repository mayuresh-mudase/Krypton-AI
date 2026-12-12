"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Hammer,
  Send,
  Sparkles,
} from "lucide-react";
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
import type { RoadmapDayActivity, RoadmapRevisionEntry } from "@/types";

interface ActivityDetailPanelProps {
  day: RoadmapDayActivity;
  onToggleComplete: (dayNumber: number, actualMinutes?: number) => void;
  onSubmitDeliverable: (dayNumber: number, note: string) => void;
  onSubmitAssessment: (
    dayNumber: number,
    selectedAnswers: number[]
  ) => {
    score: number;
    passed: boolean;
    revisionCreated: RoadmapRevisionEntry | null;
  } | null;
}

export function ActivityDetailPanel({
  day,
  onToggleComplete,
  onSubmitDeliverable,
  onSubmitAssessment,
}: ActivityDetailPanelProps) {
  const [deliverableInput, setDeliverableInput] = useState(
    day.expectedDeliverable.submittedNote ?? ""
  );
  const [minutesSpent, setMinutesSpent] = useState<number>(
    day.actualMinutesSpent ?? day.estimatedMinutes
  );
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [assessmentResult, setAssessmentResult] = useState<{
    score: number;
    passed: boolean;
    revisionCreated: RoadmapRevisionEntry | null;
  } | null>(null);
  const [deliverableSaved, setDeliverableSaved] = useState(false);

  const allAnswered =
    day.assessment.questions.length > 0 &&
    day.assessment.questions.every((_, idx) => typeof answers[idx] === "number");

  const handleAssess = () => {
    const selected = day.assessment.questions.map(
      (_, idx) => answers[idx] ?? -1
    );
    const res = onSubmitAssessment(day.dayNumber, selected);
    if (res) {
      setAssessmentResult(res);
    }
  };

  const handleSaveDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliverableInput.trim()) return;
    onSubmitDeliverable(day.dayNumber, deliverableInput.trim());
    setDeliverableSaved(true);
    setTimeout(() => setDeliverableSaved(false), 3000);
  };

  return (
    <Card className="border-[#BCD4FF]">
      <CardHeader className="border-b border-[#EEF4FF] bg-[#F8FBFF]/70">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="navy">Day {day.dayNumber} of 60</Badge>
              <Badge variant="default">
                Stage {day.stageNumber}: {day.stageTitle}
              </Badge>
              <Badge variant="outline">{day.targetedCompetency}</Badge>
              {day.isRevisionOrValidation && (
                <Badge variant="warning">Validation / Reinforcement</Badge>
              )}
            </div>
            <CardTitle className="mt-2 text-lg sm:text-xl">
              {day.topic}
            </CardTitle>
            <CardDescription className="mt-1">{day.subtopic}</CardDescription>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="outline">
              <Clock className="h-3 w-3" />
              {day.estimatedMinutes} min
            </Badge>
            <Button
              type="button"
              size="sm"
              variant={day.status === "completed" ? "navy" : "default"}
              onClick={() => onToggleComplete(day.dayNumber, minutesSpent)}
            >
              <CheckCircle2 className="h-4 w-4" />
              {day.status === "completed" ? "Completed" : "Mark Complete"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-5 sm:p-6 space-y-6">
        {day.adaptiveNote && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>{day.adaptiveNote}</span>
          </div>
        )}

        {/* Topic Explanation & Career Relevance */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-4 space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wide text-[#1463FF]">
              Learning Objective &amp; Explanation
            </h4>
            <p className="text-sm font-semibold text-[#081B3A]">
              {day.learningObjective}
            </p>
            <p className="text-xs leading-relaxed text-[#526484]">
              {day.detailedExplanation}
            </p>
          </div>

          <div className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-4 space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wide text-[#1463FF]">
              Why This Matters for Your Career
            </h4>
            <p className="text-xs leading-relaxed text-[#081B3A]">
              {day.whyItMatters}
            </p>
          </div>
        </div>

        {/* Free Learning Resources */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#1463FF]" />
              <h4 className="text-sm font-bold text-[#081B3A]">
                Free Learning Resources
              </h4>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/resources">
                <Button type="button" variant="outline" size="sm">
                  Open Resource Library
                </Button>
              </Link>
              <Link
                href={`/assessments?topic=${encodeURIComponent(day.topic)}&day=${day.dayNumber}`}
              >
                <Button type="button" variant="secondary" size="sm">
                  Start Multi-Format Studio Quiz
                </Button>
              </Link>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {day.resources.map((res) => (
              <a
                key={res.id}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col justify-between rounded-xl border border-[#DCE6F7] bg-white p-3.5 transition-all hover:border-[#1463FF] hover:bg-[#F8FBFF]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-[#081B3A]">
                      {res.name}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#1463FF]" />
                  </div>
                  <p className="mt-1 text-xs text-[#526484]">
                    {res.topicCovered}
                  </p>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline">{res.provider}</Badge>
                  <Badge variant="success">
                    {res.isFree ? "Free" : "Paid"}
                  </Badge>
                  <Badge
                    variant={
                      res.verificationStatus === "verified"
                        ? "default"
                        : "warning"
                    }
                  >
                    {res.verificationStatus === "verified"
                      ? "Verified Link"
                      : "Verify Link"}
                  </Badge>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Practical Exercise */}
        <div className="rounded-2xl border border-[#D4E3FF] bg-[#EEF4FF]/50 p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Hammer className="h-4 w-4 text-[#1463FF]" />
              <h4 className="text-sm font-bold text-[#081B3A]">
                {day.practicalExercise.title}
              </h4>
            </div>
            <Badge variant="default" className="capitalize">
              {day.practicalExercise.tier} Exercise
            </Badge>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-[#081B3A]">
            {day.practicalExercise.instructions}
          </p>
        </div>

        {/* Interactive Knowledge Assessment */}
        <div className="rounded-2xl border border-[#DCE6F7] bg-white p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-[#1463FF]" />
              <div>
                <h4 className="text-sm font-bold text-[#081B3A]">
                  {day.assessment.title}
                </h4>
                <p className="text-xs text-[#526484]">
                  Scores below 70% automatically adapt upcoming days with
                  targeted reinforcement.
                </p>
              </div>
            </div>
            {typeof day.assessment.latestScore === "number" && (
              <Badge
                variant={
                  day.assessment.latestScore >= 70 ? "success" : "warning"
                }
              >
                Latest: {day.assessment.latestScore}% ({day.assessment.attempts}{" "}
                attempt{day.assessment.attempts === 1 ? "" : "s"})
              </Badge>
            )}
          </div>

          <div className="space-y-4">
            {day.assessment.questions.map((q, qIdx) => (
              <div
                key={q.id}
                className="rounded-xl border border-[#EEF4FF] bg-[#FAFCFF] p-3.5 space-y-2"
              >
                <p className="text-xs sm:text-sm font-semibold text-[#081B3A]">
                  {qIdx + 1}. {q.prompt}
                </p>
                <div className="grid gap-1.5">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[qIdx] === optIdx;
                    const isCorrectOption = q.correctIndex === optIdx;

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                        }
                        className={cn(
                          "text-left rounded-lg border px-3 py-2 text-xs transition-all cursor-pointer",
                          selected
                            ? "border-[#1463FF] bg-[#EEF4FF] font-semibold text-[#081B3A]"
                            : "border-[#DCE6F7] bg-white text-[#526484] hover:border-[#9CC0FF]",
                          assessmentResult &&
                            isCorrectOption &&
                            "border-emerald-400 bg-emerald-50 text-emerald-900"
                        )}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {assessmentResult && (
                  <p className="text-[11px] text-[#526484] pt-1">
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          {assessmentResult && (
            <div
              className={cn(
                "rounded-xl border p-3.5 text-xs space-y-1",
                assessmentResult.passed
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-amber-200 bg-amber-50 text-amber-950"
              )}
            >
              <p className="font-bold">
                Assessment Score: {assessmentResult.score}% —{" "}
                {assessmentResult.passed
                  ? "Passed! Proceed with your deliverable."
                  : "Needs Reinforcement (< 70%)."}
              </p>
              {assessmentResult.revisionCreated && (
                <p>
                  <Sparkles className="inline h-3.5 w-3.5 mr-1 text-amber-700" />
                  <strong>Roadmap Adapted:</strong>{" "}
                  {assessmentResult.revisionCreated.summary}{" "}
                  {assessmentResult.revisionCreated.impactExplanation}
                </p>
              )}
            </div>
          )}

          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              disabled={!allAnswered}
              onClick={handleAssess}
            >
              Submit Assessment
            </Button>
          </div>
        </div>

        {/* Deliverable Submission & Study Time */}
        <form
          onSubmit={handleSaveDeliverable}
          className="rounded-2xl border border-[#DCE6F7] bg-[#FAFCFF] p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-[#081B3A]">
                Expected Deliverable
              </h4>
              <p className="text-xs text-[#526484]">
                {day.expectedDeliverable.description}
              </p>
            </div>
            {deliverableSaved && (
              <Badge variant="success">Deliverable Saved</Badge>
            )}
          </div>

          <Textarea
            value={deliverableInput}
            onChange={(e) => setDeliverableInput(e.target.value)}
            placeholder="Paste repository commit link, measurement notes, or summary of what you built..."
            className="min-h-[76px] bg-white text-xs"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[#526484]">
                Study time spent (min):
              </span>
              <Input
                type="number"
                min={10}
                max={360}
                value={minutesSpent}
                onChange={(e) => setMinutesSpent(Number(e.target.value) || 30)}
                className="h-8 w-20 text-xs"
              />
            </div>

            <div className="flex items-center gap-2">
              <Button type="submit" variant="outline" size="sm">
                <Send className="h-3.5 w-3.5" />
                Save Deliverable
              </Button>
              <Button
                type="button"
                size="sm"
                variant={day.status === "completed" ? "navy" : "default"}
                onClick={() => onToggleComplete(day.dayNumber, minutesSpent)}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {day.status === "completed"
                  ? "Completed ✓"
                  : "Complete Day"}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
