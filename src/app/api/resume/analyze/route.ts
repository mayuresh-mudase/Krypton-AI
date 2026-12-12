import { NextResponse } from "next/server";
import { parseResumeDeterministic } from "@/lib/resume-parser";
import { analyzeResumeWithGemini } from "@/services/ai/gemini";
import {
  DocumentExtractionError,
  extractResumeDocument,
} from "@/services/documents/extractText";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a PDF or DOCX resume file." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const doc = await extractResumeDocument({
      buffer,
      fileName: file.name,
      mimeType: file.type,
    });

    const geminiResult = await analyzeResumeWithGemini({ doc });
    const report = geminiResult.ok
      ? geminiResult.report
      : parseResumeDeterministic({
          doc,
          fallbackReason: geminiResult.reason,
        });

    return NextResponse.json({ report }, { status: 200 });
  } catch (error) {
    if (error instanceof DocumentExtractionError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }

    console.error("[resume/analyze] Unexpected error:", error);
    return NextResponse.json(
      {
        error:
          "An unexpected error occurred while processing the resume. Please try another PDF or DOCX file.",
      },
      { status: 500 }
    );
  }
}
