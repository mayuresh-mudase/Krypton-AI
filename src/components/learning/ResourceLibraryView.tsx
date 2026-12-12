"use client";

import React, { useMemo, useState } from "react";
import {
  Bookmark,
  BookOpen,
  Clock,
  ExternalLink,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import {
  CURATED_LEARNING_RESOURCES,
  RESOURCE_CAREER_CATEGORIES,
} from "@/data/learningResources";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { DifficultyLevel, ResourceCareerCategory } from "@/types";

export function ResourceLibraryView() {
  const {
    roadmap,
    learningStudio,
    toggleBookmarkResource,
    recordResourceViewed,
  } = useStudent();

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "All" | ResourceCareerCategory
  >("All");
  const [difficultyFilter, setDifficultyFilter] = useState<
    "All" | DifficultyLevel
  >("All");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const filteredResources = useMemo(() => {
    return CURATED_LEARNING_RESOURCES.filter((res) => {
      const catOk =
        categoryFilter === "All" || res.careerCategory === categoryFilter;
      const diffOk =
        difficultyFilter === "All" || res.difficultyLevel === difficultyFilter;
      const bmOk =
        !bookmarkedOnly ||
        learningStudio.bookmarkedResourceIds.includes(res.id);
      const q = searchQuery.trim().toLowerCase();
      const qOk =
        !q ||
        (res.title || res.name).toLowerCase().includes(q) ||
        res.provider.toLowerCase().includes(q) ||
        (res.description || res.topicCovered).toLowerCase().includes(q) ||
        res.relatedSkill.toLowerCase().includes(q);
      return catOk && diffOk && bmOk && qOk;
    });
  }, [
    searchQuery,
    categoryFilter,
    difficultyFilter,
    bookmarkedOnly,
    learningStudio.bookmarkedResourceIds,
  ]);

  const activeRoadmapResources = useMemo(() => {
    if (!roadmap) return [];
    const nextPending =
      roadmap.days.find((d) => d.status !== "completed") ?? roadmap.days[0];
    return nextPending ? nextPending.resources : [];
  }, [roadmap]);

  return (
    <div className="space-y-5">
      {/* Roadmap Connected Resources */}
      {activeRoadmapResources.length > 0 && roadmap && (
        <Card className="border-[#D4E3FF] bg-[#EEF4FF]/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm sm:text-base">
              Recommended for Your Active Roadmap ({roadmap.careerTitle})
            </CardTitle>
            <CardDescription className="text-xs">
              Linked directly to your next pending roadmap day
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {activeRoadmapResources.map((res) => (
              <a
                key={res.id}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  recordResourceViewed(res.id, res.title || res.name)
                }
                className="flex items-center justify-between gap-3 rounded-xl border border-[#BCD4FF] bg-white p-3.5 hover:border-[#1463FF] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#081B3A] truncate">
                    {res.title || res.name}
                  </p>
                  <p className="text-xs text-[#526484] truncate">
                    {res.provider} • {res.relatedSkill}
                  </p>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-[#1463FF]" />
              </a>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Search & Filters */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Free Learning Resource Library</CardTitle>
              <CardDescription>
                {CURATED_LEARNING_RESOURCES.length} curated official docs,
                courses, and tutorials across 11 engineering categories.
              </CardDescription>
            </div>
            <Badge variant="success">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified External URLs
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#8A9BB8]" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, skill, or provider..."
                className="pl-10"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(
                    e.target.value as "All" | ResourceCareerCategory
                  )
                }
                aria-label="Filter by career category"
                className="flex h-10 w-full rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm text-[#081B3A]"
              >
                <option value="All">All 11 Categories</option>
                {RESOURCE_CAREER_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <select
                value={difficultyFilter}
                onChange={(e) =>
                  setDifficultyFilter(e.target.value as "All" | DifficultyLevel)
                }
                aria-label="Filter by difficulty"
                className="flex h-10 w-full rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm text-[#081B3A]"
              >
                <option value="All">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <Button
                type="button"
                variant={bookmarkedOnly ? "default" : "outline"}
                className="w-full"
                onClick={() => setBookmarkedOnly((v) => !v)}
              >
                <Bookmark className="h-4 w-4" />
                Saved ({learningStudio.bookmarkedResourceIds.length})
              </Button>
            </div>
          </div>

          {/* Resource Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((res) => {
              const isBookmarked =
                learningStudio.bookmarkedResourceIds.includes(res.id);

              return (
                <div
                  key={res.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#DCE6F7] bg-[#FAFCFF] p-4 transition-all hover:border-[#9CC0FF] hover:bg-white"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="default">{res.careerCategory}</Badge>
                        <Badge variant="outline">{res.difficultyLevel}</Badge>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBookmarkResource(res.id)}
                        aria-label={
                          isBookmarked
                            ? `Remove bookmark for ${res.title || res.name}`
                            : `Bookmark ${res.title || res.name}`
                        }
                        className={cn(
                          "rounded-lg p-1.5 transition-colors cursor-pointer",
                          isBookmarked
                            ? "bg-[#EEF4FF] text-[#1463FF]"
                            : "text-[#8A9BB8] hover:text-[#1463FF]"
                        )}
                      >
                        <Bookmark
                          className={cn(
                            "h-4 w-4",
                            isBookmarked && "fill-current"
                          )}
                        />
                      </button>
                    </div>

                    <h4 className="mt-2.5 text-sm font-bold text-[#081B3A]">
                      {res.title || res.name}
                    </h4>
                    <p className="text-[11px] font-semibold text-[#1463FF] mt-0.5">
                      {res.provider} • {res.resourceType}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#526484]">
                      {res.description || res.topicCovered}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2.5 border-t border-[#E6EEFC] pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                      <span className="text-[#526484]">
                        Skill:{" "}
                        <strong className="text-[#081B3A]">
                          {res.relatedSkill}
                        </strong>
                      </span>
                      <Badge variant="success">
                        {res.isFree ? "Free" : "Paid"}
                      </Badge>
                    </div>

                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        recordResourceViewed(res.id, res.title || res.name)
                      }
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#EEF4FF] px-3 py-2 text-xs font-semibold text-[#1463FF] hover:bg-[#1463FF] hover:text-white transition-colors"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Open Resource
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredResources.length === 0 && (
            <p className="rounded-xl border border-dashed border-[#DCE6F7] p-6 text-center text-xs text-[#526484]">
              No resources match the selected filters. Try clearing search or
              category filters.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Recently Viewed Resources */}
      {learningStudio.recentlyViewedResources.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-base">
                Recently Viewed Resources
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {learningStudio.recentlyViewedResources.map((item) => {
              const resource = CURATED_LEARNING_RESOURCES.find(
                (r) => r.id === item.resourceId
              );
              if (!resource) return null;
              return (
                <a
                  key={item.resourceId}
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] px-3 py-1.5 text-xs font-medium text-[#081B3A] hover:border-[#1463FF]"
                >
                  <span>{item.title}</span>
                  <ExternalLink className="h-3 w-3 text-[#1463FF]" />
                </a>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
