import { findResourcesForTopics } from "@/data/learningResources";
import { evaluateCareerSkillGaps } from "@/lib/career-engine";
import type {
  OccupationalProfile,
  PersonalizedRoadmap,
  ResumeAnalysisReport,
  RoadmapDayActivity,
  RoadmapQuizQuestion,
  RoadmapRevisionEntry,
  RoadmapSettings,
  RoadmapStageNumber,
  SkillGapEvaluation,
  StudentProfile,
} from "@/types";

export const ROADMAP_STAGES: {
  stageNumber: RoadmapStageNumber;
  title: string;
  dayRange: string;
  startDay: number;
  endDay: number;
  focus: string;
}[] = [
  {
    stageNumber: 1,
    title: "Technical Foundations",
    dayRange: "Days 01–10",
    startDay: 1,
    endDay: 10,
    focus: "Core language, math/circuit/OS prerequisites, and baseline tooling",
  },
  {
    stageNumber: 2,
    title: "Core Skill Development",
    dayRange: "Days 11–25",
    startDay: 11,
    endDay: 25,
    focus: "Targeted closure of missing and self-reported career competencies",
  },
  {
    stageNumber: 3,
    title: "Practical Implementation",
    dayRange: "Days 26–40",
    startDay: 26,
    endDay: 40,
    focus: "Hands-on subsystem builds and integrated portfolio project execution",
  },
  {
    stageNumber: 4,
    title: "Advanced Preparation",
    dayRange: "Days 41–48",
    startDay: 41,
    endDay: 48,
    focus: "Debugging, profiling, testing automation, and reliability hardening",
  },
  {
    stageNumber: 5,
    title: "Interview Preparation",
    dayRange: "Days 49–55",
    startDay: 49,
    endDay: 55,
    focus: "Technical whiteboarding, system/hardware design, and behavioral prep",
  },
  {
    stageNumber: 6,
    title: "Internship Readiness",
    dayRange: "Days 56–60",
    startDay: 56,
    endDay: 60,
    focus: "Portfolio polish, ATS resume alignment, and final readiness audit",
  },
];

export const DEFAULT_ROADMAP_SETTINGS: RoadmapSettings = {
  dailyStudyMinutes: 90,
  startDate: new Date().toISOString().slice(0, 10),
  learningPreference: "balanced",
};

function getStageForDay(dayNumber: number) {
  const found = ROADMAP_STAGES.find(
    (s) => dayNumber >= s.startDay && dayNumber <= s.endDay
  );
  return found ?? ROADMAP_STAGES[0];
}

function buildDayQuestions(params: {
  dayNumber: number;
  topic: string;
  competency: string;
  careerTitle: string;
  track: "hardware" | "software";
}): RoadmapQuizQuestion[] {
  const { dayNumber, topic, competency, careerTitle, track } = params;

  const q1: RoadmapQuizQuestion = {
    id: `q-${dayNumber}-1`,
    prompt: `When applying "${topic}" for a ${careerTitle} role, what elevates a skill from self-reported to Working Proficiency?`,
    options: [
      "Listing the keyword in the resume Skills section",
      "Implementing a verifiable exercise or subsystem with tested outputs",
      "Reading an introductory blog post without writing code or circuits",
      "Memorizing tool menu shortcuts",
    ],
    correctIndex: 1,
    explanation:
      "Krypton AI's evidence model requires concrete implementation and verified outputs—not keyword listings alone.",
    competencyTag: competency,
  };

  const q2: RoadmapQuizQuestion =
    track === "hardware"
      ? {
          id: `q-${dayNumber}-2`,
          prompt: `During "${topic}" validation on hardware/RTL systems, which engineering habit prevents silent integration failures?`,
          options: [
            "Skipping datasheet timing and voltage limits until final assembly",
            "Verifying boundary conditions, signal/timing behavior, and repeatable test assertions",
            "Disabling compiler warnings and error checks",
            "Testing only with hardcoded dummy constants",
          ],
          correctIndex: 1,
          explanation:
            "Checking timing margins, electrical/protocol constraints, and repeatable test assertions catches faults early.",
          competencyTag: competency,
        }
      : {
          id: `q-${dayNumber}-2`,
          prompt: `Which engineering practice makes "${topic}" production-ready in ${careerTitle} workflows?`,
          options: [
            "Combining input validation, automated tests, and clear error handling",
            "Hardcoding environment secrets directly in source files",
            "Skipping edge-case checks on empty or malformed inputs",
            "Deploying without verifying build or type checks",
          ],
          correctIndex: 0,
          explanation:
            "Production software relies on strict validation, edge-case coverage, and automated verification.",
          competencyTag: competency,
        };

  const q3: RoadmapQuizQuestion = {
    id: `q-${dayNumber}-3`,
    prompt: `What is the primary deliverable expectation after completing Day ${dayNumber} (${competency})?`,
    options: [
      "Only watching a video passively",
      "A documented artifact (code, schematic, test log, or benchmark) proving the objective",
      "Copying boilerplate without running it",
      "Waiting until Day 60 to test anything",
    ],
    correctIndex: 1,
    explanation:
      "Every roadmap day produces a concrete, reviewable deliverable linked to your target career.",
    competencyTag: competency,
  };

  return [q1, q2, q3];
}

function getPrerequisiteScore(competency: SkillGapEvaluation): number {
  const lower = `${competency.skill} ${competency.category}`.toLowerCase();
  if (
    /(c \/|python|typescript|javascript|programming|digital electronics|analog|linux|sql)/.test(
      lower
    )
  ) {
    return 1; // Foundational prerequisite first
  }
  if (/(protocol|spi|i2c|uart|api|database|react|next|kicad|verilog|ltspice)/.test(lower)) {
    return 2; // Core domain building block
  }
  return 3; // Integrated / advanced system skill
}

function buildStage1Topic(
  offset: number,
  career: OccupationalProfile,
  prioritizedGaps: SkillGapEvaluation[]
) {
  const hwFoundations = [
    {
      topic: "Core Engineering Language & Memory Model",
      subtopic: "Pointers, bitwise operations, structs, and deterministic memory",
      objective: "Master low-level data representation and bit-level manipulation without memory bugs.",
      exercise: "Implement a bitfield register parser and fixed-size ring buffer with boundary checks.",
      deliverable: "Tested C/C++ source file with assertions passing on wrap-around cases.",
    },
    {
      topic: "Digital Logic & Hardware Architecture Basics",
      subtopic: "State machines, registers, timing margins, and clocking",
      objective: "Reason accurately about combinational vs sequential hardware behavior.",
      exercise: "Draw and verify a finite state machine (FSM) transition table for a sensor controller.",
      deliverable: "FSM diagram and verified state-transition test cases.",
    },
    {
      topic: "Electrical Fundamentals & Datasheet Literacy",
      subtopic: "Voltage rails, pull-ups, current budgets, and pin electrical limits",
      objective: "Extract absolute maximum ratings, timing diagrams, and decoupling specs from datasheets.",
      exercise: "Annotate a microcontroller/IC datasheet summary table for power, clock, and I/O pins.",
      deliverable: "One-page datasheet specification checklist.",
    },
    {
      topic: "Linux Command Line & Toolchain Setup",
      subtopic: "GCC/toolchains, Makefiles/CMake, and reproducible builds",
      objective: "Configure a clean CLI build and version-control workflow.",
      exercise: "Initialize a Git repository with a clean build script and warning flags enabled (`-Wall -Wextra`).",
      deliverable: "Reproducible Git repo with zero-warning build output.",
    },
    {
      topic: "Version Control & Engineering Documentation",
      subtopic: "Branching, clean commits, and technical READMEs",
      objective: "Maintain traceable hardware/firmware engineering history.",
      exercise: "Create a structured repository template with architecture notes and test logs.",
      deliverable: "Published project README with block diagram and build steps.",
    },
  ];

  const swFoundations = [
    {
      topic: "Core Language Fluency & Type Safety",
      subtopic: "Strict types, clean functions, error handling, and modularity",
      objective: "Write predictable, well-typed modules with explicit failure paths.",
      exercise: "Build a validated input parser and data transformation module with zero `any` types.",
      deliverable: "Typed module source code with passing edge-case unit tests.",
    },
    {
      topic: "Data Structures & Complexity Foundations",
      subtopic: "Arrays, hash maps, trees, queues, and Big-O trade-offs",
      objective: "Select appropriate structures for fast lookup, streaming, and scheduling.",
      exercise: "Implement an O(1) LRU cache or indexed lookup utility and benchmark 10k ops.",
      deliverable: "Working implementation with time/space complexity notes.",
    },
    {
      topic: "Relational Data & SQL Fundamentals",
      subtopic: "Schemas, primary/foreign keys, joins, and aggregations",
      objective: "Model entities cleanly and write accurate multi-table queries.",
      exercise: "Design a 3-table normalized schema and write 5 analytical JOIN queries.",
      deliverable: "SQL schema and query file with sample outputs.",
    },
    {
      topic: "HTTP, APIs & Client-Server Contracts",
      subtopic: "REST semantics, status codes, JSON validation, and auth headers",
      objective: "Design predictable request/response contracts and error payloads.",
      exercise: "Document and test 4 CRUD API endpoints with explicit 400/404/200 handling.",
      deliverable: "API contract specification and test request collection.",
    },
    {
      topic: "Git Workflows, Linux CLI & Automated Testing",
      subtopic: "Feature branches, environment isolation, and unit test runners",
      objective: "Establish a clean local dev loop with automated regression checks.",
      exercise: "Set up a repository with lint, typecheck, and automated test scripts.",
      deliverable: "Passing CI-ready local check output.",
    },
  ];

  const bank = career.track === "hardware" ? hwFoundations : swFoundations;
  const base = bank[offset % bank.length];
  const gapRef =
    prioritizedGaps[offset % Math.max(1, prioritizedGaps.length)];

  const isReinforcement = offset >= 5;
  const subtopic = isReinforcement
    ? `${base.subtopic} — applied toward ${gapRef?.skill ?? career.title}`
    : base.subtopic;

  return {
    ...base,
    topic: isReinforcement ? `${base.topic} (Applied Drill)` : base.topic,
    subtopic,
    competency: gapRef?.skill ?? career.essentialCompetencies[0]?.skill ?? career.title,
    isRevisionOrValidation: gapRef?.status === "matched",
  };
}

function buildStage5Topic(offset: number, career: OccupationalProfile) {
  const topics = [
    {
      topic: "Core Technical Concept Walkthroughs",
      subtopic: `Explaining ${career.essentialCompetencies[0]?.skill ?? "core concepts"} clearly under time pressure`,
      objective: "Articulate trade-offs, memory/latency constraints, and failure modes concisely.",
      exercise: "Record or write 5 structured technical answers covering core fundamentals.",
      deliverable: "Written Q&A sheet with concise engineering explanations.",
    },
    {
      topic: "Debugging & Root-Cause Analysis Scenarios",
      subtopic: "Isolating intermittent bugs, edge cases, and integration failures",
      objective: "Demonstrate systematic hypothesis-driven debugging in interviews.",
      exercise: "Walk through 3 fault-isolation scenarios and document step-by-step triage.",
      deliverable: "3 completed debugging case-study walkthroughs.",
    },
    {
      topic: "System & Architecture Design Practice",
      subtopic: `Designing an end-to-end ${career.title} subsystem on a whiteboard`,
      objective: "Break ambiguous requirements into blocks, interfaces, bottlenecks, and test plans.",
      exercise: `Sketch an architecture diagram for "${career.relevantPracticalProjects[0] ?? career.title}" with failure handling.`,
      deliverable: "Annotated system architecture diagram & design rationale.",
    },
    {
      topic: "Live Coding / Practical Problem Solving",
      subtopic: "Clean implementation with edge-case verification",
      objective: "Solve realistic role-aligned tasks cleanly while narrating assumptions.",
      exercise: "Complete two timed 35-minute role-specific technical problems without AI assistance.",
      deliverable: "Two tested solutions with complexity/resource notes.",
    },
    {
      topic: "Behavioral & Project Deep-Dive Storytelling",
      subtopic: "STAR-format walkthrough of your hardest engineering bug and trade-off",
      objective: "Present your projects authentically with measurable engineering outcomes.",
      exercise: "Draft 3 STAR project stories grounded strictly in your real repositories/labs.",
      deliverable: "Three 90-second project pitch scripts.",
    },
    {
      topic: "Technical Review & Weak-Spot Mock Drill",
      subtopic: "Targeted review of remaining competency gaps",
      objective: "Eliminate hesitation on role-critical fundamentals.",
      exercise: "Run a self-timed 45-minute mixed concept + design drill.",
      deliverable: "Mock drill score sheet & remediation notes.",
    },
    {
      topic: "Full Mock Interview Simulation",
      subtopic: "End-to-end technical + behavioral interview rehearsal",
      objective: "Simulate realistic internship interview pacing and clarity.",
      exercise: "Complete a 60-minute structured mock interview covering basics, project deep dive, and design.",
      deliverable: "Completed mock interview self-evaluation rubric.",
    },
  ];
  return topics[offset % topics.length];
}

function buildStage6Topic(offset: number, career: OccupationalProfile) {
  const topics = [
    {
      topic: "Portfolio Repository & Documentation Audit",
      subtopic: "Polishing READMEs, architecture diagrams, and reproducible setup steps",
      objective: "Ensure reviewers can evaluate your work in under 2 minutes.",
      exercise: "Audit your top 2 project repos: add setup steps, screenshots/waveforms, and test results.",
      deliverable: "Updated GitHub/portfolio project documentation.",
    },
    {
      topic: "Evidence-Backed Resume Alignment",
      subtopic: `Aligning bullet points to ${career.title} requirements honestly`,
      objective: "Express real accomplishments with crisp action verbs and verifiable metrics.",
      exercise: "Run your updated resume through Krypton AI Resume Intelligence & JD Matcher.",
      deliverable: "Updated resume draft with JD alignment score logged.",
    },
    {
      topic: "End-to-End Capstone Verification",
      subtopic: "Final regression run on your Stage 3–4 practical project",
      objective: "Confirm every feature, test, and build script runs cleanly from scratch.",
      exercise: "Clone/clean-build your capstone project and verify all tests pass.",
      deliverable: "Verified clean-build & test pass log.",
    },
    {
      topic: "Internship Application & Outreach Readiness",
      subtopic: "Target company list, role mapping, and tailored technical notes",
      objective: "Prepare focused applications grounded in genuine capability fit.",
      exercise: "Shortlist 10 matching internship roles and map each to your strongest supporting project.",
      deliverable: "Target internship tracker with tailored project talking points.",
    },
    {
      topic: "Final Internship Readiness Capstone Check",
      subtopic: "60-day competency review and next-horizon growth plan",
      objective: "Confirm all essential competencies meet internship readiness thresholds.",
      exercise: "Complete the Day 60 Readiness Audit and review all completed deliverables.",
      deliverable: "Final Krypton AI 60-Day Readiness Summary.",
    },
  ];
  return topics[offset % topics.length];
}

export function generatePersonalizedRoadmap(params: {
  career: OccupationalProfile;
  profile: StudentProfile;
  resumeReport?: ResumeAnalysisReport | null;
  settings?: Partial<RoadmapSettings>;
  previousAssessments?: { competency: string; score: number }[];
}): PersonalizedRoadmap {
  const {
    career,
    profile,
    resumeReport = null,
    settings: partialSettings,
    previousAssessments = [],
  } = params;

  const settings: RoadmapSettings = {
    dailyStudyMinutes:
      partialSettings?.dailyStudyMinutes ??
      Math.min(180, Math.max(30, Math.round((profile.weeklyStudyHours * 60) / 7))) ??
      DEFAULT_ROADMAP_SETTINGS.dailyStudyMinutes,
    startDate:
      partialSettings?.startDate || DEFAULT_ROADMAP_SETTINGS.startDate,
    learningPreference:
      partialSettings?.learningPreference ||
      DEFAULT_ROADMAP_SETTINGS.learningPreference,
  };

  const gapEvaluations = evaluateCareerSkillGaps(
    career,
    profile,
    resumeReport
  );

  // Check if any previous assessment flagged a weak competency (<70%)
  const weakAssessmentCompetencies = new Set(
    previousAssessments
      .filter((a) => a.score < 70)
      .map((a) => a.competency.toLowerCase())
  );

  // Order gaps: Missing first -> Partial/Self-reported -> Weak assessment -> Already matched (validation only)
  const prioritizedCompetencies = [...gapEvaluations].sort((a, b) => {
    const aWeak = weakAssessmentCompetencies.has(a.skill.toLowerCase()) ? -1 : 0;
    const bWeak = weakAssessmentCompetencies.has(b.skill.toLowerCase()) ? -1 : 0;
    if (aWeak !== bWeak) return aWeak - bWeak;

    const statusRank = { missing: 0, partial: 1, missing_prereq: 1, matched: 2 } as const;
    if (statusRank[a.status] !== statusRank[b.status]) {
      return statusRank[a.status] - statusRank[b.status];
    }

    const prereqDiff = getPrerequisiteScore(a) - getPrerequisiteScore(b);
    if (prereqDiff !== 0) return prereqDiff;

    return b.gapDelta - a.gapDelta;
  });

  const gapsToClose = prioritizedCompetencies.filter(
    (c) => c.status !== "matched" || weakAssessmentCompetencies.has(c.skill.toLowerCase())
  );
  const validatedStrengths = prioritizedCompetencies
    .filter((c) => c.status === "matched" && !weakAssessmentCompetencies.has(c.skill.toLowerCase()))
    .map((c) => c.skill);

  const stage2Pool =
    gapsToClose.length > 0 ? gapsToClose : prioritizedCompetencies;

  const durationMultiplier =
    settings.learningPreference === "hands_on_first" ? 1.05 : 1.0;

  const days: RoadmapDayActivity[] = [];

  for (let dayNumber = 1; dayNumber <= 60; dayNumber++) {
    const stage = getStageForDay(dayNumber);
    const offset = dayNumber - stage.startDay;

    let topic = "";
    let subtopic = "";
    let learningObjective = "";
    let exerciseTitle = "";
    let exerciseInstructions = "";
    let exerciseTier: RoadmapDayActivity["practicalExercise"]["tier"] =
      "foundational";
    let deliverableDescription = "";
    let targetedCompetency =
      stage2Pool[0]?.skill ?? career.essentialCompetencies[0]?.skill ?? career.title;
    let isRevisionOrValidation = false;

    if (stage.stageNumber === 1) {
      const s1 = buildStage1Topic(offset, career, stage2Pool);
      topic = s1.topic;
      subtopic = s1.subtopic;
      learningObjective = s1.objective;
      exerciseTitle = `Foundational Lab: ${s1.topic}`;
      exerciseInstructions = s1.exercise;
      exerciseTier = "foundational";
      deliverableDescription = s1.deliverable;
      targetedCompetency = s1.competency;
      isRevisionOrValidation = s1.isRevisionOrValidation;
    } else if (stage.stageNumber === 2) {
      // Allocate more days proportionally to missing/high-gap skills!
      const weightedPool: SkillGapEvaluation[] = [];
      for (const comp of stage2Pool) {
        const repeatCount =
          comp.status === "missing" ? 3 : comp.status === "partial" ? 2 : 1;
        for (let r = 0; r < repeatCount; r++) {
          weightedPool.push(comp);
        }
      }
      const comp = weightedPool[offset % weightedPool.length];
      targetedCompetency = comp.skill;
      const isMatchedStrength = comp.status === "matched";
      isRevisionOrValidation = isMatchedStrength;

      const phaseIndex = Math.floor(offset / weightedPool.length) + 1;
      topic = isMatchedStrength
        ? `${comp.skill} — Validation Checkpoint`
        : `${comp.skill} (Core Build ${phaseIndex})`;
      subtopic = isMatchedStrength
        ? `Quick verification & edge-case review (already demonstrated at Level ${comp.demonstratedLevel}/4)`
        : `Closing gap from Level ${comp.demonstratedLevel}/4 to Level ${comp.requiredLevel}/4`;
      learningObjective = isMatchedStrength
        ? `Confirm retention of ${comp.skill} under timed constraints without re-studying basics.`
        : `Apply ${comp.skill} practically so it advances beyond ${comp.isSelfReportedOnly ? "self-reported listing" : "foundational understanding"}.`;
      exerciseTitle = isMatchedStrength
        ? `Validation Check: ${comp.skill}`
        : `Core Skill Exercise: ${comp.skill}`;
      exerciseInstructions = comp.practicalRecommendation;
      exerciseTier = "intermediate";
      deliverableDescription = `Committed artifact demonstrating ${comp.skill} with verified test or measurement output.`;
    } else if (stage.stageNumber === 3) {
      const comp =
        prioritizedCompetencies[offset % prioritizedCompetencies.length];
      const projectIdea =
        career.relevantPracticalProjects[
          offset % career.relevantPracticalProjects.length
        ] ?? `${career.title} Capstone Implementation`;
      targetedCompetency = comp.skill;
      const sprintDay = (offset % 5) + 1;
      const sprintAction = [
        "Architecture & Interface Spec",
        "Core Module Implementation",
        "Hardware/API Integration",
        "Edge-Case Testing & Error Recovery",
        "Milestone Review & Demo Capture",
      ][sprintDay - 1];

      topic = `${projectIdea.split(" ").slice(0, 5).join(" ")} — ${sprintAction}`;
      subtopic = `Integrating ${comp.skill} inside a realistic ${career.track} build`;
      learningObjective = `Translate isolated concepts into an integrated, testable ${career.title} project milestone.`;
      exerciseTitle = `Implementation Sprint Day ${offset + 1}: ${sprintAction}`;
      exerciseInstructions =
        career.track === "hardware"
          ? `Implement and bench-verify the ${sprintAction.toLowerCase()} phase for "${projectIdea}", exercising ${comp.skill}.`
          : `Build, test, and commit the ${sprintAction.toLowerCase()} increment for "${projectIdea}" using ${comp.skill}.`;
      exerciseTier = offset >= 10 ? "integrated" : "implementation";
      deliverableDescription = `Git commit or lab log documenting "${sprintAction}" with reproducible output.`;
    } else if (stage.stageNumber === 4) {
      const comp =
        prioritizedCompetencies[offset % prioritizedCompetencies.length];
      targetedCompetency = comp.skill;
      const advFocus = [
        "Automated Testing & Regression Suite",
        "Performance, Latency & Resource Profiling",
        "Security, Fault Tolerance & Edge-Case Hardening",
        "CI/CD or Hardware-in-the-Loop Automation",
        "Code / Schematic Quality & Peer Review Checklist",
        "Failure Injection & Recovery Benchmarking",
        "Cross-Subsystem Integration Stress Test",
        "Documentation & Technical Architecture Trade-Offs",
      ][offset % 8];

      topic = `${advFocus}: ${comp.skill}`;
      subtopic = `Elevating ${career.title} deliverables to industry review standards`;
      learningObjective = `Verify reliability, performance, and maintainability of your ${comp.skill} implementation.`;
      exerciseTitle = `Advanced Engineering Lab: ${advFocus}`;
      exerciseInstructions = `Apply ${advFocus.toLowerCase()} to your Stage 3 project focusing on ${comp.skill}, and record before/after metrics.`;
      exerciseTier = "integrated";
      deliverableDescription = `Benchmark report or test suite output demonstrating measurable improvement.`;
    } else if (stage.stageNumber === 5) {
      const s5 = buildStage5Topic(offset, career);
      const comp =
        prioritizedCompetencies[offset % prioritizedCompetencies.length];
      topic = s5.topic;
      subtopic = s5.subtopic;
      learningObjective = s5.objective;
      exerciseTitle = `Interview Prep: ${s5.topic}`;
      exerciseInstructions = s5.exercise;
      exerciseTier = "portfolio";
      deliverableDescription = s5.deliverable;
      targetedCompetency = comp.skill;
    } else {
      const s6 = buildStage6Topic(offset, career);
      const comp =
        prioritizedCompetencies[offset % prioritizedCompetencies.length];
      topic = s6.topic;
      subtopic = s6.subtopic;
      learningObjective = s6.objective;
      exerciseTitle = `Readiness Action: ${s6.topic}`;
      exerciseInstructions = s6.exercise;
      exerciseTier = "portfolio";
      deliverableDescription = s6.deliverable;
      targetedCompetency = comp.skill;
    }

    const resources = findResourcesForTopics(
      [targetedCompetency, topic, ...career.requiredTools.slice(0, 3)],
      career.track,
      2
    );

    const styleNote =
      settings.learningPreference === "hands_on_first"
        ? "Hands-On First mode: start directly with the practical exercise, then consult docs for blockers."
        : settings.learningPreference === "concept_first"
        ? "Concept First mode: review official documentation thoroughly before starting the lab."
        : "Balanced mode: split time 40% concepts/docs and 60% practical execution + quiz.";

    const estimatedMinutes = Math.round(
      settings.dailyStudyMinutes *
        (isRevisionOrValidation ? 0.75 : durationMultiplier)
    );

    days.push({
      dayNumber,
      stageNumber: stage.stageNumber,
      stageTitle: stage.title,
      stageDayRange: stage.dayRange,
      topic,
      subtopic,
      learningObjective,
      whyItMatters: `${career.title} roles expect verified capability in ${targetedCompetency}. ${styleNote}`,
      detailedExplanation: `Day ${dayNumber} sits in Stage ${stage.stageNumber} (${stage.title}). ${learningObjective} Focus on ${subtopic.toLowerCase()} and capture verifiable output so your skill profile moves beyond keyword mentions.`,
      estimatedMinutes,
      targetedCompetency,
      isRevisionOrValidation,
      resources,
      practicalExercise: {
        title: exerciseTitle,
        instructions: exerciseInstructions,
        tier: exerciseTier,
      },
      assessment: {
        id: `assess-day-${dayNumber}`,
        title: `Day ${dayNumber} Knowledge Check: ${targetedCompetency}`,
        questions: buildDayQuestions({
          dayNumber,
          topic,
          competency: targetedCompetency,
          careerTitle: career.title,
          track: career.track,
        }),
        attempts: 0,
      },
      expectedDeliverable: {
        description: deliverableDescription,
      },
      status: "pending",
    });
  }

  return {
    id: `rm-${career.id}-${Date.now()}`,
    careerId: career.id,
    careerTitle: career.title,
    track: career.track,
    generatedAt: new Date().toISOString(),
    generationEngine: "deterministic-fallback",
    settings,
    personalizationSummary: {
      prioritizedGaps: gapsToClose.map((g) => g.skill),
      validatedStrengths,
      startingSkillCount: profile.skills.length,
    },
    days,
    revisionLog: [],
  };
}

/**
 * Evaluates a day's knowledge assessment and adapts upcoming pending days if score < 70%,
 * preserving completed days and logging the roadmap revision transparently.
 */
export function evaluateAndAdaptRoadmap(params: {
  roadmap: PersonalizedRoadmap;
  dayNumber: number;
  selectedAnswers: number[];
}): {
  updatedRoadmap: PersonalizedRoadmap;
  score: number;
  passed: boolean;
  revisionCreated: RoadmapRevisionEntry | null;
} {
  const { roadmap, dayNumber, selectedAnswers } = params;
  const targetDay = roadmap.days.find((d) => d.dayNumber === dayNumber);

  if (!targetDay) {
    throw new Error(`Day ${dayNumber} does not exist in roadmap.`);
  }

  const questions = targetDay.assessment.questions;
  const correctCount = questions.reduce((count, q, idx) => {
    return count + (selectedAnswers[idx] === q.correctIndex ? 1 : 0);
  }, 0);

  const score =
    questions.length > 0
      ? Math.round((correctCount / questions.length) * 100)
      : 100;
  const passed = score >= 70;
  const now = new Date().toISOString();

  let revisionCreated: RoadmapRevisionEntry | null = null;
  const affectedDays: number[] = [];

  // Identify up to 2 upcoming pending days to reinforce weak concepts if assessment < 70%
  if (!passed) {
    const upcomingPending = roadmap.days.filter(
      (d) => d.dayNumber > dayNumber && d.status !== "completed"
    );
    for (const candidate of upcomingPending.slice(0, 2)) {
      affectedDays.push(candidate.dayNumber);
    }

    if (affectedDays.length > 0) {
      revisionCreated = {
        id: `rev-${Date.now()}`,
        timestamp: now,
        trigger: `Day ${dayNumber} assessment scored ${score}% (< 70% threshold)`,
        weakCompetency: targetDay.targetedCompetency,
        affectedDays,
        summary: `Added prerequisite reinforcement for "${targetDay.targetedCompetency}" to Day(s) ${affectedDays.join(", ")}.`,
        impactExplanation: `Strengthening ${targetDay.targetedCompetency} before advancing ensures subsequent Stage 3–4 practical tasks build on solid fundamentals.`,
      };
    }
  }

  const updatedDays = roadmap.days.map((d) => {
    if (d.dayNumber === dayNumber) {
      return {
        ...d,
        status:
          d.status === "completed"
            ? ("completed" as const)
            : ("in_progress" as const),
        assessment: {
          ...d.assessment,
          latestScore: score,
          attempts: d.assessment.attempts + 1,
          lastAttemptAt: now,
        },
      };
    }

    if (
      !passed &&
      affectedDays.includes(d.dayNumber) &&
      d.status !== "completed"
    ) {
      return {
        ...d,
        estimatedMinutes: Math.min(180, d.estimatedMinutes + 15),
        isRevisionOrValidation: true,
        adaptiveNote: `Adaptive Reinforcement (from Day ${dayNumber} score ${score}%): Spend 15 extra minutes reviewing "${targetDay.targetedCompetency}" fundamentals before starting this topic.`,
        practicalExercise: {
          ...d.practicalExercise,
          instructions: `[Prerequisite Reinforcement: ${targetDay.targetedCompetency}] Review Day ${dayNumber}'s missed concepts first, then proceed: ${d.practicalExercise.instructions}`,
        },
      };
    }

    return d;
  });

  return {
    updatedRoadmap: {
      ...roadmap,
      days: updatedDays,
      revisionLog: revisionCreated
        ? [revisionCreated, ...roadmap.revisionLog]
        : roadmap.revisionLog,
    },
    score,
    passed,
    revisionCreated,
  };
}

export function calculateRoadmapMetrics(roadmap: PersonalizedRoadmap) {
  const completedDays = roadmap.days.filter((d) => d.status === "completed");
  const inProgressDays = roadmap.days.filter(
    (d) => d.status === "in_progress"
  );
  const pendingDays = roadmap.days.filter((d) => d.status === "pending");

  const overallPercent = Math.round((completedDays.length / 60) * 100);

  const stageStats = ROADMAP_STAGES.map((stage) => {
    const stageDays = roadmap.days.filter(
      (d) => d.stageNumber === stage.stageNumber
    );
    const stageCompleted = stageDays.filter(
      (d) => d.status === "completed"
    ).length;
    return {
      ...stage,
      totalDays: stageDays.length,
      completedDays: stageCompleted,
      percent:
        stageDays.length > 0
          ? Math.round((stageCompleted / stageDays.length) * 100)
          : 0,
    };
  });

  // Consecutive completed day streak from the highest completed contiguous block
  let currentStreak = 0;
  let running = 0;
  for (const d of roadmap.days) {
    if (d.status === "completed") {
      running += 1;
      if (running > currentStreak) currentStreak = running;
    } else {
      running = 0;
    }
  }

  const assessedDays = roadmap.days.filter(
    (d) => typeof d.assessment.latestScore === "number"
  );
  const averageAssessmentScore =
    assessedDays.length > 0
      ? Math.round(
          assessedDays.reduce(
            (sum, d) => sum + (d.assessment.latestScore ?? 0),
            0
          ) / assessedDays.length
        )
      : null;

  const deliverablesSubmitted = roadmap.days.filter((d) =>
    Boolean(d.expectedDeliverable.submittedNote?.trim())
  ).length;

  const totalMinutesLogged = roadmap.days.reduce(
    (sum, d) =>
      sum +
      (d.actualMinutesSpent ??
        (d.status === "completed" ? d.estimatedMinutes : 0)),
    0
  );

  const estimatedTotalMinutes = roadmap.days.reduce(
    (sum, d) => sum + d.estimatedMinutes,
    0
  );

  // Compute target completion date from startDate + 59 days
  const start = new Date(`${roadmap.settings.startDate}T00:00:00Z`);
  const targetDate = Number.isNaN(start.getTime())
    ? ""
    : new Date(start.getTime() + 59 * 86400000).toISOString().slice(0, 10);

  return {
    completedCount: completedDays.length,
    inProgressCount: inProgressDays.length,
    pendingCount: pendingDays.length,
    overallPercent,
    stageStats,
    currentStreak,
    assessmentsAttempted: assessedDays.length,
    averageAssessmentScore,
    deliverablesSubmitted,
    totalMinutesLogged,
    estimatedTotalMinutes,
    targetCompletionDate: targetDate,
  };
}
