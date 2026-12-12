import { NextResponse } from "next/server";
import { readJsonBody } from "@/lib/api-utils";
import { matchJobDescriptionDeterministic } from "@/lib/jd-matcher";
import { matchJobDescriptionWithGemini } from "@/services/ai/gemini";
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
    if (jdText.length < 30) {
      return NextResponse.json(
        {
          error:
            "Please paste a fuller job description (at least 30 characters) for meaningful matching.",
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
        { error: "A valid analyzed resume report is required before matching." },
        { status: 400 }
      );
    }

    const geminiResult = await matchJobDescriptionWithGemini({
      report: body.report,
      jobDescriptionText: jdText,
    });

    const match = geminiResult.ok
      ? geminiResult.match
      : matchJobDescriptionDeterministic({
          report: body.report,
          jobDescriptionText: jdText,
          fallbackReason: geminiResult.reason,
        });

    return NextResponse.json({ match }, { status: 200 });
  } catch (error) {
    console.error("[resume/match-jd] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unable to analyze job description match right now." },
      { status: 500 }
    );
  }
}
