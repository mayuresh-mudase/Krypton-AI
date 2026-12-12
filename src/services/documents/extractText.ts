import mammoth from "mammoth";
import { extractText } from "unpdf";

export const MAX_RESUME_FILE_BYTES = 4 * 1024 * 1024; // 4 MB (Vercel Serverless body limit safe)

export interface ExtractedDocument {
  fileName: string;
  fileType: "pdf" | "docx";
  fileSizeBytes: number;
  pageCount?: number;
  wordCount: number;
  rawText: string;
}

export class DocumentExtractionError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "DocumentExtractionError";
    this.statusCode = statusCode;
  }
}

function detectFileType(
  fileName: string,
  mimeType: string
): "pdf" | "docx" | null {
  const lowerName = fileName.toLowerCase();
  const lowerMime = mimeType.toLowerCase();

  if (lowerName.endsWith(".pdf") || lowerMime === "application/pdf") {
    return "pdf";
  }

  if (
    lowerName.endsWith(".docx") ||
    lowerMime ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return "docx";
  }

  return null;
}

function normalizeExtractedText(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function extractResumeDocument(params: {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
}): Promise<ExtractedDocument> {
  const { buffer, fileName, mimeType } = params;

  if (!fileName || !buffer || buffer.length === 0) {
    throw new DocumentExtractionError(
      "The uploaded file is empty. Please choose a valid PDF or DOCX resume.",
      400
    );
  }

  if (buffer.length > MAX_RESUME_FILE_BYTES) {
    throw new DocumentExtractionError(
      "File size exceeds the 4 MB limit. Please upload a smaller PDF or DOCX file.",
      413
    );
  }

  const fileType = detectFileType(fileName, mimeType);
  if (!fileType) {
    throw new DocumentExtractionError(
      "Unsupported file format. Only PDF (.pdf) and Word (.docx) resumes are supported.",
      415
    );
  }

  let rawText = "";
  let pageCount: number | undefined;

  if (fileType === "pdf") {
    const header = buffer.subarray(0, 5).toString("ascii");
    if (!header.startsWith("%PDF")) {
      throw new DocumentExtractionError(
        "The uploaded PDF file appears corrupted or invalid.",
        422
      );
    }

    try {
      const result = await extractText(new Uint8Array(buffer), {
        mergePages: true,
      });
      pageCount = result.totalPages;
      rawText = Array.isArray(result.text)
        ? result.text.join("\n")
        : String(result.text ?? "");
    } catch {
      throw new DocumentExtractionError(
        "Unable to read text from this PDF. It may be encrypted, corrupted, or password-protected.",
        422
      );
    }
  } else {
    const zipHeader = buffer.subarray(0, 2).toString("ascii");
    if (zipHeader !== "PK") {
      throw new DocumentExtractionError(
        "The uploaded DOCX file appears corrupted or is not a valid .docx archive.",
        422
      );
    }

    try {
      const result = await mammoth.extractRawText({ buffer });
      rawText = result.value ?? "";
    } catch {
      throw new DocumentExtractionError(
        "Unable to read text from this DOCX file. Please ensure it is a valid Word document.",
        422
      );
    }
  }

  const normalized = normalizeExtractedText(rawText);
  const compactLength = normalized.replace(/\s+/g, "").length;

  if (compactLength < 30) {
    throw new DocumentExtractionError(
      "No readable text was found in this document. If this is a scanned image PDF, please upload a selectable-text PDF or DOCX.",
      422
    );
  }

  const wordCount = normalized.split(/\s+/).filter(Boolean).length;

  return {
    fileName,
    fileType,
    fileSizeBytes: buffer.length,
    pageCount,
    wordCount,
    rawText: normalized,
  };
}
