import { evaluateCareerSkillGaps } from "@/lib/career-engine";
import { calculateRoadmapMetrics } from "@/lib/roadmap-engine";
import type {
  AtsEvaluationResult,
  InternshipReadinessReport,
  InterviewPracticeAttempt,
  LearningStudioState,
  OccupationalProfile,
  OptimizedResumeVersion,
  PersonalizedRoadmap,
  ReadinessActionItem,
  ReadinessCategoryReport,
  ReadinessWeights,
  ResumeAnalysisReport,
  StudentProfile,
} from "@/types";

export const DEFAULT_READINESS_WEIGHTS: ReadinessWeights = {
  technical_skills: 25,
  practical_experience: 20,
  resume_quality: 15,
  learning_progress: 15,
  interview_preparation: 15,
  application_preparedness: 10,
};

export const READINESS_DISCLAIMER =
  "Krypton AI Heuristic Internship Readiness Indicator — reflects verified evidence across your profile, resume, roadmap, and practice logs. This is NOT a probability of getting selected or a guarantee of internship eligibility.";

function buildRoleSpecificImprovementPlan(params: {
  career: OccupationalProfile;
  missingSkillNames: string[];
  partialSkillNames: string[];
  hasProjects: boolean;
  hasResume: boolean;
  hasAts: boolean;
  hasRoadmap: boolean;
  hasInterview: boolean;
  hasPortfolioLink: boolean;
}): ReadinessActionItem[] {
  const {
    career,
    missingSkillNames,
    partialSkillNames,
    hasProjects,
    hasResume,
    hasAts,
    hasRoadmap,
    hasInterview,
    hasPortfolioLink,
  } = params;

  const actions: ReadinessActionItem[] = [];

  // 1. Role-specific top missing technical competency
  if (missingSkillNames.length > 0) {
    const topMissing = missingSkillNames[0];
    const compObj = career.essentialCompetencies.find(
      (c) => c.skill === topMissing
    );
    actions.push({
      id: `act-missing-${topMissing.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
      identifiedWeakness: `Missing competency: ${topMissing}`,
      whyItMatters: `${career.title} internships screen directly for ${topMissing} proficiency.`,
      specificAction:
        compObj?.practicalDemoIdea ??
        (career.track === "hardware"
          ? `Complete a practical hardware lab exercising ${topMissing} with waveform or logic-analyzer verification.`
          : `Build a tested software module exercising ${topMissing} with documented edge cases.`),
      relatedHref: "/roadmap",
      relatedLabel: "60-Day Roadmap & Exercises",
      expectedDeliverable: `Verified code/design artifact demonstrating ${topMissing}`,
      priority: "High",
    });
  }

  // 2. Role-specific self-reported skill validation
  if (partialSkillNames.length > 0) {
    const topPartial = partialSkillNames[0];
    actions.push({
      id: `act-partial-${topPartial.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
      identifiedWeakness: `Self-reported / partial skill: ${topPartial}`,
      whyItMatters:
        "Listing a skill without project or lab evidence does not prove practical readiness to reviewers.",
      specificAction:
        career.track === "hardware"
          ? `Document an existing schematic, PCB, or microcontroller build showing how you applied ${topPartial}.`
          : `Connect ${topPartial} to a deployed repository or automated test suite with clear README proof.`,
      relatedHref: "/resources",
      relatedLabel: "Practical Exercises",
      expectedDeliverable: `Project bullet + artifact link demonstrating ${topPartial}`,
      priority: "High",
    });
  }

  // 3. Practical portfolio / project evidence
  if (!hasProjects) {
    actions.push({
      id: "act-build-project",
      identifiedWeakness: "No documented engineering projects in profile",
      whyItMatters:
        "Hands-on project evidence is the primary differentiator for internship candidates without prior work history.",
      specificAction:
        career.track === "hardware"
          ? `Complete a practical build such as "${career.relevantPracticalProjects[0] ?? "microcontroller sensor interfacing project"}" and log test measurements.`
          : `Build and deploy "${career.relevantPracticalProjects[0] ?? "REST API & tested web service"}" with clean architecture docs.`,
      relatedHref: "/resources",
      relatedLabel: "Learning Studio Labs",
      expectedDeliverable:
        career.track === "hardware"
          ? "Hardware schematics/firmware repo + bench test log"
          : "Public GitHub repository + automated test results",
      priority: "High",
    });
  }

  // 4. Resume & ATS alignment
  if (!hasResume || !hasAts) {
    actions.push({
      id: "act-resume-ats",
      identifiedWeakness: !hasResume
        ? "No uploaded resume analyzed"
        : "No job-specific ATS evaluation completed",
      whyItMatters: `Ensures your ${career.title} keywords, education, and project bullets are readable and factually aligned.`,
      specificAction: !hasResume
        ? "Upload your PDF or DOCX resume in Resume Intelligence to extract calibrated skills."
        : "Paste a real internship job description into Resume Optimizer to check keyword alignment and refine wording.",
      relatedHref: !hasResume ? "/resume-intelligence" : "/resume-optimizer",
      relatedLabel: !hasResume ? "Resume Intelligence" : "Resume Optimizer",
      expectedDeliverable: "Analyzed resume + saved optimized version",
      priority: "Medium",
    });
  }

  // 5. Roadmap & Assessment consistency
  if (!hasRoadmap) {
    actions.push({
      id: "act-start-roadmap",
      identifiedWeakness: "No active 60-day roadmap generated",
      whyItMatters:
        "Structured daily milestones turn skill gaps into consistent, verifiable deliverables.",
      specificAction: `Generate a personalized 60-day roadmap for ${career.title} and complete Stage 1 foundations.`,
      relatedHref: "/roadmap",
      relatedLabel: "60-Day Roadmap",
      expectedDeliverable: "Active 60-day plan with Stage 1 milestones logged",
      priority: "Medium",
    });
  }

  // 6. Interview preparation
  if (!hasInterview) {
    actions.push({
      id: "act-interview-prep",
      identifiedWeakness: "Interview preparation not yet assessed",
      whyItMatters: `Practicing written technical & project-architecture explanations prepares you for ${career.title} screening interviews.`,
      specificAction:
        "Complete at least 2 role-specific technical and project deep-dive questions in the Interview Prep tab below.",
      relatedHref: "/readiness",
      relatedLabel: "Interview Practice Tab",
      expectedDeliverable: "Evaluated responses across technical & project prompts",
      priority: "Medium",
    });
  }

  // 7. Portfolio/GitHub link
  if (!hasPortfolioLink) {
    actions.push({
      id: "act-portfolio-link",
      identifiedWeakness: "Missing GitHub or portfolio URL",
      whyItMatters:
        "Technical hiring managers expect direct links to inspect code, schematics, or project write-ups.",
      specificAction:
        "Add your verified GitHub or portfolio URL in My Profile.",
      relatedHref: "/profile",
      relatedLabel: "My Profile",
      expectedDeliverable: "Valid GitHub/Portfolio URL saved in profile",
      priority: "Low",
    });
  }

  return actions;
}

export function evaluateInternshipReadiness(params: {
  career: OccupationalProfile;
  profile: StudentProfile;
  resumeReport: ResumeAnalysisReport | null;
  roadmap: PersonalizedRoadmap | null;
  learningStudio: LearningStudioState;
  atsHistory: AtsEvaluationResult[];
  optimizedVersions: OptimizedResumeVersion[];
  interviewHistory: InterviewPracticeAttempt[];
  weights?: ReadinessWeights;
}): InternshipReadinessReport {
  const {
    career,
    profile,
    resumeReport,
    roadmap,
    learningStudio,
    atsHistory,
    optimizedVersions,
    interviewHistory,
    weights = DEFAULT_READINESS_WEIGHTS,
  } = params;

  const skillEvaluations = evaluateCareerSkillGaps(
    career,
    profile,
    resumeReport
  );
  const matchedSkills = skillEvaluations.filter((s) => s.status === "matched");
  const partialSkills = skillEvaluations.filter((s) => s.status === "partial");
  const missingSkills = skillEvaluations.filter((s) => s.status === "missing");

  const categories: ReadinessCategoryReport[] = [];
  const demonstratedStrengths: string[] = [];
  const weakAreas: string[] = [];
  const missingEvidence: string[] = [];

  // 1. Technical Skills
  const hasAnySkills =
    profile.skills.length > 0 || Boolean(resumeReport?.skills.length);
  if (!hasAnySkills) {
    categories.push({
      key: "technical_skills",
      label: "Technical Skills",
      weight: weights.technical_skills,
      assessmentStatus: "not_assessed",
      score: null,
      summary: "Not assessed — no technical skills recorded in profile or resume.",
      strengths: [],
      gaps: [],
      missingEvidence: [
        "Add skills in My Profile or upload a resume in Resume Intelligence.",
      ],
    });
    missingEvidence.push("Technical Skills: Not assessed (no skills recorded).");
  } else {
    const skillPoints = skillEvaluations.reduce((sum, ev) => {
      if (ev.status === "matched") return sum + 100;
      if (ev.status === "partial") return sum + 50;
      return sum;
    }, 0);
    const techScore =
      skillEvaluations.length > 0
        ? Math.round(skillPoints / skillEvaluations.length)
        : 0;

    matchedSkills.forEach((m) =>
      demonstratedStrengths.push(`${m.skill} (${m.evidenceText})`)
    );
    missingSkills.forEach((m) =>
      weakAreas.push(`Missing required skill: ${m.skill}`)
    );

    categories.push({
      key: "technical_skills",
      label: "Technical Skills",
      weight: weights.technical_skills,
      assessmentStatus:
        partialSkills.length > 0 || missingSkills.length > 0
          ? "partial"
          : "assessed",
      score: techScore,
      summary: `${matchedSkills.length} verified, ${partialSkills.length} partial/self-reported, ${missingSkills.length} missing for ${career.title}.`,
      strengths: matchedSkills.map((m) => `${m.skill} (Level ${m.demonstratedLevel}/4)`),
      gaps: [
        ...missingSkills.map((m) => `${m.skill} — Missing`),
        ...partialSkills.map((p) => `${p.skill} — Self-reported/Partial`),
      ],
      missingEvidence: partialSkills
        .filter((p) => p.isSelfReportedOnly)
        .map((p) => `${p.skill}: lacks project/experience evidence`),
    });
  }

  // 2. Practical Experience
  const projects = profile.projects ?? [];
  const experiences = profile.experiences ?? [];
  const studioExercises = Object.values(learningStudio.exerciseSubmissions);

  if (
    projects.length === 0 &&
    experiences.length === 0 &&
    studioExercises.length === 0
  ) {
    categories.push({
      key: "practical_experience",
      label: "Practical Experience",
      weight: weights.practical_experience,
      assessmentStatus: "not_assessed",
      score: null,
      summary:
        "Not assessed — no projects, internships, or practical studio exercises logged.",
      strengths: [],
      gaps: [],
      missingEvidence: [
        "Document at least 1 hands-on project or submit a practical exercise in Learning Studio.",
      ],
    });
    missingEvidence.push(
      "Practical Experience: Not assessed (no projects or exercises logged)."
    );
  } else {
    const relevantProjects = projects.filter(
      (p) => p.domain === career.track || p.domain === "hybrid"
    );
    const hasMetrics = projects.some((p) =>
      /\b\d+\s*(%|ms|hz|khz|mhz|kb|mb|x|users|tests)\b/i.test(p.summary)
    );
    const rawExpScore = Math.min(
      100,
      relevantProjects.length * 30 +
        (projects.length - relevantProjects.length) * 15 +
        experiences.length * 25 +
        studioExercises.length * 15 +
        (hasMetrics ? 10 : 0)
    );

    if (relevantProjects.length > 0) {
      demonstratedStrengths.push(
        `${relevantProjects.length} relevant ${career.track}/hybrid project(s) documented`
      );
    }
    if (experiences.length > 0) {
      demonstratedStrengths.push(
        `${experiences.length} internship/work entry(ies) recorded`
      );
    }
    if (!hasMetrics && projects.length > 0) {
      weakAreas.push("Projects lack measurable engineering outcomes or test metrics");
    }

    categories.push({
      key: "practical_experience",
      label: "Practical Experience",
      weight: weights.practical_experience,
      assessmentStatus: projects.length > 0 ? "assessed" : "partial",
      score: rawExpScore,
      summary: `${projects.length} project(s), ${experiences.length} experience(s), and ${studioExercises.length} submitted studio exercise(s).`,
      strengths: [
        ...relevantProjects.map((p) => `Project: ${p.title}`),
        ...experiences.map((e) => `${e.type}: ${e.role}`),
      ],
      gaps: relevantProjects.length === 0
        ? [`No ${career.track}-aligned projects documented yet`]
        : [],
      missingEvidence: !hasMetrics
        ? ["Add quantitative metrics/test outcomes to project summaries"]
        : [],
    });
  }

  // 3. Resume Quality
  const latestAts = atsHistory[0] ?? null;
  if (!resumeReport && !latestAts) {
    categories.push({
      key: "resume_quality",
      label: "Resume Quality",
      weight: weights.resume_quality,
      assessmentStatus: "not_assessed",
      score: null,
      summary:
        "Not assessed — upload your resume in Resume Intelligence or run ATS Evaluation.",
      strengths: [],
      gaps: [],
      missingEvidence: ["No uploaded resume has been analyzed yet."],
    });
    missingEvidence.push(
      "Resume Quality: Not assessed (no uploaded resume analyzed)."
    );
  } else {
    const completenessRatio = resumeReport
      ? Math.max(0.35, 1 - resumeReport.missingInformation.length * 0.12)
      : 0.65;
    const structureBaseline = Math.round(completenessRatio * 100);
    const resumeScore = latestAts
      ? Math.round(latestAts.overallScore * 0.65 + structureBaseline * 0.35)
      : structureBaseline;

    if (latestAts) {
      demonstratedStrengths.push(
        `Latest ATS compatibility estimate: ${latestAts.overallScore}% (${latestAts.jobTitle})`
      );
    }
    if (resumeReport && resumeReport.missingInformation.length > 0) {
      weakAreas.push(
        `Resume missing ${resumeReport.missingInformation.length} recommended detail(s)`
      );
    }

    categories.push({
      key: "resume_quality",
      label: "Resume Quality",
      weight: weights.resume_quality,
      assessmentStatus: latestAts ? "assessed" : "partial",
      score: resumeScore,
      summary: latestAts
        ? `Analyzed ${resumeReport?.fileMeta.fileName ?? "resume"} + ATS estimate ${latestAts.overallScore}%.`
        : `Parsed ${resumeReport?.fileMeta.fileName}; run Resume Optimizer for role-specific ATS check.`,
      strengths: [
        ...(resumeReport ? [`Parsed ${resumeReport.skills.length} skills & ${resumeReport.projects.length} projects`] : []),
        ...(optimizedVersions.length > 0
          ? [`${optimizedVersions.length} tailored resume version(s) saved`]
          : []),
      ],
      gaps: resumeReport?.missingInformation ?? [],
      missingEvidence: !latestAts
        ? ["Run an ATS Evaluation against a target job description"]
        : [],
    });
  }

  // 4. Learning Progress
  const roadmapMetrics = roadmap ? calculateRoadmapMetrics(roadmap) : null;
  const studioQuizzes = learningStudio.assessmentHistory;

  if (!roadmapMetrics && studioQuizzes.length === 0) {
    categories.push({
      key: "learning_progress",
      label: "Learning Progress",
      weight: weights.learning_progress,
      assessmentStatus: "not_assessed",
      score: null,
      summary:
        "Not assessed — generate a 60-day roadmap or complete Learning Studio quizzes.",
      strengths: [],
      gaps: [],
      missingEvidence: [
        "No 60-day roadmap or Knowledge Assessment attempts recorded.",
      ],
    });
    missingEvidence.push(
      "Learning Progress: Not assessed (no roadmap or assessments completed)."
    );
  } else {
    const rmCompletion = roadmapMetrics ? roadmapMetrics.overallPercent : 0;
    const avgQuiz =
      studioQuizzes.length > 0
        ? Math.round(
            studioQuizzes.reduce((s, a) => s + a.scorePercent, 0) /
              studioQuizzes.length
          )
        : roadmapMetrics?.averageAssessmentScore ?? null;

    // Distinguish completed activities from demonstrated assessment competence
    const learnScore =
      avgQuiz !== null
        ? Math.round(rmCompletion * 0.45 + avgQuiz * 0.55)
        : Math.round(rmCompletion * 0.7);

    if (roadmapMetrics && roadmapMetrics.completedCount > 0) {
      demonstratedStrengths.push(
        `${roadmapMetrics.completedCount}/60 roadmap days completed`
      );
    }
    if (avgQuiz !== null && avgQuiz < 70) {
      weakAreas.push(
        `Assessment average (${avgQuiz}%) is below 70% mastery threshold`
      );
    }

    categories.push({
      key: "learning_progress",
      label: "Learning Progress",
      weight: weights.learning_progress,
      assessmentStatus:
        roadmapMetrics && avgQuiz !== null ? "assessed" : "partial",
      score: learnScore,
      summary: roadmapMetrics
        ? `${roadmapMetrics.completedCount}/60 roadmap days done; ${studioQuizzes.length} studio quiz(zes)${
            avgQuiz !== null ? ` (avg ${avgQuiz}%)` : ""
          }.`
        : `${studioQuizzes.length} studio assessment(s) completed (avg ${avgQuiz}%).`,
      strengths: [
        ...(roadmapMetrics
          ? [`Streak: ${roadmapMetrics.currentStreak} day(s), ${roadmapMetrics.deliverablesSubmitted} deliverables`]
          : []),
        ...(avgQuiz !== null ? [`Assessment average: ${avgQuiz}%`] : []),
      ],
      gaps:
        roadmapMetrics && roadmapMetrics.pendingCount > 0
          ? [`${roadmapMetrics.pendingCount} roadmap day(s) remaining`]
          : [],
      missingEvidence:
        avgQuiz === null
          ? ["Complete knowledge assessments to verify conceptual mastery"]
          : [],
    });
  }

  // 5. Interview Preparation
  const careerInterviews = interviewHistory;
  if (careerInterviews.length === 0) {
    categories.push({
      key: "interview_preparation",
      label: "Interview Preparation",
      weight: weights.interview_preparation,
      assessmentStatus: "not_assessed",
      score: null,
      summary:
        "Not assessed — answer practice questions in the Interview Prep tab.",
      strengths: [],
      gaps: [],
      missingEvidence: [
        "No technical, project, or behavioral interview responses evaluated yet.",
      ],
    });
    missingEvidence.push(
      "Interview Preparation: Not assessed (no interview practice submitted)."
    );
  } else {
    const avgInterview = Math.round(
      careerInterviews.reduce((s, a) => s + a.score, 0) /
        careerInterviews.length
    );
    const uniqueCats = new Set(careerInterviews.map((a) => a.category)).size;
    const breadthBonus = Math.min(15, uniqueCats * 3);
    const intScore = Math.min(100, Math.round(avgInterview * 0.85 + breadthBonus));

    if (avgInterview >= 70) {
      demonstratedStrengths.push(
        `Interview practice average ${avgInterview}% across ${uniqueCats} category(ies)`
      );
    } else {
      weakAreas.push(
        `Interview practice average (${avgInterview}%) needs sharper technical/STAR depth`
      );
    }

    categories.push({
      key: "interview_preparation",
      label: "Interview Preparation",
      weight: weights.interview_preparation,
      assessmentStatus: uniqueCats >= 3 ? "assessed" : "partial",
      score: intScore,
      summary: `${careerInterviews.length} written answer(s) evaluated (avg ${avgInterview}%) across ${uniqueCats}/5 interview areas.`,
      strengths: [`${uniqueCats}/5 interview categories practiced`],
      gaps:
        uniqueCats < 5
          ? [`${5 - uniqueCats} interview question categories not yet practiced`]
          : [],
      missingEvidence: [],
    });
  }

  // 6. Application Preparedness
  const applicationChecklist = [
    { label: "Target internship career selected", completed: true },
    {
      label: "Resume uploaded & parsed",
      completed: Boolean(resumeReport || profile.resumeUploaded),
    },
    {
      label: "At least 1 practical project documented",
      completed: projects.length >= 1,
    },
    {
      label: "GitHub or portfolio link added",
      completed: Boolean(profile.githubUrl.trim() || profile.portfolioUrl.trim()),
    },
    {
      label: "ATS check or optimized resume saved",
      completed: atsHistory.length > 0 || optimizedVersions.length > 0,
    },
  ];
  const appCompleted = applicationChecklist.filter((c) => c.completed).length;
  const appScore = Math.round((appCompleted / applicationChecklist.length) * 100);

  if (!profile.githubUrl.trim() && !profile.portfolioUrl.trim()) {
    weakAreas.push("No GitHub or portfolio URL provided for applications");
  }

  categories.push({
    key: "application_preparedness",
    label: "Application Preparedness",
    weight: weights.application_preparedness,
    assessmentStatus: appCompleted >= 4 ? "assessed" : "partial",
    score: appScore,
    summary: `${appCompleted} of ${applicationChecklist.length} internship application checklist items complete.`,
    strengths: applicationChecklist
      .filter((c) => c.completed)
      .map((c) => c.label),
    gaps: applicationChecklist
      .filter((c) => !c.completed)
      .map((c) => c.label),
    missingEvidence: [],
  });

  // Compute Overall Readiness Score ONLY from assessed/partial categories (score !== null)
  const assessedCats = categories.filter((c) => c.score !== null);
  const assessedWeightCoverage = assessedCats.reduce(
    (sum, c) => sum + c.weight,
    0
  );

  const overallScore =
    assessedWeightCoverage > 0
      ? Math.round(
          assessedCats.reduce(
            (sum, c) => sum + (c.score ?? 0) * c.weight,
            0
          ) / assessedWeightCoverage
        )
      : null;

  const notAssessedCount = categories.filter(
    (c) => c.assessmentStatus === "not_assessed"
  ).length;

  const calculationExplanation =
    overallScore !== null
      ? `Calculated from ${assessedCats.length} of ${categories.length} assessed categories (${assessedWeightCoverage}% weight coverage). Categories marked "Not assessed" are excluded from the denominator rather than treated as 0% failure.`
      : "No readiness categories have sufficient data to calculate a score yet.";

  const improvementPlan = buildRoleSpecificImprovementPlan({
    career,
    missingSkillNames: missingSkills.map((s) => s.skill),
    partialSkillNames: partialSkills.map((s) => s.skill),
    hasProjects: projects.length > 0,
    hasResume: Boolean(resumeReport),
    hasAts: Boolean(latestAts),
    hasRoadmap: Boolean(roadmap),
    hasInterview: careerInterviews.length > 0,
    hasPortfolioLink: Boolean(
      profile.githubUrl.trim() || profile.portfolioUrl.trim()
    ),
  });

  if (notAssessedCount > 0 && missingEvidence.length === 0) {
    missingEvidence.push(
      `${notAssessedCount} category(ies) marked "Not assessed".`
    );
  }

  return {
    evaluatedAt: new Date().toISOString(),
    careerId: career.id,
    careerTitle: career.title,
    track: career.track,
    overallScore,
    assessedCategoriesCount: assessedCats.length,
    totalCategoriesCount: categories.length,
    assessedWeightCoverage,
    disclaimer: READINESS_DISCLAIMER,
    calculationExplanation,
    categories,
    demonstratedStrengths: Array.from(new Set(demonstratedStrengths)),
    weakAreas: Array.from(new Set(weakAreas)),
    missingEvidence: Array.from(new Set(missingEvidence)),
    improvementPlan,
    applicationChecklist,
  };
}
