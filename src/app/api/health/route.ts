import { NextResponse } from "next/server";
import { getGeminiStatus } from "@/services/ai/gemini";
import { getSupabaseStatus } from "@/services/db/supabase";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    service: "krypton-ai",
    status: "ok",
    milestone: "M8 — Integrated Platform (M1–M8)",
    integrations: {
      gemini: getGeminiStatus(),
      supabase: getSupabaseStatus(),
    },
    timestamp: new Date().toISOString(),
  });
}
