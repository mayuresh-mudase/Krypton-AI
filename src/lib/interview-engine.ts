import type {
  InterviewPracticeAttempt,
  InterviewQuestionItem,
  OccupationalProfile,
  ResumeAnalysisReport,
  StudentProfile,
} from "@/types";

export function buildInterviewQuestions(params: {
  career: OccupationalProfile;
  profile: StudentProfile;
  resumeReport: ResumeAnalysisReport | null;
}): InterviewQuestionItem[] {
  const { career, profile, resumeReport } = params;
  const topComp = career.essentialCompetencies[0]?.skill ?? career.title;
  const secondComp =
    career.essentialCompetencies[1]?.skill ??
    career.requiredTools[0] ??
    career.title;

  const actualProject =
    profile.projects[0] ??
    (resumeReport?.projects[0]
      ? {
          title: resumeReport.projects[0].title,
          summary: resumeReport.projects[0].summary,
          technologies: resumeReport.projects[0].technologies,
        }
      : null);

  const projectQuestion: InterviewQuestionItem = actualProject
    ? {
        id: `iq-proj-${career.id}`,
        category: "project_deep_dive",
        categoryLabel: "Project Deep-Dive",
        prompt: `Walk through the architecture of your project "${actualProject.title}" (${
          actualProject.technologies.slice(0, 4).join(", ") || career.track
        }). Describe one bottleneck or bug you encountered, how you isolated the root cause, and how you verified the fix.`,
        rubricCriteria: [
          "Clearly explains system inputs, processing/control flow, and interfaces",
          "Describes a concrete bottleneck/bug and systematic debugging steps",
          "States how the fix was verified or measured",
        ],
        expectedKeyConcepts: [
          "architecture",
          "debug",
          "test",
          "verify",
          "issue",
          "fix",
          "latency",
          "error",
          ...actualProject.technologies.slice(0, 3).map((t) => t.toLowerCase()),
        ],
        contextSource: `Grounded in your project: "${actualProject.title}"`,
      }
    : {
        id: `iq-proj-none-${career.id}`,
        category: "project_deep_dive",
        categoryLabel: "Academic / Lab Build Deep-Dive",
        prompt: `You currently have no projects saved in your profile. Describe an academic lab, coursework assignment, or prototype you built relevant to ${career.title}, including the hardest technical problem you solved and how you tested it.`,
        rubricCriteria: [
          "States clear problem goal and engineering constraints",
          "Explains concrete implementation choices",
          "Describes testing or validation method",
        ],
        expectedKeyConcepts: [
          "built",
          "design",
          "test",
          "problem",
          "verify",
          "result",
        ],
        contextSource: "No profile project detected — prompts for academic lab experience",
      };

  const roleQuestion: InterviewQuestionItem =
    career.track === "hardware"
      ? {
          id: `iq-role-${career.id}`,
          category: "technical_role",
          categoryLabel: "Role-Specific Technical",
          prompt: `As a ${career.title} intern, how do you verify "${topComp}" and "${secondComp}" during board/subsystem bring-up before declaring a module ready for integration?`,
          rubricCriteria: [
            "Mentions datasheet limits, timing/voltage, or protocol constraints",
            "Describes concrete test equipment or simulation/testbench checks",
            "Includes error/timeout or boundary-condition validation",
          ],
          expectedKeyConcepts: [
            "datasheet",
            "timing",
            "test",
            "verify",
            "signal",
            "oscilloscope",
            "logic",
            "error",
            "boundary",
          ],
          contextSource: `Tailored to ${career.title}`,
        }
      : {
          id: `iq-role-${career.id}`,
          category: "technical_role",
          categoryLabel: "Role-Specific Technical",
          prompt: `As a ${career.title} intern working with ${topComp} and ${secondComp}, how do you design for input validation, failure handling, and maintainability before merging code?`,
          rubricCriteria: [
            "Addresses runtime input validation and schema/type safety",
            "Explains failure handling, edge cases, and non-leaky error responses",
            "Mentions automated unit/integration tests and code review",
          ],
          expectedKeyConcepts: [
            "validation",
            "error",
            "test",
            "edge",
            "schema",
            "api",
            "review",
            "fallback",
          ],
          contextSource: `Tailored to ${career.title}`,
        };

  const fundamentalQuestion: InterviewQuestionItem =
    career.track === "hardware"
      ? {
          id: `iq-fund-${career.id}`,
          category: "fundamental_concept",
          categoryLabel: "Fundamental Concept",
          prompt:
            "Explain the difference between synchronous clocked design (or interrupt-driven I/O) and busy-wait polling. Why does choosing the right mechanism matter for reliability, timing, and power?",
          rubricCriteria: [
            "Contrasts event/clock-driven execution vs continuous CPU/bus polling",
            "Explains CPU utilization, latency, or power trade-offs",
            "Identifies a real scenario where polling fails or wastes resources",
          ],
          expectedKeyConcepts: [
            "interrupt",
            "polling",
            "cpu",
            "latency",
            "power",
            "clock",
            "sleep",
            "deterministic",
          ],
          contextSource: "Hardware Engineering Fundamentals",
        }
      : {
          id: `iq-fund-${career.id}`,
          category: "fundamental_concept",
          categoryLabel: "Fundamental Concept",
          prompt:
            "Compare time and space complexity trade-offs when choosing between a hash map, a sorted array with binary search, and a relational database index for frequent lookups.",
          rubricCriteria: [
            "Accurately states O(1) vs O(log n) lookup characteristics",
            "Explains memory/write overhead trade-offs",
            "Connects choice to dataset size, persistence, or range-query needs",
          ],
          expectedKeyConcepts: [
            "o(1)",
            "o(log",
            "memory",
            "hash",
            "index",
            "range",
            "trade-off",
            "insert",
          ],
          contextSource: "Software Engineering Fundamentals",
        };

  const problemSolvingQuestion: InterviewQuestionItem =
    career.track === "hardware"
      ? {
          id: `iq-prob-${career.id}`,
          category: "problem_solving",
          categoryLabel: "Problem Solving & Debugging",
          prompt:
            "A prototype works reliably on your bench at room temperature for 5 minutes, then intermittently drops packets or resets under load. Outline your step-by-step isolation plan.",
          rubricCriteria: [
            "Checks power rail integrity, decoupling, and thermal/current load",
            "Isolates firmware memory leaks/stack overflow/race conditions vs hardware signal integrity",
            "Uses reproducible stress tests and instrumentation to confirm root cause",
          ],
          expectedKeyConcepts: [
            "power",
            "stack",
            "memory",
            "thermal",
            "watchdog",
            "oscilloscope",
            "reproduce",
            "isolate",
            "log",
          ],
          contextSource: "Hardware Debugging Scenario",
        }
      : {
          id: `iq-prob-${career.id}`,
          category: "problem_solving",
          categoryLabel: "Problem Solving & Debugging",
          prompt:
            "An API endpoint returns 200 OK during local testing with 5 records, but times out or leaks errors when deployed with 50,000 records. How do you diagnose and fix it?",
          rubricCriteria: [
            "Identifies N+1 queries, missing indexes, or missing pagination",
            "Uses profiling/query plans/logs to measure before optimizing",
            "Proposes pagination, indexing, or caching with regression tests",
          ],
          expectedKeyConcepts: [
            "index",
            "pagination",
            "n+1",
            "query",
            "profile",
            "cache",
            "timeout",
            "log",
            "test",
          ],
          contextSource: "Software Scaling & Debugging Scenario",
        };

  const hrBehavioralQuestion: InterviewQuestionItem = {
    id: `iq-hr-${career.id}`,
    category: "hr_behavioral",
    categoryLabel: "HR & Behavioral (STAR)",
    prompt: `Tell me about a time you received critical feedback or discovered a gap in your technical plan while working toward a deadline. How did you respond, and what changed in your workflow?`,
    rubricCriteria: [
      "Follows clear Situation -> Task -> Action -> Result structure",
      "Takes ownership without blaming teammates or tools",
      "Describes a concrete process improvement carried forward",
    ],
    expectedKeyConcepts: [
      "situation",
      "feedback",
      "action",
      "changed",
      "learned",
      "result",
      "improved",
      "team",
    ],
    contextSource: "Internship Behavioral Readiness",
  };

  return [
    roleQuestion,
    projectQuestion,
    fundamentalQuestion,
    problemSolvingQuestion,
    hrBehavioralQuestion,
  ];
}

export function evaluateInterviewAnswerDeterministic(params: {
  question: InterviewQuestionItem;
  careerTitle: string;
  studentAnswer: string;
}): InterviewPracticeAttempt {
  const { question, careerTitle, studentAnswer } = params;
  const cleaned = studentAnswer.trim();
  const lower = cleaned.toLowerCase();
  const words = cleaned.split(/\s+/).filter(Boolean);

  if (words.length < 12) {
    return {
      id: `int-${Date.now()}`,
      questionId: question.id,
      category: question.category,
      prompt: question.prompt,
      careerTitle,
      studentAnswer: cleaned,
      score: 20,
      feedback:
        "Response is too brief for an internship interview. Aim for 3–6 structured sentences covering concrete technical steps, reasoning, and verification.",
      strengths: [],
      improvements: question.rubricCriteria,
      evaluationEngine: "deterministic-rubric",
      completedAt: new Date().toISOString(),
    };
  }

  const matchedConcepts = question.expectedKeyConcepts.filter((k) =>
    lower.includes(k.toLowerCase())
  );
  const conceptRatio = Math.min(
    1,
    matchedConcepts.length / Math.min(4, question.expectedKeyConcepts.length)
  );
  const lengthScore = words.length >= 45 ? 1 : words.length >= 25 ? 0.75 : 0.5;

  const score = Math.min(
    95,
    Math.round((conceptRatio * 0.7 + lengthScore * 0.3) * 100)
  );

  const strengths: string[] = [];
  if (matchedConcepts.length > 0) {
    strengths.push(
      `Addressed key concepts: ${matchedConcepts.slice(0, 4).join(", ")}`
    );
  }
  if (words.length >= 40) {
    strengths.push("Provided detailed multi-step reasoning.");
  }

  const improvements: string[] = [];
  if (matchedConcepts.length < 3) {
    improvements.push(
      `Incorporate specific technical mechanisms (${question.expectedKeyConcepts
        .slice(0, 4)
        .join(", ")}).`
    );
  }
  if (!/(verify|test|measure|result|outcome|check)/i.test(cleaned)) {
    improvements.push(
      "Explicitly state how you verified the result or tested edge cases."
    );
  }

  return {
    id: `int-${Date.now()}`,
    questionId: question.id,
    category: question.category,
    prompt: question.prompt,
    careerTitle,
    studentAnswer: cleaned,
    score,
    feedback:
      score >= 70
        ? `Strong written response (${score}%). Note: evaluates written technical content against the rubric only; spoken delivery is not assessed.`
        : `Developing response (${score}%). Strengthen technical specificity and verification steps against the rubric criteria.`,
    strengths,
    improvements,
    evaluationEngine: "deterministic-rubric",
    completedAt: new Date().toISOString(),
  };
}
