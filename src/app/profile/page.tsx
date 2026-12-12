"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  FolderGit2,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import {
  calculateProfileCompletion,
  getCareerPreferenceLabel,
} from "@/lib/career-logic";
import { CareerPreferenceSelector } from "@/components/profile/CareerPreferenceSelector";
import { SkillsManagerCard } from "@/components/profile/SkillsManagerCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import type { ProjectItem, StudentProfile } from "@/types";

function ProfileDetailsForm({
  profile,
  onSave,
}: {
  profile: StudentProfile;
  onSave: (updates: Partial<StudentProfile>) => void;
}) {
  const [formState, setFormState] = useState({
    fullName: profile.fullName,
    email: profile.email,
    university: profile.university,
    degree: profile.degree,
    branch: profile.branch,
    semester: profile.semester,
    graduationYear: profile.graduationYear,
    location: profile.location,
    weeklyStudyHours: profile.weeklyStudyHours,
    headline: profile.headline,
    bio: profile.bio,
    githubUrl: profile.githubUrl,
    linkedinUrl: profile.linkedinUrl,
    portfolioUrl: profile.portfolioUrl,
  });

  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formState,
      weeklyStudyHours: Number(formState.weeklyStudyHours) || 10,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Academic & Contact Profile</CardTitle>
            <CardDescription>
              Manage your university background, availability, and portfolio
              links.
            </CardDescription>
          </div>
          {savedNotice && (
            <Badge variant="success">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Profile changes saved
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSaveDetails} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
                Full Name
              </label>
              <Input
                value={formState.fullName}
                onChange={(e) =>
                  setFormState({ ...formState, fullName: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
                Email Address
              </label>
              <Input
                type="email"
                value={formState.email}
                onChange={(e) =>
                  setFormState({ ...formState, email: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
                Location
              </label>
              <Input
                value={formState.location}
                onChange={(e) =>
                  setFormState({ ...formState, location: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
                University / Institution
              </label>
              <Input
                value={formState.university}
                onChange={(e) =>
                  setFormState({ ...formState, university: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
                Degree & Branch
              </label>
              <div className="grid grid-cols-3 gap-2">
                <Input
                  value={formState.degree}
                  onChange={(e) =>
                    setFormState({ ...formState, degree: e.target.value })
                  }
                  placeholder="B.Tech"
                />
                <Input
                  className="col-span-2"
                  value={formState.branch}
                  onChange={(e) =>
                    setFormState({ ...formState, branch: e.target.value })
                  }
                  placeholder="Branch"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
                  Semester
                </label>
                <Input
                  value={formState.semester}
                  onChange={(e) =>
                    setFormState({ ...formState, semester: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
                  Grad Year
                </label>
                <Input
                  value={formState.graduationYear}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      graduationYear: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
                  Hrs / Wk
                </label>
                <Input
                  type="number"
                  min={1}
                  max={60}
                  value={formState.weeklyStudyHours}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      weeklyStudyHours: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
                Professional Headline
              </label>
              <Input
                value={formState.headline}
                onChange={(e) =>
                  setFormState({ ...formState, headline: e.target.value })
                }
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
                  GitHub URL
                </label>
                <Input
                  value={formState.githubUrl}
                  onChange={(e) =>
                    setFormState({ ...formState, githubUrl: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
                  LinkedIn URL
                </label>
                <Input
                  value={formState.linkedinUrl}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      linkedinUrl: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#081B3A]">
              Career Summary / Bio
            </label>
            <Textarea
              value={formState.bio}
              onChange={(e) =>
                setFormState({ ...formState, bio: e.target.value })
              }
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit">
              <Save className="h-4 w-4" />
              Save Profile Details
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default function ProfilePage() {
  const { profile, updateProfile, resetToDemo } = useStudent();
  const completion = calculateProfileCompletion(profile);
  const [formKey, setFormKey] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetBanner, setResetBanner] = useState(false);

  const [newProjectTitle, setNewProjectTitle] = useState("");
  const [newProjectDomain, setNewProjectDomain] =
    useState<ProjectItem["domain"]>("hybrid");
  const [newProjectSummary, setNewProjectSummary] = useState("");
  const [newProjectTech, setNewProjectTech] = useState("");

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectTitle.trim()) return;
    const project: ProjectItem = {
      id: `prj-${Date.now()}`,
      title: newProjectTitle.trim(),
      domain: newProjectDomain,
      summary: newProjectSummary.trim() || "Engineering project.",
      technologies: newProjectTech
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };
    updateProfile({
      projects: [project, ...profile.projects],
    });
    setNewProjectTitle("");
    setNewProjectSummary("");
    setNewProjectTech("");
  };

  const handleRemoveProject = (id: string) => {
    updateProfile({
      projects: profile.projects.filter((p) => p.id !== id),
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Demo & Profile Status Bar */}
      <Card className="border-[#D4E3FF] bg-gradient-to-r from-white via-[#F8FBFF] to-[#EEF4FF]">
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={profile.isDemo ? "default" : "success"}>
                  <Sparkles className="h-3 w-3" />
                  {profile.isDemo
                    ? "Fictional Demo Profile"
                    : "Resume-Synced Profile"}
                </Badge>
                <Badge variant="outline">
                  {getCareerPreferenceLabel(profile.careerPreference)}
                </Badge>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#081B3A]">
                {profile.fullName}
              </h2>
              <p className="text-sm text-[#526484]">
                Changes are persisted locally in your browser and reflected
                immediately across the Dashboard.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="min-w-[200px] rounded-xl border border-[#DCE6F7] bg-white px-4 py-2.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#526484]">Completion</span>
                  <span className="text-[#1463FF] font-bold">
                    {completion.percentage}%
                  </span>
                </div>
                <Progress value={completion.percentage} className="mt-1.5 h-2" />
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setConfirmReset((prev) => !prev);
                    setResetBanner(false);
                  }}
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Demo Workspace
                </Button>
                <Link href="/">
                  <Button variant="secondary">
                    <ArrowLeft className="h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {confirmReset && (
            <div className="mt-4 flex flex-col gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
              <span className="font-medium text-amber-950">
                Confirm resetting to the original fictional Demo Workspace? Any
                custom edits, uploaded resume data, and history in this browser
                will be replaced.
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    resetToDemo();
                    setFormKey((k) => k + 1);
                    setConfirmReset(false);
                    setResetBanner(true);
                  }}
                >
                  Confirm Reset
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {resetBanner && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Original fictional Demo Workspace restored locally in this browser.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Career Preference & Domain Selection */}
      <CareerPreferenceSelector />

      {/* Student Academic & Personal Information */}
      <ProfileDetailsForm
        key={`${formKey}-${profile.id}-${profile.isDemo}`}
        profile={profile}
        onSave={updateProfile}
      />

      {/* Skills Manager */}
      <SkillsManagerCard />

      {/* Projects Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Engineering Projects</CardTitle>
              <CardDescription>
                Hands-on projects that demonstrate practical proficiency
              </CardDescription>
            </div>
            <FolderGit2 className="h-5 w-5 text-[#1463FF]" />
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <form
            onSubmit={handleAddProject}
            className="grid gap-3 rounded-2xl border border-[#DCE6F7] bg-[#F8FBFF] p-4 sm:grid-cols-12"
          >
            <div className="sm:col-span-5">
              <Input
                placeholder="Project title (e.g., RISC-V Pipelined Core)"
                value={newProjectTitle}
                onChange={(e) => setNewProjectTitle(e.target.value)}
              />
            </div>
            <div className="sm:col-span-3">
              <select
                value={newProjectDomain}
                onChange={(e) =>
                  setNewProjectDomain(e.target.value as ProjectItem["domain"])
                }
                className="flex h-10 w-full rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm text-[#081B3A]"
              >
                <option value="hardware">Hardware</option>
                <option value="software">Software</option>
                <option value="hybrid">Hybrid (HW + SW)</option>
              </select>
            </div>
            <div className="sm:col-span-4">
              <Input
                placeholder="Technologies (comma-separated)"
                value={newProjectTech}
                onChange={(e) => setNewProjectTech(e.target.value)}
              />
            </div>
            <div className="sm:col-span-9">
              <Input
                placeholder="Brief engineering summary & measurable outcome"
                value={newProjectSummary}
                onChange={(e) => setNewProjectSummary(e.target.value)}
              />
            </div>
            <div className="sm:col-span-3">
              <Button type="submit" variant="secondary" className="w-full">
                <Plus className="h-4 w-4" />
                Add Project
              </Button>
            </div>
          </form>

          <div className="grid gap-4 md:grid-cols-2">
            {profile.projects.map((project) => (
              <div
                key={project.id}
                className="flex flex-col justify-between rounded-2xl border border-[#DCE6F7] bg-white p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-[#081B3A]">
                        {project.title}
                      </h4>
                      <Badge
                        variant="outline"
                        className="mt-1 capitalize text-[10px]"
                      >
                        {project.domain}
                      </Badge>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveProject(project.id)}
                      aria-label={`Delete ${project.title}`}
                      className="h-8 w-8 text-[#526484] hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#526484]">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-medium text-[#1463FF]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {(profile.experiences?.length ||
        profile.certifications?.length ||
        profile.achievements?.length) ? (
        <Card>
          <CardHeader>
            <CardTitle>Experience &amp; Credentials (From Resume)</CardTitle>
            <CardDescription>
              Internships, work experience, certifications, and achievements
              approved from Resume Intelligence
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {profile.experiences && profile.experiences.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#526484]">
                  Work Experience &amp; Internships
                </h4>
                {profile.experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3 text-xs"
                  >
                    <p className="font-bold text-[#081B3A]">
                      {exp.role}{" "}
                      {exp.organization ? `— ${exp.organization}` : ""}
                    </p>
                    <p className="text-[#526484] mt-0.5">
                      {exp.type === "internship" ? "Internship" : "Work"} •{" "}
                      {exp.duration || "Duration not listed"}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-3">
              {profile.certifications && profile.certifications.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#526484] mb-1.5">
                    Certifications
                  </h4>
                  <ul className="space-y-1 text-xs text-[#081B3A]">
                    {profile.certifications.map((cert, i) => (
                      <li key={i}>• {cert}</li>
                    ))}
                  </ul>
                </div>
              )}

              {profile.achievements && profile.achievements.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#526484] mb-1.5">
                    Achievements
                  </h4>
                  <ul className="space-y-1 text-xs text-[#081B3A]">
                    {profile.achievements.map((ach, i) => (
                      <li key={i}>• {ach}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
