import type { NavItem } from "@/types";

export const NAVIGATION_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/",
    iconName: "LayoutDashboard",
    milestone: "M1",
    live: true,
    description:
      "Unified career intelligence overview, skill readiness, and 60-day roadmap progress.",
  },
  {
    id: "profile",
    label: "My Profile",
    href: "/profile",
    iconName: "UserCircle",
    milestone: "M1",
    live: true,
    description:
      "Academic background, technical skills, projects, and Hardware/Software career preference.",
  },
  {
    id: "resume-intelligence",
    label: "Resume Intelligence",
    href: "/resume-intelligence",
    iconName: "FileSearch",
    milestone: "M2",
    live: true,
    description:
      "Upload PDF/DOCX resumes for evidence-based skill intelligence and job-description matching.",
  },
  {
    id: "career-explorer",
    label: "Career Explorer",
    href: "/career-explorer",
    iconName: "Compass",
    milestone: "M3",
    live: true,
    description:
      "Explore 18 hardware and software roles with transparent profile-based recommendations and comparison.",
  },
  {
    id: "skill-gap-analysis",
    label: "Skill Gap Analysis",
    href: "/skill-gap-analysis",
    iconName: "Target",
    milestone: "M3",
    live: true,
    description:
      "4-tier evidence-based comparison between current skills and target career competencies.",
  },
  {
    id: "roadmap",
    label: "60-Day Learning Roadmap",
    href: "/roadmap",
    iconName: "CalendarRange",
    milestone: "M4",
    live: true,
    description:
      "Adaptive 6-stage, 60-day personalized learning plan calibrated to your career gaps and daily pace.",
  },
  {
    id: "resources",
    label: "Learning Resources",
    href: "/resources",
    iconName: "BookOpen",
    milestone: "M5",
    live: true,
    description:
      "Searchable free resource library, flashcards, practical exercises, and Learning Studio.",
  },
  {
    id: "assessments",
    label: "Assessments",
    href: "/assessments",
    iconName: "ClipboardCheck",
    milestone: "M5",
    live: true,
    description:
      "Multi-format knowledge assessments, short-answer evaluation, and competency history.",
  },
  {
    id: "resume-optimizer",
    label: "Resume Optimizer",
    href: "/resume-optimizer",
    iconName: "Wand2",
    milestone: "M6",
    live: true,
    description:
      "Heuristic ATS compatibility evaluation and strictly grounded resume optimization with DOCX export.",
  },
  {
    id: "readiness",
    label: "Internship Readiness",
    href: "/readiness",
    iconName: "Award",
    milestone: "M7",
    live: true,
    description:
      "6-dimension internship readiness evaluation, interactive interview prep, and action plan.",
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    iconName: "Settings",
    milestone: "M8",
    live: true,
    description:
      "Career preferences, AI & integration diagnostics, JSON backup export, and workspace reset controls.",
  },
];
