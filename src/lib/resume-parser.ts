import {
  SKILL_TAXONOMY,
  calibrateSkillProficiency,
  type TaxonomyEntry,
} from "@/lib/resume-taxonomy";
import type { ExtractedDocument } from "@/services/documents/extractText";
import type {
  AnalyzedSkill,
  CareerPreference,
  EducationEntry,
  ExperienceEntry,
  ParsedProjectEntry,
  ProficiencyLevel,
  ResumeAnalysisReport,
} from "@/types";

type SectionKey =
  | "header"
  | "summary"
  | "education"
  | "experience"
  | "projects"
  | "skills"
  | "certifications"
  | "achievements";

const SECTION_HEADINGS: { key: SectionKey; patterns: RegExp[] }[] = [
  { key: "summary", patterns: [/^(professional\s+)?summary$/i, /^objective$/i, /^profile$/i, /^about(\s+me)?$/i] },
  { key: "education", patterns: [/^education$/i, /^academic(\s+background|\s+qualifications)?$/i] },
  {
    key: "experience",
    patterns: [
      /^(work\s+|professional\s+)?experience$/i,
      /^internships?(\s+(&|and)\s+experience)?$/i,
      /^employment(\s+history)?$/i,
    ],
  },
  { key: "projects", patterns: [/^(academic\s+|key\s+|selected\s+|personal\s+)?projects?$/i] },
  {
    key: "skills",
    patterns: [
      /^(technical\s+|core\s+|key\s+)?skills(\s+(&|and)\s+tools)?$/i,
      /^competencies$/i,
      /^tools(\s+(&|and)\s+technologies)?$/i,
    ],
  },
  { key: "certifications", patterns: [/^certifications?(\s+(&|and)\s+licenses?)?$/i, /^courses?$/i] },
  { key: "achievements", patterns: [/^achievements?$/i, /^awards?(\s+(&|and)\s+honors?)?$/i, /^honors?$/i] },
];

function detectSectionHeading(line: string): SectionKey | null {
  const cleaned = line
    .replace(/[:|\-–—]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length === 0 || cleaned.length > 48) return null;

  for (const section of SECTION_HEADINGS) {
    if (section.patterns.some((re) => re.test(cleaned))) {
      return section.key;
    }
  }
  return null;
}

function splitIntoSections(rawText: string): Record<SectionKey, string[]> {
  const sections: Record<SectionKey, string[]> = {
    header: [],
    summary: [],
    education: [],
    experience: [],
    projects: [],
    skills: [],
    certifications: [],
    achievements: [],
  };

  let current: SectionKey = "header";
  const lines = rawText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    const matched = detectSectionHeading(line);
    if (matched) {
      current = matched;
      continue;
    }
    sections[current].push(line);
  }

  return sections;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesTerm(text: string, term: string): boolean {
  const lowerTerm = term.toLowerCase();
  if (/^[a-z0-9]+$/i.test(lowerTerm) && lowerTerm.length <= 3) {
    return new RegExp(`(^|[^a-z0-9])${escapeRegex(lowerTerm)}([^a-z0-9]|$)`, "i").test(
      text
    );
  }
  return new RegExp(`(^|[^a-z0-9])${escapeRegex(lowerTerm)}([^a-z0-9]|$)`, "i").test(
    text
  );
}

function findMatchingEntryTerms(text: string, entry: TaxonomyEntry): boolean {
  const terms = [entry.canonical, ...entry.aliases];
  return terms.some((t) => matchesTerm(text, t));
}

function extractContact(headerLines: string[], fullText: string) {
  const emailMatch = fullText.match(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
  );
  const phoneMatch = fullText.match(
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)?\d{3}[\s.-]?\d{4}/
  );
  const linkedinMatch = fullText.match(
    /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i
  );
  const githubMatch = fullText.match(
    /(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i
  );

  let portfolioUrl = "";
  const urlMatches = fullText.match(/https?:\/\/[^\s,|)]+/gi) ?? [];
  for (const url of urlMatches) {
    const lower = url.toLowerCase();
    if (!lower.includes("linkedin.com") && !lower.includes("github.com")) {
      portfolioUrl = url;
      break;
    }
  }

  const candidateNameLine = headerLines.find((line) => {
    const lower = line.toLowerCase();
    if (
      lower.includes("@") ||
      lower.includes("http") ||
      lower.includes("linkedin") ||
      lower.includes("github") ||
      /\d{5,}/.test(line)
    ) {
      return false;
    }
    const words = line.split(/\s+/).filter(Boolean);
    return words.length >= 2 && words.length <= 5 && line.length <= 45;
  });

  const locationLine = headerLines.find(
    (line) =>
      line !== candidateNameLine &&
      /,/.test(line) &&
      !line.includes("@") &&
      !line.includes("http") &&
      line.length <= 60
  );

  return {
    fullName: candidateNameLine?.replace(/[|•].*$/, "").trim() || "",
    email: emailMatch?.[0] ?? "",
    phone: phoneMatch?.[0]?.trim() ?? "",
    location: locationLine?.split("|")[0]?.trim() ?? "",
    linkedinUrl: linkedinMatch
      ? linkedinMatch[0].startsWith("http")
        ? linkedinMatch[0]
        : `https://${linkedinMatch[0]}`
      : "",
    githubUrl: githubMatch
      ? githubMatch[0].startsWith("http")
        ? githubMatch[0]
        : `https://${githubMatch[0]}`
      : "",
    portfolioUrl,
    source: "extracted" as const,
  };
}

function extractEducation(lines: string[]): EducationEntry[] {
  if (lines.length === 0) return [];

  const entries: EducationEntry[] = [];
  const degreeRegex =
    /(b\.?tech|b\.?e\.?|b\.?s\.?|bachelor|m\.?tech|m\.?s\.?|master|ph\.?d|diploma)/i;
  const yearRegex = /(20\d{2}|19\d{2})/;
  const gpaRegex = /(?:cgpa|gpa|percentage|score)\s*[:\-]?\s*([0-9.]+(?:\s*\/\s*[0-9.]+|%)?)/i;

  let current: Partial<EducationEntry> | null = null;

  for (const line of lines) {
    const hasDegree = degreeRegex.test(line);
    const hasInstitution = /(university|institute|college|school|iit|nit|bits)/i.test(
      line
    );

    if (hasDegree || hasInstitution) {
      if (current && (current.institution || current.degree)) {
        entries.push({
          id: `edu-${entries.length + 1}`,
          institution: current.institution || "Institution not specified",
          degree: current.degree || "Degree not specified",
          branch: current.branch || "",
          graduationYear: current.graduationYear || "",
          gpaOrScore: current.gpaOrScore,
          highlights: current.highlights,
          source: "extracted",
        });
      }

      const yearMatches = line.match(/20\d{2}/g);
      const gpaMatch = line.match(gpaRegex);
      const parts = line.split(/[|,–—-]/).map((p) => p.trim());

      current = {
        institution: hasInstitution
          ? parts.find((p) =>
              /(university|institute|college|school|iit|nit|bits)/i.test(p)
            ) ?? line
          : "",
        degree: hasDegree
          ? parts.find((p) => degreeRegex.test(p)) ?? line
          : "",
        branch:
          parts.find((p) =>
            /(computer|electronics|electrical|mechanical|ece|cse|ee|vlsi|data|ai|information)/i.test(
              p
            )
          ) ?? "",
        graduationYear: yearMatches ? yearMatches[yearMatches.length - 1] : "",
        gpaOrScore: gpaMatch?.[1],
      };
    } else if (current) {
      const yearMatch = line.match(yearRegex);
      const gpaMatch = line.match(gpaRegex);
      if (!current.graduationYear && yearMatch) {
        current.graduationYear = yearMatch[1];
      }
      if (!current.gpaOrScore && gpaMatch) {
        current.gpaOrScore = gpaMatch[1];
      }
      if (!current.branch && /(engineering|science|technology)/i.test(line)) {
        current.branch = line;
      } else {
        current.highlights = current.highlights
          ? `${current.highlights}; ${line}`
          : line;
      }
    }
  }

  if (current && (current.institution || current.degree)) {
    entries.push({
      id: `edu-${entries.length + 1}`,
      institution: current.institution || "Institution not specified",
      degree: current.degree || "Degree not specified",
      branch: current.branch || "",
      graduationYear: current.graduationYear || "",
      gpaOrScore: current.gpaOrScore,
      highlights: current.highlights,
      source: "extracted",
    });
  }

  if (entries.length === 0 && lines.length > 0) {
    entries.push({
      id: "edu-1",
      institution: lines[0],
      degree: lines[1] ?? "",
      branch: "",
      graduationYear: lines.join(" ").match(/20\d{2}/)?.[0] ?? "",
      source: "extracted",
    });
  }

  return entries;
}

function extractExperiences(lines: string[]): ExperienceEntry[] {
  if (lines.length === 0) return [];

  const entries: ExperienceEntry[] = [];
  const dateRangeRegex =
    /(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|20\d{2}|present|current)/i;

  let current: ExperienceEntry | null = null;

  for (const line of lines) {
    const isBullet = /^[•\-*▪]/.test(line);
    if (!isBullet && (dateRangeRegex.test(line) || line.includes("|") || line.includes("—") || line.includes(" - "))) {
      if (current) entries.push(current);

      const parts = line.split(/[|—–]/).map((p) => p.trim());
      const rolePart = parts[0] || line;
      const orgPart = parts[1] || "";
      const durationPart =
        parts.find((p) => dateRangeRegex.test(p) && p !== rolePart) ||
        line.match(/(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)?\s*20\d{2}\s*[-–to]+\s*(?:present|current|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)?\s*20\d{2})/i)?.[0] ||
        "";

      const isIntern = /intern|trainee|apprentice/i.test(line);

      current = {
        id: `exp-${entries.length + 1}`,
        role: rolePart,
        organization: orgPart,
        type: isIntern ? "internship" : "work",
        duration: durationPart,
        highlights: [],
        source: "extracted",
      };
    } else if (current) {
      current.highlights.push(line.replace(/^[•\-*▪]\s*/, ""));
    } else {
      current = {
        id: `exp-${entries.length + 1}`,
        role: line.replace(/^[•\-*▪]\s*/, ""),
        organization: "",
        type: /intern/i.test(line) ? "internship" : "work",
        duration: "",
        highlights: [],
        source: "extracted",
      };
    }
  }

  if (current) entries.push(current);
  return entries;
}

function inferProjectDomain(text: string): "hardware" | "software" | "hybrid" {
  const hasHw =
    /(stm32|esp32|arduino|fpga|verilog|pcb|kicad|altium|uart|spi|i2c|rtos|sensor|circuit|microcontroller|embedded)/i.test(
      text
    );
  const hasSw =
    /(react|next\.js|node|python|fastapi|django|docker|aws|sql|api|machine learning|pytorch|dashboard|web|app)/i.test(
      text
    );
  if (hasHw && hasSw) return "hybrid";
  if (hasHw) return "hardware";
  return "software";
}

function extractProjects(lines: string[]): ParsedProjectEntry[] {
  if (lines.length === 0) return [];

  const blocks: { title: string; details: string[] }[] = [];
  for (const line of lines) {
    const isBullet = /^[•\-*▪]/.test(line);
    if (!isBullet && line.length <= 95) {
      blocks.push({ title: line.split("|")[0].trim(), details: [] });
      const inlineTech = line.split("|").slice(1).join(" ").trim();
      if (inlineTech) {
        blocks[blocks.length - 1].details.push(inlineTech);
      }
    } else if (blocks.length > 0) {
      blocks[blocks.length - 1].details.push(line.replace(/^[•\-*▪]\s*/, ""));
    } else {
      blocks.push({
        title: line.replace(/^[•\-*▪]\s*/, "").slice(0, 60),
        details: [line.replace(/^[•\-*▪]\s*/, "")],
      });
    }
  }

  return blocks.map((block, index) => {
    const combined = `${block.title} ${block.details.join(" ")}`;
    const techs = SKILL_TAXONOMY.filter(
      (entry) =>
        entry.category !== "Soft Skills" &&
        findMatchingEntryTerms(combined, entry)
    ).map((e) => e.canonical);

    return {
      id: `prj-${index + 1}`,
      title: block.title,
      domain: inferProjectDomain(combined),
      summary:
        block.details.join(" ").trim() ||
        "Extracted project title (no detailed description found in resume).",
      technologies: Array.from(new Set(techs)),
      source: "extracted",
    };
  });
}

function extractListItems(lines: string[]): string[] {
  return lines
    .flatMap((line) =>
      line
        .replace(/^[•\-*▪]\s*/, "")
        .split(/[;|]/)
        .map((s) => s.trim())
    )
    .filter((item) => item.length >= 3);
}

function analyzeSkillsFromSections(
  sections: Record<SectionKey, string[]>,
  projects: ParsedProjectEntry[],
  experiences: ExperienceEntry[],
  rawText: string
): { skills: AnalyzedSkill[]; softSkills: string[] } {
  const demonstratedContexts: { label: string; text: string }[] = [
    ...projects.map((p) => ({
      label: `Project "${p.title}"`,
      text: `${p.title} ${p.summary} ${p.technologies.join(" ")}`,
    })),
    ...experiences.map((e) => ({
      label: `${e.type === "internship" ? "Internship" : "Work"} (${e.role}${
        e.organization ? ` at ${e.organization}` : ""
      })`,
      text: `${e.role} ${e.organization} ${e.highlights.join(" ")}`,
    })),
    ...sections.achievements.map((a) => ({
      label: "Achievement",
      text: a,
    })),
  ];

  const skillsSectionText = sections.skills.join(" ");
  const analyzed: AnalyzedSkill[] = [];
  const softSkills: string[] = [];

  for (const entry of SKILL_TAXONOMY) {
    const matchedContexts = demonstratedContexts.filter((ctx) =>
      findMatchingEntryTerms(ctx.text, entry)
    );
    const inSkillsList = findMatchingEntryTerms(skillsSectionText, entry);
    const anywhereInText = findMatchingEntryTerms(rawText, entry);

    if (matchedContexts.length === 0 && !inSkillsList && !anywhereInText) {
      continue;
    }

    if (entry.category === "Soft Skills") {
      softSkills.push(entry.canonical);
    }

    let evidenceType: "demonstrated" | "self_reported" = "self_reported";
    let proficiencyLevel: ProficiencyLevel = 2;
    let evidence = "Listed in skills section without supporting project or experience evidence.";
    let confidence = 78;

    if (matchedContexts.length > 0) {
      evidenceType = "demonstrated";
      const hasActionOrMetric =
        /(built|designed|implemented|developed|architected|optimized|tested|validated|deployed|simulated|\d+%|\d+ms|\d+hz)/i.test(
          matchedContexts.map((c) => c.text).join(" ")
        );
      proficiencyLevel =
        matchedContexts.length >= 2 || (matchedContexts.length === 1 && hasActionOrMetric)
          ? matchedContexts.length >= 2 && hasActionOrMetric
            ? 4
            : 3
          : 3;
      evidence = `Demonstrated in ${matchedContexts
        .slice(0, 2)
        .map((c) => c.label)
        .join(" and ")}.`;
      confidence = matchedContexts.length >= 2 ? 95 : 88;
    } else if (!inSkillsList && anywhereInText) {
      evidenceType = "self_reported";
      proficiencyLevel = 1;
      evidence = "Mentioned in resume text without project or role context.";
      confidence = 65;
    }

    analyzed.push({
      id: `ask-${analyzed.length + 1}`,
      name: entry.canonical,
      category: entry.category,
      evidence,
      evidenceType,
      proficiencyLevel: calibrateSkillProficiency({
        evidenceType,
        proficiencyLevel,
        evidence,
      }),
      confidence,
      source: "extracted",
    });
  }

  return {
    skills: analyzed.sort((a, b) => b.proficiencyLevel - a.proficiencyLevel),
    softSkills: Array.from(new Set(softSkills)),
  };
}

function inferCareerTrack(skills: AnalyzedSkill[]): CareerPreference {
  const hwCount = skills.filter((s) =>
    [
      "Embedded Systems",
      "Electronics and Hardware",
      "VLSI and Semiconductor",
      "PCB Design",
      "Communication Protocols",
    ].includes(s.category)
  ).length;
  const swCount = skills.filter((s) =>
    [
      "Software Development",
      "AI and Machine Learning",
      "Cloud and DevOps",
    ].includes(s.category)
  ).length;

  if (hwCount >= 2 && swCount >= 2) return "both";
  if (hwCount > swCount) return "hardware";
  return "software";
}

export function parseResumeDeterministic(params: {
  doc: ExtractedDocument;
  fallbackReason?: string;
}): ResumeAnalysisReport {
  const { doc, fallbackReason } = params;
  const sections = splitIntoSections(doc.rawText);
  const contact = extractContact(sections.header, doc.rawText);
  const education = extractEducation(sections.education);
  const experiences = extractExperiences(sections.experience);
  const projects = extractProjects(sections.projects);
  const certifications = extractListItems(sections.certifications);
  const achievements = extractListItems(sections.achievements);
  const { skills, softSkills } = analyzeSkillsFromSections(
    sections,
    projects,
    experiences,
    doc.rawText
  );

  const inferredTrack = inferCareerTrack(skills);
  const demonstratedCount = skills.filter(
    (s) => s.evidenceType === "demonstrated"
  ).length;
  const selfReportedCount = skills.length - demonstratedCount;

  const missingInformation: string[] = [];
  if (!contact.fullName) missingInformation.push("Full name could not be clearly detected.");
  if (!contact.email) missingInformation.push("Email address is missing or unreadable.");
  if (!contact.githubUrl && !contact.portfolioUrl) {
    missingInformation.push("GitHub or technical portfolio link is not present.");
  }
  if (!contact.linkedinUrl) {
    missingInformation.push("LinkedIn profile URL was not detected.");
  }
  if (education.length === 0) {
    missingInformation.push("Education section or degree details were not found.");
  }
  if (projects.length === 0) {
    missingInformation.push("No dedicated Projects section was found to verify practical skills.");
  }
  if (experiences.length === 0) {
    missingInformation.push("No internships or work experience entries were detected.");
  }
  if (certifications.length === 0) {
    missingInformation.push("No certifications section detected.");
  }

  const recommendations: string[] = [];
  if (selfReportedCount > 0) {
    recommendations.push(
      `${selfReportedCount} skill(s) appear only in a skills list without project or internship proof — connect them to concrete deliverables to raise proficiency evidence.`
    );
  }
  if (projects.length > 0 && projects.every((p) => !/\d+/.test(p.summary))) {
    recommendations.push(
      "Add measurable engineering outcomes (latency, accuracy, throughput, cost, or user metrics) to project descriptions."
    );
  }
  if (!contact.githubUrl) {
    recommendations.push(
      "Include a GitHub or hardware design repository link so reviewers can inspect code, schematics, or RTL."
    );
  }
  if (experiences.length === 0) {
    recommendations.push(
      "Highlight lab assistantships, open-source contributions, or hackathon builds if formal internships are not yet listed."
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      "Strong structural baseline — use the Job Description Matcher below to tailor keywords and project bullets to specific internship postings."
    );
  }

  const overview =
    sections.summary.length > 0
      ? sections.summary.join(" ")
      : `Parsed ${doc.wordCount} words across ${education.length} education entry(ies), ${experiences.length} experience entry(ies), ${projects.length} project(s), and ${skills.length} identified skill(s) (${demonstratedCount} with practical evidence).`;

  return {
    id: `res-${Date.now()}`,
    analyzedAt: new Date().toISOString(),
    analysisEngine: "deterministic-fallback",
    fallbackReason,
    fileMeta: {
      fileName: doc.fileName,
      fileType: doc.fileType,
      fileSizeBytes: doc.fileSizeBytes,
      pageCount: doc.pageCount,
      wordCount: doc.wordCount,
    },
    rawText: doc.rawText,
    contact,
    summary: {
      overview,
      inferredTrack,
      source: sections.summary.length > 0 ? "extracted" : "inferred",
    },
    education,
    experiences,
    projects,
    skills,
    softSkills,
    certifications,
    achievements,
    missingInformation,
    recommendations,
  };
}
