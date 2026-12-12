import { NextResponse } from "next/server";
import { readJsonBody } from "@/lib/api-utils";
import { evaluateShortAnswerDeterministic } from "@/lib/assessment-engine";
import { evaluateShortAnswerWithGemini } from "@/services/ai/gemini";
import type { StudioAssessmentQuestion } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const parsed = await readJsonBody<{
      question?: StudioAssessmentQuestion;
      studentAnswer?: string;
    }>(request);
    if (!parsed.ok) return parsed.response;
    const body = parsed.data;

    if (!body.question || typeof body.studentAnswer !== "string") {
      return NextResponse.json(
        { error: "Both question and studentAnswer are required." },
        { status: 400 }
      );
    }

    if (body.studentAnswer.length > 10000) {
      return NextResponse.json(
        { error: "Answer exceeds the 10,000 character limit." },
        { status: 400 }
      );
    }

    const aiEval = await evaluateShortAnswerWithGemini({
      question: body.question,
      studentAnswer: body.studentAnswer,
    });

    if (aiEval.ok) {
      return NextResponse.json({ result: aiEval.result }, { status: 200 });
    }

    const fallbackResult = evaluateShortAnswerDeterministic(
      body.question,
      body.studentAnswer
    );

    return NextResponse.json(
      {
        result: fallbackResult,
        fallbackReason: aiEval.reason,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[learning/evaluate-short-answer] Error:", error);
    return NextResponse.json(
      { error: "Unable to evaluate short answer." },
      { status: 500 }
    );
  }
}
