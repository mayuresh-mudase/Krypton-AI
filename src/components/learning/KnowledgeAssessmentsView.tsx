"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import {
  ASSESSMENT_TOPICS,
  getQuestionsForTopic,
} from "@/data/learningStudioData";
import {
  computeOverallAttemptScore,
  evaluateObjectiveQuestion,
  evaluateShortAnswerDeterministic,
} from "@/lib/assessment-engine";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type {
  AssessmentAttemptRecord,
  AssessmentUserAnswer,
  DifficultyLevel,
  QuestionEvaluationResult,
  StudioAssessmentQuestion,
} from "@/types";

interface KnowledgeAssessmentsViewProps {
  initialTopic?: string;
  initialDayNumber?: number;
}

export function KnowledgeAssessmentsView({
  initialTopic,
  initialDayNumber,
}: KnowledgeAssessmentsViewProps) {
  const {
    roadmap,
    selectedTargetCareer,
    recordStudioAssessmentAttempt,
  } = useStudent();

  const topicOptions = useMemo(() => {
    const rmTopics = roadmap
      ? roadmap.days.slice(0, 12).map((d) => d.topic)
      : [];
    return Array.from(
      new Set([
        ...(initialTopic ? [initialTopic] : []),
        ...rmTopics,
        ...ASSESSMENT_TOPICS,
      ])
    );
  }, [roadmap, initialTopic]);

  const [selectedTopic, setSelectedTopic] = useState(
    initialTopic || topicOptions[0]
  );
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("Intermediate");
  const [linkedDay, setLinkedDay] = useState<number | undefined>(
    initialDayNumber
  );

  const [activeQuestions, setActiveQuestions] = useState<
    StudioAssessmentQuestion[]
  >([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AssessmentUserAnswer>>(
    {}
  );
  const [submittedAttempt, setSubmittedAttempt] =
    useState<AssessmentAttemptRecord | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sourceNote, setSourceNote] = useState<string | null>(null);

  const startAssessment = async (preferAi = false) => {
    setSubmittedAttempt(null);
    setCurrentQIndex(0);
    setAnswers({});
    setSourceNote(null);

    if (!preferAi) {
      const qs = getQuestionsForTopic({
        topic: selectedTopic,
        difficulty,
        roadmap,
        linkedRoadmapDay: linkedDay,
      });
      setActiveQuestions(qs);
      setSourceNote(
        qs.some((q) => q.origin === "roadmap_derived")
          ? "Loaded roadmap-derived assessment set."
          : "Loaded deterministic sample assessment set."
      );
      return;
    }

    setIsStarting(true);
    try {
      const res = await fetch("/api/learning/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "questions",
          topic: selectedTopic,
          difficulty,
          careerTitle:
            selectedTargetCareer?.careerTitle ??
            roadmap?.careerTitle ??
            "Engineering Intern",
          track: selectedTargetCareer?.track ?? roadmap?.track ?? "hardware",
          roadmap,
          linkedRoadmapDay: linkedDay,
        }),
      });
      const data = (await res.json()) as {
        questions?: StudioAssessmentQuestion[];
        engine?: string;
        fallbackReason?: string;
      };
      if (data.questions && data.questions.length > 0) {
        setActiveQuestions(data.questions);
        setSourceNote(
          data.engine === "gemini-ai"
            ? "Generated career-specific mixed-format questions via Gemini AI."
            : data.fallbackReason ||
                "Loaded deterministic sample assessment set."
        );
      }
    } finally {
      setIsStarting(false);
    }
  };

  const handleSubmitAssessment = async () => {
    setIsSubmitting(true);
    try {
      const results: QuestionEvaluationResult[] = [];

      for (const q of activeQuestions) {
        const ans = answers[q.id];
        if (q.type === "short_answer") {
          const text = ans?.type === "short_answer" ? ans.text : "";
          try {
            const res = await fetch("/api/learning/evaluate-short-answer", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ question: q, studentAnswer: text }),
            });
            const data = (await res.json()) as {
              result?: QuestionEvaluationResult;
            };
            if (data.result) {
              results.push(data.result);
              continue;
            }
          } catch {
            // Fall through to local deterministic evaluator
          }
          results.push(evaluateShortAnswerDeterministic(q, text));
        } else {
          results.push(evaluateObjectiveQuestion(q, ans));
        }
      }

      const totals = computeOverallAttemptScore(results);
      const attempt: AssessmentAttemptRecord = {
        id: `att-${Date.now()}`,
        topic: selectedTopic,
        difficulty,
        linkedRoadmapDay: linkedDay,
        completedAt: new Date().toISOString(),
        scorePercent: totals.scorePercent,
        earnedPoints: totals.earnedPoints,
        totalPoints: totals.totalPoints,
        questionCount: activeQuestions.length,
        results,
        origin: activeQuestions[0]?.origin ?? "demo_sample",
      };

      recordStudioAssessmentAttempt(attempt);
      setSubmittedAttempt(attempt);
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentQuestion = activeQuestions[currentQIndex];

  return (
    <div className="space-y-5">
      {/* Configuration Bar */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Multi-Format Knowledge Assessment Engine</CardTitle>
              <CardDescription>
                Single-choice MCQ, Multiple-select MCQ, True/False, and
                Rubric-evaluated Short-Answer questions.
              </CardDescription>
            </div>
            {linkedDay && (
              <Badge variant="default">Linked to Roadmap Day {linkedDay}</Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label className="mb-1 block text-xs font-semibold text-[#081B3A]">
                Assessment Topic
              </label>
              <select
                value={selectedTopic}
                onChange={(e) => {
                  setSelectedTopic(e.target.value);
                  setLinkedDay(undefined);
                }}
                className="flex h-10 w-full rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm text-[#081B3A]"
              >
                {topicOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-[#081B3A]">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as DifficultyLevel)
                }
                className="flex h-10 w-full rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm text-[#081B3A]"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="sm:col-span-4 flex items-end gap-2">
              <Button
                type="button"
                className="flex-1"
                disabled={isStarting}
                onClick={() => startAssessment(false)}
              >
                <Play className="h-4 w-4" />
                Start Assessment
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={isStarting}
                onClick={() => startAssessment(true)}
                title="Attempt Gemini AI career-specific question generation with fallback"
              >
                {isStarting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {sourceNote && (
            <p className="rounded-xl border border-[#D4E3FF] bg-[#EEF4FF]/60 px-3 py-2 text-xs text-[#081B3A]">
              {sourceNote}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Active One-Question-At-A-Time Runner */}
      {activeQuestions.length > 0 && !submittedAttempt && currentQuestion && (
        <Card className="border-[#BCD4FF]">
          <CardHeader className="border-b border-[#EEF4FF] bg-[#F8FBFF]/70 pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="navy">
                  Question {currentQIndex + 1} of {activeQuestions.length}
                </Badge>
                <Badge variant="default" className="capitalize">
                  {currentQuestion.type.replace("_", " ")}
                </Badge>
                <Badge variant="outline">{currentQuestion.difficulty}</Badge>
              </div>

              <div className="flex items-center gap-1.5">
                {activeQuestions.map((q, idx) => {
                  const answered = Boolean(answers[q.id]);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentQIndex(idx)}
                      className={cn(
                        "h-7 w-7 rounded-lg text-xs font-bold border transition-colors cursor-pointer",
                        idx === currentQIndex
                          ? "border-[#1463FF] bg-[#1463FF] text-white"
                          : answered
                          ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                          : "border-[#DCE6F7] bg-white text-[#526484]"
                      )}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-5 sm:p-6 space-y-5">
            <h3 className="text-base sm:text-lg font-bold text-[#081B3A] leading-snug">
              {currentQuestion.prompt}
            </h3>

            {/* Single Choice */}
            {currentQuestion.type === "single_choice" &&
              currentQuestion.options && (
                <div className="space-y-2">
                  {currentQuestion.options.map((opt, idx) => {
                    const currentAns = answers[currentQuestion.id];
                    const selected =
                      currentAns?.type === "single_choice" &&
                      currentAns.selectedIndex === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [currentQuestion.id]: {
                              type: "single_choice",
                              selectedIndex: idx,
                            },
                          }))
                        }
                        className={cn(
                          "w-full text-left rounded-xl border px-4 py-3 text-sm transition-all cursor-pointer",
                          selected
                            ? "border-[#1463FF] bg-[#EEF4FF] font-semibold text-[#081B3A]"
                            : "border-[#DCE6F7] bg-white text-[#526484] hover:border-[#9CC0FF]"
                        )}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

            {/* Multiple Select */}
            {currentQuestion.type === "multiple_select" &&
              currentQuestion.options && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#1463FF]">
                    Select all applicable options:
                  </p>
                  {currentQuestion.options.map((opt, idx) => {
                    const currentAns = answers[currentQuestion.id];
                    const selectedList =
                      currentAns?.type === "multiple_select"
                        ? currentAns.selectedIndices
                        : [];
                    const selected = selectedList.includes(idx);

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          const next = selected
                            ? selectedList.filter((i) => i !== idx)
                            : [...selectedList, idx];
                          setAnswers((prev) => ({
                            ...prev,
                            [currentQuestion.id]: {
                              type: "multiple_select",
                              selectedIndices: next,
                            },
                          }));
                        }}
                        className={cn(
                          "w-full text-left flex items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-all cursor-pointer",
                          selected
                            ? "border-[#1463FF] bg-[#EEF4FF] font-semibold text-[#081B3A]"
                            : "border-[#DCE6F7] bg-white text-[#526484] hover:border-[#9CC0FF]"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px]",
                            selected
                              ? "border-[#1463FF] bg-[#1463FF] text-white"
                              : "border-[#CBD9F2] bg-white"
                          )}
                        >
                          {selected ? "✓" : ""}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

            {/* True / False */}
            {currentQuestion.type === "true_false" && (
              <div className="grid gap-3 sm:grid-cols-2">
                {([true, false] as const).map((val) => {
                  const currentAns = answers[currentQuestion.id];
                  const selected =
                    currentAns?.type === "true_false" &&
                    currentAns.selectedBoolean === val;
                  return (
                    <button
                      key={String(val)}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.id]: {
                            type: "true_false",
                            selectedBoolean: val,
                          },
                        }))
                      }
                      className={cn(
                        "rounded-xl border px-4 py-3.5 text-sm font-bold transition-all cursor-pointer",
                        selected
                          ? "border-[#1463FF] bg-[#EEF4FF] text-[#1463FF]"
                          : "border-[#DCE6F7] bg-white text-[#526484] hover:border-[#9CC0FF]"
                      )}
                    >
                      {val ? "True" : "False"}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Short Answer */}
            {currentQuestion.type === "short_answer" && (
              <div className="space-y-2">
                <Textarea
                  value={
                    answers[currentQuestion.id]?.type === "short_answer"
                      ? (
                          answers[currentQuestion.id] as {
                            type: "short_answer";
                            text: string;
                          }
                        ).text
                      : ""
                  }
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQuestion.id]: {
                        type: "short_answer",
                        text: e.target.value,
                      },
                    }))
                  }
                  placeholder="Write a clear technical explanation..."
                  className="min-h-[120px]"
                />
                {currentQuestion.evaluationCriteria && (
                  <p className="text-xs text-[#526484]">
                    <strong>Evaluation criteria:</strong>{" "}
                    {currentQuestion.evaluationCriteria}
                  </p>
                )}
              </div>
            )}

            {/* Navigation & Submit */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF4FF] pt-4">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentQIndex === 0}
                  onClick={() => setCurrentQIndex((i) => Math.max(0, i - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentQIndex >= activeQuestions.length - 1}
                  onClick={() =>
                    setCurrentQIndex((i) =>
                      Math.min(activeQuestions.length - 1, i + 1)
                    )
                  }
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              <Button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmitAssessment}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Evaluating...
                  </>
                ) : (
                  <>
                    <ClipboardCheck className="h-4 w-4" />
                    Submit Assessment
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results & Explanations */}
      {submittedAttempt && (
        <Card className="border-[#D4E3FF]">
          <CardHeader className="bg-[#F8FBFF]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Badge
                  variant={
                    submittedAttempt.scorePercent >= 70 ? "success" : "warning"
                  }
                >
                  {submittedAttempt.scorePercent >= 70
                    ? "Assessment Passed"
                    : "Revision Recommended"}
                </Badge>
                <CardTitle className="mt-2 text-xl">
                  Score: {submittedAttempt.scorePercent}% (
                  {submittedAttempt.earnedPoints}/{submittedAttempt.totalPoints}{" "}
                  pts)
                </CardTitle>
                <CardDescription>
                  Topic: {submittedAttempt.topic} • Saved to Assessment History
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => startAssessment(false)}
              >
                <RotateCcw className="h-4 w-4" />
                Retake Assessment
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-5 space-y-3">
            {submittedAttempt.results.map((res, idx) => {
              const q = activeQuestions.find((item) => item.id === res.questionId);
              return (
                <div
                  key={res.questionId}
                  className={cn(
                    "rounded-xl border p-4 text-xs space-y-1.5",
                    res.isCorrect
                      ? "border-emerald-200 bg-emerald-50/40"
                      : "border-rose-200 bg-rose-50/40"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#081B3A] flex items-center gap-1.5">
                      {res.isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600" />
                      )}
                      Q{idx + 1}: {q?.prompt}
                    </span>
                    <Badge variant="outline">
                      {res.earnedPoints}/{res.maxPoints} pt
                    </Badge>
                  </div>
                  <p className="text-[#081B3A]">{res.feedback}</p>
                  {!res.isCorrect && (
                    <p className="text-[#526484]">
                      <strong>Expected:</strong> {res.expectedDisplay}
                    </p>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
