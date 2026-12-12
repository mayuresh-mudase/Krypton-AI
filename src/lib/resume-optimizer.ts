import type {
  AtsEvaluationResult,
  OptimizedResumeVersion,
  OptimizerSuggestion,
  ResumeAnalysisReport,
} from "@/types";

function sharpenActionOpening(text: string): string {
  const trimmed = text.trim().replace(/^[•\-*]\s*/, "");
  if (!trimmed) return trimmed;
  if (/^(worked on|responsible for|helped with|did)\s+/i.test(trimmed)) {
    return trimmed
      .replace(/^worked on\s+/i, "Developed ")
      .replace(/^responsible for\s+/i, "Executed ")
      .replace(/^helped with\s+/i, "Contributed to ")
      .replace(/^did\s+/i, "Completed ");
  }
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function hasMeasurableMetric(text: string): boolean {
  const withoutTechNames = text.replace(
    /\b(i2c|stm32\w*|esp32\w*|esp8266|rs-?232|rs-?485|sha-?256|crc32|ipv4|ipv6|http\/?2|utf-?8|win32|x86|arm64|rv32i|c\+\+11|c\+\+17|c\+\+20|python3)\b/gi,
    ""
  );
  return /\b\d+(?:\.\d+)?\s*(?:%|ms|us|ns|s|sec|hz|khz|mhz|ghz|kb|mb|gb|fps|ma|mv|mw|v|x|hrs?|hours?|days?|users?|tests?|endpoints?|layers?|boards?|nodes?|devices?)\b/i.test(
    withoutTechNames
  );
}

export function generateGroundedOptimizerSuggestions(params: {
  report: ResumeAnalysisReport;
  atsResult: AtsEvaluationResult;
}): OptimizerSuggestion[] {
  const { report, atsResult } = params;
  const suggestions: OptimizerSuggestion[] = [];

  // 1. Professional Summary (strictly grounded in extracted degree, skills, projects)
  const primaryEdu = report.education[0];
  const demonstratedSkills = report.skills
    .filter((s) => s.evidenceType === "demonstrated")
    .slice(0, 5)
    .map((s) => s.name);
  const hasRedundantBranch =
    Boolean(primaryEdu?.branch && primaryEdu?.degree) &&
    primaryEdu!.branch.toLowerCase().includes(primaryEdu!.degree.toLowerCase());
  const eduPhrase = primaryEdu
    ? `${primaryEdu.degree || "Engineering"} student${
        primaryEdu.branch && !hasRedundantBranch
          ? ` in ${primaryEdu.branch}`
          : ""
      }${primaryEdu.institution ? ` at ${primaryEdu.institution}` : ""}`
    : "Engineering candidate";
  const skillPhrase =
    demonstratedSkills.length > 0
      ? ` with practical project experience in ${demonstratedSkills.join(", ")}`
      : report.skills.length > 0
      ? ` with foundational knowledge in ${report.skills
          .slice(0, 4)
          .map((s) => s.name)
          .join(", ")}`
      : "";

  const groundedSummary = `${eduPhrase}${skillPhrase}, seeking ${atsResult.jobTitle} opportunities.`;
  suggestions.push({
    id: "opt-summary",
    section: "professional_summary",
    sectionLabel: "Professional Summary",
    originalText: report.summary.overview,
    suggestedText: groundedSummary,
    supportingResumeEvidence: `Education (${
      primaryEdu ? primaryEdu.institution || primaryEdu.degree : "None parsed"
    }) + ${demonstratedSkills.length} demonstrated skill(s).`,
    factualGuardrailNote:
      "Grounded strictly in verified degree, demonstrated skills, and stated target role—no unverified years of experience or claims added.",
    missingInfoPrompt:
      demonstratedSkills.length === 0
        ? "No demonstrated skills backed by projects were found yet—add project evidence before claiming practical proficiency."
        : undefined,
    status: "pending",
  });

  // 2. Technical Skills Section (clean grouping, never adding unverified skills)
  const grouped = new Map<string, string[]>();
  for (const s of report.skills) {
    const list = grouped.get(s.category) ?? [];
    list.push(s.name);
    grouped.set(s.category, list);
  }
  const originalSkillsText =
    report.skills.map((s) => s.name).join(", ") || "No skills extracted";
  const organizedSkillsText =
    grouped.size > 0
      ? Array.from(grouped.entries())
          .map(([cat, list]) => `${cat}: ${list.join(", ")}`)
          .join(" | ")
      : originalSkillsText;

  suggestions.push({
    id: "opt-skills",
    section: "technical_skills",
    sectionLabel: "Technical Skills Organization",
    originalText: originalSkillsText,
    suggestedText: organizedSkillsText,
    supportingResumeEvidence: `${report.skills.length} skill(s) directly extracted from uploaded resume.`,
    factualGuardrailNote:
      "Categorizes only skills extracted from your resume; missing JD keywords are NOT inserted.",
    missingInfoPrompt:
      atsResult.missingKeywords.length > 0
        ? `Missing JD keywords (${atsResult.missingKeywords
            .slice(0, 4)
            .map((m) => m.keyword)
            .join(", ")}) were intentionally omitted. Add them manually only if you have real experience with them.`
        : undefined,
    status: "pending",
  });

  // 3. Project Descriptions
  report.projects.slice(0, 3).forEach((proj, idx) => {
    const sharpened = sharpenActionOpening(proj.summary);
    const techTag =
      proj.technologies.length > 0
        ? ` Technologies used: ${proj.technologies.join(", ")}.`
        : "";
    const suggested = sharpened.includes("Technologies")
      ? sharpened
      : `${sharpened}${techTag}`;
    const hasMetric = hasMeasurableMetric(proj.summary);

    suggestions.push({
      id: `opt-project-${idx + 1}`,
      section: "project_description",
      sectionLabel: "Project Description",
      targetItemTitle: proj.title,
      originalText: proj.summary,
      suggestedText: suggested,
      supportingResumeEvidence: `Extracted from Project "${proj.title}" (${proj.technologies.join(", ") || "no tags"}).`,
      factualGuardrailNote:
        "Preserves exact technologies and scope from your original project without fabricating percentages or metrics.",
      missingInfoPrompt: !hasMetric
        ? "No measurable outcome (e.g., latency, accuracy, test count, or build size) appears in this project—add your actual verified measurement if available."
        : undefined,
      status: "pending",
    });
  });

  // 4. Internship & Experience Descriptions
  report.experiences.slice(0, 3).forEach((exp, idx) => {
    const originalExp =
      exp.highlights.join(" • ") || `${exp.role} at ${exp.organization}`;
    const sharpenedBullets =
      exp.highlights.length > 0
        ? exp.highlights.map(sharpenActionOpening).join(" • ")
        : `${exp.role}${exp.organization ? ` at ${exp.organization}` : ""}`;
    const hasMetric = hasMeasurableMetric(originalExp);

    suggestions.push({
      id: `opt-exp-${idx + 1}`,
      section: "experience_description",
      sectionLabel:
        exp.type === "internship"
          ? "Internship Description"
          : "Work Experience Description",
      targetItemTitle: `${exp.role}${
        exp.organization ? ` — ${exp.organization}` : ""
      }`,
      originalText: originalExp,
      suggestedText: sharpenedBullets,
      supportingResumeEvidence: `Extracted from ${exp.type} role "${exp.role}" (${exp.duration || "dates not listed"}).`,
      factualGuardrailNote:
        "Refines phrasing only; employer, role title, dates, and scope remain unchanged.",
      missingInfoPrompt: !hasMetric
        ? "Consider adding a factual scope detail or verified outcome from your internship (without estimating numbers)."
        : undefined,
      status: "pending",
    });
  });

  // 5. Achievement Bullets
  if (report.achievements.length > 0) {
    const origAch = report.achievements.join(" • ");
    const improvedAch = report.achievements.map(sharpenActionOpening).join(" • ");
    suggestions.push({
      id: "opt-achievements",
      section: "achievement_bullet",
      sectionLabel: "Achievement Bullets",
      originalText: origAch,
      suggestedText: improvedAch,
      supportingResumeEvidence: `${report.achievements.length} achievement item(s) extracted from resume.`,
      factualGuardrailNote:
        "Preserves original awards and recognitions verbatim with consistent capitalization.",
      status: "pending",
    });
  }

  // 6. Job-Specific Keyword Alignment (using ONLY partially matched / evidenced skills)
  const matchingTerms = atsResult.matchingKeywords.map((m) => m.keyword);
  const partialTerms = atsResult.partiallyMatchedSkills.map((p) => p.skill);
  suggestions.push({
    id: "opt-keywords",
    section: "keyword_alignment",
    sectionLabel: "Job-Specific Keyword Alignment",
    originalText:
      matchingTerms.length > 0
        ? `Verified matches: ${matchingTerms.join(", ")}`
        : "Limited direct keyword overlap in current summary/bullets",
    suggestedText:
      partialTerms.length > 0
        ? `Explicitly surface where you practiced ${partialTerms.join(", ")} inside your coursework or project bullets if verifiable.`
        : `Keep verified terms (${matchingTerms.slice(0, 6).join(", ") || "core domain skills"}) prominent in your summary and top project.`,
    supportingResumeEvidence: `${matchingTerms.length} matched + ${partialTerms.length} partially matched skill(s) in resume.`,
    factualGuardrailNote:
      "Never converts theoretical knowledge into work experience or inserts missing JD keywords without evidence.",
    missingInfoPrompt:
      atsResult.missingKeywords.length > 0
        ? `Unmatched JD keywords: ${atsResult.missingKeywords
            .map((m) => m.keyword)
            .join(", ")}. Confirm whether you have undocumented coursework or projects for any of these.`
        : undefined,
    status: "pending",
  });

  // 7. Formatting & Readability
  const readabilityIssues: string[] = [];
  if (!report.contact.githubUrl && !report.contact.portfolioUrl) {
    readabilityIssues.push("Include GitHub/portfolio URL in header");
  }
  if (report.fileMeta.wordCount > 850) {
    readabilityIssues.push(
      `Trim length from ${report.fileMeta.wordCount} words toward ~450–700 words`
    );
  }
  if (readabilityIssues.length === 0) {
    readabilityIssues.push(
      "Use reverse-chronological ordering, consistent bullet punctuation, and plain single-column headings."
    );
  }

  suggestions.push({
    id: "opt-formatting",
    section: "formatting_readability",
    sectionLabel: "Formatting & Readability",
    originalText: `${report.fileMeta.fileName} (${report.fileMeta.wordCount} words)`,
    suggestedText: readabilityIssues.join("; "),
    supportingResumeEvidence: `Document length (${report.fileMeta.wordCount} words) and contact header fields.`,
    factualGuardrailNote:
      "Structural recommendation only—no factual claims altered.",
    status: "pending",
  });

  return suggestions;
}

export function composeOptimizedResume(
  report: ResumeAnalysisReport,
  suggestions: OptimizerSuggestion[]
): OptimizedResumeVersion["composedResume"] {
  const getAcceptedText = (id: string, fallback: string) => {
    const s = suggestions.find((item) => item.id === id);
    if (!s || s.status !== "accepted") return fallback;
    return (s.editedText ?? s.suggestedText).trim() || fallback;
  };

  const contactParts = [
    report.contact.email,
    report.contact.phone,
    report.contact.location,
    report.contact.linkedinUrl,
    report.contact.githubUrl,
    report.contact.portfolioUrl,
  ].filter(Boolean);

  const summary = getAcceptedText("opt-summary", report.summary.overview);
  const skillsLine = getAcceptedText(
    "opt-skills",
    report.skills.map((s) => s.name).join(", ")
  );

  const educationLines = report.education.map((edu) => {
    const parts = [
      [edu.degree, edu.branch].filter(Boolean).join(" in "),
      edu.institution,
      edu.graduationYear,
      edu.gpaOrScore ? `Score: ${edu.gpaOrScore}` : "",
    ].filter(Boolean);
    return parts.join(" | ");
  });

  const projectBlocks = report.projects.map((proj, idx) => {
    const text = getAcceptedText(`opt-project-${idx + 1}`, proj.summary);
    return {
      title: proj.title,
      bullets: text
        .split(/\s*•\s*|\n/)
        .map((b) => b.trim())
        .filter(Boolean),
    };
  });

  const experienceBlocks = report.experiences.map((exp, idx) => {
    const fallback = exp.highlights.join(" • ");
    const text = getAcceptedText(`opt-exp-${idx + 1}`, fallback);
    const header = [exp.role, exp.organization, exp.duration]
      .filter(Boolean)
      .join(" | ");
    return {
      header,
      bullets: text
        .split(/\s*•\s*|\n/)
        .map((b) => b.trim())
        .filter(Boolean),
    };
  });

  const achRaw = getAcceptedText(
    "opt-achievements",
    report.achievements.join(" • ")
  );
  const achievements = achRaw
    .split(/\s*•\s*|\n/)
    .map((a) => a.trim())
    .filter(Boolean);

  return {
    fullName: report.contact.fullName || "Candidate Resume",
    contactLine: contactParts.join("  |  "),
    summary,
    educationLines,
    skillsLine,
    projectBlocks,
    experienceBlocks,
    certifications: report.certifications,
    achievements,
  };
}
