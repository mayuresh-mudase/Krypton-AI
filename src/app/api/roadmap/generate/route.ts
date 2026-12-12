import { NextResponse } from "next/server";
import { getOccupationalProfileById } from "@/data/occupationalDatabase";
import { readJsonBody } from "@/lib/api-utils";
import { generatePersonalizedRoadmap } from "@/lib/roadmap-engine";
import { enrichRoadmapWithGemini } from "@/services/ai/gemini";
import type {
  ResumeAnalysisReport,
  RoadmapSettings,
  StudentProfile,
} from "@/types";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const parsed = await readJsonBody<{
      careerId?: string;
      profile?: StudentProfile;
      resumeReport?: ResumeAnalysisReport | null;
      settings?: Partial<RoadmapSettings>;
      previousAssessments?: { competency: string; score: number }[];
    }>(request);
    if (!parsed.ok) return parsed.response;
    const body = parsed.data;

    if (!body.careerId || !body.profile) {
      return NextResponse.json(
        { error: "Both careerId and student profile are required." },
        { status: 400 }
      );
    }

    const career = getOccupationalProfileById(body.careerId);
    if (!career) {
      return NextResponse.json(
        { error: `Unknown career ID: ${body.careerId}` },
        { status: 404 }
      );
    }

    const baseRoadmap = generatePersonalizedRoadmap({
      career,
      profile: body.profile,
      resumeReport: body.resumeReport ?? null,
      settings: body.settings,
      previousAssessments: body.previousAssessments ?? [],
    });

    if (baseRoadmap.days.length !== 60) {
      return NextResponse.json(
        { error: "Roadmap validation failed: expected exactly 60 days." },
        { status: 500 }
      );
    }

    const geminiResult = await enrichRoadmapWithGemini({
      roadmap: baseRoadmap,
      profile: body.profile,
    });

    const roadmap = geminiResult.ok
      ? geminiResult.roadmap
      : {
          ...baseRoadmap,
          fallbackReason: geminiResult.reason,
        };

    return NextResponse.json({ roadmap }, { status: 200 });
  } catch (error) {
    console.error("[roadmap/generate] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unable to generate personalized 60-day roadmap." },
      { status: 500 }
    );
  }
}
