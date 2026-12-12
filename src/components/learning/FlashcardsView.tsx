"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { getOccupationalProfileById } from "@/data/occupationalDatabase";
import { buildFlashcardsFromContext } from "@/data/learningStudioData";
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
import type { FlashcardItem } from "@/types";

export function FlashcardsView() {
  const {
    roadmap,
    selectedTargetCareer,
    learningStudio,
    setFlashcardStatus,
  } = useStudent();

  const careerProfile = selectedTargetCareer
    ? getOccupationalProfileById(selectedTargetCareer.careerId)
    : undefined;

  const baseCards = useMemo(
    () =>
      buildFlashcardsFromContext({
        roadmap,
        selectedCareer: selectedTargetCareer,
        careerProfile,
      }),
    [roadmap, selectedTargetCareer, careerProfile]
  );

  const [aiCards, setAiCards] = useState<FlashcardItem[]>([]);
  const [filterMode, setFilterMode] = useState<
    "all" | "revision" | "understood" | "roadmap"
  >("all");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genNotice, setGenNotice] = useState<string | null>(null);

  const allCards = useMemo(() => [...aiCards, ...baseCards], [aiCards, baseCards]);

  const filteredCards = useMemo(() => {
    return allCards.filter((card) => {
      const status = learningStudio.flashcardStatuses[card.id];
      if (filterMode === "revision") return status === "revision";
      if (filterMode === "understood") return status === "understood";
      if (filterMode === "roadmap") return card.origin === "roadmap";
      return true;
    });
  }, [allCards, filterMode, learningStudio.flashcardStatuses]);

  const safeIndex =
    filteredCards.length > 0
      ? Math.min(currentIndex, filteredCards.length - 1)
      : 0;
  const activeCard = filteredCards[safeIndex];

  const understoodCount = allCards.filter(
    (c) => learningStudio.flashcardStatuses[c.id] === "understood"
  ).length;
  const revisionCount = allCards.filter(
    (c) => learningStudio.flashcardStatuses[c.id] === "revision"
  ).length;

  const handleGenerateAiCards = async () => {
    setIsGenerating(true);
    setGenNotice(null);
    try {
      const topic =
        roadmap?.days.find((d) => d.status !== "completed")?.topic ??
        selectedTargetCareer?.careerTitle ??
        "Embedded C & Microcontrollers";

      const res = await fetch("/api/learning/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "flashcards",
          topic,
          difficulty: "Intermediate",
          careerTitle:
            selectedTargetCareer?.careerTitle ??
            roadmap?.careerTitle ??
            "Engineering Intern",
          track: selectedTargetCareer?.track ?? roadmap?.track ?? "hardware",
        }),
      });
      const data = (await res.json()) as {
        flashcards?: FlashcardItem[];
        engine?: string;
        fallbackReason?: string;
      };
      if (data.flashcards && data.flashcards.length > 0) {
        setAiCards(data.flashcards);
        setCurrentIndex(0);
        setRevealed(false);
        setGenNotice(
          data.engine === "gemini-ai"
            ? `Generated ${data.flashcards.length} career-specific flashcards via Gemini AI.`
            : data.fallbackReason ||
                "Loaded deterministic demo-sample flashcards."
        );
      }
    } catch {
      setGenNotice("Unable to generate flashcards right now.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Progress & Filter Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>Interactive Active-Recall Flashcards</CardTitle>
              <CardDescription>
                Synthesized from your 60-day roadmap topics, target career
                competencies, and verified engineering fundamentals.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success">
                Understood: {understoodCount}/{allCards.length}
              </Badge>
              <Badge variant="warning">For Revision: {revisionCount}</Badge>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={isGenerating}
                onClick={handleGenerateAiCards}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    Generate Career Cards
                  </>
                )}
              </Button>
            </div>
          </div>

          {genNotice && (
            <p className="mt-2 rounded-xl border border-[#D4E3FF] bg-[#EEF4FF]/60 px-3 py-2 text-xs text-[#081B3A]">
              {genNotice}
            </p>
          )}
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `All (${allCards.length})` },
                { id: "revision", label: `Needs Revision (${revisionCount})` },
                { id: "understood", label: `Understood (${understoodCount})` },
                { id: "roadmap", label: "Roadmap Topics" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFilterMode(f.id);
                  setCurrentIndex(0);
                  setRevealed(false);
                }}
                className={cn(
                  "rounded-xl px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer",
                  filterMode === f.id
                    ? "border-[#1463FF] bg-[#1463FF] text-white"
                    : "border-[#DCE6F7] bg-[#FAFCFF] text-[#526484] hover:border-[#9CC0FF]"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Active Flashcard Stage */}
          {!activeCard ? (
            <div className="rounded-2xl border border-dashed border-[#DCE6F7] p-8 text-center text-xs text-[#526484]">
              No flashcards in this filter yet. Switch filter to &quot;All&quot;
              or mark cards while reviewing.
            </div>
          ) : (
            <div className="rounded-2xl border border-[#BCD4FF] bg-gradient-to-br from-white via-[#F9FBFF] to-[#EEF4FF] p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="navy">
                    Card {safeIndex + 1} of {filteredCards.length}
                  </Badge>
                  <Badge variant="default">{activeCard.competency}</Badge>
                  <Badge variant="outline">{activeCard.difficulty}</Badge>
                  <Badge variant="outline" className="capitalize">
                    {activeCard.origin.replace("_", " ")}
                  </Badge>
                </div>

                {learningStudio.flashcardStatuses[activeCard.id] && (
                  <Badge
                    variant={
                      learningStudio.flashcardStatuses[activeCard.id] ===
                      "understood"
                        ? "success"
                        : "warning"
                    }
                  >
                    {learningStudio.flashcardStatuses[activeCard.id] ===
                    "understood"
                      ? "Marked Understood"
                      : "Marked for Revision"}
                  </Badge>
                )}
              </div>

              <div className="rounded-2xl border border-[#DCE6F7] bg-white p-5 sm:p-6 min-h-[170px] flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#1463FF]">
                    Question
                  </p>
                  <h3 className="mt-1.5 text-base sm:text-lg font-bold text-[#081B3A] leading-snug">
                    {activeCard.question}
                  </h3>
                </div>

                {revealed && (
                  <div className="border-t border-[#EEF4FF] pt-4 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      Answer &amp; Explanation
                    </p>
                    <p className="text-sm font-semibold text-[#081B3A]">
                      {activeCard.answer}
                    </p>
                    <p className="text-xs leading-relaxed text-[#526484]">
                      {activeCard.explanation}
                    </p>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safeIndex === 0}
                    onClick={() => {
                      setCurrentIndex((i) => Math.max(0, i - 1));
                      setRevealed(false);
                    }}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safeIndex >= filteredCards.length - 1}
                    onClick={() => {
                      setCurrentIndex((i) =>
                        Math.min(filteredCards.length - 1, i + 1)
                      );
                      setRevealed(false);
                    }}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setRevealed((r) => !r)}
                >
                  {revealed ? (
                    <>
                      <EyeOff className="h-4 w-4" />
                      Hide Answer
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" />
                      Reveal Answer
                    </>
                  )}
                </Button>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFlashcardStatus(activeCard.id, "revision");
                      if (safeIndex < filteredCards.length - 1) {
                        setCurrentIndex((i) => i + 1);
                        setRevealed(false);
                      }
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
                    Mark for Revision
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setFlashcardStatus(activeCard.id, "understood");
                      if (safeIndex < filteredCards.length - 1) {
                        setCurrentIndex((i) => i + 1);
                        setRevealed(false);
                      }
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Understood
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
