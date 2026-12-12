import {
  ALL_CAREER_DOMAINS,
  HARDWARE_DOMAINS,
  SOFTWARE_DOMAINS,
} from "@/data/careers";
import type {
  CareerDomain,
  CareerPreference,
  ProficiencyLevel,
  SkillGapItem,
  SkillItem,
  StudentProfile,
} from "@/types";

export const PROFICIENCY_META: Record<
  ProficiencyLevel,
  { label: string; description: string; shortLabel: string }
> = {
  1: {
    label: "Not Demonstrated",
    shortLabel: "Not Demonstrated",
    description: "No supporting evidence",
  },
  2: {
    label: "Basic Understanding",
    shortLabel: "Basic",
    description: "Foundational knowledge",
  },
  3: {
    label: "Working Proficiency",
    shortLabel: "Working",
    description: "Can apply the skill",
  },
  4: {
    label: "Strong Practical Proficiency",
    shortLabel: "Strong Practical",
    description: "Demonstrated practical capability",
  },
};

export function getCareerPreferenceLabel(preference: CareerPreference): string {
  switch (preference) {
    case "hardware":
      return "Hardware Engineering";
    case "software":
      return "Software Engineering";
    case "both":
      return "Hardware & Software (Both)";
  }
}

export function getDomainsForPreference(
  preference: CareerPreference
): CareerDomain[] {
  if (preference === "hardware") return HARDWARE_DOMAINS;
  if (preference === "software") return SOFTWARE_DOMAINS;
  return ALL_CAREER_DOMAINS;
}

export function filterSkillsByPreference(
  skills: SkillItem[],
  preference: CareerPreference
): SkillItem[] {
  if (preference === "both") return skills;
  return skills.filter(
    (skill) => skill.category === preference || skill.category === "core"
  );
}

export function filterGapsByPreference(
  gaps: SkillGapItem[],
  preference: CareerPreference
): SkillGapItem[] {
  if (preference === "both") return gaps;
  return gaps.filter((gap) => gap.track === preference);
}

/**
 * Calculates profile completion percentage across key student profile fields.
 */
export function calculateProfileCompletion(profile: StudentProfile): {
  percentage: number;
  completedChecks: number;
  totalChecks: number;
  missingItems: string[];
} {
  const checks: { label: string; passed: boolean }[] = [
    { label: "Full name & email", passed: Boolean(profile.fullName.trim() && profile.email.trim()) },
    {
      label: "Academic details",
      passed: Boolean(
        profile.university.trim() &&
          profile.degree.trim() &&
          profile.branch.trim() &&
          profile.graduationYear.trim()
      ),
    },
    { label: "Headline & bio", passed: Boolean(profile.headline.trim() && profile.bio.trim()) },
    { label: "Career preference", passed: Boolean(profile.careerPreference) },
    { label: "Target career domains", passed: profile.targetDomains.length > 0 },
    { label: "Technical skills (3+)", passed: profile.skills.length >= 3 },
    { label: "Hands-on projects", passed: profile.projects.length >= 1 },
    {
      label: "External profiles (GitHub/LinkedIn)",
      passed: Boolean(profile.githubUrl.trim() || profile.linkedinUrl.trim()),
    },
  ];

  const completedChecks = checks.filter((c) => c.passed).length;
  const totalChecks = checks.length;
  const percentage = Math.round((completedChecks / totalChecks) * 100);
  const missingItems = checks.filter((c) => !c.passed).map((c) => c.label);

  return { percentage, completedChecks, totalChecks, missingItems };
}

/**
 * Computes an overall readiness score from verified skills, target domains, and roadmap momentum.
 */
export function calculateOverallReadiness(
  profile: StudentProfile,
  roadmapDay: number,
  totalDays: number
): {
  overallScore: number;
  technicalScore: number;
  domainFitScore: number;
  roadmapMomentum: number;
} {
  const relevantSkills = filterSkillsByPreference(
    profile.skills,
    profile.careerPreference
  );

  const avgSkill =
    relevantSkills.length > 0
      ? relevantSkills.reduce((acc, s) => acc + s.level, 0) /
        relevantSkills.length
      : 1.5;

  const technicalScore = Math.min(100, Math.round((avgSkill / 4) * 100));

  const availableDomains = getDomainsForPreference(profile.careerPreference);
  const selectedDomains = availableDomains.filter((d) =>
    profile.targetDomains.includes(d.id)
  );
  const domainFitScore =
    selectedDomains.length > 0
      ? Math.round(
          selectedDomains.reduce((acc, d) => acc + d.baseMatchScore, 0) /
            selectedDomains.length
        )
      : 68;

  const roadmapMomentum = Math.round((roadmapDay / totalDays) * 100);

  const overallScore = Math.round(
    technicalScore * 0.45 + domainFitScore * 0.35 + Math.min(100, roadmapMomentum + 45) * 0.2
  );

  return {
    overallScore,
    technicalScore,
    domainFitScore,
    roadmapMomentum,
  };
}

export function getRecommendedDomains(
  profile: StudentProfile,
  limit = 4
): (CareerDomain & { isTarget: boolean; computedMatch: number })[] {
  const pool = getDomainsForPreference(profile.careerPreference);

  return pool
    .map((domain) => {
      const isTarget = profile.targetDomains.includes(domain.id);
      const computedMatch = Math.min(
        96,
        domain.baseMatchScore + (isTarget ? 6 : 0)
      );
      return {
        ...domain,
        isTarget,
        computedMatch,
      };
    })
    .sort((a, b) => {
      if (a.isTarget !== b.isTarget) return a.isTarget ? -1 : 1;
      return b.computedMatch - a.computedMatch;
    })
    .slice(0, limit);
}
