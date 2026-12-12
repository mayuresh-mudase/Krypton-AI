import { NextResponse } from "next/server";
import {
  DEMO_FLASHCARDS,
  PRACTICAL_EXERCISES,
  getQuestionsForTopic,
} from "@/data/learningStudioData";
import { readJsonBody } from "@/lib/api-utils";
import { generateStudioContentWithGemini } from "@/services/ai/gemini";
import type { DifficultyLevel, PersonalizedRoadmap } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const parsed = await readJsonBody<{
      mode?: "flashcards" | "questions" | "exercise";
      topic?: string;
      difficulty?: DifficultyLevel;
      careerTitle?: string;
      track?: "hardware" | "software";
      roadmap?: PersonalizedRoadmap | null;
      linkedRoadmapDay?: number;
    }>(request);
    if (!parsed.ok) return parsed.response;
    const body = parsed.data;

    const mode = body.mode;
    const topic = body.topic?.trim() || "Embedded C & Microcontrollers";
    const difficulty: DifficultyLevel = body.difficulty ?? "Intermediate";
    const careerTitle = body.careerTitle?.trim() || "Engineering Intern";
    const track = body.track === "hardware" ? "hardware" : "software";

    if (!mode || !["flashcards", "questions", "exercise"].includes(mode)) {
      return NextResponse.json(
        { error: "Invalid generation mode." },
        { status: 400 }
      );
    }

    const aiResult = await generateStudioContentWithGemini({
      mode,
      topic,
      difficulty,
      careerTitle,
      track,
    });

    if (aiResult.ok) {
      return NextResponse.json(
        {
          engine: "gemini-ai",
          ...aiResult,
        },
        { status: 200 }
      );
    }

    // Deterministic demo-sample fallback
    if (mode === "flashcards") {
      return NextResponse.json(
        {
          engine: "deterministic-fallback",
          fallbackReason: aiResult.reason,
          flashcards: DEMO_FLASHCARDS.slice(0, 4),
        },
        { status: 200 }
      );
    }

    if (mode === "questions") {
      const questions = getQuestionsForTopic({
        topic,
        difficulty,
        roadmap: body.roadmap,
        linkedRoadmapDay: body.linkedRoadmapDay,
      });
      return NextResponse.json(
        {
          engine: "deterministic-fallback",
          fallbackReason: aiResult.reason,
          questions,
        },
        { status: 200 }
      );
    }

    const matchingExercise =
      PRACTICAL_EXERCISES.find((e) => e.track === track) ??
      PRACTICAL_EXERCISES[0];

    return NextResponse.json(
      {
        engine: "deterministic-fallback",
        fallbackReason: aiResult.reason,
        exercise: matchingExercise,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[learning/generate] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unable to generate learning studio content." },
      { status: 500 }
    );
  }
}
