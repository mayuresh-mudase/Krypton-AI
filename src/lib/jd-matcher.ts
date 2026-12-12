import { SKILL_TAXONOMY } from "@/lib/resume-taxonomy";
import type {
  JobMatchResult,
  ResumeAnalysisReport,
  RubricCriterion,
} from "@/types";

export const JD_MATCH_DISCLAIMER =
  "Transparent weighted rubric score computed by Krypton AI from resume-to-JD alignment. This is a guidance metric and is NOT an actual employer ATS score.";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesTerm(text: string, term: string): boolean {
  return new RegExp(
    `(^|[^a-z0-9])${escapeRegex(term.toLowerCase())}([^a-z0-9]|$)`,
    "i"
  ).test(text);
}

function extractJdSections(jdText: string) {
  const lines = jdText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let mode: "general" | "required" | "preferred" = "general";
  const requiredLines: string[] = [];
  const preferredLines: string[] = [];

  for (const line of lines) {
    if (
      /^(preferred|nice to have|bonus|plus|good to have|desired)/i.test(line)
    ) {
      mode = "preferred";
      preferredLines.push(line);
      continue;
    }
    if (
      /^(required|requirements|minimum qualifications|must have|qualifications|responsibilities|skills)/i.test(
        line
      )
    ) {
      mode = "required";
      requiredLines.push(line);
      continue;
    }

    if (mode === "preferred") {
      preferredLines.push(line);
    } else {
      requiredLines.push(line);
    }
  }

  const requiredText = requiredLines.join(" ");
  const preferredText = preferredLines.join(" ");

  const requiredSkills: string[] = [];
  const preferredSkills: string[] = [];

  for (const entry of SKILL_TAXONOMY) {
    const terms = [entry.canonical, ...entry.aliases];
    const inReq = terms.some((t) => matchesTerm(requiredText, t));
    const inPref = terms.some((t) => matchesTerm(preferredText, t));

    if (inReq) {
      requiredSkills.push(entry.canonical);
    } else if (inPref) {
      preferredSkills.push(entry.canonical);
    }
  }

  const education = lines.filter((l) =>
    /(b\.?tech|b\.?e\.?|bachelor|master|m\.?tech|degree|computer science|electronics|electrical|engineering|cgpa|gpa|pursuing)/i.test(
      l
    )
  );

  const experience = lines.filter((l) =>
    /(experience|internship|intern|years?|hands-on|projects?|familiarity)/i.test(
      l
    )
  );

  const firstLine = lines[0] ?? "Target Engineering Role";
  const jobTitle =
    firstLine.length <= 70 ? firstLine.replace(/^(role|title|position)\s*:\s*/i, "") : "Target Engineering Role";

  return {
    jobTitle,
    requiredSkills: Array.from(new Set(requiredSkills)),
    preferredSkills: Array.from(new Set(preferredSkills)),
    education: education.slice(0, 3),
    experience: experience.slice(0, 3),
  };
}

export function matchJobDescriptionDeterministic(params: {
  report: ResumeAnalysisReport;
  jobDescriptionText: string;
  fallbackReason?: string;
}): JobMatchResult {
  const { report, jobDescriptionText, fallbackReason } = params;
  const extracted = extractJdSections(jobDescriptionText);

  const resumeSkillsMap = new Map(
    report.skills.map((s) => [s.name.toLowerCase(), s])
  );

  const matchingRequirements: JobMatchResult["matchingRequirements"] = [];
  const partiallyMatchingRequirements: JobMatchResult["partiallyMatchingRequirements"] =
    [];
  const missingRequirements: JobMatchResult["missingRequirements"] = [];

  const evaluateSkill = (
    skillName: string,
    importance: "Required" | "Preferred"
  ): number => {
    const found = resumeSkillsMap.get(skillName.toLowerCase());
    if (!found) {
      missingRequirements.push({
        requirement: skillName,
        category: importance === "Required" ? "Required Skill" : "Preferred Skill",
        importance,
      });
      return 0;
    }

    if (found.evidenceType === "demonstrated" && found.proficiencyLevel >= 3) {
      matchingRequirements.push({
        requirement: skillName,
        category: found.category,
        evidence: found.evidence,
      });
      return 1;
    }

    partiallyMatchingRequirements.push({
      requirement: skillName,
      category: found.category,
      resumeContext: found.evidence,
      gapNote:
        "Skill is self-reported or foundational; add concrete project/internship evidence to fully satisfy this requirement.",
    });
    return 0.55;
  };

  // 1. Required skills (45%)
  const reqScores = extracted.requiredSkills.map((s) =>
    evaluateSkill(s, "Required")
  );
  const reqScore =
    reqScores.length > 0
      ? Math.round((reqScores.reduce((a, b) => a + b, 0) / reqScores.length) * 100)
      : 70;

  // 2. Preferred skills (15%)
  const prefScores = extracted.preferredSkills.map((s) =>
    evaluateSkill(s, "Preferred")
  );
  const prefScore =
    prefScores.length > 0
      ? Math.round(
          (prefScores.reduce((a, b) => a + b, 0) / prefScores.length) * 100
        )
      : 75;

  // 3. Relevant project experience (20%)
  const jdLower = jobDescriptionText.toLowerCase();
  const relevantProjects = report.projects
    .map((project) => {
      const matchedTechs = project.technologies.filter((t) =>
        matchesTerm(jdLower, t)
      );
      return {
        project,
        matchedTechs,
      };
    })
    .filter((p) => p.matchedTechs.length > 0 || report.projects.length > 0)
    .map((p) => ({
      projectTitle: p.project.title,
      relevanceReason:
        p.matchedTechs.length > 0
          ? `Demonstrates ${p.matchedTechs.join(", ")} in a ${p.project.domain} project.`
          : `Shows applied ${p.project.domain} engineering workflow.`,
      techCount: p.matchedTechs.length,
    }));

  const directProjectHits = relevantProjects.filter((p) => p.techCount > 0).length;
  const projectScore =
    report.projects.length === 0
      ? 20
      : directProjectHits >= 2
      ? 95
      : directProjectHits === 1
      ? 75
      : 45;

  // 4. Experience & Internships (10%)
  const hasInternshipOrWork = report.experiences.length > 0;
  const expScore = hasInternshipOrWork ? 90 : report.projects.length >= 2 ? 60 : 35;

  // 5. Education Alignment (10%)
  const eduText = report.education
    .map((e) => `${e.degree} ${e.branch} ${e.institution}`)
    .join(" ");
  const hasEngineeringDegree =
    /(b\.?tech|b\.?e\.?|b\.?s\.?|bachelor|master|m\.?tech|engineering|computer|electronics|science)/i.test(
      eduText
    );
  const eduScore =
    report.education.length === 0 ? 35 : hasEngineeringDegree ? 92 : 70;

  if (report.education.length > 0 && extracted.education.length > 0) {
    matchingRequirements.push({
      requirement: "Educational qualification",
      category: "Education",
      evidence: eduText.trim(),
    });
  } else if (extracted.education.length > 0 && report.education.length === 0) {
    missingRequirements.push({
      requirement: extracted.education[0],
      category: "Education",
      importance: "Required",
    });
  }

  const rubricBreakdown: RubricCriterion[] = [
    {
      criterion: "Required Skills Alignment",
      weight: 45,
      score: reqScore,
      weightedContribution: Number(((reqScore * 45) / 100).toFixed(1)),
      notes: `${extracted.requiredSkills.length} required skill(s) detected in JD.`,
    },
    {
      criterion: "Relevant Project Experience",
      weight: 20,
      score: projectScore,
      weightedContribution: Number(((projectScore * 20) / 100).toFixed(1)),
      notes: `${directProjectHits} project(s) directly overlap with JD technologies.`,
    },
    {
      criterion: "Preferred Skills & Tools",
      weight: 15,
      score: prefScore,
      weightedContribution: Number(((prefScore * 15) / 100).toFixed(1)),
      notes: `${extracted.preferredSkills.length} preferred skill(s) evaluated.`,
    },
    {
      criterion: "Experience & Internships",
      weight: 10,
      score: expScore,
      weightedContribution: Number(((expScore * 10) / 100).toFixed(1)),
      notes: hasInternshipOrWork
        ? `${report.experiences.length} experience entry(ies) found.`
        : "No formal internship/work entry detected; evaluated via project portfolio.",
    },
    {
      criterion: "Education Alignment",
      weight: 10,
      score: eduScore,
      weightedContribution: Number(((eduScore * 10) / 100).toFixed(1)),
      notes:
        report.education.length > 0
          ? "Education credentials parsed from resume."
          : "Education section missing in resume.",
    },
  ];

  const overallMatchScore = Math.min(
    100,
    Math.round(
      rubricBreakdown.reduce((acc, row) => acc + row.weightedContribution, 0)
    )
  );

  const recommendations: string[] = [];
  const missingReqSkills = missingRequirements.filter(
    (m) => m.importance === "Required"
  );
  if (missingReqSkills.length > 0) {
    recommendations.push(
      `Address missing required competencies: ${missingReqSkills
        .slice(0, 4)
        .map((m) => m.requirement)
        .join(", ")} through targeted hands-on mini-projects.`
    );
  }
  if (partiallyMatchingRequirements.length > 0) {
    recommendations.push(
      `Strengthen project evidence for ${partiallyMatchingRequirements
        .slice(0, 3)
        .map((p) => p.requirement)
        .join(", ")} so recruiters see applied implementation rather than a skill-list mention.`
    );
  }
  if (directProjectHits === 0 && report.projects.length > 0) {
    recommendations.push(
      "Reframe your existing project bullets using the exact technical vocabulary from the job description where genuinely applicable."
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      "Strong alignment across required skills and projects. Quantify impact metrics in your top two projects before applying."
    );
  }

  return {
    analyzedAt: new Date().toISOString(),
    analysisEngine: "deterministic-fallback",
    fallbackReason,
    jobTitle: extracted.jobTitle,
    jobDescriptionText,
    overallMatchScore,
    disclaimer: JD_MATCH_DISCLAIMER,
    rubricBreakdown,
    requirements: {
      requiredSkills: extracted.requiredSkills,
      preferredSkills: extracted.preferredSkills,
      education: extracted.education,
      experience: extracted.experience,
    },
    matchingRequirements,
    partiallyMatchingRequirements,
    missingRequirements,
    relevantProjects: relevantProjects
      .slice(0, 4)
      .map(({ projectTitle, relevanceReason }) => ({
        projectTitle,
        relevanceReason,
      })),
    recommendations,
  };
}
