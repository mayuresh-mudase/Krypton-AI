"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Info,
  Loader2,
  MessageSquareText,
  Send,
} from "lucide-react";
import { buildInterviewQuestions } from "@/lib/interview-engine";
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
  InterviewPracticeAttempt,
  OccupationalProfile,
  ResumeAnalysisReport,
  StudentProfile,
} from "@/types";

interface InterviewPrepWorkspaceProps {
  career: OccupationalProfile;
  profile: StudentProfile;
  resumeReport: ResumeAnalysisReport | null;
  interviewHistory: InterviewPracticeAttempt[];
  onRecordAttempt: (attempt: InterviewPracticeAttempt) => void;
}

export function InterviewPrepWorkspace({
  career,
  profile,
  resumeReport,
  interviewHistory,
  onRecordAttempt,
}: InterviewPrepWorkspaceProps) {
  const questions = useMemo(
    () => buildInterviewQuestions({ career, profile, resumeReport }),
    [career, profile, resumeReport]
  );

  const [selectedQuestionId, setSelectedQuestionId] = useState(
    questions[0]?.id ?? ""
  );
  const [answerText, setAnswerText] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [latestResult, setLatestResult] =
    useState<InterviewPracticeAttempt | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeQuestion =
    questions.find((q) => q.id === selectedQuestionId) ?? questions[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestion || !answerText.trim()) return;

    setError(null);
    setFallbackNotice(null);
    setIsEvaluating(true);

    try {
      const res = await fetch("/api/readiness/evaluate-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: activeQuestion,
          careerTitle: career.title,
          studentAnswer: answerText,
        }),
      });
      const data = (await res.json()) as {
        attempt?: InterviewPracticeAttempt;
        fallbackReason?: string;
        error?: string;
      };

      if (!res.ok || !data.attempt) {
        setError(data.error || "Unable to evaluate interview response.");
        return;
      }

      onRecordAttempt(data.attempt);
      setLatestResult(data.attempt);
      if (data.fallbackReason) {
        setFallbackNotice(data.fallbackReason);
      }
    } catch {
      setError("Network error while evaluating interview response.");
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-5 w-5 text-[#1463FF]" />
              <div>
                <CardTitle>
                  Interactive Interview Preparation — {career.title}
                </CardTitle>
                <CardDescription>
                  Practice role-specific technical, project deep-dive,
                  fundamental, problem-solving, and HR/behavioral prompts.
                </CardDescription>
              </div>
            </div>
            <Badge variant="default">
              {interviewHistory.length} answer(s) practiced
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="flex items-start gap-2 rounded-xl border border-[#D4E3FF] bg-[#EEF4FF]/60 p-3 text-xs text-[#081B3A]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1463FF]" />
            <span>
              Evaluates written technical accuracy, structure, and rubric
              coverage only—spoken/voice delivery is not assessed without
              audio functionality.
            </span>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Question Selector */}
            <div className="lg:col-span-5 space-y-2.5">
              {questions.map((q) => {
                const isSelected = activeQuestion?.id === q.id;
                const practiced = interviewHistory.some(
                  (h) => h.questionId === q.id
                );

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setSelectedQuestionId(q.id);
                      setLatestResult(null);
                      setError(null);
                    }}
                    className={cn(
                      "w-full text-left rounded-2xl border p-3.5 transition-all cursor-pointer",
                      isSelected
                        ? "border-[#1463FF] bg-[#EEF4FF]/80"
                        : practiced
                        ? "border-emerald-200 bg-emerald-50/40"
                        : "border-[#DCE6F7] bg-white hover:border-[#9CC0FF]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="default">{q.categoryLabel}</Badge>
                      {practiced && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      )}
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#081B3A] line-clamp-3">
                      {q.prompt}
                    </p>
                    <p className="mt-1 text-[11px] text-[#526484]">
                      {q.contextSource}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Answer & Feedback Workspace */}
            {activeQuestion && (
              <div className="min-w-0 lg:col-span-7 space-y-4">
                <div className="min-w-0 rounded-2xl border border-[#BCD4FF] bg-[#FAFCFF] p-5 space-y-4">
                  <div>
                    <Badge variant="navy">{activeQuestion.categoryLabel}</Badge>
                    <h3 className="mt-2 text-base font-bold text-[#081B3A] leading-snug">
                      {activeQuestion.prompt}
                    </h3>
                    <p className="mt-1 text-xs text-[#526484]">
                      {activeQuestion.contextSource}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#DCE6F7] bg-white p-3.5 text-xs space-y-1">
                    <p className="font-bold text-[#1463FF]">
                      Evaluation Rubric Criteria
                    </p>
                    <ul className="list-disc pl-4 space-y-0.5 text-[#526484]">
                      {activeQuestion.rubricCriteria.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-3">
                    <Textarea
                      value={answerText}
                      onChange={(e) => setAnswerText(e.target.value)}
                      placeholder="Write your structured response here (include specific technical steps, trade-offs, or STAR examples)..."
                      className="min-h-[140px] bg-white"
                    />

                    {error && (
                      <p className="text-xs font-semibold text-rose-700">
                        {error}
                      </p>
                    )}

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        disabled={isEvaluating || !answerText.trim()}
                      >
                        {isEvaluating ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Evaluating...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            Submit for Rubric Feedback
                          </>
                        )}
                      </Button>
                    </div>
                  </form>

                  {latestResult && (
                    <div className="min-w-0 rounded-xl border border-[#D4E3FF] bg-white p-4 space-y-2.5 text-xs [overflow-wrap:anywhere]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-[#081B3A]">
                          Evaluation Score: {latestResult.score}/100
                        </span>
                        <Badge
                          variant={
                            latestResult.score >= 70 ? "success" : "warning"
                          }
                        >
                          {latestResult.evaluationEngine === "gemini-ai"
                            ? "Gemini AI Rubric"
                            : "Deterministic Rubric"}
                        </Badge>
                      </div>
                      <p className="text-[#081B3A]">{latestResult.feedback}</p>
                      {fallbackNotice && (
                        <p className="text-[11px] text-[#526484] break-words">
                          Evaluated offline using Krypton AI&apos;s deterministic
                          rubric (AI service unavailable).
                        </p>
                      )}
                      {latestResult.strengths.length > 0 && (
                        <div>
                          <p className="font-bold text-emerald-700">
                            Strengths:
                          </p>
                          <ul className="list-disc pl-4 text-[#081B3A]">
                            {latestResult.strengths.map((s, i) => (
                              <li key={i}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {latestResult.improvements.length > 0 && (
                        <div>
                          <p className="font-bold text-amber-800">
                            Suggested Improvements:
                          </p>
                          <ul className="list-disc pl-4 text-[#526484]">
                            {latestResult.improvements.map((imp, i) => (
                              <li key={i}>{imp}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Interview Practice History */}
      {interviewHistory.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              Interview Practice History ({interviewHistory.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {interviewHistory.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5 text-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[#081B3A] truncate">
                    {item.prompt}
                  </p>
                  <p className="text-[#526484] mt-0.5">
                    {item.careerTitle} •{" "}
                    {new Date(item.completedAt).toLocaleString()}
                  </p>
                </div>
                <Badge
                  variant={item.score >= 70 ? "success" : "warning"}
                  className="shrink-0 self-start sm:self-center"
                >
                  {item.score}/100
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
