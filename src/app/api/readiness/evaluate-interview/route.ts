import { NextResponse } from "next/server";
import { readJsonBody } from "@/lib/api-utils";
import { evaluateInterviewAnswerDeterministic } from "@/lib/interview-engine";
import { evaluateInterviewWithGemini } from "@/services/ai/gemini";
import type { InterviewQuestionItem } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const parsed = await readJsonBody<{
      question?: InterviewQuestionItem;
      careerTitle?: string;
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

    if (!body.studentAnswer.trim()) {
      return NextResponse.json(
        { error: "Please enter an interview answer before submitting." },
        { status: 400 }
      );
    }

    if (body.studentAnswer.length > 10000) {
      return NextResponse.json(
        { error: "Interview answer exceeds the 10,000 character limit." },
        { status: 400 }
      );
    }

    const careerTitle = body.careerTitle?.trim() || "Engineering Intern";

    const geminiResult = await evaluateInterviewWithGemini({
      question: body.question,
      careerTitle,
      studentAnswer: body.studentAnswer,
    });

    if (geminiResult.ok) {
      return NextResponse.json(
        { attempt: geminiResult.attempt },
        { status: 200 }
      );
    }

    const fallbackAttempt = evaluateInterviewAnswerDeterministic({
      question: body.question,
      careerTitle,
      studentAnswer: body.studentAnswer,
    });

    return NextResponse.json(
      {
        attempt: fallbackAttempt,
        fallbackReason: geminiResult.reason,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[readiness/evaluate-interview] Error:", error);
    return NextResponse.json(
      { error: "Unable to evaluate interview response." },
      { status: 500 }
    );
  }
}
