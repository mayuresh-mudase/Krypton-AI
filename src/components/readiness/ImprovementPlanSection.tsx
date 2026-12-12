"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check, ListChecks } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ReadinessActionItem } from "@/types";

interface ImprovementPlanSectionProps {
  careerTitle: string;
  items: ReadinessActionItem[];
  completedActionIds: string[];
  onToggleAction: (id: string) => void;
}

export function ImprovementPlanSection({
  careerTitle,
  items,
  completedActionIds,
  onToggleAction,
}: ImprovementPlanSectionProps) {
  const completedCount = items.filter((i) =>
    completedActionIds.includes(i.id)
  ).length;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-[#1463FF]" />
            <div>
              <CardTitle>
                Personalized Improvement Plan — {careerTitle}
              </CardTitle>
              <CardDescription>
                Prioritized, role-specific actions backed by your current
                readiness gaps.
              </CardDescription>
            </div>
          </div>
          <Badge variant="default">
            {completedCount}/{items.length} completed
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 text-xs text-emerald-900">
            All readiness improvement items for {careerTitle} have supporting
            evidence! Continue maintaining assessment &amp; interview sharpness.
          </p>
        ) : (
          items.map((item) => {
            const done = completedActionIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={cn(
                  "rounded-2xl border p-4 transition-all",
                  done
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-[#DCE6F7] bg-[#FAFCFF]"
                )}
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleAction(item.id)}
                      aria-label={`Mark "${item.identifiedWeakness}" completed`}
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border cursor-pointer transition-colors",
                        done
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-[#BFD3F5] bg-white"
                      )}
                    >
                      {done && <Check className="h-3.5 w-3.5" />}
                    </button>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4
                          className={cn(
                            "text-sm font-bold",
                            done
                              ? "line-through text-[#526484]"
                              : "text-[#081B3A]"
                          )}
                        >
                          {item.identifiedWeakness}
                        </h4>
                        <Badge
                          variant={
                            item.priority === "High"
                              ? "danger"
                              : item.priority === "Medium"
                              ? "warning"
                              : "default"
                          }
                        >
                          {item.priority} Priority
                        </Badge>
                      </div>

                      <p className="text-xs text-[#526484]">
                        <strong>Why it matters:</strong> {item.whyItMatters}
                      </p>
                      <p className="text-xs text-[#081B3A]">
                        <strong>Action:</strong> {item.specificAction}
                      </p>
                      <p className="text-xs text-[#1463FF] font-medium">
                        <strong>Expected Deliverable:</strong>{" "}
                        {item.expectedDeliverable}
                      </p>
                    </div>
                  </div>

                  <Link href={item.relatedHref} className="shrink-0">
                    <Button variant="outline" size="sm">
                      {item.relatedLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
