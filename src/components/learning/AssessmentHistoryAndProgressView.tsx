"use client";

import React, { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Hammer,
  Layers,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { calculateRoadmapMetrics } from "@/lib/roadmap-engine";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const emptySubscribe = () => () => {};

export function AssessmentHistoryView() {
  const { learningStudio } = useStudent();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Assessment History</CardTitle>
            <CardDescription>
              Persistent log of all Knowledge Assessments taken in Learning
              Studio
            </CardDescription>
          </div>
          <Badge variant="default">
            {learningStudio.assessmentHistory.length} attempt(s)
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {learningStudio.assessmentHistory.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#DCE6F7] p-6 text-center text-xs text-[#526484]">
            No assessments submitted yet. Open the Knowledge Assessments tab to
            complete a multi-format quiz.
          </p>
        ) : (
          <div className="space-y-3">
            {learningStudio.assessmentHistory.map((att) => (
              <div
                key={att.id}
                className="flex flex-col gap-2 rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#081B3A]">
                      {att.topic}
                    </span>
                    <Badge variant="outline">{att.difficulty}</Badge>
                    {att.linkedRoadmapDay && (
                      <Badge variant="default">
                        Roadmap Day {att.linkedRoadmapDay}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#526484]">
                    Completed {new Date(att.completedAt).toLocaleString()} •{" "}
                    {att.earnedPoints}/{att.totalPoints} points across{" "}
                    {att.questionCount} questions
                  </p>
                </div>

                <Badge
                  variant={att.scorePercent >= 70 ? "success" : "warning"}
                  className="text-sm px-3 py-1 self-start sm:self-center"
                >
                  {att.scorePercent}%
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function LearningProgressView() {
  const { learningStudio, roadmap } = useStudent();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const flashcardEntries = Object.values(learningStudio.flashcardStatuses);
  const understoodCards = flashcardEntries.filter(
    (s) => s === "understood"
  ).length;
  const revisionCards = flashcardEntries.filter(
    (s) => s === "revision"
  ).length;
  const exercisesDone = Object.keys(learningStudio.exerciseSubmissions).length;
  const projectsSubmitted = Object.values(
    learningStudio.exerciseSubmissions
  ).filter((s) => Boolean(s.artifactUrl)).length;

  const avgQuizScore =
    learningStudio.assessmentHistory.length > 0
      ? Math.round(
          learningStudio.assessmentHistory.reduce(
            (sum, a) => sum + a.scorePercent,
            0
          ) / learningStudio.assessmentHistory.length
        )
      : 0;

  const roadmapMetrics = roadmap ? calculateRoadmapMetrics(roadmap) : null;

  const chartData = [
    {
      metric: "Resources",
      count: learningStudio.recentlyViewedResources.length,
    },
    { metric: "Bookmarks", count: learningStudio.bookmarkedResourceIds.length },
    { metric: "Cards Done", count: understoodCards },
    { metric: "Quizzes", count: learningStudio.assessmentHistory.length },
    { metric: "Exercises", count: exercisesDone },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-[#526484]">
              <BookOpen className="h-3.5 w-3.5 text-[#1463FF]" />
              <span>Viewed</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {learningStudio.recentlyViewedResources.length}
            </p>
            <p className="text-[11px] text-[#526484]">Resources opened</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-[#526484]">
              <Layers className="h-3.5 w-3.5 text-[#1463FF]" />
              <span>Flashcards</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {understoodCards}
            </p>
            <p className="text-[11px] text-[#526484]">
              {revisionCards} marked for revision
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-[#526484]">
              <ClipboardCheck className="h-3.5 w-3.5 text-[#1463FF]" />
              <span>Quizzes</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {learningStudio.assessmentHistory.length}
            </p>
            <p className="text-[11px] text-[#526484]">
              Avg score: {avgQuizScore}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-[#526484]">
              <Hammer className="h-3.5 w-3.5 text-[#1463FF]" />
              <span>Exercises</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {exercisesDone}
            </p>
            <p className="text-[11px] text-[#526484]">
              {projectsSubmitted} with repo links
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-[#526484]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1463FF]" />
              <span>Deliverables</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {roadmapMetrics ? roadmapMetrics.deliverablesSubmitted : 0}
            </p>
            <p className="text-[11px] text-[#526484]">Roadmap logs</p>
          </CardContent>
        </Card>

        <Card className="border-[#D4E3FF] bg-[#EEF4FF]/60">
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-[#1463FF]">
              <Award className="h-3.5 w-3.5" />
              <span>Milestones</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#081B3A]">
              {roadmapMetrics ? roadmapMetrics.completedCount : 0}/60
            </p>
            <p className="text-[11px] text-[#526484]">Roadmap days done</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Learning Studio Activity Breakdown
          </CardTitle>
          <CardDescription>
            Persisted activity counts across resources, flashcards, quizzes,
            and exercises
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-56 w-full rounded-xl border border-[#EEF4FF] bg-[#FAFCFF] p-3">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E4ECF9"
                  />
                  <XAxis
                    dataKey="metric"
                    tick={{ fill: "#526484", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#8A9BB8", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#EEF4FF" }}
                    contentStyle={{
                      backgroundColor: "#071736",
                      border: "none",
                      borderRadius: "10px",
                      color: "#FFFFFF",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="#1463FF"
                    radius={[8, 8, 0, 0]}
                    barSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[#526484]">
                Loading learning progress chart...
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
