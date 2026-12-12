export type CareerPreference = "hardware" | "software" | "both";

export type ProficiencyLevel = 1 | 2 | 3 | 4;

export type SkillCategory = "hardware" | "software" | "core";

export type FieldSource = "extracted" | "inferred" | "edited";

export type CoreResumeSkillCategory =
  | "Programming Languages"
  | "Embedded Systems"
  | "Electronics and Hardware"
  | "VLSI and Semiconductor"
  | "PCB Design"
  | "Communication Protocols"
  | "Software Development"
  | "AI and Machine Learning"
  | "Cloud and DevOps"
  | "Tools and Technologies"
  | "Soft Skills";

export type ResumeSkillCategory = CoreResumeSkillCategory | (string & {});

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  /** 1 = Not Demonstrated, 2 = Basic Understanding, 3 = Working Proficiency, 4 = Strong Practical Proficiency */
  level: ProficiencyLevel;
  evidence?: string;
  source?: "manual" | "resume";
}

export interface ProjectItem {
  id: string;
  title: string;
  domain: "hardware" | "software" | "hybrid";
  summary: string;
  technologies: string[];
  source?: "manual" | "resume";
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  branch: string;
  graduationYear: string;
  gpaOrScore?: string;
  highlights?: string;
  source: FieldSource;
}

export interface ExperienceEntry {
  id: string;
  role: string;
  organization: string;
  type: "internship" | "work";
  duration: string;
  highlights: string[];
  source: FieldSource;
}

export interface StudentProfile {
  id: string;
  isDemo: boolean;
  fullName: string;
  email: string;
  phone?: string;
  university: string;
  degree: string;
  branch: string;
  graduationYear: string;
  semester: string;
  location: string;
  headline: string;
  bio: string;
  careerPreference: CareerPreference;
  targetDomains: string[];
  weeklyStudyHours: number;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  resumeUploaded: boolean;
  resumeFileName?: string;
  resumeUpdatedAt?: string;
  skills: SkillItem[];
  projects: ProjectItem[];
  educationHistory?: EducationEntry[];
  experiences?: ExperienceEntry[];
  certifications?: string[];
  achievements?: string[];
}

export interface AnalyzedSkill {
  id: string;
  name: string;
  category: ResumeSkillCategory;
  evidence: string;
  evidenceType: "demonstrated" | "self_reported";
  proficiencyLevel: ProficiencyLevel;
  confidence: number;
  source: FieldSource;
}

export interface ParsedProjectEntry {
  id: string;
  title: string;
  domain: "hardware" | "software" | "hybrid";
  summary: string;
  technologies: string[];
  source: FieldSource;
}

export interface ResumeAnalysisReport {
  id: string;
  analyzedAt: string;
  analysisEngine: "gemini-ai" | "deterministic-fallback";
  fallbackReason?: string;
  fileMeta: {
    fileName: string;
    fileType: "pdf" | "docx";
    fileSizeBytes: number;
    pageCount?: number;
    wordCount: number;
  };
  rawText: string;
  contact: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedinUrl: string;
    githubUrl: string;
    portfolioUrl: string;
    source: FieldSource;
  };
  summary: {
    overview: string;
    inferredTrack: CareerPreference;
    source: FieldSource;
  };
  education: EducationEntry[];
  experiences: ExperienceEntry[];
  projects: ParsedProjectEntry[];
  skills: AnalyzedSkill[];
  softSkills: string[];
  certifications: string[];
  achievements: string[];
  missingInformation: string[];
  recommendations: string[];
}

export interface RubricCriterion {
  criterion: string;
  weight: number;
  score: number;
  weightedContribution: number;
  notes: string;
}

export interface JobMatchResult {
  analyzedAt: string;
  analysisEngine: "gemini-ai" | "deterministic-fallback";
  fallbackReason?: string;
  jobTitle: string;
  companyName?: string;
  jobDescriptionText: string;
  overallMatchScore: number;
  disclaimer: string;
  rubricBreakdown: RubricCriterion[];
  requirements: {
    requiredSkills: string[];
    preferredSkills: string[];
    education: string[];
    experience: string[];
  };
  matchingRequirements: {
    requirement: string;
    category: string;
    evidence: string;
  }[];
  partiallyMatchingRequirements: {
    requirement: string;
    category: string;
    resumeContext: string;
    gapNote: string;
  }[];
  missingRequirements: {
    requirement: string;
    category: string;
    importance: "Required" | "Preferred";
  }[];
  relevantProjects: {
    projectTitle: string;
    relevanceReason: string;
  }[];
  recommendations: string[];
}

export interface CareerDomain {
  id: string;
  name: string;
  track: "hardware" | "software";
  description: string;
  sampleRoles: string[];
  coreTools: string[];
  demandLabel: "High Demand" | "Growing" | "Core Industry";
  baseMatchScore: number;
}

export interface SkillGapItem {
  id: string;
  skill: string;
  track: "hardware" | "software";
  targetRole: string;
  currentLevel: ProficiencyLevel;
  requiredLevel: ProficiencyLevel;
  priority: "High" | "Medium" | "Low";
  estimatedDays: number;
}

export interface RoadmapPhase {
  id: string;
  phaseNumber: number;
  dayRange: string;
  title: string;
  focus: string;
  progress: number;
  status: "completed" | "active" | "upcoming";
}

export interface LearningActivity {
  id: string;
  title: string;
  module: string;
  track: "hardware" | "software" | "general";
  durationLabel: string;
  timestamp: string;
  status: "Completed" | "In Progress";
}

export interface MilestoneItem {
  id: string;
  title: string;
  targetDay: number;
  category: string;
  dueDateLabel: string;
  completed: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  iconName:
    | "LayoutDashboard"
    | "UserCircle"
    | "FileSearch"
    | "Compass"
    | "Target"
    | "CalendarRange"
    | "BookOpen"
    | "ClipboardCheck"
    | "Wand2"
    | "Award"
    | "Settings";
  milestone: "M1" | "M2" | "M3" | "M4" | "M5" | "M6" | "M7" | "M8";
  live?: boolean;
  description: string;
}

export interface CompetencyRequirement {
  skill: string;
  aliases?: string[];
  requiredLevel: ProficiencyLevel;
  category: string;
  practicalDemoIdea: string;
}

export interface OccupationalProfile {
  id: string;
  title: string;
  alternativeTitles: string[];
  track: "hardware" | "software";
  category: string;
  description: string;
  responsibilities: string[];
  essentialCompetencies: CompetencyRequirement[];
  optionalCompetencies: string[];
  requiredTools: string[];
  educationalExpectations: string;
  entryLevelExpectations: string;
  relevantPracticalProjects: string[];
  referenceFrameworks: string[];
  taxonomyReferenceNote: string;
}

export interface RecommendationWeights {
  technicalSkills: number;
  projectEvidence: number;
  educationAlignment: number;
  careerInterests: number;
  certificationsAndExperience: number;
}

export interface SkillGapEvaluation {
  skill: string;
  category: string;
  requiredLevel: ProficiencyLevel;
  demonstratedLevel: ProficiencyLevel;
  evidenceText: string;
  isSelfReportedOnly: boolean;
  status: "matched" | "partial" | "missing";
  gapDelta: number;
  practicalRecommendation: string;
}

export interface CareerRecommendation {
  career: OccupationalProfile;
  matchScore: number;
  evidenceSufficiency: "sufficient" | "partial" | "insufficient";
  insufficientEvidenceReason?: string;
  scoreBreakdown: {
    technicalSkills: number;
    projectEvidence: number;
    educationAlignment: number;
    careerInterests: number;
    certificationsAndExperience: number;
  };
  matchingSkills: SkillGapEvaluation[];
  partiallyMatchingSkills: SkillGapEvaluation[];
  missingSkills: SkillGapEvaluation[];
  supportingEvidence: string[];
  reasonsForRecommendation: string[];
  recommendedNextActions: string[];
}

export interface SelectedTargetCareer {
  careerId: string;
  careerTitle: string;
  track: "hardware" | "software";
  selectedAt: string;
  matchScore: number;
  requiredCompetencies: CompetencyRequirement[];
  skillGaps: SkillGapEvaluation[];
}

export interface RecommendationHistorySnapshot {
  id: string;
  savedAt: string;
  preference: CareerPreference;
  topCareerTitle: string;
  topMatchScore: number;
  weights: RecommendationWeights;
  results: { careerId: string; title: string; matchScore: number }[];
}

export type RoadmapStageNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type LearningPreferenceStyle =
  | "hands_on_first"
  | "balanced"
  | "concept_first";

export type ResourceCareerCategory =
  | "Programming"
  | "Embedded Systems"
  | "Electronics"
  | "VLSI and Semiconductor"
  | "PCB Design"
  | "IoT"
  | "Software Development"
  | "AI and Machine Learning"
  | "Data Science"
  | "Cloud Computing"
  | "Cybersecurity";

export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export type ResourceType =
  | "Official Docs"
  | "Course"
  | "Tutorial"
  | "Interactive Practice"
  | "Reference";

export interface LearningResourceRef {
  id: string;
  name: string;
  title?: string;
  provider: string;
  topicCovered: string;
  description?: string;
  relatedSkill: string;
  careerCategory: ResourceCareerCategory;
  difficultyLevel: DifficultyLevel;
  url: string;
  isFree: boolean;
  resourceType: ResourceType;
  verificationStatus: "verified" | "needs_verification";
  tags: string[];
}

export interface RoadmapQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  competencyTag: string;
}

export interface RoadmapDayAssessment {
  id: string;
  title: string;
  questions: RoadmapQuizQuestion[];
  latestScore?: number;
  attempts: number;
  lastAttemptAt?: string;
}

export interface RoadmapDayActivity {
  dayNumber: number;
  stageNumber: RoadmapStageNumber;
  stageTitle: string;
  stageDayRange: string;
  topic: string;
  subtopic: string;
  learningObjective: string;
  whyItMatters: string;
  detailedExplanation: string;
  estimatedMinutes: number;
  targetedCompetency: string;
  isRevisionOrValidation: boolean;
  adaptiveNote?: string;
  resources: LearningResourceRef[];
  practicalExercise: {
    title: string;
    instructions: string;
    tier:
      | "foundational"
      | "intermediate"
      | "implementation"
      | "integrated"
      | "portfolio";
  };
  assessment: RoadmapDayAssessment;
  expectedDeliverable: {
    description: string;
    submittedNote?: string;
    submittedAt?: string;
  };
  status: "pending" | "in_progress" | "completed";
  completedAt?: string;
  actualMinutesSpent?: number;
}

export interface RoadmapRevisionEntry {
  id: string;
  timestamp: string;
  trigger: string;
  weakCompetency: string;
  affectedDays: number[];
  summary: string;
  impactExplanation: string;
}

export interface RoadmapSettings {
  dailyStudyMinutes: number;
  startDate: string;
  learningPreference: LearningPreferenceStyle;
}

export interface PersonalizedRoadmap {
  id: string;
  careerId: string;
  careerTitle: string;
  track: "hardware" | "software";
  generatedAt: string;
  generationEngine: "gemini-ai" | "deterministic-fallback";
  fallbackReason?: string;
  settings: RoadmapSettings;
  personalizationSummary: {
    prioritizedGaps: string[];
    validatedStrengths: string[];
    startingSkillCount: number;
  };
  days: RoadmapDayActivity[];
  revisionLog: RoadmapRevisionEntry[];
}

export type FlashcardOrigin =
  | "roadmap"
  | "career_competency"
  | "assessment"
  | "ai_generated"
  | "demo_sample";

export interface FlashcardItem {
  id: string;
  question: string;
  answer: string;
  explanation: string;
  topic: string;
  competency: string;
  difficulty: DifficultyLevel;
  origin: FlashcardOrigin;
}

export type StudioQuestionType =
  | "single_choice"
  | "multiple_select"
  | "true_false"
  | "short_answer";

export interface StudioAssessmentQuestion {
  id: string;
  type: StudioQuestionType;
  prompt: string;
  topic: string;
  difficulty: DifficultyLevel;
  options?: string[];
  correctIndices?: number[];
  correctBoolean?: boolean;
  expectedKeyPoints?: string[];
  evaluationCriteria?: string;
  explanation: string;
  origin: "demo_sample" | "ai_generated" | "roadmap_derived";
}

export type AssessmentUserAnswer =
  | { type: "single_choice"; selectedIndex: number | null }
  | { type: "multiple_select"; selectedIndices: number[] }
  | { type: "true_false"; selectedBoolean: boolean | null }
  | { type: "short_answer"; text: string };

export interface QuestionEvaluationResult {
  questionId: string;
  type: StudioQuestionType;
  earnedPoints: number;
  maxPoints: number;
  isCorrect: boolean;
  feedback: string;
  expectedDisplay: string;
  evaluationEngine?: "gemini-ai" | "deterministic-rubric";
}

export interface AssessmentAttemptRecord {
  id: string;
  topic: string;
  difficulty: DifficultyLevel;
  linkedRoadmapDay?: number;
  completedAt: string;
  scorePercent: number;
  earnedPoints: number;
  totalPoints: number;
  questionCount: number;
  results: QuestionEvaluationResult[];
  origin: "demo_sample" | "ai_generated" | "roadmap_derived";
}

export interface PracticalExerciseItem {
  id: string;
  title: string;
  track: "hardware" | "software";
  domainTag: string;
  problemStatement: string;
  learningObjective: string;
  difficulty: DifficultyLevel;
  requiredSkills: string[];
  instructions: string[];
  expectedDeliverable: string;
  evaluationCriteria: string[];
  linkedRoadmapDay?: number;
  origin: "demo_sample" | "ai_generated" | "roadmap_derived";
}

export interface ExerciseSubmission {
  exerciseId: string;
  exerciseTitle: string;
  track: "hardware" | "software";
  submissionText: string;
  artifactUrl?: string;
  submittedAt: string;
  linkedRoadmapDay?: number;
  rubricChecklistPassed: number;
  totalCriteria: number;
}

export interface LearningStudioState {
  bookmarkedResourceIds: string[];
  recentlyViewedResources: {
    resourceId: string;
    title: string;
    viewedAt: string;
  }[];
  flashcardStatuses: Record<string, "understood" | "revision">;
  assessmentHistory: AssessmentAttemptRecord[];
  exerciseSubmissions: Record<string, ExerciseSubmission>;
}

export type AtsDimensionKey =
  | "skill_keyword_alignment"
  | "experience_project_relevance"
  | "education_alignment"
  | "structure_formatting_readability";

export interface AtsCategoryScore {
  key: AtsDimensionKey;
  label: string;
  weight: number;
  score: number;
  weightedContribution: number;
  insights: string[];
}

export interface AtsEvaluationResult {
  id: string;
  evaluatedAt: string;
  resumeId: string;
  resumeFileName: string;
  jobTitle: string;
  jobDescriptionText: string;
  jdClarityNotice?: string;
  overallScore: number;
  disclaimer: string;
  categoryScores: AtsCategoryScore[];
  matchingKeywords: { keyword: string; evidence: string }[];
  missingKeywords: { keyword: string; importance: "Required" | "General" }[];
  partiallyMatchedSkills: { skill: string; context: string; gap: string }[];
  relevantProjectsAndExperience: { title: string; relevance: string }[];
  undemonstratedRequirements: string[];
  recommendations: string[];
}

export type OptimizerSectionType =
  | "professional_summary"
  | "technical_skills"
  | "project_description"
  | "experience_description"
  | "achievement_bullet"
  | "keyword_alignment"
  | "formatting_readability";

export interface OptimizerSuggestion {
  id: string;
  section: OptimizerSectionType;
  sectionLabel: string;
  targetItemTitle?: string;
  originalText: string;
  suggestedText: string;
  editedText?: string;
  supportingResumeEvidence: string;
  factualGuardrailNote: string;
  missingInfoPrompt?: string;
  status: "pending" | "accepted" | "rejected";
}

export interface OptimizedResumeVersion {
  id: string;
  versionName: string;
  savedAt: string;
  sourceResumeId: string;
  sourceResumeFileName: string;
  jobTitle: string;
  atsScoreSnapshot: number;
  suggestions: OptimizerSuggestion[];
  composedResume: {
    fullName: string;
    contactLine: string;
    summary: string;
    educationLines: string[];
    skillsLine: string;
    projectBlocks: { title: string; bullets: string[] }[];
    experienceBlocks: { header: string; bullets: string[] }[];
    certifications: string[];
    achievements: string[];
  };
}

export type ReadinessCategoryKey =
  | "technical_skills"
  | "practical_experience"
  | "resume_quality"
  | "learning_progress"
  | "interview_preparation"
  | "application_preparedness";

export interface ReadinessWeights {
  technical_skills: number;
  practical_experience: number;
  resume_quality: number;
  learning_progress: number;
  interview_preparation: number;
  application_preparedness: number;
}

export interface ReadinessCategoryReport {
  key: ReadinessCategoryKey;
  label: string;
  weight: number;
  assessmentStatus: "assessed" | "partial" | "not_assessed";
  score: number | null;
  summary: string;
  strengths: string[];
  gaps: string[];
  missingEvidence: string[];
}

export interface ReadinessActionItem {
  id: string;
  identifiedWeakness: string;
  whyItMatters: string;
  specificAction: string;
  relatedHref: string;
  relatedLabel: string;
  expectedDeliverable: string;
  priority: "High" | "Medium" | "Low";
}

export type InterviewQuestionCategory =
  | "technical_role"
  | "project_deep_dive"
  | "fundamental_concept"
  | "problem_solving"
  | "hr_behavioral";

export interface InterviewQuestionItem {
  id: string;
  category: InterviewQuestionCategory;
  categoryLabel: string;
  prompt: string;
  rubricCriteria: string[];
  expectedKeyConcepts: string[];
  contextSource: string;
}

export interface InterviewPracticeAttempt {
  id: string;
  questionId: string;
  category: InterviewQuestionCategory;
  prompt: string;
  careerTitle: string;
  studentAnswer: string;
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  evaluationEngine: "gemini-ai" | "deterministic-rubric";
  completedAt: string;
}

export interface InternshipReadinessReport {
  evaluatedAt: string;
  careerId: string;
  careerTitle: string;
  track: "hardware" | "software";
  overallScore: number | null;
  assessedCategoriesCount: number;
  totalCategoriesCount: number;
  assessedWeightCoverage: number;
  disclaimer: string;
  calculationExplanation: string;
  categories: ReadinessCategoryReport[];
  demonstratedStrengths: string[];
  weakAreas: string[];
  missingEvidence: string[];
  improvementPlan: ReadinessActionItem[];
  applicationChecklist: { label: string; completed: boolean }[];
}

export interface ReadinessSnapshot {
  id: string;
  savedAt: string;
  careerId: string;
  careerTitle: string;
  overallScore: number | null;
  assessedCategoriesCount: number;
  categoryScores: Record<ReadinessCategoryKey, number | null>;
}
