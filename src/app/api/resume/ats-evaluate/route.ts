import { NextResponse } from "next/server";
import { readJsonBody } from "@/lib/api-utils";
import { evaluateResumeAtsHeuristic } from "@/lib/ats-evaluator";
import { generateGroundedOptimizerSuggestions } from "@/lib/resume-optimizer";
import { refineOptimizerSuggestionsWithGemini } from "@/services/ai/gemini";
import type { ResumeAnalysisReport } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const parsed = await readJsonBody<{
      report?: ResumeAnalysisReport;
      jobDescriptionText?: string;
    }>(request);
    if (!parsed.ok) return parsed.response;
    const body = parsed.data;

    const jdText = body.jobDescriptionText?.trim() ?? "";
    if (!jdText) {
      return NextResponse.json(
        { error: "Please paste or enter a job description before evaluating." },
        { status: 400 }
      );
    }

    if (jdText.length < 25) {
      return NextResponse.json(
        {
          error:
            "Job description is too short (minimum 25 characters) to perform an evaluation.",
        },
        { status: 400 }
      );
    }

    if (jdText.length > 25000) {
      return NextResponse.json(
        { error: "Job description exceeds the 25,000 character limit." },
        { status: 400 }
      );
    }

    if (!body.report || !Array.isArray(body.report.skills)) {
      return NextResponse.json(
        { error: "Please select or upload a parsed resume first." },
        { status: 400 }
      );
    }

    const atsResult = evaluateResumeAtsHeuristic({
      report: body.report,
      jobDescriptionText: jdText,
    });

    const baseSuggestions = generateGroundedOptimizerSuggestions({
      report: body.report,
      atsResult,
    });

    const aiRefinement = await refineOptimizerSuggestionsWithGemini({
      baseSuggestions,
      report: body.report,
      atsResult,
    });

    const suggestions = aiRefinement.ok
      ? aiRefinement.suggestions
      : baseSuggestions;

    return NextResponse.json(
      {
        atsResult,
        suggestions,
        optimizerEngine: aiRefinement.ok ? "gemini-ai" : "deterministic-fallback",
        fallbackReason: aiRefinement.ok ? undefined : aiRefinement.reason,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[resume/ats-evaluate] Error:", error);
    return NextResponse.json(
      { error: "Failed to evaluate resume against the job description." },
      { status: 500 }
    );
  }
}
