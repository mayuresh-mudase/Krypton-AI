import { DEMO_STUDENT_PROFILE } from "@/data/demoStudent";
import { CURATED_LEARNING_RESOURCES } from "@/data/learningResources";
import {
  DEMO_ASSESSMENT_QUESTIONS,
  DEMO_FLASHCARDS,
  PRACTICAL_EXERCISES,
} from "@/data/learningStudioData";
import { getOccupationalProfileById } from "@/data/occupationalDatabase";
import {
  computeOverallAttemptScore,
  evaluateObjectiveQuestion,
  evaluateShortAnswerDeterministic,
} from "@/lib/assessment-engine";
import { evaluateResumeAtsHeuristic } from "@/lib/ats-evaluator";
import {
  DEFAULT_RECOMMENDATION_WEIGHTS,
  evaluateCareerSkillGaps,
  recommendCareersForStudent,
} from "@/lib/career-engine";
import {
  buildInterviewQuestions,
  evaluateInterviewAnswerDeterministic,
} from "@/lib/interview-engine";
import {
  DEFAULT_READINESS_WEIGHTS,
  evaluateInternshipReadiness,
} from "@/lib/readiness-engine";
import {
  composeOptimizedResume,
  generateGroundedOptimizerSuggestions,
} from "@/lib/resume-optimizer";
import { parseResumeDeterministic } from "@/lib/resume-parser";
import { generatePersonalizedRoadmap } from "@/lib/roadmap-engine";
import type {
  AtsEvaluationResult,
  InterviewPracticeAttempt,
  LearningStudioState,
  OptimizedResumeVersion,
  PersonalizedRoadmap,
  ReadinessSnapshot,
  ResumeAnalysisReport,
  SelectedTargetCareer,
  StudentProfile,
} from "@/types";

export interface DemoWorkspaceSeed {
  profile: StudentProfile;
  resumeReport: ResumeAnalysisReport;
  selectedTargetCareer: SelectedTargetCareer;
  roadmap: PersonalizedRoadmap;
  learningStudio: LearningStudioState;
  atsHistory: AtsEvaluationResult[];
  optimizedVersions: OptimizedResumeVersion[];
  interviewHistory: InterviewPracticeAttempt[];
  readinessHistory: ReadinessSnapshot[];
}

const DEMO_SAMPLE_RESUME_TEXT = `Aarav Kulkarni
aarav.kulkarni.demo@krypton-ai.edu | +91 90000 00000 | Pune, India
https://github.com/aarav-kulkarni-demo | https://linkedin.com/in/aarav-kulkarni-demo | https://aarav-demo.vercel.app

SUMMARY
Sample fictional ECE undergraduate bridging Embedded Firmware (STM32, FreeRTOS) and Full-Stack IoT Systems (TypeScript, Next.js).

EDUCATION
B.Tech in Electronics & Computer Engineering, National Institute of Technology (Demo) | 2023 - 2027 | 6th Semester

EXPERIENCE
Embedded Systems Lab Assistant (Demo Academic Role) | NIT ECE Instrumentation Lab | Jan 2025 - Apr 2025
- Built Python PyVISA test automation scripts for hardware bench power validation and SPI/I2C peripheral checks.

PROJECTS
Smart Edge Telemetry Node (STM32 + MQTT)
- Built C/C++ firmware on STM32F4 using FreeRTOS queues, DMA, SPI, and I2C sampling IMU telemetry at 200Hz and streaming to a TypeScript/Next.js monitoring dashboard.

Automated Bench Power Profiler
- Designed 2-layer KiCad schematic breakout for IMU and current-sense monitoring paired with Python logging and oscilloscope verification.

TECHNICAL SKILLS
C, C++, Embedded C++, STM32, FreeRTOS, SPI, I2C, UART, KiCad, Verilog, TypeScript, Next.js, Python, Git, Docker`;

const DEMO_SAMPLE_JD = `Embedded Firmware & IoT Systems Intern (Sample JD)
Required Qualifications:
- Pursuing B.Tech / B.E. in Electronics, ECE, or Computer Engineering
- Strong C / Embedded C++, ARM Cortex-M / STM32 firmware experience
- Hands-on experience with SPI, I2C, UART, FreeRTOS, and lab debugging
Preferred Qualifications:
- Familiarity with KiCad PCB schematics, TypeScript, Python, Git, and Docker`;

export function createDemoWorkspaceSeed(): DemoWorkspaceSeed {
  const profile: StudentProfile = {
    ...DEMO_STUDENT_PROFILE,
    isDemo: true,
    educationHistory: [
      {
        id: "edu-demo-1",
        institution: DEMO_STUDENT_PROFILE.university,
        degree: DEMO_STUDENT_PROFILE.degree,
        branch: DEMO_STUDENT_PROFILE.branch,
        graduationYear: DEMO_STUDENT_PROFILE.graduationYear,
        source: "extracted",
      },
    ],
    experiences: [
      {
        id: "exp-demo-1",
        role: "Embedded Systems Lab Assistant (Sample Demo)",
        organization: "NIT ECE Instrumentation Lab (Demo)",
        duration: "Jan 2025 - Apr 2025",
        type: "internship",
        highlights: [
          "Automated hardware bench validation scripts in Python and verified SPI/I2C sensor buses with oscilloscope traces.",
        ],
        source: "extracted",
      },
    ],
  };

  const rawReport = parseResumeDeterministic({
    doc: {
      fileName: "Aarav_Kulkarni_Resume_Demo_v2.pdf",
      fileType: "pdf",
      fileSizeBytes: 24576,
      pageCount: 1,
      wordCount: DEMO_SAMPLE_RESUME_TEXT.trim().split(/\s+/).length,
      rawText: DEMO_SAMPLE_RESUME_TEXT,
    },
    fallbackReason:
      "Prepopulated fictional demonstration workspace (sample data — upload your own PDF/DOCX anytime).",
  });

  const resumeReport: ResumeAnalysisReport = {
    ...rawReport,
    id: "res-demo-workspace-v1",
  };

  const recommendations = recommendCareersForStudent({
    profile,
    resumeReport,
    trackFilter: profile.careerPreference,
    weights: DEFAULT_RECOMMENDATION_WEIGHTS,
  });

  const topRec =
    recommendations.find(
      (r) => r.career.id === "embedded-systems-engineer"
    ) ?? recommendations[0];
  const career =
    topRec?.career ??
    getOccupationalProfileById("embedded-systems-engineer")!;
  const skillGaps = evaluateCareerSkillGaps(career, profile, resumeReport);

  const selectedTargetCareer: SelectedTargetCareer = {
    careerId: career.id,
    careerTitle: career.title,
    track: career.track,
    selectedAt: "2026-12-01T09:00:00.000Z",
    matchScore: topRec?.matchScore ?? 85,
    requiredCompetencies: career.essentialCompetencies,
    skillGaps,
  };

  // Build 60-day roadmap with realistic Stage 1 progress (Days 1-5 completed, Day 6 in progress)
  const baseRoadmap = generatePersonalizedRoadmap({
    career,
    profile,
    resumeReport,
    settings: {
      dailyStudyMinutes: 90,
      startDate: "2026-12-01",
      learningPreference: "balanced",
    },
  });

  const demoDays = baseRoadmap.days.map((day) => {
    if (day.dayNumber <= 5) {
      return {
        ...day,
        status: "completed" as const,
        completedAt: `2026-12-0${day.dayNumber}T18:30:00.000Z`,
        actualMinutesSpent: day.estimatedMinutes,
        expectedDeliverable: {
          ...day.expectedDeliverable,
          submittedNote:
            day.dayNumber <= 2
              ? "Completed sample deliverable repository & bench verification notes (Demo Data)."
              : undefined,
          submittedAt:
            day.dayNumber <= 2
              ? `2026-12-0${day.dayNumber}T18:20:00.000Z`
              : undefined,
        },
        assessment:
          day.dayNumber === 1 || day.dayNumber === 3
            ? {
                ...day.assessment,
                attempts: 1,
                latestScore: day.dayNumber === 1 ? 100 : 80,
                lastAttemptAt: `2026-12-0${day.dayNumber}T18:25:00.000Z`,
              }
            : day.assessment,
      };
    }
    if (day.dayNumber === 6) {
      return {
        ...day,
        status: "in_progress" as const,
      };
    }
    return day;
  });

  const roadmap: PersonalizedRoadmap = {
    ...baseRoadmap,
    id: "rm-demo-workspace-v1",
    generatedAt: "2026-12-01T09:05:00.000Z",
    days: demoDays,
  };

  // Sample Learning Studio History
  const sampleQs = DEMO_ASSESSMENT_QUESTIONS.slice(0, 4);
  const sampleResults = sampleQs.map((q) => {
    if (q.type === "single_choice") {
      return evaluateObjectiveQuestion(q, {
        type: "single_choice",
        selectedIndex: q.correctIndices?.[0] ?? 0,
      });
    }
    if (q.type === "multiple_select") {
      return evaluateObjectiveQuestion(q, {
        type: "multiple_select",
        selectedIndices: q.correctIndices ?? [0],
      });
    }
    if (q.type === "true_false") {
      return evaluateObjectiveQuestion(q, {
        type: "true_false",
        selectedBoolean: q.correctBoolean ?? true,
      });
    }
    return evaluateShortAnswerDeterministic(
      q,
      "Declare shared flags volatile and use a circular FIFO queue with atomic head/tail index updates inside the ISR."
    );
  });
  const sampleQuizSummary = computeOverallAttemptScore(sampleResults);

  const sampleExercise = PRACTICAL_EXERCISES[0];
  const sampleResources = CURATED_LEARNING_RESOURCES.slice(0, 3);

  const learningStudio: LearningStudioState = {
    bookmarkedResourceIds: sampleResources.slice(0, 2).map((r) => r.id),
    recentlyViewedResources: sampleResources.map((r, idx) => ({
      resourceId: r.id,
      title: r.title ?? r.name,
      viewedAt: `2026-12-0${idx + 2}T14:00:00.000Z`,
    })),
    flashcardStatuses: {
      ...(DEMO_FLASHCARDS[0] ? { [DEMO_FLASHCARDS[0].id]: "understood" } : {}),
      ...(DEMO_FLASHCARDS[1] ? { [DEMO_FLASHCARDS[1].id]: "understood" } : {}),
      ...(DEMO_FLASHCARDS[2] ? { [DEMO_FLASHCARDS[2].id]: "revision" } : {}),
    },
    assessmentHistory: [
      {
        id: "att-demo-1",
        topic: sampleQs[0]?.topic ?? "Embedded C & Microcontrollers",
        difficulty: "Intermediate",
        linkedRoadmapDay: 1,
        completedAt: "2026-12-02T17:15:00.000Z",
        scorePercent: sampleQuizSummary.scorePercent,
        earnedPoints: sampleQuizSummary.earnedPoints,
        totalPoints: sampleQuizSummary.totalPoints,
        questionCount: sampleQs.length,
        results: sampleResults,
        origin: "demo_sample",
      },
    ],
    exerciseSubmissions: sampleExercise
      ? {
          [sampleExercise.id]: {
            exerciseId: sampleExercise.id,
            exerciseTitle: sampleExercise.title,
            track: sampleExercise.track,
            submissionText:
              "Sample Demo Submission: Implemented edge-triggered GPIO ISR with 25ms tick debounce window and volatile status flag streamed over 115200 baud UART.",
            submittedAt: "2026-12-04T19:00:00.000Z",
            linkedRoadmapDay: 2,
            rubricChecklistPassed: sampleExercise.evaluationCriteria.length,
            totalCriteria: sampleExercise.evaluationCriteria.length,
          },
        }
      : {},
  };

  // Sample ATS Evaluation & Grounded Saved Version
  const atsSample = {
    ...evaluateResumeAtsHeuristic({
      report: resumeReport,
      jobDescriptionText: DEMO_SAMPLE_JD,
    }),
    id: "ats-demo-v1",
    evaluatedAt: "2026-12-05T11:00:00.000Z",
  };

  const suggestions = generateGroundedOptimizerSuggestions({
    report: resumeReport,
    atsResult: atsSample,
  }).map((s, idx) => (idx === 0 ? { ...s, status: "accepted" as const } : s));

  const composedSample = composeOptimizedResume(resumeReport, suggestions);
  const demoOptimizedVersion: OptimizedResumeVersion = {
    id: "opt-demo-v1",
    versionName: "Demo Embedded Intern Draft v1 (Sample)",
    savedAt: "2026-12-05T11:15:00.000Z",
    sourceResumeId: resumeReport.id,
    sourceResumeFileName: resumeReport.fileMeta.fileName,
    jobTitle: atsSample.jobTitle,
    atsScoreSnapshot: atsSample.overallScore,
    suggestions,
    composedResume: composedSample,
  };

  // Sample Written Interview Practice & Initial Readiness Snapshot
  const sampleInterviewQ = buildInterviewQuestions({
    career,
    profile,
    resumeReport,
  })[0];

  const interviewAttempt: InterviewPracticeAttempt = {
    ...evaluateInterviewAnswerDeterministic({
      question: sampleInterviewQ,
      careerTitle: career.title,
      studentAnswer:
        "In my Smart Edge Telemetry Node on STM32, I configured DMA and FreeRTOS queues to isolate SPI IMU sampling from UART telemetry transmission, declared ISR shared flags volatile, and verified loop latency at 200Hz using an oscilloscope.",
    }),
    id: "int-demo-1",
    completedAt: "2026-12-06T16:00:00.000Z",
  };

  const initialReadiness = evaluateInternshipReadiness({
    career,
    profile,
    resumeReport,
    roadmap,
    learningStudio,
    atsHistory: [atsSample],
    optimizedVersions: [demoOptimizedVersion],
    interviewHistory: [interviewAttempt],
    weights: DEFAULT_READINESS_WEIGHTS,
  });

  const initialSnapshot: ReadinessSnapshot = {
    id: "rd-demo-1",
    savedAt: "2026-12-06T16:05:00.000Z",
    careerId: initialReadiness.careerId,
    careerTitle: initialReadiness.careerTitle,
    overallScore: initialReadiness.overallScore,
    assessedCategoriesCount: initialReadiness.assessedCategoriesCount,
    categoryScores: {
      technical_skills:
        initialReadiness.categories.find((c) => c.key === "technical_skills")
          ?.score ?? null,
      practical_experience:
        initialReadiness.categories.find(
          (c) => c.key === "practical_experience"
        )?.score ?? null,
      resume_quality:
        initialReadiness.categories.find((c) => c.key === "resume_quality")
          ?.score ?? null,
      learning_progress:
        initialReadiness.categories.find((c) => c.key === "learning_progress")
          ?.score ?? null,
      interview_preparation:
        initialReadiness.categories.find(
          (c) => c.key === "interview_preparation"
        )?.score ?? null,
      application_preparedness:
        initialReadiness.categories.find(
          (c) => c.key === "application_preparedness"
        )?.score ?? null,
    },
  };

  return {
    profile,
    resumeReport,
    selectedTargetCareer,
    roadmap,
    learningStudio,
    atsHistory: [atsSample],
    optimizedVersions: [demoOptimizedVersion],
    interviewHistory: [interviewAttempt],
    readinessHistory: [initialSnapshot],
  };
}
