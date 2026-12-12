import { GoogleGenAI } from "@google/genai";
import { JD_MATCH_DISCLAIMER } from "@/lib/jd-matcher";
import { calibrateSkillProficiency } from "@/lib/resume-taxonomy";
import type { ExtractedDocument } from "@/services/documents/extractText";
import type {
  AnalyzedSkill,
  AtsEvaluationResult,
  CareerPreference,
  DifficultyLevel,
  FlashcardItem,
  InterviewPracticeAttempt,
  InterviewQuestionItem,
  JobMatchResult,
  OptimizerSuggestion,
  PersonalizedRoadmap,
  PracticalExerciseItem,
  ProficiencyLevel,
  QuestionEvaluationResult,
  ResumeAnalysisReport,
  StudentProfile,
  StudioAssessmentQuestion,
} from "@/types";

export interface GeminiConfigStatus {
  configured: boolean;
  provider: "google-gemini";
}

export function getGeminiStatus(): GeminiConfigStatus {
  return {
    configured: Boolean(process.env.GEMINI_API_KEY),
    provider: "google-gemini",
  };
}

const GEMINI_TIMEOUT_MS = 18_000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

async function callGeminiJson(
  client: GoogleGenAI,
  contents: string,
  temperature: number
): Promise<string | null> {
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(
      () => reject(new Error("AI request timed out after 18s.")),
      GEMINI_TIMEOUT_MS
    )
  );
  const apiPromise = client.models.generateContent({
    model: "gemini-2.5-flash",
    contents,
    config: {
      responseMimeType: "application/json",
      temperature,
    },
  });
  const response = await Promise.race([apiPromise, timeoutPromise]);
  return response.text ?? null;
}

function formatGeminiFallbackReason(err: unknown, fallbackLabel: string): string {
  const raw = err instanceof Error ? err.message.toLowerCase() : "";
  if (raw.includes("timed out") || raw.includes("timeout")) {
    return `AI service timed out; ${fallbackLabel}`;
  }
  if (raw.includes("429") || raw.includes("quota") || raw.includes("rate")) {
    return `AI rate limit reached; ${fallbackLabel}`;
  }
  if (
    raw.includes("api_key") ||
    raw.includes("401") ||
    raw.includes("403") ||
    raw.includes("permission")
  ) {
    return `AI credentials unavailable; ${fallbackLabel}`;
  }
  return `AI service unavailable; ${fallbackLabel}`;
}

function clampProficiency(val: unknown): ProficiencyLevel {
  const num = Number(val);
  if (num <= 1) return 1;
  if (num === 2) return 2;
  if (num === 3) return 3;
  return 4;
}

function normalizeTrack(val: unknown): CareerPreference {
  if (val === "hardware" || val === "software" || val === "both") return val;
  return "both";
}

export async function analyzeResumeWithGemini(params: {
  doc: ExtractedDocument;
}): Promise<
  | { ok: true; report: ResumeAnalysisReport }
  | { ok: false; reason: string }
> {
  const client = getGeminiClient();
  if (!client) {
    return {
      ok: false,
      reason:
        "GEMINI_API_KEY is not configured; using deterministic resume parser.",
    };
  }

  const prompt = `You are Krypton AI's Resume Intelligence Engine.
Analyze ONLY the resume text below. Never fabricate experience, projects, degrees, or metrics not present in the resume text.
Distinguish self-reported skills (listed only in a Skills list -> evidenceType: "self_reported", proficiencyLevel <= 2) from demonstrated skills (backed by projects, internships, or work -> evidenceType: "demonstrated", proficiencyLevel 3 or 4).

Classify skills using these categories where applicable (or add a clean category if needed):
- Programming Languages
- Embedded Systems
- Electronics and Hardware
- VLSI and Semiconductor
- PCB Design
- Communication Protocols
- Software Development
- AI and Machine Learning
- Cloud and DevOps
- Tools and Technologies
- Soft Skills

Proficiency scale:
1 = Not Demonstrated (no supporting evidence)
2 = Basic Understanding (foundational / listed only)
3 = Working Proficiency (applied in 1 project or role)
4 = Strong Practical Proficiency (applied across multiple projects/internships with concrete engineering evidence)

Return strict JSON matching this exact shape:
{
  "contact": { "fullName": "", "email": "", "phone": "", "location": "", "linkedinUrl": "", "githubUrl": "", "portfolioUrl": "" },
  "summary": { "overview": "", "inferredTrack": "hardware" | "software" | "both" },
  "education": [{ "institution": "", "degree": "", "branch": "", "graduationYear": "", "gpaOrScore": "", "highlights": "" }],
  "experiences": [{ "role": "", "organization": "", "type": "internship" | "work", "duration": "", "highlights": [""] }],
  "projects": [{ "title": "", "domain": "hardware" | "software" | "hybrid", "summary": "", "technologies": [""] }],
  "skills": [{ "name": "", "category": "", "evidence": "", "evidenceType": "demonstrated" | "self_reported", "proficiencyLevel": 1 | 2 | 3 | 4, "confidence": 0-100 }],
  "softSkills": [""],
  "certifications": [""],
  "achievements": [""],
  "missingInformation": [""],
  "recommendations": [""]
}

RESUME TEXT:
"""
${params.doc.rawText.slice(0, 18000)}
"""`;

  try {
    const text = await callGeminiJson(client, prompt, 0.1);
    if (!text) {
      return { ok: false, reason: "Gemini returned an empty response." };
    }

    const parsed = JSON.parse(text) as Record<string, unknown>;
    const rawContact = (parsed.contact ?? {}) as Record<string, string>;
    const rawSummary = (parsed.summary ?? {}) as Record<string, unknown>;
    const rawEducation = Array.isArray(parsed.education)
      ? (parsed.education as Record<string, string>[])
      : [];
    const rawExperiences = Array.isArray(parsed.experiences)
      ? (parsed.experiences as Record<string, unknown>[])
      : [];
    const rawProjects = Array.isArray(parsed.projects)
      ? (parsed.projects as Record<string, unknown>[])
      : [];
    const rawSkills = Array.isArray(parsed.skills)
      ? (parsed.skills as Record<string, unknown>[])
      : [];

    const skills: AnalyzedSkill[] = rawSkills
      .filter((s) => typeof s.name === "string" && s.name.trim())
      .map((s, idx) => {
        const evidenceType =
          s.evidenceType === "demonstrated" ? "demonstrated" : "self_reported";
        const evidence =
          typeof s.evidence === "string" && s.evidence.trim()
            ? s.evidence.trim()
            : "Extracted from resume.";
        const rawLevel = clampProficiency(s.proficiencyLevel);

        return {
          id: `ask-${idx + 1}`,
          name: String(s.name).trim(),
          category: String(s.category || "Tools and Technologies").trim(),
          evidence,
          evidenceType,
          proficiencyLevel: calibrateSkillProficiency({
            evidenceType,
            proficiencyLevel: rawLevel,
            evidence,
          }),
          confidence: Math.min(
            100,
            Math.max(40, Number(s.confidence) || 80)
          ),
          source: "extracted",
        };
      });

    const report: ResumeAnalysisReport = {
      id: `res-${Date.now()}`,
      analyzedAt: new Date().toISOString(),
      analysisEngine: "gemini-ai",
      fileMeta: {
        fileName: params.doc.fileName,
        fileType: params.doc.fileType,
        fileSizeBytes: params.doc.fileSizeBytes,
        pageCount: params.doc.pageCount,
        wordCount: params.doc.wordCount,
      },
      rawText: params.doc.rawText,
      contact: {
        fullName: rawContact.fullName ?? "",
        email: rawContact.email ?? "",
        phone: rawContact.phone ?? "",
        location: rawContact.location ?? "",
        linkedinUrl: rawContact.linkedinUrl ?? "",
        githubUrl: rawContact.githubUrl ?? "",
        portfolioUrl: rawContact.portfolioUrl ?? "",
        source: "extracted",
      },
      summary: {
        overview:
          typeof rawSummary.overview === "string" && rawSummary.overview.trim()
            ? rawSummary.overview.trim()
            : "Structured resume analysis generated from uploaded document.",
        inferredTrack: normalizeTrack(rawSummary.inferredTrack),
        source: "inferred",
      },
      education: rawEducation.map((e, idx) => ({
        id: `edu-${idx + 1}`,
        institution: e.institution ?? "",
        degree: e.degree ?? "",
        branch: e.branch ?? "",
        graduationYear: e.graduationYear ?? "",
        gpaOrScore: e.gpaOrScore || undefined,
        highlights: e.highlights || undefined,
        source: "extracted",
      })),
      experiences: rawExperiences.map((e, idx) => ({
        id: `exp-${idx + 1}`,
        role: String(e.role ?? ""),
        organization: String(e.organization ?? ""),
        type: e.type === "internship" ? "internship" : "work",
        duration: String(e.duration ?? ""),
        highlights: Array.isArray(e.highlights)
          ? e.highlights.map(String)
          : [],
        source: "extracted",
      })),
      projects: rawProjects.map((p, idx) => ({
        id: `prj-${idx + 1}`,
        title: String(p.title ?? "Untitled Project"),
        domain:
          p.domain === "hardware" || p.domain === "software"
            ? p.domain
            : "hybrid",
        summary: String(p.summary ?? ""),
        technologies: Array.isArray(p.technologies)
          ? p.technologies.map(String)
          : [],
        source: "extracted",
      })),
      skills,
      softSkills: Array.isArray(parsed.softSkills)
        ? parsed.softSkills.map(String)
        : [],
      certifications: Array.isArray(parsed.certifications)
        ? parsed.certifications.map(String)
        : [],
      achievements: Array.isArray(parsed.achievements)
        ? parsed.achievements.map(String)
        : [],
      missingInformation: Array.isArray(parsed.missingInformation)
        ? parsed.missingInformation.map(String)
        : [],
      recommendations: Array.isArray(parsed.recommendations)
        ? parsed.recommendations.map(String)
        : [],
    };

    return { ok: true, report };
  } catch (err) {
    return {
      ok: false,
      reason: formatGeminiFallbackReason(err, "used deterministic parser fallback."),
    };
  }
}

export async function matchJobDescriptionWithGemini(params: {
  report: ResumeAnalysisReport;
  jobDescriptionText: string;
}): Promise<
  | { ok: true; match: JobMatchResult }
  | { ok: false; reason: string }
> {
  const client = getGeminiClient();
  if (!client) {
    return {
      ok: false,
      reason:
        "GEMINI_API_KEY is not configured; using deterministic weighted JD rubric.",
    };
  }

  const compactResume = {
    education: params.report.education,
    experiences: params.report.experiences,
    projects: params.report.projects,
    skills: params.report.skills.map((s) => ({
      name: s.name,
      category: s.category,
      evidenceType: s.evidenceType,
      proficiencyLevel: s.proficiencyLevel,
      evidence: s.evidence,
    })),
  };

  const prompt = `You are Krypton AI's transparent Job Description Matcher.
Compare ONLY the structured resume evidence below against the Job Description.
Never claim this is an employer ATS score. Use these exact 5 weighted rubric criteria totaling 100%:
1. Required Skills Alignment (weight: 45)
2. Relevant Project Experience (weight: 20)
3. Preferred Skills & Tools (weight: 15)
4. Experience & Internships (weight: 10)
5. Education Alignment (weight: 10)

Return strict JSON:
{
  "jobTitle": "",
  "companyName": "",
  "rubricBreakdown": [
    { "criterion": "Required Skills Alignment", "weight": 45, "score": 0-100, "notes": "" },
    { "criterion": "Relevant Project Experience", "weight": 20, "score": 0-100, "notes": "" },
    { "criterion": "Preferred Skills & Tools", "weight": 15, "score": 0-100, "notes": "" },
    { "criterion": "Experience & Internships", "weight": 10, "score": 0-100, "notes": "" },
    { "criterion": "Education Alignment", "weight": 10, "score": 0-100, "notes": "" }
  ],
  "requirements": { "requiredSkills": [""], "preferredSkills": [""], "education": [""], "experience": [""] },
  "matchingRequirements": [{ "requirement": "", "category": "", "evidence": "" }],
  "partiallyMatchingRequirements": [{ "requirement": "", "category": "", "resumeContext": "", "gapNote": "" }],
  "missingRequirements": [{ "requirement": "", "category": "", "importance": "Required" | "Preferred" }],
  "relevantProjects": [{ "projectTitle": "", "relevanceReason": "" }],
  "recommendations": [""]
}

RESUME EVIDENCE:
${JSON.stringify(compactResume)}

JOB DESCRIPTION:
"""
${params.jobDescriptionText.slice(0, 10000)}
"""`;

  try {
    const text = await callGeminiJson(client, prompt, 0.1);
    if (!text) {
      return { ok: false, reason: "Gemini returned an empty JD response." };
    }

    const parsed = JSON.parse(text) as Record<string, unknown>;
    const rawRubric = Array.isArray(parsed.rubricBreakdown)
      ? (parsed.rubricBreakdown as Record<string, unknown>[])
      : [];

    const rubricBreakdown = rawRubric.map((row) => {
      const weight = Number(row.weight) || 20;
      const score = Math.min(100, Math.max(0, Number(row.score) || 0));
      return {
        criterion: String(row.criterion ?? "Criterion"),
        weight,
        score,
        weightedContribution: Number(((score * weight) / 100).toFixed(1)),
        notes: String(row.notes ?? ""),
      };
    });

    const overallMatchScore = Math.min(
      100,
      Math.round(
        rubricBreakdown.reduce((acc, row) => acc + row.weightedContribution, 0)
      )
    );

    const rawReqs = (parsed.requirements ?? {}) as Record<string, unknown>;

    return {
      ok: true,
      match: {
        analyzedAt: new Date().toISOString(),
        analysisEngine: "gemini-ai",
        jobTitle: String(parsed.jobTitle || "Target Engineering Role"),
        companyName: parsed.companyName ? String(parsed.companyName) : undefined,
        jobDescriptionText: params.jobDescriptionText,
        overallMatchScore,
        disclaimer: JD_MATCH_DISCLAIMER,
        rubricBreakdown,
        requirements: {
          requiredSkills: Array.isArray(rawReqs.requiredSkills)
            ? rawReqs.requiredSkills.map(String)
            : [],
          preferredSkills: Array.isArray(rawReqs.preferredSkills)
            ? rawReqs.preferredSkills.map(String)
            : [],
          education: Array.isArray(rawReqs.education)
            ? rawReqs.education.map(String)
            : [],
          experience: Array.isArray(rawReqs.experience)
            ? rawReqs.experience.map(String)
            : [],
        },
        matchingRequirements: Array.isArray(parsed.matchingRequirements)
          ? (parsed.matchingRequirements as JobMatchResult["matchingRequirements"])
          : [],
        partiallyMatchingRequirements: Array.isArray(
          parsed.partiallyMatchingRequirements
        )
          ? (parsed.partiallyMatchingRequirements as JobMatchResult["partiallyMatchingRequirements"])
          : [],
        missingRequirements: Array.isArray(parsed.missingRequirements)
          ? (parsed.missingRequirements as JobMatchResult["missingRequirements"])
          : [],
        relevantProjects: Array.isArray(parsed.relevantProjects)
          ? (parsed.relevantProjects as JobMatchResult["relevantProjects"])
          : [],
        recommendations: Array.isArray(parsed.recommendations)
          ? parsed.recommendations.map(String)
          : [],
      },
    };
  } catch (err) {
    return {
      ok: false,
      reason: formatGeminiFallbackReason(
        err,
        "used deterministic weighted rubric fallback."
      ),
    };
  }
}

export async function enrichRoadmapWithGemini(params: {
  roadmap: PersonalizedRoadmap;
  profile: StudentProfile;
}): Promise<
  | { ok: true; roadmap: PersonalizedRoadmap }
  | { ok: false; reason: string }
> {
  const client = getGeminiClient();
  if (!client) {
    return {
      ok: false,
      reason:
        "GEMINI_API_KEY is not configured; generated roadmap using deterministic prerequisite & gap scheduler.",
    };
  }

  const daysSample = params.roadmap.days.slice(0, 25).map((d) => ({
    dayNumber: d.dayNumber,
    stageTitle: d.stageTitle,
    topic: d.topic,
    targetedCompetency: d.targetedCompetency,
    isRevisionOrValidation: d.isRevisionOrValidation,
  }));

  const prompt = `You are Krypton AI's Personalized Learning Architect.
Enrich the learning explanations, practical exercise instructions, and deliverables for Days 1 to 25 of this 60-day roadmap for a student pursuing "${params.roadmap.careerTitle}".
Student background: ${params.profile.degree} ${params.profile.branch}.
Prioritized skill gaps: ${params.roadmap.personalizationSummary.prioritizedGaps.join(", ")}.
Validated strengths (keep brief validation only): ${params.roadmap.personalizationSummary.validatedStrengths.join(", ")}.

Do NOT invent resource URLs or modify stage structure.
Return strict JSON:
{
  "days": [
    {
      "dayNumber": 1,
      "learningObjective": "...",
      "whyItMatters": "...",
      "detailedExplanation": "...",
      "exerciseInstructions": "...",
      "expectedDeliverable": "..."
    }
  ]
}

DAYS TO ENRICH:
${JSON.stringify(daysSample)}`;

  try {
    const text = await callGeminiJson(client, prompt, 0.2);
    if (!text) {
      return { ok: false, reason: "Gemini returned empty roadmap enrichment." };
    }

    const parsed = JSON.parse(text) as { days?: unknown[] };
    if (!Array.isArray(parsed.days)) {
      return {
        ok: false,
        reason: "Gemini roadmap output failed structure validation.",
      };
    }

    const enrichmentMap = new Map<number, Record<string, unknown>>();
    for (const item of parsed.days) {
      if (item && typeof item === "object") {
        const rec = item as Record<string, unknown>;
        const dayNum = Number(rec.dayNumber);
        if (Number.isInteger(dayNum) && dayNum >= 1 && dayNum <= 60) {
          enrichmentMap.set(dayNum, rec);
        }
      }
    }

    const enrichedDays = params.roadmap.days.map((day) => {
      const patch = enrichmentMap.get(day.dayNumber);
      if (!patch) return day;

      const obj =
        typeof patch.learningObjective === "string" &&
        patch.learningObjective.trim()
          ? patch.learningObjective.trim()
          : day.learningObjective;
      const why =
        typeof patch.whyItMatters === "string" && patch.whyItMatters.trim()
          ? patch.whyItMatters.trim()
          : day.whyItMatters;
      const exp =
        typeof patch.detailedExplanation === "string" &&
        patch.detailedExplanation.trim()
          ? patch.detailedExplanation.trim()
          : day.detailedExplanation;
      const exInstr =
        typeof patch.exerciseInstructions === "string" &&
        patch.exerciseInstructions.trim()
          ? patch.exerciseInstructions.trim()
          : day.practicalExercise.instructions;
      const deliv =
        typeof patch.expectedDeliverable === "string" &&
        patch.expectedDeliverable.trim()
          ? patch.expectedDeliverable.trim()
          : day.expectedDeliverable.description;

      return {
        ...day,
        learningObjective: obj,
        whyItMatters: why,
        detailedExplanation: exp,
        practicalExercise: {
          ...day.practicalExercise,
          instructions: exInstr,
        },
        expectedDeliverable: {
          ...day.expectedDeliverable,
          description: deliv,
        },
      };
    });

    return {
      ok: true,
      roadmap: {
        ...params.roadmap,
        generationEngine: "gemini-ai",
        fallbackReason: undefined,
        days: enrichedDays,
      },
    };
  } catch (err) {
    return {
      ok: false,
      reason: formatGeminiFallbackReason(
        err,
        "generated roadmap via deterministic scheduler."
      ),
    };
  }
}

export async function generateStudioContentWithGemini(params: {
  mode: "flashcards" | "questions" | "exercise";
  topic: string;
  difficulty: DifficultyLevel;
  careerTitle: string;
  track: "hardware" | "software";
}): Promise<
  | {
      ok: true;
      flashcards?: FlashcardItem[];
      questions?: StudioAssessmentQuestion[];
      exercise?: PracticalExerciseItem;
    }
  | { ok: false; reason: string }
> {
  const client = getGeminiClient();
  if (!client) {
    return {
      ok: false,
      reason:
        "GEMINI_API_KEY is not configured; using deterministic demo-sample content.",
    };
  }

  const schemaPrompt =
    params.mode === "flashcards"
      ? `Generate 4 accurate technical flashcards for "${params.topic}" (${params.difficulty}) tailored to "${params.careerTitle}".
Return strict JSON: { "flashcards": [{ "question": "", "answer": "", "explanation": "", "competency": "" }] }`
      : params.mode === "questions"
      ? `Generate 4 technical assessment questions for "${params.topic}" (${params.difficulty}) tailored to "${params.careerTitle}".
Include exactly 1 single_choice (4 options, 1 correctIndex), 1 multiple_select (4 options, 2-3 correctIndices), 1 true_false (correctBoolean), and 1 short_answer (expectedKeyPoints + evaluationCriteria).
Return strict JSON: { "questions": [
  { "type": "single_choice", "prompt": "", "options": ["","","",""], "correctIndices": [0], "explanation": "" },
  { "type": "multiple_select", "prompt": "", "options": ["","","",""], "correctIndices": [0,2], "explanation": "" },
  { "type": "true_false", "prompt": "", "correctBoolean": true, "explanation": "" },
  { "type": "short_answer", "prompt": "", "expectedKeyPoints": [""], "evaluationCriteria": "", "explanation": "" }
] }`
      : `Generate 1 practical ${params.track} engineering challenge for "${params.topic}" (${params.difficulty}) tailored to "${params.careerTitle}".
Return strict JSON: { "exercise": { "title": "", "domainTag": "", "problemStatement": "", "learningObjective": "", "requiredSkills": [""], "instructions": ["","",""], "expectedDeliverable": "", "evaluationCriteria": ["","",""] } }`;

  try {
    const text = await callGeminiJson(client, schemaPrompt, 0.2);
    if (!text) return { ok: false, reason: "Gemini returned empty output." };
    const parsed = JSON.parse(text) as Record<string, unknown>;

    if (params.mode === "flashcards") {
      const raw = Array.isArray(parsed.flashcards) ? parsed.flashcards : [];
      const flashcards: FlashcardItem[] = raw
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === "object"))
        .map((r, idx) => ({
          id: `fc-ai-${Date.now()}-${idx}`,
          question: String(r.question ?? "").trim(),
          answer: String(r.answer ?? "").trim(),
          explanation: String(r.explanation ?? "").trim(),
          topic: params.topic,
          competency: String(r.competency || params.topic).trim(),
          difficulty: params.difficulty,
          origin: "ai_generated" as const,
        }))
        .filter((f) => f.question && f.answer);

      if (flashcards.length === 0) {
        return { ok: false, reason: "Gemini flashcards failed validation." };
      }
      return { ok: true, flashcards };
    }

    if (params.mode === "questions") {
      const raw = Array.isArray(parsed.questions) ? parsed.questions : [];
      const questions: StudioAssessmentQuestion[] = [];
      for (let i = 0; i < raw.length; i++) {
        const r = raw[i] as Record<string, unknown>;
        if (!r || typeof r.prompt !== "string" || !r.prompt.trim()) continue;
        const type = r.type;
        if (type === "single_choice" || type === "multiple_select") {
          const opts = Array.isArray(r.options) ? r.options.map(String) : [];
          const idxs = Array.isArray(r.correctIndices)
            ? r.correctIndices.map(Number).filter((n) => n >= 0 && n < opts.length)
            : [];
          if (opts.length < 2 || idxs.length === 0) continue;
          questions.push({
            id: `aq-ai-${Date.now()}-${i}`,
            type,
            prompt: r.prompt.trim(),
            topic: params.topic,
            difficulty: params.difficulty,
            options: opts,
            correctIndices: idxs,
            explanation: String(r.explanation ?? "").trim(),
            origin: "ai_generated",
          });
        } else if (type === "true_false") {
          questions.push({
            id: `aq-ai-${Date.now()}-${i}`,
            type: "true_false",
            prompt: r.prompt.trim(),
            topic: params.topic,
            difficulty: params.difficulty,
            correctBoolean: Boolean(r.correctBoolean),
            explanation: String(r.explanation ?? "").trim(),
            origin: "ai_generated",
          });
        } else if (type === "short_answer") {
          questions.push({
            id: `aq-ai-${Date.now()}-${i}`,
            type: "short_answer",
            prompt: r.prompt.trim(),
            topic: params.topic,
            difficulty: params.difficulty,
            expectedKeyPoints: Array.isArray(r.expectedKeyPoints)
              ? r.expectedKeyPoints.map(String)
              : [],
            evaluationCriteria: String(r.evaluationCriteria ?? ""),
            explanation: String(r.explanation ?? "").trim(),
            origin: "ai_generated",
          });
        }
      }

      if (questions.length < 2) {
        return { ok: false, reason: "Gemini questions failed validation." };
      }
      return { ok: true, questions };
    }

    const ex = parsed.exercise as Record<string, unknown> | undefined;
    if (!ex || typeof ex.title !== "string" || !ex.problemStatement) {
      return { ok: false, reason: "Gemini exercise failed validation." };
    }

    return {
      ok: true,
      exercise: {
        id: `ex-ai-${Date.now()}`,
        title: String(ex.title).trim(),
        track: params.track,
        domainTag: String(ex.domainTag || params.topic).trim(),
        problemStatement: String(ex.problemStatement).trim(),
        learningObjective: String(ex.learningObjective || "").trim(),
        difficulty: params.difficulty,
        requiredSkills: Array.isArray(ex.requiredSkills)
          ? ex.requiredSkills.map(String)
          : [params.topic],
        instructions: Array.isArray(ex.instructions)
          ? ex.instructions.map(String)
          : [],
        expectedDeliverable: String(ex.expectedDeliverable || "").trim(),
        evaluationCriteria: Array.isArray(ex.evaluationCriteria)
          ? ex.evaluationCriteria.map(String)
          : [],
        origin: "ai_generated",
      },
    };
  } catch (err) {
    return {
      ok: false,
      reason: formatGeminiFallbackReason(
        err,
        "using deterministic sample content."
      ),
    };
  }
}

export async function evaluateShortAnswerWithGemini(params: {
  question: StudioAssessmentQuestion;
  studentAnswer: string;
}): Promise<
  | { ok: true; result: QuestionEvaluationResult }
  | { ok: false; reason: string }
> {
  const client = getGeminiClient();
  if (!client) {
    return {
      ok: false,
      reason:
        "GEMINI_API_KEY is not configured; evaluated via deterministic keyword rubric.",
    };
  }

  const prompt = `Evaluate this student's short answer strictly against the evaluation criteria. Never accept empty or generic fluff.
Question: ${params.question.prompt}
Evaluation Criteria: ${params.question.evaluationCriteria || params.question.explanation}
Expected Key Concepts: ${(params.question.expectedKeyPoints ?? []).join(", ")}
Student Answer: "${params.studentAnswer.slice(0, 2000)}"

Return strict JSON:
{
  "earnedPoints": 0.0 to 1.0,
  "isCorrect": boolean (true if earnedPoints >= 0.7),
  "feedback": "specific constructive critique referencing the criteria"
}`;

  try {
    const text = await callGeminiJson(client, prompt, 0.1);
    if (!text) return { ok: false, reason: "Empty Gemini evaluation." };
    const parsed = JSON.parse(text) as Record<string, unknown>;
    const score = Math.min(1, Math.max(0, Number(parsed.earnedPoints) || 0));

    return {
      ok: true,
      result: {
        questionId: params.question.id,
        type: "short_answer",
        earnedPoints: Number(score.toFixed(2)),
        maxPoints: 1,
        isCorrect: score >= 0.7,
        feedback: String(parsed.feedback || params.question.explanation),
        expectedDisplay: params.question.explanation,
        evaluationEngine: "gemini-ai",
      },
    };
  } catch (err) {
    return {
      ok: false,
      reason: formatGeminiFallbackReason(
        err,
        "used deterministic rubric fallback."
      ),
    };
  }
}

export async function refineOptimizerSuggestionsWithGemini(params: {
  baseSuggestions: OptimizerSuggestion[];
  report: ResumeAnalysisReport;
  atsResult: AtsEvaluationResult;
}): Promise<
  | { ok: true; suggestions: OptimizerSuggestion[] }
  | { ok: false; reason: string }
> {
  const client = getGeminiClient();
  if (!client) {
    return {
      ok: false,
      reason:
        "GEMINI_API_KEY is not configured; using deterministic evidence-grounded optimizer.",
    };
  }

  const compactItems = params.baseSuggestions.map((s) => ({
    id: s.id,
    sectionLabel: s.sectionLabel,
    originalText: s.originalText,
    draftSuggestion: s.suggestedText,
    supportingResumeEvidence: s.supportingResumeEvidence,
  }));

  const prompt = `You are Krypton AI's strictly factual Resume Optimizer.
Refine ONLY phrasing clarity and action-verb strength for the draft suggestions below targeting "${params.atsResult.jobTitle}".

STRICT FACTUAL RULES:
1. NEVER invent skills, tools, employers, certifications, dates, or achievements.
2. NEVER fabricate percentages, latency numbers, or quantitative metrics not already in originalText.
3. NEVER turn self-reported skills into practical work experience claims.
4. Preserve the exact meaning of every statement.

Return strict JSON:
{
  "suggestions": [
    { "id": "...", "suggestedText": "..." }
  ]
}

ITEMS:
${JSON.stringify(compactItems)}`;

  try {
    const text = await callGeminiJson(client, prompt, 0.1);
    if (!text) return { ok: false, reason: "Empty Gemini optimizer response." };

    const parsed = JSON.parse(text) as { suggestions?: unknown[] };
    if (!Array.isArray(parsed.suggestions)) {
      return { ok: false, reason: "Invalid Gemini optimizer schema." };
    }

    const patchMap = new Map<string, string>();
    for (const row of parsed.suggestions) {
      if (row && typeof row === "object") {
        const rec = row as Record<string, unknown>;
        if (typeof rec.id === "string" && typeof rec.suggestedText === "string") {
          patchMap.set(rec.id, rec.suggestedText.trim());
        }
      }
    }

    const refined = params.baseSuggestions.map((item) => {
      const candidate = patchMap.get(item.id);
      if (!candidate) return item;

      // Guardrail: reject AI rewrite if it fabricated numbers/percentages absent from originalText & draft
      const origNums = new Set(
        (
          `${item.originalText} ${item.suggestedText}`.match(/\b\d+(?:\.\d+)?%?/g) ??
          []
        )
      );
      const newNums = candidate.match(/\b\d+(?:\.\d+)?%?/g) ?? [];
      const hasFabricatedNum = newNums.some((n) => !origNums.has(n));
      if (hasFabricatedNum) {
        return item;
      }

      return {
        ...item,
        suggestedText: candidate,
      };
    });

    return { ok: true, suggestions: refined };
  } catch (err) {
    return {
      ok: false,
      reason: formatGeminiFallbackReason(
        err,
        "used deterministic optimizer fallback."
      ),
    };
  }
}

export async function evaluateInterviewWithGemini(params: {
  question: InterviewQuestionItem;
  careerTitle: string;
  studentAnswer: string;
}): Promise<
  | { ok: true; attempt: InterviewPracticeAttempt }
  | { ok: false; reason: string }
> {
  const client = getGeminiClient();
  if (!client) {
    return {
      ok: false,
      reason:
        "GEMINI_API_KEY is not configured; evaluated written response via deterministic rubric.",
    };
  }

  const prompt = `You are Krypton AI's Interview Coach evaluating a written answer for "${params.careerTitle}".
Evaluate ONLY the written technical/behavioral content against the rubric below. Do NOT claim to assess spoken communication, tone of voice, or body language.

Question (${params.question.categoryLabel}): ${params.question.prompt}
Rubric Criteria: ${params.question.rubricCriteria.join(" | ")}
Expected Key Concepts: ${params.question.expectedKeyConcepts.join(", ")}
Student Written Answer: "${params.studentAnswer.slice(0, 3000)}"

Return strict JSON:
{
  "score": 0-100,
  "feedback": "...",
  "strengths": ["..."],
  "improvements": ["..."]
}`;

  try {
    const text = await callGeminiJson(client, prompt, 0.15);
    if (!text) return { ok: false, reason: "Empty Gemini interview response." };
    const parsed = JSON.parse(text) as Record<string, unknown>;
    const score = Math.min(100, Math.max(0, Math.round(Number(parsed.score) || 0)));

    return {
      ok: true,
      attempt: {
        id: `int-${Date.now()}`,
        questionId: params.question.id,
        category: params.question.category,
        prompt: params.question.prompt,
        careerTitle: params.careerTitle,
        studentAnswer: params.studentAnswer.trim(),
        score,
        feedback: String(
          parsed.feedback ||
            "Evaluated written response against role rubric criteria."
        ),
        strengths: Array.isArray(parsed.strengths)
          ? parsed.strengths.map(String)
          : [],
        improvements: Array.isArray(parsed.improvements)
          ? parsed.improvements.map(String)
          : [],
        evaluationEngine: "gemini-ai",
        completedAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    return {
      ok: false,
      reason: formatGeminiFallbackReason(
        err,
        "used deterministic rubric fallback."
      ),
    };
  }
}
