"use client";

import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Loader2,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { ResumeAnalysisReport } from "@/types";

const MAX_BYTES = 4 * 1024 * 1024;

interface ResumeUploadStepProps {
  existingReport: ResumeAnalysisReport | null;
  onAnalysisComplete: (report: ResumeAnalysisReport) => void;
  onContinueExisting: () => void;
}

function validateSelectedFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  const validExt = lower.endsWith(".pdf") || lower.endsWith(".docx");
  if (!validExt) {
    return "Unsupported file type. Please upload a PDF (.pdf) or Word (.docx) document.";
  }
  if (file.size === 0) {
    return "The selected file is empty (0 bytes).";
  }
  if (file.size > MAX_BYTES) {
    return "File size exceeds 4 MB. Please upload a smaller resume.";
  }
  return null;
}

export function ResumeUploadStep({
  existingReport,
  onAnalysisComplete,
  onContinueExisting,
}: ResumeUploadStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingStage, setProcessingStage] = useState("");
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);

  const handleFilePicked = (file: File) => {
    setError(null);
    const validationError = validateSelectedFile(file);
    if (validationError) {
      setSelectedFile(null);
      if (pdfPreviewUrl) {
        URL.revokeObjectURL(pdfPreviewUrl);
        setPdfPreviewUrl(null);
      }
      setError(validationError);
      return;
    }

    if (pdfPreviewUrl) {
      URL.revokeObjectURL(pdfPreviewUrl);
      setPdfPreviewUrl(null);
    }

    setSelectedFile(file);
    if (file.name.toLowerCase().endsWith(".pdf")) {
      setPdfPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFilePicked(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError("Please select or drop a PDF or DOCX resume first.");
      return;
    }

    setError(null);
    setIsProcessing(true);
    setUploadProgress(15);
    setProcessingStage("Uploading document securely to server...");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const timer1 = setTimeout(() => {
        setUploadProgress(48);
        setProcessingStage("Extracting raw text from PDF/DOCX...");
      }, 300);

      const timer2 = setTimeout(() => {
        setUploadProgress(78);
        setProcessingStage(
          "Structuring resume sections & calibrating skill evidence..."
        );
      }, 900);

      const response = await fetch("/api/resume/analyze", {
        method: "POST",
        body: formData,
      });

      clearTimeout(timer1);
      clearTimeout(timer2);

      const data = (await response.json()) as {
        report?: ResumeAnalysisReport;
        error?: string;
      };

      if (!response.ok || !data.report) {
        setUploadProgress(0);
        setProcessingStage("");
        setError(
          data.error ||
            "Failed to analyze the resume. Please verify the file and try again."
        );
        return;
      }

      setUploadProgress(100);
      setProcessingStage("Analysis complete!");
      onAnalysisComplete(data.report);
    } catch {
      setUploadProgress(0);
      setProcessingStage("");
      setError(
        "Network error while uploading resume. Please check your connection and try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      {existingReport && (
        <Card className="border-[#D4E3FF] bg-[#EEF4FF]/70">
          <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1463FF]" />
              <div>
                <p className="text-sm font-bold text-[#081B3A]">
                  Saved Resume Analysis Available:{" "}
                  {existingReport.fileMeta.fileName}
                </p>
                <p className="text-xs text-[#526484]">
                  Analyzed on{" "}
                  {new Date(existingReport.analyzedAt).toLocaleString()} •{" "}
                  {existingReport.skills.length} skills extracted •{" "}
                  {existingReport.fileMeta.wordCount} words
                </p>
              </div>
            </div>
            <Button variant="default" size="sm" onClick={onContinueExisting}>
              View Saved Report
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Step 1: Upload Your Resume</CardTitle>
                <CardDescription>
                  Upload a real PDF or DOCX resume. Krypton AI extracts actual
                  document text on the server with zero fabricated content.
                </CardDescription>
              </div>
              <Badge variant="outline">PDF &amp; DOCX • Max 4 MB</Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => !isProcessing && fileInputRef.current?.click()}
              className={cn(
                "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all cursor-pointer",
                isDragging
                  ? "border-[#1463FF] bg-[#EEF4FF]"
                  : "border-[#C5D8FA] bg-[#F8FBFF] hover:border-[#1463FF] hover:bg-[#EEF4FF]/50"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFilePicked(file);
                }}
              />

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF4FF] text-[#1463FF] border border-[#D4E3FF]">
                <UploadCloud className="h-7 w-7" />
              </div>

              <p className="mt-4 text-sm font-bold text-[#081B3A]">
                Drag and drop your resume here, or click to browse
              </p>
              <p className="mt-1 text-xs text-[#526484]">
                Supports selectable-text <code>.pdf</code> and Word{" "}
                <code>.docx</code> files up to 4 MB
              </p>
            </div>

            {selectedFile && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE6F7] bg-white p-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#1463FF]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#081B3A] truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-[#526484]">
                      {(selectedFile.size / 1024).toFixed(1)} KB • Ready for
                      extraction
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    "Extract & Analyse Resume"
                  )}
                </Button>
              </div>
            )}

            {isProcessing && (
              <div className="rounded-xl border border-[#D4E3FF] bg-[#F8FBFF] p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#081B3A]">{processingStage}</span>
                  <span className="text-[#1463FF]">{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-start gap-2.5 rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5 text-xs text-[#526484]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1463FF]" />
              <span>
                Document extraction runs strictly on the server. AI credentials
                never reach the browser, and a deterministic parser fallback
                operates automatically if Gemini API is unconfigured.
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Preview Panel */}
        <Card className="lg:col-span-5 flex flex-col">
          <CardHeader>
            <CardTitle className="text-base">Document Preview</CardTitle>
            <CardDescription>
              {pdfPreviewUrl
                ? "Live PDF preview before extraction"
                : selectedFile
                ? "DOCX text will be previewed right after extraction"
                : "Select a resume to preview file details"}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            {pdfPreviewUrl ? (
              <iframe
                src={pdfPreviewUrl}
                title="Uploaded PDF Preview"
                className="h-[340px] w-full rounded-xl border border-[#DCE6F7] bg-white"
              />
            ) : existingReport && !selectedFile ? (
              <div className="h-[340px] overflow-y-auto rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5 font-mono text-xs leading-relaxed text-[#081B3A] whitespace-pre-wrap">
                {existingReport.rawText}
              </div>
            ) : (
              <div className="flex h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE6F7] bg-[#FAFCFF] p-6 text-center text-xs text-[#526484]">
                <FileText className="mb-2 h-8 w-8 text-[#9CC0FF]" />
                {selectedFile
                  ? `Selected "${selectedFile.name}". Click "Extract & Analyse Resume" to inspect extracted text and structured intelligence.`
                  : "No document selected yet."}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
