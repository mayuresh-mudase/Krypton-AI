"use client";

import React, { useSyncExternalStore } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, History, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  InternshipReadinessReport,
  ReadinessSnapshot,
} from "@/types";

const emptySubscribe = () => () => {};

interface ReadinessReportAndHistoryViewProps {
  report: InternshipReadinessReport;
  history: ReadinessSnapshot[];
}

function buildMarkdownReport(report: InternshipReadinessReport): string {
  const lines: string[] = [
    `# Krypton AI — Internship Readiness Report`,
    ``,
    `- **Selected Career:** ${report.careerTitle} (${report.track.toUpperCase()})`,
    `- **Evaluated At:** ${new Date(report.evaluatedAt).toLocaleString()}`,
    `- **Overall Readiness Score:** ${
      report.overallScore !== null
        ? `${report.overallScore}/100`
        : "Not assessed"
    }`,
    `- **Calculation Basis:** ${report.calculationExplanation}`,
    ``,
    `> ${report.disclaimer}`,
    ``,
    `## Dimension Breakdown`,
    ...report.categories.map(
      (c) =>
        `- **${c.label}** (Weight ${c.weight}%): ${
          c.score !== null ? `${c.score}%` : "Not assessed"
        } — ${c.summary}`
    ),
    ``,
    `## Demonstrated Strengths`,
    ...(report.demonstratedStrengths.length > 0
      ? report.demonstratedStrengths.map((s) => `- ${s}`)
      : ["- None verified yet"]),
    ``,
    `## Missing Skills & Evidence`,
    ...(report.missingEvidence.length > 0
      ? report.missingEvidence.map((m) => `- ${m}`)
      : ["- No missing evidence flagged"]),
    ``,
    `## Prioritized Next Steps`,
    ...report.improvementPlan.map(
      (a) =>
        `- **[${a.priority}] ${a.identifiedWeakness}**: ${a.specificAction} (Deliverable: ${a.expectedDeliverable})`
    ),
  ];
  return lines.join("\n");
}

export function ReadinessReportAndHistoryView({
  report,
  history,
}: ReadinessReportAndHistoryViewProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const handleDownloadReport = () => {
    const md = buildMarkdownReport(report);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Krypton_Readiness_Report_${report.careerId}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const trendData = [...history]
    .reverse()
    .filter((h) => h.overallScore !== null)
    .map((h, i) => ({
      run: `#${i + 1}`,
      score: h.overallScore,
      career: h.careerTitle,
    }));

  return (
    <div className="space-y-6">
      {/* Detailed Printable/Downloadable Report */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Internship Readiness Report</CardTitle>
              <CardDescription>
                Structured summary grounded in your verified platform evidence
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleDownloadReport}
              >
                <Download className="h-4 w-4" />
                Download (.md)
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="h-4 w-4" />
                Print Report
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent
          id="krypton-printable-readiness-report"
          className="space-y-4 text-xs sm:text-sm"
        >
          <div className="rounded-2xl border border-[#D4E3FF] bg-[#F8FBFF] p-4 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-[#081B3A]">
                {report.careerTitle}
              </h3>
              <Badge variant="navy">
                Readiness:{" "}
                {report.overallScore !== null
                  ? `${report.overallScore}/100`
                  : "Not assessed"}
              </Badge>
            </div>
            <p className="text-xs text-[#526484]">
              {report.calculationExplanation}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#DCE6F7] bg-white p-4 space-y-2">
              <h4 className="font-bold text-[#081B3A]">
                Demonstrated Strengths
              </h4>
              {report.demonstratedStrengths.length === 0 ? (
                <p className="text-xs text-[#526484]">
                  No practical strengths verified yet.
                </p>
              ) : (
                <ul className="list-disc pl-4 space-y-1 text-xs text-[#081B3A]">
                  {report.demonstratedStrengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-[#DCE6F7] bg-white p-4 space-y-2">
              <h4 className="font-bold text-[#081B3A]">
                Missing Skills &amp; Evidence
              </h4>
              {report.weakAreas.length === 0 &&
              report.missingEvidence.length === 0 ? (
                <p className="text-xs text-emerald-700">
                  No major missing evidence flagged.
                </p>
              ) : (
                <ul className="list-disc pl-4 space-y-1 text-xs text-[#526484]">
                  {[...report.weakAreas, ...report.missingEvidence].map(
                    (m, i) => (
                      <li key={i}>{m}</li>
                    )
                  )}
                </ul>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#DCE6F7] bg-white p-4 space-y-2">
            <h4 className="font-bold text-[#081B3A]">
              Category Readiness Summary
            </h4>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              {report.categories.map((cat) => (
                <div
                  key={cat.key}
                  className="rounded-lg border border-[#EEF4FF] bg-[#FAFCFF] p-2.5 flex justify-between gap-2"
                >
                  <span className="font-semibold text-[#081B3A]">
                    {cat.label}
                  </span>
                  <span className="font-bold text-[#1463FF]">
                    {cat.score !== null ? `${cat.score}%` : "Not assessed"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress Tracking Over Time */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#1463FF]" />
            <div>
              <CardTitle className="text-base">
                Readiness Progress Over Time ({history.length} Snapshot(s))
              </CardTitle>
              <CardDescription>
                Saved readiness snapshots recalculate from real evidence without
                artificial inflation
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {trendData.length >= 2 && mounted && (
            <div className="h-52 w-full rounded-xl border border-[#EEF4FF] bg-[#FAFCFF] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4ECF9" />
                  <XAxis dataKey="run" tick={{ fill: "#526484", fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: "#8A9BB8", fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#1463FF"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#1463FF" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {history.length === 0 ? (
            <p className="text-xs text-[#526484]">
              Click &quot;Save Snapshot&quot; on the Overview tab to record your
              readiness score over time.
            </p>
          ) : (
            <div className="space-y-2">
              {history.map((snap, idx) => {
                const prev = history[idx + 1];
                const delta =
                  snap.overallScore !== null &&
                  prev?.overallScore !== null &&
                  prev?.overallScore !== undefined
                    ? snap.overallScore - prev.overallScore
                    : null;

                return (
                  <div
                    key={snap.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#081B3A]">
                        {snap.careerTitle}
                      </p>
                      <p className="text-[#526484]">
                        {new Date(snap.savedAt).toLocaleString()} •{" "}
                        {snap.assessedCategoriesCount}/6 assessed
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {delta !== null && (
                        <Badge
                          variant={
                            delta > 0
                              ? "success"
                              : delta < 0
                              ? "warning"
                              : "outline"
                          }
                        >
                          {delta > 0 ? `+${delta}` : delta} pts
                        </Badge>
                      )}
                      <Badge variant="default">
                        {snap.overallScore !== null
                          ? `${snap.overallScore}/100`
                          : "Not assessed"}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
