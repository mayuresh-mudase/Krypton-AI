"use client";

import React from "react";
import { Check, Code2, Cpu, Layers } from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { HARDWARE_DOMAINS, SOFTWARE_DOMAINS } from "@/data/careers";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { CareerDomain, CareerPreference } from "@/types";

const TRACK_CARDS: {
  value: CareerPreference;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    value: "hardware",
    title: "Hardware Engineering",
    subtitle: "Embedded, VLSI, Electronics, PCB, IoT & Validation",
    icon: Cpu,
  },
  {
    value: "software",
    title: "Software Engineering",
    subtitle: "SWE, AI/ML, Data Science, Cloud, Security & DevOps",
    icon: Code2,
  },
  {
    value: "both",
    title: "Both (Hardware + Software)",
    subtitle: "Cross-disciplinary robotics, firmware-cloud & full systems",
    icon: Layers,
  },
];

function DomainGrid({
  title,
  domains,
  selectedIds,
  onToggle,
}: {
  title: string;
  domains: CareerDomain[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <div className="space-y-3">
      <h4 className="text-xs font-bold uppercase tracking-wider text-[#526484]">
        {title}
      </h4>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {domains.map((domain) => {
          const isSelected = selectedIds.includes(domain.id);
          return (
            <button
              key={domain.id}
              type="button"
              onClick={() => onToggle(domain.id)}
              className={cn(
                "flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                isSelected
                  ? "border-[#1463FF] bg-[#EEF4FF]/70 shadow-xs"
                  : "border-[#DCE6F7] bg-white hover:border-[#9CC0FF]"
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-bold text-[#081B3A]">
                    {domain.name}
                  </span>
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs",
                      isSelected
                        ? "border-[#1463FF] bg-[#1463FF] text-white"
                        : "border-[#CBD9F2] bg-[#F8FBFF] text-transparent"
                    )}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#526484]">
                  {domain.description}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-1">
                {domain.coreTools.slice(0, 3).map((tool) => (
                  <span
                    key={tool}
                    className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#526484] border border-[#E6EEFC]"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CareerPreferenceSelector() {
  const { profile, setCareerPreference, toggleTargetDomain } = useStudent();

  const showHardware =
    profile.careerPreference === "hardware" ||
    profile.careerPreference === "both";
  const showSoftware =
    profile.careerPreference === "software" ||
    profile.careerPreference === "both";

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Career Preference & Target Domains</CardTitle>
            <CardDescription>
              Choose Hardware, Software, or Both — then pin the engineering
              tracks you are targeting for internships.
            </CardDescription>
          </div>
          <Badge variant="default">
            {profile.targetDomains.length} domains selected
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Track Selector */}
        <div className="grid gap-3 md:grid-cols-3">
          {TRACK_CARDS.map((card) => {
            const Icon = card.icon;
            const active = profile.careerPreference === card.value;

            return (
              <button
                key={card.value}
                type="button"
                onClick={() => setCareerPreference(card.value)}
                className={cn(
                  "flex flex-col items-start rounded-2xl border p-4 text-left transition-all cursor-pointer",
                  active
                    ? "border-[#1463FF] bg-[#EEF4FF] ring-2 ring-[#1463FF]/15"
                    : "border-[#DCE6F7] bg-[#FAFCFF] hover:border-[#9CC0FF] hover:bg-white"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl",
                      active
                        ? "bg-[#1463FF] text-white"
                        : "bg-white text-[#1463FF] border border-[#DCE6F7]"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  {active && <Badge variant="default">Active Track</Badge>}
                </div>
                <h3 className="mt-3 text-sm font-bold text-[#081B3A]">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs text-[#526484]">{card.subtitle}</p>
              </button>
            );
          })}
        </div>

        {/* Domains Selector */}
        <div className="space-y-6">
          {showHardware && (
            <DomainGrid
              title="Hardware Engineering Categories"
              domains={HARDWARE_DOMAINS}
              selectedIds={profile.targetDomains}
              onToggle={toggleTargetDomain}
            />
          )}

          {showSoftware && (
            <DomainGrid
              title="Software Engineering Categories"
              domains={SOFTWARE_DOMAINS}
              selectedIds={profile.targetDomains}
              onToggle={toggleTargetDomain}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
