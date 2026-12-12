import { SKILL_TAXONOMY } from "@/lib/resume-taxonomy";
import type {
  AtsCategoryScore,
  AtsEvaluationResult,
  ResumeAnalysisReport,
} from "@/types";

export const ATS_HEURISTIC_DISCLAIMER =
  "Krypton AI Heuristic Compatibility Estimate — computed transparently from the 4 weighted dimensions below. This is NOT an actual score from a proprietary employer ATS system or a guarantee of selection.";

export const ATS_DIMENSION_WEIGHTS = {
  skill_keyword_alignment: 40,
  experience_project_relevance: 30,
  education_alignment: 15,
  structure_formatting_readability: 15,
} as const;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesTerm(text: string, term: string): boolean {
  if (!term.trim()) return false;
  return new RegExp(
    `(^|[^a-z0-9])${escapeRegex(term.toLowerCase())}([^a-z0-9]|$)`,
    "i"
  ).test(text);
}

function parseJobRequirements(jdText: string) {
  const lines = jdText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const firstLine = lines[0] ?? "Target Role";
  const jobTitle =
    firstLine.length <= 75
      ? firstLine.replace(/^(role|position|title)\s*:\s*/i, "")
      : "Target Role";

  let inRequired = true;
  const requiredSkills: string[] = [];
  const generalSkills: string[] = [];

  for (const line of lines) {
    if (/^(preferred|nice to have|bonus|good to have)/i.test(line)) {
      inRequired = false;
    } else if (/^(required|requirements|qualifications|must have|skills)/i.test(line)) {
      inRequired = true;
    }

    for (const entry of SKILL_TAXONOMY) {
      if (entry.category === "Soft Skills") continue;
      const terms = [entry.canonical, ...entry.aliases];
      if (terms.some((t) => matchesTerm(line, t))) {
        if (inRequired) requiredSkills.push(entry.canonical);
        else generalSkills.push(entry.canonical);
      }
    }
  }

  const reqSet = Array.from(new Set(requiredSkills));
  const genSet = Array.from(new Set(generalSkills)).filter(
    (s) => !reqSet.includes(s)
  );

  const eduRequirements = lines.filter((l) =>
    /(b\.?tech|b\.?e\.?|b\.?s\.?|bachelor|master|m\.?tech|degree|computer|electronics|electrical|engineering|cgpa|gpa)/i.test(
      l
    )
  );

  const expLines = lines.filter((l) =>
    /(experience|internship|intern|years?|project|hands-on|built|developed)/i.test(
      l
    )
  );

  return {
    jobTitle,
    requiredSkills: reqSet,
    generalSkills: genSet,
    eduRequirements,
    expLines,
  };
}

export function evaluateResumeAtsHeuristic(params: {
  report: ResumeAnalysisReport;
  jobDescriptionText: string;
}): AtsEvaluationResult {
  const { report, jobDescriptionText } = params;
  const jd = parseJobRequirements(jobDescriptionText);
  const allJdSkills = [...jd.requiredSkills, ...jd.generalSkills];
  const jdLower = jobDescriptionText.toLowerCase();

  let jdClarityNotice: string | undefined;
  if (allJdSkills.length === 0 && jd.eduRequirements.length === 0) {
    jdClarityNotice =
      "Job description contains few explicit technical skills or degree criteria. Keyword alignment is scored conservatively; paste specific role requirements for sharper insights.";
  }

  const resumeSkillMap = new Map(
    report.skills.map((s) => [s.name.toLowerCase(), s])
  );

  const matchingKeywords: AtsEvaluationResult["matchingKeywords"] = [];
  const missingKeywords: AtsEvaluationResult["missingKeywords"] = [];
  const partiallyMatchedSkills: AtsEvaluationResult["partiallyMatchedSkills"] =
    [];
  const undemonstratedRequirements: string[] = [];

  // 1. Technical Skill & Keyword Alignment (40%)
  let skillPoints = 0;
  for (const skill of jd.requiredSkills) {
    const found = resumeSkillMap.get(skill.toLowerCase());
    if (!found) {
      missingKeywords.push({ keyword: skill, importance: "Required" });
      undemonstratedRequirements.push(`Required skill "${skill}" not found in resume`);
    } else if (found.evidenceType === "demonstrated" && found.proficiencyLevel >= 3) {
      matchingKeywords.push({ keyword: skill, evidence: found.evidence });
      skillPoints += 1;
    } else {
      partiallyMatchedSkills.push({
        skill,
        context: found.evidence,
        gap: "Listed in skills section without supporting project or internship evidence",
      });
      undemonstratedRequirements.push(
        `Required skill "${skill}" is self-reported only (no project/experience proof)`
      );
      skillPoints += 0.55;
    }
  }

  for (const skill of jd.generalSkills) {
    const found = resumeSkillMap.get(skill.toLowerCase());
    if (!found) {
      missingKeywords.push({ keyword: skill, importance: "General" });
    } else if (found.evidenceType === "demonstrated") {
      matchingKeywords.push({ keyword: skill, evidence: found.evidence });
      skillPoints += 0.75;
    } else {
      partiallyMatchedSkills.push({
        skill,
        context: found.evidence,
        gap: "Preferred skill mentioned without practical project context",
      });
      skillPoints += 0.4;
    }
  }

  const maxSkillDenominator =
    jd.requiredSkills.length + jd.generalSkills.length * 0.75;
  const skillScore =
    maxSkillDenominator > 0
      ? Math.min(100, Math.round((skillPoints / maxSkillDenominator) * 100))
      : report.skills.length >= 4
      ? 65
      : 35;

  const skillInsights: string[] = [
    `${matchingKeywords.length} keyword(s) backed by practical evidence; ${partiallyMatchedSkills.length} partially matched; ${missingKeywords.length} missing.`,
  ];
  if (report.skills.length <= 2) {
    skillInsights.push(
      "Very few technical skills were extracted from this resume—ensure core tools and languages appear clearly."
    );
  }

  // 2. Experience & Project Relevance (30%)
  const relevantProjectsAndExperience: AtsEvaluationResult["relevantProjectsAndExperience"] =
    [];

  for (const proj of report.projects) {
    const overlap = proj.technologies.filter((t) => matchesTerm(jdLower, t));
    if (overlap.length > 0) {
      relevantProjectsAndExperience.push({
        title: `Project: ${proj.title}`,
        relevance: `Exercises ${overlap.join(", ")} aligned with the job description.`,
      });
    }
  }

  for (const exp of report.experiences) {
    const expText = `${exp.role} ${exp.organization} ${exp.highlights.join(" ")}`;
    const overlap = allJdSkills.filter((s) => matchesTerm(expText, s));
    if (overlap.length > 0 || exp.highlights.length > 0) {
      relevantProjectsAndExperience.push({
        title: `${exp.type === "internship" ? "Internship" : "Work"}: ${exp.role}${
          exp.organization ? ` (${exp.organization})` : ""
        }`,
        relevance:
          overlap.length > 0
            ? `Directly applies ${overlap.join(", ")}.`
            : "Provides general engineering experience.",
      });
    }
  }

  let expProjScore = 15;
  if (report.projects.length === 0 && report.experiences.length === 0) {
    expProjScore = 15;
    undemonstratedRequirements.push(
      "No hands-on projects or internships found to substantiate technical skills"
    );
  } else {
    const relCount = relevantProjectsAndExperience.length;
    const base =
      relCount >= 3 ? 92 : relCount === 2 ? 80 : relCount === 1 ? 64 : 40;
    const expBonus = report.experiences.length > 0 ? 8 : 0;
    expProjScore = Math.min(100, base + expBonus);
  }

  const expInsights: string[] = [
    `${report.projects.length} project(s) and ${report.experiences.length} experience entry(ies) evaluated; ${relevantProjectsAndExperience.length} directly align with JD terms.`,
  ];
  if (report.projects.length === 0) {
    expInsights.push(
      "No Projects section detected—adding 2–3 real engineering projects significantly strengthens relevance."
    );
  }

  // 3. Education & Qualification Alignment (15%)
  const eduText = report.education
    .map((e) => `${e.degree} ${e.branch} ${e.institution}`)
    .join(" ");
  let eduScore = 30;
  const eduInsights: string[] = [];
  if (report.education.length === 0) {
    eduScore = 25;
    eduInsights.push("Education section is missing or could not be parsed.");
    if (jd.eduRequirements.length > 0) {
      undemonstratedRequirements.push("Educational qualification not detected in resume");
    }
  } else {
    const hasStemDegree =
      /(b\.?tech|b\.?e\.?|b\.?s\.?|m\.?tech|bachelor|master|engineering|computer|electronics|electrical|science)/i.test(
        eduText
      );
    eduScore = hasStemDegree ? 92 : 70;
    eduInsights.push(`Education detected: ${eduText.trim().slice(0, 120)}`);
  }

  // 4. Resume Structure, Formatting & Readability (15%)
  const structureChecks: { ok: boolean; note: string }[] = [
    {
      ok: Boolean(report.contact.fullName && report.contact.email),
      note: "Contact header (name & email)",
    },
    {
      ok: report.education.length > 0,
      note: "Dedicated Education section",
    },
    {
      ok: report.skills.length >= 3,
      note: "Structured Technical Skills list",
    },
    {
      ok: report.projects.length > 0 || report.experiences.length > 0,
      note: "Projects or Experience section",
    },
    {
      ok: report.fileMeta.wordCount >= 120 && report.fileMeta.wordCount <= 850,
      note:
        report.fileMeta.wordCount > 850
          ? `Resume is long (${report.fileMeta.wordCount} words); consider tightening bullets for 1-page readability`
          : `Concise word count (${report.fileMeta.wordCount} words)`,
    },
  ];
  const passedStructure = structureChecks.filter((c) => c.ok).length;
  const structureScore = Math.round(
    (passedStructure / structureChecks.length) * 100
  );
  const structureInsights = structureChecks.map(
    (c) => `${c.ok ? "✓" : "•"} ${c.note}`
  );

  const categoryScores: AtsCategoryScore[] = [
    {
      key: "skill_keyword_alignment",
      label: "Technical Skill & Keyword Alignment",
      weight: ATS_DIMENSION_WEIGHTS.skill_keyword_alignment,
      score: skillScore,
      weightedContribution: Number(
        (
          (skillScore * ATS_DIMENSION_WEIGHTS.skill_keyword_alignment) /
          100
        ).toFixed(1)
      ),
      insights: skillInsights,
    },
    {
      key: "experience_project_relevance",
      label: "Experience & Project Relevance",
      weight: ATS_DIMENSION_WEIGHTS.experience_project_relevance,
      score: expProjScore,
      weightedContribution: Number(
        (
          (expProjScore * ATS_DIMENSION_WEIGHTS.experience_project_relevance) /
          100
        ).toFixed(1)
      ),
      insights: expInsights,
    },
    {
      key: "education_alignment",
      label: "Education & Qualification Alignment",
      weight: ATS_DIMENSION_WEIGHTS.education_alignment,
      score: eduScore,
      weightedContribution: Number(
        (
          (eduScore * ATS_DIMENSION_WEIGHTS.education_alignment) /
          100
        ).toFixed(1)
      ),
      insights: eduInsights,
    },
    {
      key: "structure_formatting_readability",
      label: "Structure, Formatting & Readability",
      weight: ATS_DIMENSION_WEIGHTS.structure_formatting_readability,
      score: structureScore,
      weightedContribution: Number(
        (
          (structureScore *
            ATS_DIMENSION_WEIGHTS.structure_formatting_readability) /
          100
        ).toFixed(1)
      ),
      insights: structureInsights,
    },
  ];

  const overallScore = Math.min(
    100,
    Math.round(
      categoryScores.reduce((sum, c) => sum + c.weightedContribution, 0)
    )
  );

  const recommendations: string[] = [];
  if (missingKeywords.filter((m) => m.importance === "Required").length > 0) {
    recommendations.push(
      `Only if you genuinely possess them, highlight coursework or builds using: ${missingKeywords
        .filter((m) => m.importance === "Required")
        .slice(0, 4)
        .map((m) => m.keyword)
        .join(", ")}. Otherwise prioritize closing those gaps in your 60-Day Roadmap.`
    );
  }
  if (partiallyMatchedSkills.length > 0) {
    recommendations.push(
      `Connect self-reported skills (${partiallyMatchedSkills
        .slice(0, 3)
        .map((p) => p.skill)
        .join(", ")}) directly to project or internship bullets where you actually used them.`
    );
  }
  if (report.fileMeta.wordCount > 850) {
    recommendations.push(
      `Your resume is ${report.fileMeta.wordCount} words. Condense verbose descriptions into crisp action-oriented bullets for faster reviewer scanning.`
    );
  }
  if (!report.contact.githubUrl) {
    recommendations.push(
      "Add your GitHub or technical portfolio URL so reviewers can verify your project implementations."
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      "Strong structural and keyword alignment. Review the Optimizer tab to refine clarity while preserving factual accuracy."
    );
  }

  return {
    id: `ats-${Date.now()}`,
    evaluatedAt: new Date().toISOString(),
    resumeId: report.id,
    resumeFileName: report.fileMeta.fileName,
    jobTitle: jd.jobTitle,
    jobDescriptionText,
    jdClarityNotice,
    overallScore,
    disclaimer: ATS_HEURISTIC_DISCLAIMER,
    categoryScores,
    matchingKeywords,
    missingKeywords,
    partiallyMatchedSkills,
    relevantProjectsAndExperience,
    undemonstratedRequirements,
    recommendations,
  };
}
