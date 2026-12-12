"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, X, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { CareerRecommendation } from "@/types";

interface CareerComparisonViewProps {
  comparedRecommendations: CareerRecommendation[];
  onRemoveFromCompare: (careerId: string) => void;
  onSelectTarget: (rec: CareerRecommendation) => void;
  selectedTargetId?: string | null;
}

export function CareerComparisonView({
  comparedRecommendations,
  onRemoveFromCompare,
  onSelectTarget,
  selectedTargetId,
}: CareerComparisonViewProps) {
  if (comparedRecommendations.length < 2) {
    return (
      <Card>
        <CardContent className="p-8 text-center space-y-2">
          <h3 className="text-base font-bold text-[#081B3A]">
            Select at least 2 careers to compare side-by-side
          </h3>
          <p className="text-sm text-[#526484]">
            Click &quot;Compare&quot; on up to 4 careers in the Recommended or
            Browse tabs to inspect competencies, skill gaps, tools, education,
            and projects side-by-side.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Side-by-Side Career Comparison</CardTitle>
        <CardDescription>
          Comparing {comparedRecommendations.length} careers against your
          verified profile evidence
        </CardDescription>
      </CardHeader>

      <CardContent className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#DCE6F7]">
              <th className="w-44 py-3 pr-4 font-bold uppercase tracking-wide text-[#526484]">
                Dimension
              </th>
              {comparedRecommendations.map((rec) => (
                <th key={rec.career.id} className="p-3 align-top">
                  <div className="flex items-start justify-between gap-2 rounded-xl border border-[#D4E3FF] bg-[#EEF4FF]/70 p-3">
                    <div>
                      <Badge variant="outline" className="capitalize mb-1">
                        {rec.career.track}
                      </Badge>
                      <p className="text-sm font-bold text-[#081B3A]">
                        {rec.career.title}
                      </p>
                      <p className="mt-0.5 text-xs font-extrabold text-[#1463FF]">
                        {rec.matchScore}% alignment
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveFromCompare(rec.career.id)}
                      aria-label={`Remove ${rec.career.title}`}
                      className="rounded-lg p-1 text-[#526484] hover:bg-white hover:text-rose-600 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#EEF4FF]">
            <tr>
              <td className="py-3.5 pr-4 font-bold text-[#081B3A] align-top">
                Required Competencies
              </td>
              {comparedRecommendations.map((rec) => (
                <td key={rec.career.id} className="p-3 align-top space-y-1">
                  {rec.career.essentialCompetencies.map((c) => (
                    <div
                      key={c.skill}
                      className="flex items-center justify-between rounded-lg bg-[#FAFCFF] px-2.5 py-1.5 border border-[#E6EEFC]"
                    >
                      <span className="font-medium text-[#081B3A]">
                        {c.skill}
                      </span>
                      <span className="text-[11px] font-bold text-[#1463FF]">
                        L{c.requiredLevel}
                      </span>
                    </div>
                  ))}
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3.5 pr-4 font-bold text-[#081B3A] align-top">
                Your Matched Skills
              </td>
              {comparedRecommendations.map((rec) => (
                <td key={rec.career.id} className="p-3 align-top space-y-1.5">
                  {rec.matchingSkills.length === 0 ? (
                    <span className="text-[#526484]">
                      No fully verified matches yet
                    </span>
                  ) : (
                    rec.matchingSkills.map((s) => (
                      <div
                        key={s.skill}
                        className="flex items-center gap-1.5 text-emerald-700 font-medium"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>{s.skill}</span>
                      </div>
                    ))
                  )}
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3.5 pr-4 font-bold text-[#081B3A] align-top">
                Skill Gaps &amp; Partial
              </td>
              {comparedRecommendations.map((rec) => (
                <td key={rec.career.id} className="p-3 align-top space-y-1.5">
                  {[...rec.missingSkills, ...rec.partiallyMatchingSkills].map(
                    (gap) => (
                      <div
                        key={gap.skill}
                        className="flex items-start gap-1.5 text-[#081B3A]"
                      >
                        <XCircle
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            gap.status === "missing"
                              ? "text-rose-500"
                              : "text-amber-500"
                          }`}
                        />
                        <span>
                          {gap.skill}{" "}
                          <span className="text-[#526484]">
                            (L{gap.demonstratedLevel}→L{gap.requiredLevel})
                          </span>
                        </span>
                      </div>
                    )
                  )}
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3.5 pr-4 font-bold text-[#081B3A] align-top">
                Tools &amp; Technologies
              </td>
              {comparedRecommendations.map((rec) => (
                <td key={rec.career.id} className="p-3 align-top">
                  <div className="flex flex-wrap gap-1">
                    {rec.career.requiredTools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-md bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-medium text-[#1463FF]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3.5 pr-4 font-bold text-[#081B3A] align-top">
                Educational Expectations
              </td>
              {comparedRecommendations.map((rec) => (
                <td
                  key={rec.career.id}
                  className="p-3 align-top text-[#526484] leading-relaxed"
                >
                  {rec.career.educationalExpectations}
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3.5 pr-4 font-bold text-[#081B3A] align-top">
                Suggested Projects
              </td>
              {comparedRecommendations.map((rec) => (
                <td key={rec.career.id} className="p-3 align-top">
                  <ul className="space-y-1 text-[#081B3A]">
                    {rec.career.relevantPracticalProjects.map((proj) => (
                      <li key={proj}>• {proj}</li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3.5 pr-4 font-bold text-[#081B3A] align-top">
                Actions
              </td>
              {comparedRecommendations.map((rec) => {
                const isSelected = selectedTargetId === rec.career.id;
                return (
                  <td key={rec.career.id} className="p-3 align-top space-y-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={isSelected ? "navy" : "default"}
                      className="w-full"
                      onClick={() => onSelectTarget(rec)}
                    >
                      {isSelected ? "Target Selected" : "Select Target Career"}
                    </Button>
                    <Link
                      href={`/career-explorer/${rec.career.id}`}
                      className="block"
                    >
                      <Button variant="outline" size="sm" className="w-full">
                        Details
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
