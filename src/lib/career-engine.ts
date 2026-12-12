import { OCCUPATIONAL_PROFILES } from "@/data/occupationalDatabase";
import type {
  CareerPreference,
  CareerRecommendation,
  CompetencyRequirement,
  OccupationalProfile,
  ProficiencyLevel,
  RecommendationWeights,
  ResumeAnalysisReport,
  SkillGapEvaluation,
  StudentProfile,
} from "@/types";

export const DEFAULT_RECOMMENDATION_WEIGHTS: RecommendationWeights = {
  technicalSkills: 40,
  projectEvidence: 25,
  educationAlignment: 15,
  careerInterests: 10,
  certificationsAndExperience: 10,
};

export const RECOMMENDATION_DISCLAIMER =
  "This alignment score reflects profile-to-role evidence overlap under your configured rubric weights. It is NOT a probability of employment or guaranteed career suitability.";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function textMatchesTerm(text: string, term: string): boolean {
  if (!term.trim()) return false;
  return new RegExp(
    `(^|[^a-z0-9])${escapeRegex(term.toLowerCase())}([^a-z0-9]|$)`,
    "i"
  ).test(text);
}

function getAllSearchTerms(req: CompetencyRequirement): string[] {
  return Array.from(
    new Set([req.skill, ...(req.aliases ?? [])].map((t) => t.trim()))
  ).filter(Boolean);
}

interface UnifiedEvidence {
  skills: {
    name: string;
    level: ProficiencyLevel;
    evidence: string;
    isSelfReported: boolean;
  }[];
  projects: {
    title: string;
    domain: "hardware" | "software" | "hybrid";
    text: string;
  }[];
  experiences: {
    role: string;
    organization: string;
    type: string;
    text: string;
  }[];
  certifications: string[];
  educationText: string;
  interestsText: string;
}

function buildUnifiedEvidence(
  profile: StudentProfile,
  resumeReport: ResumeAnalysisReport | null
): UnifiedEvidence {
  const skillMap = new Map<
    string,
    {
      name: string;
      level: ProficiencyLevel;
      evidence: string;
      isSelfReported: boolean;
    }
  >();

  for (const s of profile.skills) {
    const ev = s.evidence?.trim() ?? "";
    const looksSelfReported =
      !ev ||
      /listed only|no supporting|self-reported/i.test(ev);
    skillMap.set(s.name.toLowerCase(), {
      name: s.name,
      level: s.level,
      evidence: ev,
      isSelfReported: looksSelfReported,
    });
  }

  if (resumeReport && !profile.isDemo) {
    for (const rs of resumeReport.skills) {
      const existing = skillMap.get(rs.name.toLowerCase());
      const isSelf = rs.evidenceType === "self_reported";
      if (!existing || (!isSelf && existing.isSelfReported)) {
        skillMap.set(rs.name.toLowerCase(), {
          name: rs.name,
          level: rs.proficiencyLevel,
          evidence: rs.evidence,
          isSelfReported: isSelf,
        });
      }
    }
  }

  const projects = profile.projects.map((p) => ({
    title: p.title,
    domain: p.domain,
    text: `${p.title} ${p.summary} ${p.technologies.join(" ")}`,
  }));

  const experiences = (profile.experiences ?? []).map((e) => ({
    role: e.role,
    organization: e.organization,
    type: e.type,
    text: `${e.role} ${e.organization} ${e.highlights.join(" ")}`,
  }));

  const educationText = [
    profile.degree,
    profile.branch,
    profile.university,
    ...(profile.educationHistory ?? []).map(
      (e) => `${e.degree} ${e.branch} ${e.institution}`
    ),
  ]
    .filter(Boolean)
    .join(" ");

  const interestsText = [
    profile.headline,
    profile.bio,
    profile.targetDomains.join(" "),
  ]
    .filter(Boolean)
    .join(" ");

  return {
    skills: Array.from(skillMap.values()),
    projects,
    experiences,
    certifications: profile.certifications ?? [],
    educationText,
    interestsText,
  };
}

/**
 * Evaluates every essential competency of a career strictly against project/experience evidence.
 * Never infers Strong Practical Proficiency (4) from a keyword alone.
 */
export function evaluateCareerSkillGaps(
  career: OccupationalProfile,
  profile: StudentProfile,
  resumeReport: ResumeAnalysisReport | null = null
): SkillGapEvaluation[] {
  const unified = buildUnifiedEvidence(profile, resumeReport);

  return career.essentialCompetencies.map((req) => {
    const terms = getAllSearchTerms(req);

    // Check concrete evidence in projects and experiences
    const matchingProjects = unified.projects.filter((p) =>
      terms.some((t) => textMatchesTerm(p.text, t))
    );
    const matchingExperiences = unified.experiences.filter((e) =>
      terms.some((t) => textMatchesTerm(e.text, t))
    );

    const matchingSkillRecords = unified.skills.filter((s) =>
      terms.some(
        (t) =>
          textMatchesTerm(s.name, t) ||
          s.name.toLowerCase() === t.toLowerCase()
      )
    );

    const hasPracticalProof =
      matchingProjects.length > 0 ||
      matchingExperiences.length > 0 ||
      matchingSkillRecords.some((s) => !s.isSelfReported && s.evidence.length > 12);

    const highestRecordedLevel = matchingSkillRecords.reduce<ProficiencyLevel>(
      (max, item) => (item.level > max ? item.level : max),
      1
    );

    let demonstratedLevel: ProficiencyLevel = 1;
    let isSelfReportedOnly = true;
    let evidenceText = "Not demonstrated in profile skills, projects, or resume.";

    if (hasPracticalProof) {
      isSelfReportedOnly = false;
      const proofCount = matchingProjects.length + matchingExperiences.length;
      const inferredFromProof: ProficiencyLevel =
        proofCount >= 2 ? 4 : proofCount === 1 ? 3 : 3;

      demonstratedLevel =
        matchingSkillRecords.length > 0
          ? (Math.min(4, Math.max(highestRecordedLevel, inferredFromProof)) as ProficiencyLevel)
          : inferredFromProof;

      const snippets: string[] = [];
      if (matchingProjects.length > 0) {
        snippets.push(
          `Project: ${matchingProjects
            .slice(0, 2)
            .map((p) => p.title)
            .join(", ")}`
        );
      }
      if (matchingExperiences.length > 0) {
        snippets.push(
          `Experience: ${matchingExperiences
            .slice(0, 2)
            .map((e) => e.role)
            .join(", ")}`
        );
      }
      if (snippets.length === 0 && matchingSkillRecords[0]?.evidence) {
        snippets.push(matchingSkillRecords[0].evidence);
      }
      evidenceText = snippets.join(" • ");
    } else if (matchingSkillRecords.length > 0) {
      // Keyword-only / self-reported: strictly cap at Level 2 (Basic Understanding)
      isSelfReportedOnly = true;
      demonstratedLevel = 2;
      evidenceText =
        "Self-reported in skills list only — no project or experience evidence linked yet.";
    }

    let status: SkillGapEvaluation["status"] = "missing";
    if (
      !isSelfReportedOnly &&
      demonstratedLevel >= req.requiredLevel
    ) {
      status = "matched";
    } else if (demonstratedLevel >= 2) {
      status = "partial";
    }

    const gapDelta = Math.max(0, req.requiredLevel - demonstratedLevel);

    return {
      skill: req.skill,
      category: req.category,
      requiredLevel: req.requiredLevel,
      demonstratedLevel,
      evidenceText,
      isSelfReportedOnly,
      status,
      gapDelta,
      practicalRecommendation: req.practicalDemoIdea,
    };
  });
}

function evaluateEducationScore(
  career: OccupationalProfile,
  educationText: string
): number {
  if (!educationText.trim()) return 20;

  const lower = educationText.toLowerCase();
  const hasHardwareBranch =
    /(electronics|ece|electrical|eee|instrumentation|vlsi|embedded|mechatronics|physics)/i.test(
      lower
    );
  const hasSoftwareBranch =
    /(computer|cse|cs|software|information|it|data|ai|mathematics|statistics)/i.test(
      lower
    );
  const hasDegree = /(b\.?tech|b\.?e\.?|b\.?s\.?|m\.?tech|m\.?s\.?|bachelor|master|engineering)/i.test(
    lower
  );

  if (career.track === "hardware") {
    if (hasHardwareBranch) return 95;
    if (hasSoftwareBranch && career.id === "firmware-engineer") return 85;
    if (hasSoftwareBranch) return 72;
    return hasDegree ? 65 : 45;
  }

  if (hasSoftwareBranch) return 95;
  if (hasHardwareBranch && /(electronics & computer|ece)/i.test(lower)) {
    return 88;
  }
  if (hasHardwareBranch) return 76;
  return hasDegree ? 68 : 45;
}

export function evaluateCareerRecommendation(params: {
  career: OccupationalProfile;
  profile: StudentProfile;
  resumeReport?: ResumeAnalysisReport | null;
  weights?: RecommendationWeights;
}): CareerRecommendation {
  const {
    career,
    profile,
    resumeReport = null,
    weights = DEFAULT_RECOMMENDATION_WEIGHTS,
  } = params;

  const unified = buildUnifiedEvidence(profile, resumeReport);
  const skillEvaluations = evaluateCareerSkillGaps(
    career,
    profile,
    resumeReport
  );

  const matchingSkills = skillEvaluations.filter((s) => s.status === "matched");
  const partiallyMatchingSkills = skillEvaluations.filter(
    (s) => s.status === "partial"
  );
  const missingSkills = skillEvaluations.filter((s) => s.status === "missing");

  // Evidence sufficiency assessment
  let evidenceSufficiency: CareerRecommendation["evidenceSufficiency"] =
    "sufficient";
  let insufficientEvidenceReason: string | undefined;

  if (
    unified.skills.length < 2 ||
    (unified.skills.length < 3 && unified.projects.length === 0)
  ) {
    evidenceSufficiency = "insufficient";
    insufficientEvidenceReason =
      "Insufficient profile evidence: add at least 3 technical skills and 1 practical project (or upload a resume) for a reliable recommendation.";
  } else if (
    unified.projects.length === 0 &&
    unified.experiences.length === 0
  ) {
    evidenceSufficiency = "partial";
    insufficientEvidenceReason =
      "Limited practical evidence: no projects or internships found. Skills are scored conservatively as self-reported until project proof is added.";
  }

  // 1. Technical skill alignment score (0-100)
  const skillPoints = skillEvaluations.reduce((sum, ev) => {
    if (ev.status === "matched") return sum + 1;
    if (ev.status === "partial") {
      return sum + Math.min(0.6, (ev.demonstratedLevel / ev.requiredLevel) * 0.75);
    }
    return sum;
  }, 0);
  const technicalSkillsScore =
    skillEvaluations.length > 0
      ? Math.round((skillPoints / skillEvaluations.length) * 100)
      : 0;

  // 2. Practical project evidence score (0-100)
  const allReqTerms = career.essentialCompetencies.flatMap(getAllSearchTerms);
  const relevantProjects = unified.projects.filter((p) => {
    const domainFit =
      p.domain === "hybrid" || p.domain === career.track;
    const termHits = allReqTerms.filter((t) =>
      textMatchesTerm(p.text, t)
    ).length;
    return termHits > 0 || (domainFit && termHits >= 0 && unified.projects.length > 0 && career.track === p.domain);
  });
  const strongProjectHits = unified.projects.filter(
    (p) => allReqTerms.filter((t) => textMatchesTerm(p.text, t)).length >= 2
  ).length;
  const projectEvidenceScore =
    unified.projects.length === 0
      ? 10
      : strongProjectHits >= 2
      ? 95
      : strongProjectHits === 1
      ? 78
      : relevantProjects.length > 0
      ? 55
      : 25;

  // 3. Education alignment (0-100)
  const educationAlignmentScore = evaluateEducationScore(
    career,
    unified.educationText
  );

  // 4. Career interests alignment (0-100)
  const prefMatch =
    profile.careerPreference === "both" ||
    profile.careerPreference === career.track;
  const interestTermHit =
    textMatchesTerm(unified.interestsText, career.category.split("&")[0]) ||
    textMatchesTerm(unified.interestsText, career.title.split(" ")[0]);
  const careerInterestsScore = prefMatch
    ? interestTermHit
      ? 95
      : 78
    : 30;

  // 5. Certifications & Experience (0-100)
  const relevantExp = unified.experiences.filter((e) =>
    allReqTerms.some((t) => textMatchesTerm(e.text, t))
  );
  const relevantCerts = unified.certifications.filter((c) =>
    allReqTerms.some((t) => textMatchesTerm(c, t))
  );
  const certificationsAndExperienceScore =
    relevantExp.length > 0
      ? Math.min(100, 75 + relevantCerts.length * 12)
      : unified.experiences.length > 0
      ? 60
      : relevantCerts.length > 0
      ? 55
      : 25;

  const weightSum =
    weights.technicalSkills +
    weights.projectEvidence +
    weights.educationAlignment +
    weights.careerInterests +
    weights.certificationsAndExperience;

  const normalizedDivisor = weightSum > 0 ? weightSum : 100;

  const rawWeightedScore =
    (technicalSkillsScore * weights.technicalSkills +
      projectEvidenceScore * weights.projectEvidence +
      educationAlignmentScore * weights.educationAlignment +
      careerInterestsScore * weights.careerInterests +
      certificationsAndExperienceScore *
        weights.certificationsAndExperience) /
    normalizedDivisor;

  const matchScore =
    evidenceSufficiency === "insufficient"
      ? Math.min(48, Math.round(rawWeightedScore))
      : Math.round(rawWeightedScore);

  const supportingEvidence: string[] = [];
  for (const p of relevantProjects.slice(0, 2)) {
    supportingEvidence.push(`Project "${p.title}" (${p.domain})`);
  }
  for (const e of relevantExp.slice(0, 2)) {
    supportingEvidence.push(
      `${e.type === "internship" ? "Internship" : "Work"}: ${e.role}`
    );
  }
  if (unified.educationText) {
    supportingEvidence.push(`Education: ${unified.educationText}`);
  }

  const reasonsForRecommendation: string[] = [];
  if (matchingSkills.length > 0) {
    reasonsForRecommendation.push(
      `Strong alignment in ${matchingSkills
        .slice(0, 3)
        .map((s) => s.skill)
        .join(", ")} backed by practical evidence.`
    );
  }
  if (strongProjectHits > 0) {
    reasonsForRecommendation.push(
      `${strongProjectHits} project(s) directly demonstrate core tools used by ${career.title}s.`
    );
  }
  if (prefMatch) {
    reasonsForRecommendation.push(
      `Matches your active ${profile.careerPreference} engineering track preference.`
    );
  }
  if (reasonsForRecommendation.length === 0) {
    reasonsForRecommendation.push(
      "Included for exploratory comparison; build foundational projects in this domain to establish profile evidence."
    );
  }

  const recommendedNextActions: string[] = [];
  for (const miss of missingSkills.slice(0, 2)) {
    recommendedNextActions.push(
      `Build missing "${miss.skill}": ${miss.practicalRecommendation}`
    );
  }
  for (const part of partiallyMatchingSkills.slice(0, 2)) {
    if (part.isSelfReportedOnly) {
      recommendedNextActions.push(
        `Validate self-reported "${part.skill}": ${part.practicalRecommendation}`
      );
    }
  }
  if (recommendedNextActions.length === 0) {
    recommendedNextActions.push(
      `Compare your profile against "${career.title}" postings using Resume Intelligence JD Matching.`
    );
  }

  return {
    career,
    matchScore,
    evidenceSufficiency,
    insufficientEvidenceReason,
    scoreBreakdown: {
      technicalSkills: technicalSkillsScore,
      projectEvidence: projectEvidenceScore,
      educationAlignment: educationAlignmentScore,
      careerInterests: careerInterestsScore,
      certificationsAndExperience: certificationsAndExperienceScore,
    },
    matchingSkills,
    partiallyMatchingSkills,
    missingSkills,
    supportingEvidence,
    reasonsForRecommendation,
    recommendedNextActions,
  };
}

export function recommendCareersForStudent(params: {
  profile: StudentProfile;
  resumeReport?: ResumeAnalysisReport | null;
  trackFilter?: CareerPreference;
  weights?: RecommendationWeights;
  catalog?: OccupationalProfile[];
}): CareerRecommendation[] {
  const {
    profile,
    resumeReport = null,
    trackFilter = profile.careerPreference,
    weights = DEFAULT_RECOMMENDATION_WEIGHTS,
    catalog = OCCUPATIONAL_PROFILES,
  } = params;

  const filteredCatalog =
    trackFilter === "both"
      ? catalog
      : catalog.filter((c) => c.track === trackFilter);

  return filteredCatalog
    .map((career) =>
      evaluateCareerRecommendation({
        career,
        profile,
        resumeReport,
        weights,
      })
    )
    .sort((a, b) => b.matchScore - a.matchScore);
}
