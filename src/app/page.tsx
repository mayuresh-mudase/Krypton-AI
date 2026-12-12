import React from "react";
import { WelcomeAndPreferenceBanner } from "@/components/dashboard/WelcomeAndPreferenceBanner";
import { ReadinessOverviewCard } from "@/components/dashboard/ReadinessOverviewCard";
import { SkillsOverviewCard } from "@/components/dashboard/SkillsOverviewCard";
import { CareerPathwaysCard } from "@/components/dashboard/CareerPathwaysCard";
import { SkillGapsCard } from "@/components/dashboard/SkillGapsCard";
import { RoadmapProgressCard } from "@/components/dashboard/RoadmapProgressCard";
import { ActivityAndMilestonesSection } from "@/components/dashboard/ActivityAndMilestonesSection";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <WelcomeAndPreferenceBanner />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ReadinessOverviewCard />
        </div>
        <div className="lg:col-span-6">
          <SkillsOverviewCard />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CareerPathwaysCard />
        </div>
        <div className="lg:col-span-5">
          <SkillGapsCard />
        </div>
      </div>

      <RoadmapProgressCard />

      <ActivityAndMilestonesSection />
    </div>
  );
}
