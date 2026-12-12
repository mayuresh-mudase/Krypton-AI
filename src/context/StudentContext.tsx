"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import { DEMO_STUDENT_PROFILE } from "@/data/demoStudent";
import { createDemoWorkspaceSeed } from "@/data/demoWorkspace";
import { DEFAULT_RECOMMENDATION_WEIGHTS } from "@/lib/career-engine";
import { DEFAULT_READINESS_WEIGHTS } from "@/lib/readiness-engine";
import { mapResumeCategoryToTrack } from "@/lib/resume-taxonomy";
import { evaluateAndAdaptRoadmap } from "@/lib/roadmap-engine";
import type {
  AssessmentAttemptRecord,
  AtsEvaluationResult,
  CareerPreference,
  CareerRecommendation,
  ExerciseSubmission,
  InternshipReadinessReport,
  InterviewPracticeAttempt,
  JobMatchResult,
  LearningStudioState,
  OptimizedResumeVersion,
  PersonalizedRoadmap,
  ProjectItem,
  ReadinessSnapshot,
  ReadinessWeights,
  RecommendationHistorySnapshot,
  RecommendationWeights,
  ResumeAnalysisReport,
  RoadmapRevisionEntry,
  RoadmapSettings,
  SelectedTargetCareer,
  SkillItem,
  StudentProfile,
} from "@/types";

const PROFILE_STORAGE_KEY = "krypton_ai_student_profile_v1";
const RESUME_REPORT_KEY = "krypton_ai_resume_report_v1";
const JD_MATCH_KEY = "krypton_ai_jd_match_v1";
const TARGET_CAREER_KEY = "krypton_ai_target_career_v1";
const WEIGHTS_KEY = "krypton_ai_rec_weights_v1";
const HISTORY_KEY = "krypton_ai_rec_history_v1";
const ROADMAP_KEY = "krypton_ai_roadmap_v1";
const STUDIO_KEY = "krypton_ai_learning_studio_v1";
const ATS_HISTORY_KEY = "krypton_ai_ats_history_v1";
const OPTIMIZED_VERSIONS_KEY = "krypton_ai_optimized_versions_v1";
const READINESS_WEIGHTS_KEY = "krypton_ai_readiness_weights_v1";
const READINESS_HISTORY_KEY = "krypton_ai_readiness_history_v1";
const READINESS_ACTIONS_KEY = "krypton_ai_readiness_actions_v1";
const INTERVIEW_HISTORY_KEY = "krypton_ai_interview_history_v1";
const WORKSPACE_SEEDED_KEY = "krypton_ai_workspace_seeded_v1";

const ALL_WORKSPACE_KEYS = [
  PROFILE_STORAGE_KEY,
  RESUME_REPORT_KEY,
  JD_MATCH_KEY,
  TARGET_CAREER_KEY,
  WEIGHTS_KEY,
  HISTORY_KEY,
  ROADMAP_KEY,
  STUDIO_KEY,
  ATS_HISTORY_KEY,
  OPTIMIZED_VERSIONS_KEY,
  READINESS_WEIGHTS_KEY,
  READINESS_HISTORY_KEY,
  READINESS_ACTIONS_KEY,
  INTERVIEW_HISTORY_KEY,
];

const EMPTY_STUDIO_STATE: LearningStudioState = {
  bookmarkedResourceIds: [],
  recentlyViewedResources: [],
  flashcardStatuses: {},
  assessmentHistory: [],
  exerciseSubmissions: {},
};

export interface ProfileApprovalOptions {
  applyContact: boolean;
  applyEducation: boolean;
  applySkills: boolean;
  applyProjects: boolean;
  applyExperience: boolean;
  preserveManualItems: boolean;
}

interface StudentContextValue {
  profile: StudentProfile;
  resumeReport: ResumeAnalysisReport | null;
  jobMatch: JobMatchResult | null;
  selectedTargetCareer: SelectedTargetCareer | null;
  recommendationWeights: RecommendationWeights;
  recommendationHistory: RecommendationHistorySnapshot[];
  roadmap: PersonalizedRoadmap | null;
  learningStudio: LearningStudioState;
  atsHistory: AtsEvaluationResult[];
  optimizedVersions: OptimizedResumeVersion[];
  readinessWeights: ReadinessWeights;
  readinessHistory: ReadinessSnapshot[];
  completedReadinessActions: string[];
  interviewHistory: InterviewPracticeAttempt[];
  isHydrated: boolean;
  updateProfile: (updates: Partial<StudentProfile>) => void;
  setCareerPreference: (preference: CareerPreference) => void;
  toggleTargetDomain: (domainId: string) => void;
  saveResumeReport: (report: ResumeAnalysisReport | null) => void;
  saveJobMatch: (match: JobMatchResult | null) => void;
  applyResumeToProfile: (
    report: ResumeAnalysisReport,
    options: ProfileApprovalOptions
  ) => void;
  selectTargetCareer: (recommendation: CareerRecommendation) => void;
  clearTargetCareer: () => void;
  setRecommendationWeights: (weights: RecommendationWeights) => void;
  saveRecommendationSnapshot: (
    recommendations: CareerRecommendation[],
    weights: RecommendationWeights
  ) => void;
  saveRoadmap: (roadmap: PersonalizedRoadmap | null) => void;
  toggleRoadmapDayCompletion: (
    dayNumber: number,
    actualMinutesSpent?: number
  ) => void;
  submitDayDeliverable: (dayNumber: number, note: string) => void;
  submitDayAssessment: (
    dayNumber: number,
    selectedAnswers: number[]
  ) => {
    score: number;
    passed: boolean;
    revisionCreated: RoadmapRevisionEntry | null;
  } | null;
  updateRoadmapSettings: (settings: Partial<RoadmapSettings>) => void;
  toggleBookmarkResource: (resourceId: string) => void;
  recordResourceViewed: (resourceId: string, title: string) => void;
  setFlashcardStatus: (cardId: string, status: "understood" | "revision") => void;
  recordStudioAssessmentAttempt: (attempt: AssessmentAttemptRecord) => void;
  submitPracticalExercise: (submission: ExerciseSubmission) => void;
  saveAtsEvaluation: (result: AtsEvaluationResult) => void;
  saveOptimizedVersion: (version: OptimizedResumeVersion) => void;
  deleteOptimizedVersion: (versionId: string) => void;
  setReadinessWeights: (weights: ReadinessWeights) => void;
  saveReadinessSnapshot: (report: InternshipReadinessReport) => void;
  toggleReadinessAction: (actionId: string) => void;
  recordInterviewAttempt: (attempt: InterviewPracticeAttempt) => void;
  resetToDemo: () => void;
  startFreshProfile: () => void;
}

const StudentContext = createContext<StudentContextValue | null>(null);

const listeners = new Set<() => void>();

let cachedProfileRaw: string | null = null;
let cachedProfile: StudentProfile = DEMO_STUDENT_PROFILE;

let cachedReportRaw: string | null = null;
let cachedReport: ResumeAnalysisReport | null = null;

let cachedMatchRaw: string | null = null;
let cachedMatch: JobMatchResult | null = null;

let cachedTargetRaw: string | null = null;
let cachedTarget: SelectedTargetCareer | null = null;

let cachedWeightsRaw: string | null = null;
let cachedWeights: RecommendationWeights = DEFAULT_RECOMMENDATION_WEIGHTS;

let cachedHistoryRaw: string | null = null;
let cachedHistory: RecommendationHistorySnapshot[] = [];

let cachedRoadmapRaw: string | null = null;
let cachedRoadmap: PersonalizedRoadmap | null = null;

let cachedStudioRaw: string | null = null;
let cachedStudio: LearningStudioState = EMPTY_STUDIO_STATE;

let cachedAtsRaw: string | null = null;
let cachedAts: AtsEvaluationResult[] = [];
const EMPTY_ATS_HISTORY: AtsEvaluationResult[] = [];

let cachedVersionsRaw: string | null = null;
let cachedVersions: OptimizedResumeVersion[] = [];
const EMPTY_VERSIONS: OptimizedResumeVersion[] = [];

let cachedReadinessWeightsRaw: string | null = null;
let cachedReadinessWeights: ReadinessWeights = DEFAULT_READINESS_WEIGHTS;

let cachedReadinessHistoryRaw: string | null = null;
let cachedReadinessHistory: ReadinessSnapshot[] = [];
const EMPTY_READINESS_HISTORY: ReadinessSnapshot[] = [];

let cachedReadinessActionsRaw: string | null = null;
let cachedReadinessActions: string[] = [];
const EMPTY_READINESS_ACTIONS: string[] = [];

let cachedInterviewRaw: string | null = null;
let cachedInterview: InterviewPracticeAttempt[] = [];
const EMPTY_INTERVIEW_HISTORY: InterviewPracticeAttempt[] = [];

const EMPTY_HISTORY: RecommendationHistorySnapshot[] = [];

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (
      event.key === PROFILE_STORAGE_KEY ||
      event.key === RESUME_REPORT_KEY ||
      event.key === JD_MATCH_KEY ||
      event.key === TARGET_CAREER_KEY ||
      event.key === WEIGHTS_KEY ||
      event.key === HISTORY_KEY ||
      event.key === ROADMAP_KEY ||
      event.key === STUDIO_KEY ||
      event.key === ATS_HISTORY_KEY ||
      event.key === OPTIMIZED_VERSIONS_KEY ||
      event.key === READINESS_WEIGHTS_KEY ||
      event.key === READINESS_HISTORY_KEY ||
      event.key === READINESS_ACTIONS_KEY ||
      event.key === INTERVIEW_HISTORY_KEY
    ) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getProfileSnapshot(): StudentProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw === cachedProfileRaw) return cachedProfile;
    cachedProfileRaw = raw;
    if (!raw) {
      cachedProfile = DEMO_STUDENT_PROFILE;
      return cachedProfile;
    }
    const parsed = JSON.parse(raw) as StudentProfile;
    if (
      parsed &&
      typeof parsed.fullName === "string" &&
      Array.isArray(parsed.skills)
    ) {
      cachedProfile = parsed;
      return cachedProfile;
    }
  } catch {
    // Fallback safely to demo profile
  }
  return DEMO_STUDENT_PROFILE;
}

function getReportSnapshot(): ResumeAnalysisReport | null {
  try {
    const raw = window.localStorage.getItem(RESUME_REPORT_KEY);
    if (raw === cachedReportRaw) return cachedReport;
    cachedReportRaw = raw;
    if (!raw) {
      cachedReport = null;
      return null;
    }
    const parsed = JSON.parse(raw) as ResumeAnalysisReport;
    if (parsed && parsed.fileMeta && Array.isArray(parsed.skills)) {
      cachedReport = parsed;
      return cachedReport;
    }
  } catch {
    // Ignore malformed stored report
  }
  return null;
}

function getMatchSnapshot(): JobMatchResult | null {
  try {
    const raw = window.localStorage.getItem(JD_MATCH_KEY);
    if (raw === cachedMatchRaw) return cachedMatch;
    cachedMatchRaw = raw;
    if (!raw) {
      cachedMatch = null;
      return null;
    }
    const parsed = JSON.parse(raw) as JobMatchResult;
    if (parsed && typeof parsed.overallMatchScore === "number") {
      cachedMatch = parsed;
      return cachedMatch;
    }
  } catch {
    // Ignore malformed stored match
  }
  return null;
}

function getTargetSnapshot(): SelectedTargetCareer | null {
  try {
    const raw = window.localStorage.getItem(TARGET_CAREER_KEY);
    if (raw === cachedTargetRaw) return cachedTarget;
    cachedTargetRaw = raw;
    if (!raw) {
      cachedTarget = null;
      return null;
    }
    const parsed = JSON.parse(raw) as SelectedTargetCareer;
    if (parsed && parsed.careerId && parsed.careerTitle) {
      cachedTarget = parsed;
      return cachedTarget;
    }
  } catch {
    // Ignore malformed target career
  }
  return null;
}

function getWeightsSnapshot(): RecommendationWeights {
  try {
    const raw = window.localStorage.getItem(WEIGHTS_KEY);
    if (raw === cachedWeightsRaw) return cachedWeights;
    cachedWeightsRaw = raw;
    if (!raw) {
      cachedWeights = DEFAULT_RECOMMENDATION_WEIGHTS;
      return cachedWeights;
    }
    const parsed = JSON.parse(raw) as RecommendationWeights;
    if (parsed && typeof parsed.technicalSkills === "number") {
      cachedWeights = parsed;
      return cachedWeights;
    }
  } catch {
    // Fallback
  }
  return DEFAULT_RECOMMENDATION_WEIGHTS;
}

function getHistorySnapshot(): RecommendationHistorySnapshot[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (raw === cachedHistoryRaw) return cachedHistory;
    cachedHistoryRaw = raw;
    if (!raw) {
      cachedHistory = EMPTY_HISTORY;
      return EMPTY_HISTORY;
    }
    const parsed = JSON.parse(raw) as RecommendationHistorySnapshot[];
    if (Array.isArray(parsed)) {
      cachedHistory = parsed;
      return cachedHistory;
    }
  } catch {
    // Fallback
  }
  return EMPTY_HISTORY;
}

function getRoadmapSnapshot(): PersonalizedRoadmap | null {
  try {
    const raw = window.localStorage.getItem(ROADMAP_KEY);
    if (raw === cachedRoadmapRaw) return cachedRoadmap;
    cachedRoadmapRaw = raw;
    if (!raw) {
      cachedRoadmap = null;
      return null;
    }
    const parsed = JSON.parse(raw) as PersonalizedRoadmap;
    if (parsed && Array.isArray(parsed.days) && parsed.days.length === 60) {
      cachedRoadmap = parsed;
      return cachedRoadmap;
    }
  } catch {
    // Ignore malformed roadmap
  }
  return null;
}

function getStudioSnapshot(): LearningStudioState {
  try {
    const raw = window.localStorage.getItem(STUDIO_KEY);
    if (raw === cachedStudioRaw) return cachedStudio;
    cachedStudioRaw = raw;
    if (!raw) {
      cachedStudio = EMPTY_STUDIO_STATE;
      return EMPTY_STUDIO_STATE;
    }
    const parsed = JSON.parse(raw) as LearningStudioState;
    if (parsed && Array.isArray(parsed.bookmarkedResourceIds)) {
      cachedStudio = parsed;
      return cachedStudio;
    }
  } catch {
    // Fallback
  }
  return EMPTY_STUDIO_STATE;
}

function getServerStudio(): LearningStudioState {
  return EMPTY_STUDIO_STATE;
}

function getServerProfile(): StudentProfile {
  return DEMO_STUDENT_PROFILE;
}

function getServerNull(): null {
  return null;
}

function getServerWeights(): RecommendationWeights {
  return DEFAULT_RECOMMENDATION_WEIGHTS;
}

function getServerHistory(): RecommendationHistorySnapshot[] {
  return EMPTY_HISTORY;
}

function getAtsHistorySnapshot(): AtsEvaluationResult[] {
  try {
    const raw = window.localStorage.getItem(ATS_HISTORY_KEY);
    if (raw === cachedAtsRaw) return cachedAts;
    cachedAtsRaw = raw;
    if (!raw) {
      cachedAts = EMPTY_ATS_HISTORY;
      return EMPTY_ATS_HISTORY;
    }
    const parsed = JSON.parse(raw) as AtsEvaluationResult[];
    if (Array.isArray(parsed)) {
      cachedAts = parsed;
      return cachedAts;
    }
  } catch {
    // Fallback
  }
  return EMPTY_ATS_HISTORY;
}

function getServerAtsHistory(): AtsEvaluationResult[] {
  return EMPTY_ATS_HISTORY;
}

function getOptimizedVersionsSnapshot(): OptimizedResumeVersion[] {
  try {
    const raw = window.localStorage.getItem(OPTIMIZED_VERSIONS_KEY);
    if (raw === cachedVersionsRaw) return cachedVersions;
    cachedVersionsRaw = raw;
    if (!raw) {
      cachedVersions = EMPTY_VERSIONS;
      return EMPTY_VERSIONS;
    }
    const parsed = JSON.parse(raw) as OptimizedResumeVersion[];
    if (Array.isArray(parsed)) {
      cachedVersions = parsed;
      return cachedVersions;
    }
  } catch {
    // Fallback
  }
  return EMPTY_VERSIONS;
}

function getServerVersions(): OptimizedResumeVersion[] {
  return EMPTY_VERSIONS;
}

function getReadinessWeightsSnapshot(): ReadinessWeights {
  try {
    const raw = window.localStorage.getItem(READINESS_WEIGHTS_KEY);
    if (raw === cachedReadinessWeightsRaw) return cachedReadinessWeights;
    cachedReadinessWeightsRaw = raw;
    if (!raw) {
      cachedReadinessWeights = DEFAULT_READINESS_WEIGHTS;
      return DEFAULT_READINESS_WEIGHTS;
    }
    const parsed = JSON.parse(raw) as ReadinessWeights;
    if (parsed && typeof parsed.technical_skills === "number") {
      cachedReadinessWeights = parsed;
      return cachedReadinessWeights;
    }
  } catch {
    // Fallback
  }
  return DEFAULT_READINESS_WEIGHTS;
}

function getServerReadinessWeights(): ReadinessWeights {
  return DEFAULT_READINESS_WEIGHTS;
}

function getReadinessHistorySnapshot(): ReadinessSnapshot[] {
  try {
    const raw = window.localStorage.getItem(READINESS_HISTORY_KEY);
    if (raw === cachedReadinessHistoryRaw) return cachedReadinessHistory;
    cachedReadinessHistoryRaw = raw;
    if (!raw) {
      cachedReadinessHistory = EMPTY_READINESS_HISTORY;
      return EMPTY_READINESS_HISTORY;
    }
    const parsed = JSON.parse(raw) as ReadinessSnapshot[];
    if (Array.isArray(parsed)) {
      cachedReadinessHistory = parsed;
      return cachedReadinessHistory;
    }
  } catch {
    // Fallback
  }
  return EMPTY_READINESS_HISTORY;
}

function getServerReadinessHistory(): ReadinessSnapshot[] {
  return EMPTY_READINESS_HISTORY;
}

function getReadinessActionsSnapshot(): string[] {
  try {
    const raw = window.localStorage.getItem(READINESS_ACTIONS_KEY);
    if (raw === cachedReadinessActionsRaw) return cachedReadinessActions;
    cachedReadinessActionsRaw = raw;
    if (!raw) {
      cachedReadinessActions = EMPTY_READINESS_ACTIONS;
      return EMPTY_READINESS_ACTIONS;
    }
    const parsed = JSON.parse(raw) as string[];
    if (Array.isArray(parsed)) {
      cachedReadinessActions = parsed;
      return cachedReadinessActions;
    }
  } catch {
    // Fallback
  }
  return EMPTY_READINESS_ACTIONS;
}

function getServerReadinessActions(): string[] {
  return EMPTY_READINESS_ACTIONS;
}

function getInterviewHistorySnapshot(): InterviewPracticeAttempt[] {
  try {
    const raw = window.localStorage.getItem(INTERVIEW_HISTORY_KEY);
    if (raw === cachedInterviewRaw) return cachedInterview;
    cachedInterviewRaw = raw;
    if (!raw) {
      cachedInterview = EMPTY_INTERVIEW_HISTORY;
      return EMPTY_INTERVIEW_HISTORY;
    }
    const parsed = JSON.parse(raw) as InterviewPracticeAttempt[];
    if (Array.isArray(parsed)) {
      cachedInterview = parsed;
      return cachedInterview;
    }
  } catch {
    // Fallback
  }
  return EMPTY_INTERVIEW_HISTORY;
}

function getServerInterviewHistory(): InterviewPracticeAttempt[] {
  return EMPTY_INTERVIEW_HISTORY;
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function StudentProvider({ children }: { children: React.ReactNode }) {
  const profile = useSyncExternalStore(
    subscribe,
    getProfileSnapshot,
    getServerProfile
  );
  const resumeReport = useSyncExternalStore(
    subscribe,
    getReportSnapshot,
    getServerNull
  );
  const jobMatch = useSyncExternalStore(
    subscribe,
    getMatchSnapshot,
    getServerNull
  );
  const selectedTargetCareer = useSyncExternalStore(
    subscribe,
    getTargetSnapshot,
    getServerNull
  );
  const recommendationWeights = useSyncExternalStore(
    subscribe,
    getWeightsSnapshot,
    getServerWeights
  );
  const recommendationHistory = useSyncExternalStore(
    subscribe,
    getHistorySnapshot,
    getServerHistory
  );
  const roadmap = useSyncExternalStore(
    subscribe,
    getRoadmapSnapshot,
    getServerNull
  );
  const learningStudio = useSyncExternalStore(
    subscribe,
    getStudioSnapshot,
    getServerStudio
  );
  const atsHistory = useSyncExternalStore(
    subscribe,
    getAtsHistorySnapshot,
    getServerAtsHistory
  );
  const optimizedVersions = useSyncExternalStore(
    subscribe,
    getOptimizedVersionsSnapshot,
    getServerVersions
  );
  const readinessWeights = useSyncExternalStore(
    subscribe,
    getReadinessWeightsSnapshot,
    getServerReadinessWeights
  );
  const readinessHistory = useSyncExternalStore(
    subscribe,
    getReadinessHistorySnapshot,
    getServerReadinessHistory
  );
  const completedReadinessActions = useSyncExternalStore(
    subscribe,
    getReadinessActionsSnapshot,
    getServerReadinessActions
  );
  const interviewHistory = useSyncExternalStore(
    subscribe,
    getInterviewHistorySnapshot,
    getServerInterviewHistory
  );

  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const persistProfile = useCallback((next: StudentProfile) => {
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(PROFILE_STORAGE_KEY, serialized);
      cachedProfileRaw = serialized;
      cachedProfile = next;
    } catch {
      cachedProfile = next;
    }
    notifyListeners();
  }, []);

  const saveResumeReport = useCallback((report: ResumeAnalysisReport | null) => {
    try {
      if (!report) {
        window.localStorage.removeItem(RESUME_REPORT_KEY);
        cachedReportRaw = null;
        cachedReport = null;
      } else {
        const serialized = JSON.stringify(report);
        window.localStorage.setItem(RESUME_REPORT_KEY, serialized);
        cachedReportRaw = serialized;
        cachedReport = report;
      }
    } catch {
      cachedReport = report;
    }
    notifyListeners();
  }, []);

  const saveJobMatch = useCallback((match: JobMatchResult | null) => {
    try {
      if (!match) {
        window.localStorage.removeItem(JD_MATCH_KEY);
        cachedMatchRaw = null;
        cachedMatch = null;
      } else {
        const serialized = JSON.stringify(match);
        window.localStorage.setItem(JD_MATCH_KEY, serialized);
        cachedMatchRaw = serialized;
        cachedMatch = match;
      }
    } catch {
      cachedMatch = match;
    }
    notifyListeners();
  }, []);

  const selectTargetCareer = useCallback(
    (recommendation: CareerRecommendation) => {
      const target: SelectedTargetCareer = {
        careerId: recommendation.career.id,
        careerTitle: recommendation.career.title,
        track: recommendation.career.track,
        selectedAt: new Date().toISOString(),
        matchScore: recommendation.matchScore,
        requiredCompetencies: recommendation.career.essentialCompetencies,
        skillGaps: [
          ...recommendation.missingSkills,
          ...recommendation.partiallyMatchingSkills,
          ...recommendation.matchingSkills,
        ],
      };

      try {
        const serialized = JSON.stringify(target);
        window.localStorage.setItem(TARGET_CAREER_KEY, serialized);
        cachedTargetRaw = serialized;
        cachedTarget = target;
      } catch {
        cachedTarget = target;
      }
      notifyListeners();
    },
    []
  );

  const clearTargetCareer = useCallback(() => {
    try {
      window.localStorage.removeItem(TARGET_CAREER_KEY);
      cachedTargetRaw = null;
      cachedTarget = null;
    } catch {
      cachedTarget = null;
    }
    notifyListeners();
  }, []);

  const setRecommendationWeights = useCallback(
    (weights: RecommendationWeights) => {
      try {
        const serialized = JSON.stringify(weights);
        window.localStorage.setItem(WEIGHTS_KEY, serialized);
        cachedWeightsRaw = serialized;
        cachedWeights = weights;
      } catch {
        cachedWeights = weights;
      }
      notifyListeners();
    },
    []
  );

  const saveRecommendationSnapshot = useCallback(
    (
      recommendations: CareerRecommendation[],
      weights: RecommendationWeights
    ) => {
      if (recommendations.length === 0) return;
      const currentProfile = getProfileSnapshot();
      const snapshot: RecommendationHistorySnapshot = {
        id: `hist-${Date.now()}`,
        savedAt: new Date().toISOString(),
        preference: currentProfile.careerPreference,
        topCareerTitle: recommendations[0].career.title,
        topMatchScore: recommendations[0].matchScore,
        weights,
        results: recommendations.slice(0, 5).map((r) => ({
          careerId: r.career.id,
          title: r.career.title,
          matchScore: r.matchScore,
        })),
      };

      const existing = getHistorySnapshot();
      const next = [snapshot, ...existing].slice(0, 5);
      try {
        const serialized = JSON.stringify(next);
        window.localStorage.setItem(HISTORY_KEY, serialized);
        cachedHistoryRaw = serialized;
        cachedHistory = next;
      } catch {
        cachedHistory = next;
      }
      notifyListeners();
    },
    []
  );

  const updateProfile = useCallback(
    (updates: Partial<StudentProfile>) => {
      const current = getProfileSnapshot();
      persistProfile({ ...current, ...updates });
    },
    [persistProfile]
  );

  const setCareerPreference = useCallback(
    (careerPreference: CareerPreference) => {
      const current = getProfileSnapshot();
      persistProfile({ ...current, careerPreference });
    },
    [persistProfile]
  );

  const toggleTargetDomain = useCallback(
    (domainId: string) => {
      const current = getProfileSnapshot();
      const exists = current.targetDomains.includes(domainId);
      const nextDomains = exists
        ? current.targetDomains.filter((id) => id !== domainId)
        : [...current.targetDomains, domainId];
      persistProfile({ ...current, targetDomains: nextDomains });
    },
    [persistProfile]
  );

  const applyResumeToProfile = useCallback(
    (report: ResumeAnalysisReport, options: ProfileApprovalOptions) => {
      const current = getProfileSnapshot();
      const next: StudentProfile = {
        ...current,
        isDemo: false,
        resumeUploaded: true,
        resumeFileName: report.fileMeta.fileName,
        resumeUpdatedAt: report.analyzedAt,
      };

      if (options.applyContact) {
        if (report.contact.fullName) next.fullName = report.contact.fullName;
        if (report.contact.email) next.email = report.contact.email;
        if (report.contact.phone) next.phone = report.contact.phone;
        if (report.contact.location) next.location = report.contact.location;
        if (report.contact.linkedinUrl)
          next.linkedinUrl = report.contact.linkedinUrl;
        if (report.contact.githubUrl) next.githubUrl = report.contact.githubUrl;
        if (report.contact.portfolioUrl)
          next.portfolioUrl = report.contact.portfolioUrl;
      }

      if (options.applyEducation && report.education.length > 0) {
        const primaryEdu = report.education[0];
        if (primaryEdu.institution) next.university = primaryEdu.institution;
        if (primaryEdu.degree) next.degree = primaryEdu.degree;
        if (primaryEdu.branch) next.branch = primaryEdu.branch;
        if (primaryEdu.graduationYear)
          next.graduationYear = primaryEdu.graduationYear;
        next.educationHistory = report.education;
      }

      if (options.applySkills) {
        const extractedSkills: SkillItem[] = report.skills.map((s) => ({
          id: `res-${s.id}-${s.name.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
          name: s.name,
          category: mapResumeCategoryToTrack(s.category),
          level: s.proficiencyLevel,
          evidence: s.evidence,
          source: "resume",
        }));

        if (options.preserveManualItems) {
          const manualOnly = current.skills.filter(
            (s) => s.source !== "resume" && !current.isDemo
          );
          const mergedMap = new Map<string, SkillItem>();
          for (const item of extractedSkills) {
            mergedMap.set(item.name.toLowerCase(), item);
          }
          for (const manual of manualOnly) {
            mergedMap.set(manual.name.toLowerCase(), manual);
          }
          next.skills = Array.from(mergedMap.values());
        } else {
          next.skills = extractedSkills;
        }
      }

      if (options.applyProjects) {
        const extractedProjects: ProjectItem[] = report.projects.map((p) => ({
          id: `res-${p.id}`,
          title: p.title,
          domain: p.domain,
          summary: p.summary,
          technologies: p.technologies,
          source: "resume",
        }));

        if (options.preserveManualItems) {
          const manualProjects = current.projects.filter(
            (p) => p.source !== "resume" && !current.isDemo
          );
          const existingTitles = new Set(
            manualProjects.map((p) => p.title.toLowerCase())
          );
          next.projects = [
            ...manualProjects,
            ...extractedProjects.filter(
              (p) => !existingTitles.has(p.title.toLowerCase())
            ),
          ];
        } else {
          next.projects = extractedProjects;
        }
      }

      if (options.applyExperience) {
        next.experiences = report.experiences;
        next.certifications = report.certifications;
        next.achievements = report.achievements;
      }

      persistProfile(next);
      saveResumeReport(report);
    },
    [persistProfile, saveResumeReport]
  );

  const saveRoadmap = useCallback((nextRoadmap: PersonalizedRoadmap | null) => {
    try {
      if (!nextRoadmap) {
        window.localStorage.removeItem(ROADMAP_KEY);
        cachedRoadmapRaw = null;
        cachedRoadmap = null;
      } else {
        const serialized = JSON.stringify(nextRoadmap);
        window.localStorage.setItem(ROADMAP_KEY, serialized);
        cachedRoadmapRaw = serialized;
        cachedRoadmap = nextRoadmap;
      }
    } catch {
      cachedRoadmap = nextRoadmap;
    }
    notifyListeners();
  }, []);

  const toggleRoadmapDayCompletion = useCallback(
    (dayNumber: number, actualMinutesSpent?: number) => {
      const current = getRoadmapSnapshot();
      if (!current) return;
      const now = new Date().toISOString();

      const updated: PersonalizedRoadmap = {
        ...current,
        days: current.days.map((d) => {
          if (d.dayNumber !== dayNumber) return d;
          const nextCompleted = d.status !== "completed";
          return {
            ...d,
            status: nextCompleted ? "completed" : "pending",
            completedAt: nextCompleted ? now : undefined,
            actualMinutesSpent: nextCompleted
              ? actualMinutesSpent ?? d.actualMinutesSpent ?? d.estimatedMinutes
              : d.actualMinutesSpent,
          };
        }),
      };
      saveRoadmap(updated);
    },
    [saveRoadmap]
  );

  const submitDayDeliverable = useCallback(
    (dayNumber: number, note: string) => {
      const current = getRoadmapSnapshot();
      if (!current) return;
      const now = new Date().toISOString();

      const updated: PersonalizedRoadmap = {
        ...current,
        days: current.days.map((d) => {
          if (d.dayNumber !== dayNumber) return d;
          return {
            ...d,
            status: d.status === "pending" ? "in_progress" : d.status,
            expectedDeliverable: {
              ...d.expectedDeliverable,
              submittedNote: note,
              submittedAt: now,
            },
          };
        }),
      };
      saveRoadmap(updated);
    },
    [saveRoadmap]
  );

  const submitDayAssessment = useCallback(
    (dayNumber: number, selectedAnswers: number[]) => {
      const current = getRoadmapSnapshot();
      if (!current) return null;

      const result = evaluateAndAdaptRoadmap({
        roadmap: current,
        dayNumber,
        selectedAnswers,
      });

      saveRoadmap(result.updatedRoadmap);

      // Update student skill evidence conservatively if passed (>= 70%) on a Level 1 skill
      if (result.passed) {
        const dayObj = current.days.find((d) => d.dayNumber === dayNumber);
        if (dayObj) {
          const prof = getProfileSnapshot();
          const idx = prof.skills.findIndex(
            (s) =>
              s.name.toLowerCase() ===
              dayObj.targetedCompetency.toLowerCase()
          );
          if (idx >= 0 && prof.skills[idx].level < 2) {
            const nextSkills = prof.skills.map((s, i) =>
              i === idx
                ? {
                    ...s,
                    level: 2 as const,
                    evidence: `Verified via Roadmap Day ${dayNumber} knowledge assessment (${result.score}%).`,
                  }
                : s
            );
            persistProfile({ ...prof, skills: nextSkills });
          }
        }
      }

      return {
        score: result.score,
        passed: result.passed,
        revisionCreated: result.revisionCreated,
      };
    },
    [saveRoadmap, persistProfile]
  );

  const updateRoadmapSettings = useCallback(
    (patch: Partial<RoadmapSettings>) => {
      const current = getRoadmapSnapshot();
      if (!current) return;
      saveRoadmap({
        ...current,
        settings: {
          ...current.settings,
          ...patch,
        },
      });
    },
    [saveRoadmap]
  );

  const persistStudio = useCallback((next: LearningStudioState) => {
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(STUDIO_KEY, serialized);
      cachedStudioRaw = serialized;
      cachedStudio = next;
    } catch {
      cachedStudio = next;
    }
    notifyListeners();
  }, []);

  const toggleBookmarkResource = useCallback(
    (resourceId: string) => {
      const current = getStudioSnapshot();
      const exists = current.bookmarkedResourceIds.includes(resourceId);
      const bookmarkedResourceIds = exists
        ? current.bookmarkedResourceIds.filter((id) => id !== resourceId)
        : [resourceId, ...current.bookmarkedResourceIds];
      persistStudio({ ...current, bookmarkedResourceIds });
    },
    [persistStudio]
  );

  const recordResourceViewed = useCallback(
    (resourceId: string, title: string) => {
      const current = getStudioSnapshot();
      const filtered = current.recentlyViewedResources.filter(
        (r) => r.resourceId !== resourceId
      );
      const recentlyViewedResources = [
        { resourceId, title, viewedAt: new Date().toISOString() },
        ...filtered,
      ].slice(0, 10);
      persistStudio({ ...current, recentlyViewedResources });
    },
    [persistStudio]
  );

  const setFlashcardStatus = useCallback(
    (cardId: string, status: "understood" | "revision") => {
      const current = getStudioSnapshot();
      persistStudio({
        ...current,
        flashcardStatuses: {
          ...current.flashcardStatuses,
          [cardId]: status,
        },
      });
    },
    [persistStudio]
  );

  const recordStudioAssessmentAttempt = useCallback(
    (attempt: AssessmentAttemptRecord) => {
      const current = getStudioSnapshot();
      persistStudio({
        ...current,
        assessmentHistory: [attempt, ...current.assessmentHistory].slice(0, 50),
      });

      // Conservative profile update: passing an assessment (>= 70%) can only elevate Not Demonstrated (1) -> Basic Understanding (2).
      // A single quiz score never establishes Working (3) or Strong Practical Proficiency (4).
      if (attempt.scorePercent >= 70) {
        const prof = getProfileSnapshot();
        const topicLower = attempt.topic.toLowerCase();
        const idx = prof.skills.findIndex(
          (s) =>
            topicLower.includes(s.name.toLowerCase()) ||
            s.name.toLowerCase().includes(topicLower.split(" ")[0])
        );
        if (idx >= 0 && prof.skills[idx].level < 2) {
          const nextSkills = prof.skills.map((s, i) =>
            i === idx
              ? {
                  ...s,
                  level: 2 as const,
                  evidence: `Conceptual understanding checked via Learning Studio assessment (${attempt.scorePercent}%).`,
                }
              : s
          );
          persistProfile({ ...prof, skills: nextSkills });
        }
      }

      // Sync to Roadmap day if launched from a roadmap day
      if (attempt.linkedRoadmapDay) {
        const rm = getRoadmapSnapshot();
        if (rm) {
          const targetDay = rm.days.find(
            (d) => d.dayNumber === attempt.linkedRoadmapDay
          );
          if (targetDay) {
            const now = new Date().toISOString();
            const updatedDays = rm.days.map((d) =>
              d.dayNumber === attempt.linkedRoadmapDay
                ? {
                    ...d,
                    status:
                      d.status === "completed"
                        ? ("completed" as const)
                        : ("in_progress" as const),
                    assessment: {
                      ...d.assessment,
                      latestScore: attempt.scorePercent,
                      attempts: d.assessment.attempts + 1,
                      lastAttemptAt: now,
                    },
                  }
                : d
            );
            saveRoadmap({ ...rm, days: updatedDays });
          }
        }
      }
    },
    [persistStudio, persistProfile, saveRoadmap]
  );

  const submitPracticalExercise = useCallback(
    (submission: ExerciseSubmission) => {
      const current = getStudioSnapshot();
      persistStudio({
        ...current,
        exerciseSubmissions: {
          ...current.exerciseSubmissions,
          [submission.exerciseId]: submission,
        },
      });

      // Sync deliverable to Roadmap day if linked
      if (submission.linkedRoadmapDay) {
        submitDayDeliverable(
          submission.linkedRoadmapDay,
          submission.artifactUrl
            ? `${submission.submissionText} (${submission.artifactUrl})`
            : submission.submissionText
        );
      }

      // Elevate matching self-reported Level 2 skill -> Level 3 Working Proficiency only when practical exercise evidence is submitted
      if (submission.rubricChecklistPassed >= 2) {
        const prof = getProfileSnapshot();
        const titleLower = submission.exerciseTitle.toLowerCase();
        const idx = prof.skills.findIndex(
          (s) =>
            titleLower.includes(s.name.toLowerCase()) ||
            submission.submissionText.toLowerCase().includes(s.name.toLowerCase())
        );
        if (idx >= 0 && prof.skills[idx].level < 3) {
          const nextSkills = prof.skills.map((s, i) =>
            i === idx
              ? {
                  ...s,
                  level: 3 as const,
                  evidence: `Demonstrated via practical exercise "${submission.exerciseTitle}".`,
                }
              : s
          );
          persistProfile({ ...prof, skills: nextSkills });
        }
      }
    },
    [persistStudio, submitDayDeliverable, persistProfile]
  );

  const saveAtsEvaluation = useCallback((result: AtsEvaluationResult) => {
    const existing = getAtsHistorySnapshot();
    const next = [result, ...existing].slice(0, 15);
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(ATS_HISTORY_KEY, serialized);
      cachedAtsRaw = serialized;
      cachedAts = next;
    } catch {
      cachedAts = next;
    }
    notifyListeners();
  }, []);

  const saveOptimizedVersion = useCallback(
    (version: OptimizedResumeVersion) => {
      const existing = getOptimizedVersionsSnapshot();
      const next = [
        version,
        ...existing.filter((v) => v.id !== version.id),
      ].slice(0, 15);
      try {
        const serialized = JSON.stringify(next);
        window.localStorage.setItem(OPTIMIZED_VERSIONS_KEY, serialized);
        cachedVersionsRaw = serialized;
        cachedVersions = next;
      } catch {
        cachedVersions = next;
      }
      notifyListeners();
    },
    []
  );

  const deleteOptimizedVersion = useCallback((versionId: string) => {
    const existing = getOptimizedVersionsSnapshot();
    const next = existing.filter((v) => v.id !== versionId);
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(OPTIMIZED_VERSIONS_KEY, serialized);
      cachedVersionsRaw = serialized;
      cachedVersions = next;
    } catch {
      cachedVersions = next;
    }
    notifyListeners();
  }, []);

  const setReadinessWeights = useCallback((weights: ReadinessWeights) => {
    try {
      const serialized = JSON.stringify(weights);
      window.localStorage.setItem(READINESS_WEIGHTS_KEY, serialized);
      cachedReadinessWeightsRaw = serialized;
      cachedReadinessWeights = weights;
    } catch {
      cachedReadinessWeights = weights;
    }
    notifyListeners();
  }, []);

  const saveReadinessSnapshot = useCallback(
    (report: InternshipReadinessReport) => {
      const categoryScores = {
        technical_skills:
          report.categories.find((c) => c.key === "technical_skills")?.score ??
          null,
        practical_experience:
          report.categories.find((c) => c.key === "practical_experience")
            ?.score ?? null,
        resume_quality:
          report.categories.find((c) => c.key === "resume_quality")?.score ??
          null,
        learning_progress:
          report.categories.find((c) => c.key === "learning_progress")
            ?.score ?? null,
        interview_preparation:
          report.categories.find((c) => c.key === "interview_preparation")
            ?.score ?? null,
        application_preparedness:
          report.categories.find((c) => c.key === "application_preparedness")
            ?.score ?? null,
      };

      const snapshot: ReadinessSnapshot = {
        id: `rd-${Date.now()}`,
        savedAt: new Date().toISOString(),
        careerId: report.careerId,
        careerTitle: report.careerTitle,
        overallScore: report.overallScore,
        assessedCategoriesCount: report.assessedCategoriesCount,
        categoryScores,
      };

      const existing = getReadinessHistorySnapshot();
      const next = [snapshot, ...existing].slice(0, 20);
      try {
        const serialized = JSON.stringify(next);
        window.localStorage.setItem(READINESS_HISTORY_KEY, serialized);
        cachedReadinessHistoryRaw = serialized;
        cachedReadinessHistory = next;
      } catch {
        cachedReadinessHistory = next;
      }
      notifyListeners();
    },
    []
  );

  const toggleReadinessAction = useCallback((actionId: string) => {
    const existing = getReadinessActionsSnapshot();
    const exists = existing.includes(actionId);
    const next = exists
      ? existing.filter((id) => id !== actionId)
      : [...existing, actionId];
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(READINESS_ACTIONS_KEY, serialized);
      cachedReadinessActionsRaw = serialized;
      cachedReadinessActions = next;
    } catch {
      cachedReadinessActions = next;
    }
    notifyListeners();
  }, []);

  const recordInterviewAttempt = useCallback(
    (attempt: InterviewPracticeAttempt) => {
      const existing = getInterviewHistorySnapshot();
      const next = [attempt, ...existing].slice(0, 30);
      try {
        const serialized = JSON.stringify(next);
        window.localStorage.setItem(INTERVIEW_HISTORY_KEY, serialized);
        cachedInterviewRaw = serialized;
        cachedInterview = next;
      } catch {
        cachedInterview = next;
      }
      notifyListeners();
    },
    []
  );

  const clearWorkspaceArtifacts = useCallback(() => {
    saveResumeReport(null);
    saveJobMatch(null);
    clearTargetCareer();
    saveRoadmap(null);
    persistStudio(EMPTY_STUDIO_STATE);
    setRecommendationWeights(DEFAULT_RECOMMENDATION_WEIGHTS);
    setReadinessWeights(DEFAULT_READINESS_WEIGHTS);
    try {
      window.localStorage.removeItem(ATS_HISTORY_KEY);
      window.localStorage.removeItem(OPTIMIZED_VERSIONS_KEY);
      window.localStorage.removeItem(READINESS_HISTORY_KEY);
      window.localStorage.removeItem(READINESS_ACTIONS_KEY);
      window.localStorage.removeItem(INTERVIEW_HISTORY_KEY);
    } catch {
      // Ignore storage failures
    }
    cachedAtsRaw = null;
    cachedAts = EMPTY_ATS_HISTORY;
    cachedVersionsRaw = null;
    cachedVersions = EMPTY_VERSIONS;
    cachedReadinessHistoryRaw = null;
    cachedReadinessHistory = EMPTY_READINESS_HISTORY;
    cachedReadinessActionsRaw = null;
    cachedReadinessActions = EMPTY_READINESS_ACTIONS;
    cachedInterviewRaw = null;
    cachedInterview = EMPTY_INTERVIEW_HISTORY;
  }, [
    saveResumeReport,
    saveJobMatch,
    clearTargetCareer,
    saveRoadmap,
    persistStudio,
    setRecommendationWeights,
    setReadinessWeights,
  ]);

  const applyDemoWorkspaceSeed = useCallback(() => {
    const seed = createDemoWorkspaceSeed();
    const setItem = (
      key: string,
      value: unknown,
      onCache: (raw: string) => void
    ) => {
      const serialized = JSON.stringify(value);
      try {
        window.localStorage.setItem(key, serialized);
      } catch {
        // Ignore storage failures
      }
      onCache(serialized);
    };

    setItem(PROFILE_STORAGE_KEY, seed.profile, (raw) => {
      cachedProfileRaw = raw;
      cachedProfile = seed.profile;
    });
    setItem(RESUME_REPORT_KEY, seed.resumeReport, (raw) => {
      cachedReportRaw = raw;
      cachedReport = seed.resumeReport;
    });
    setItem(TARGET_CAREER_KEY, seed.selectedTargetCareer, (raw) => {
      cachedTargetRaw = raw;
      cachedTarget = seed.selectedTargetCareer;
    });
    setItem(ROADMAP_KEY, seed.roadmap, (raw) => {
      cachedRoadmapRaw = raw;
      cachedRoadmap = seed.roadmap;
    });
    setItem(STUDIO_KEY, seed.learningStudio, (raw) => {
      cachedStudioRaw = raw;
      cachedStudio = seed.learningStudio;
    });
    setItem(ATS_HISTORY_KEY, seed.atsHistory, (raw) => {
      cachedAtsRaw = raw;
      cachedAts = seed.atsHistory;
    });
    setItem(OPTIMIZED_VERSIONS_KEY, seed.optimizedVersions, (raw) => {
      cachedVersionsRaw = raw;
      cachedVersions = seed.optimizedVersions;
    });
    setItem(INTERVIEW_HISTORY_KEY, seed.interviewHistory, (raw) => {
      cachedInterviewRaw = raw;
      cachedInterview = seed.interviewHistory;
    });
    setItem(READINESS_HISTORY_KEY, seed.readinessHistory, (raw) => {
      cachedReadinessHistoryRaw = raw;
      cachedReadinessHistory = seed.readinessHistory;
    });
    setItem(WEIGHTS_KEY, DEFAULT_RECOMMENDATION_WEIGHTS, (raw) => {
      cachedWeightsRaw = raw;
      cachedWeights = DEFAULT_RECOMMENDATION_WEIGHTS;
    });
    setItem(READINESS_WEIGHTS_KEY, DEFAULT_READINESS_WEIGHTS, (raw) => {
      cachedReadinessWeightsRaw = raw;
      cachedReadinessWeights = DEFAULT_READINESS_WEIGHTS;
    });

    try {
      window.localStorage.removeItem(JD_MATCH_KEY);
      window.localStorage.removeItem(HISTORY_KEY);
      window.localStorage.removeItem(READINESS_ACTIONS_KEY);
      window.localStorage.setItem(WORKSPACE_SEEDED_KEY, "demo-seeded-v1");
    } catch {
      // Ignore
    }
    cachedMatchRaw = null;
    cachedMatch = null;
    cachedHistoryRaw = null;
    cachedHistory = EMPTY_HISTORY;
    cachedReadinessActionsRaw = null;
    cachedReadinessActions = EMPTY_READINESS_ACTIONS;
    notifyListeners();
  }, []);

  useEffect(() => {
    try {
      const marker = window.localStorage.getItem(WORKSPACE_SEEDED_KEY);
      if (marker) return;

      const hasExistingData = ALL_WORKSPACE_KEYS.some(
        (key) => window.localStorage.getItem(key) !== null
      );
      if (hasExistingData) {
        // Preserve any existing student workspace without overwriting
        window.localStorage.setItem(WORKSPACE_SEEDED_KEY, "existing-preserved");
        return;
      }

      applyDemoWorkspaceSeed();
    } catch {
      // Ignore storage access errors
    }
  }, [applyDemoWorkspaceSeed]);

  const resetToDemo = useCallback(() => {
    applyDemoWorkspaceSeed();
  }, [applyDemoWorkspaceSeed]);

  const startFreshProfile = useCallback(() => {
    try {
      window.localStorage.setItem(WORKSPACE_SEEDED_KEY, "custom-blank");
    } catch {
      // Ignore
    }
    persistProfile({
      id: `student-${Date.now()}`,
      isDemo: false,
      fullName: "",
      email: "",
      university: "",
      degree: "B.Tech",
      branch: "",
      graduationYear: "2027",
      semester: "",
      location: "",
      headline: "",
      bio: "",
      careerPreference: "both",
      targetDomains: [],
      weeklyStudyHours: 12,
      linkedinUrl: "",
      githubUrl: "",
      portfolioUrl: "",
      resumeUploaded: false,
      skills: [],
      projects: [],
    });
    clearWorkspaceArtifacts();
  }, [persistProfile, clearWorkspaceArtifacts]);

  return (
    <StudentContext.Provider
      value={{
        profile,
        resumeReport,
        jobMatch,
        selectedTargetCareer,
        recommendationWeights,
        recommendationHistory,
        roadmap,
        learningStudio,
        atsHistory,
        optimizedVersions,
        readinessWeights,
        readinessHistory,
        completedReadinessActions,
        interviewHistory,
        isHydrated,
        updateProfile,
        setCareerPreference,
        toggleTargetDomain,
        saveResumeReport,
        saveJobMatch,
        applyResumeToProfile,
        selectTargetCareer,
        clearTargetCareer,
        setRecommendationWeights,
        saveRecommendationSnapshot,
        saveRoadmap,
        toggleRoadmapDayCompletion,
        submitDayDeliverable,
        submitDayAssessment,
        updateRoadmapSettings,
        toggleBookmarkResource,
        recordResourceViewed,
        setFlashcardStatus,
        recordStudioAssessmentAttempt,
        submitPracticalExercise,
        saveAtsEvaluation,
        saveOptimizedVersion,
        deleteOptimizedVersion,
        setReadinessWeights,
        saveReadinessSnapshot,
        toggleReadinessAction,
        recordInterviewAttempt,
        resetToDemo,
        startFreshProfile,
      }}
    >
      {children}
    </StudentContext.Provider>
  );
}

export function useStudent() {
  const ctx = useContext(StudentContext);
  if (!ctx) {
    throw new Error("useStudent must be used inside a StudentProvider");
  }
  return ctx;
}
