"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Award,
  Briefcase,
  ChevronDown,
  ChevronUp,
  FolderGit2,
  GraduationCap,
  Plus,
  Trash2,
  User,
} from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import type {
  EducationEntry,
  ExperienceEntry,
  FieldSource,
  ParsedProjectEntry,
  ResumeAnalysisReport,
} from "@/types";

interface ExtractedInfoStepProps {
  report: ResumeAnalysisReport;
  onUpdateReport: (updated: ResumeAnalysisReport) => void;
  onNext: () => void;
}

function SourceBadge({ source }: { source: FieldSource }) {
  if (source === "extracted") {
    return <Badge variant="default">Extracted</Badge>;
  }
  if (source === "inferred") {
    return <Badge variant="warning">Inferred</Badge>;
  }
  return <Badge variant="success">Edited</Badge>;
}

export function ExtractedInfoStep({
  report,
  onUpdateReport,
  onNext,
}: ExtractedInfoStepProps) {
  const [showRawText, setShowRawText] = useState(false);

  const updateContact = (
    field: keyof ResumeAnalysisReport["contact"],
    value: string
  ) => {
    onUpdateReport({
      ...report,
      contact: {
        ...report.contact,
        [field]: value,
        source: "edited",
      },
    });
  };

  const updateEducation = (
    id: string,
    updates: Partial<EducationEntry>
  ) => {
    onUpdateReport({
      ...report,
      education: report.education.map((edu) =>
        edu.id === id ? { ...edu, ...updates, source: "edited" } : edu
      ),
    });
  };

  const addEducation = () => {
    const next: EducationEntry = {
      id: `edu-${Date.now()}`,
      institution: "",
      degree: "",
      branch: "",
      graduationYear: "",
      source: "edited",
    };
    onUpdateReport({
      ...report,
      education: [...report.education, next],
    });
  };

  const removeEducation = (id: string) => {
    onUpdateReport({
      ...report,
      education: report.education.filter((e) => e.id !== id),
    });
  };

  const updateExperience = (
    id: string,
    updates: Partial<ExperienceEntry>
  ) => {
    onUpdateReport({
      ...report,
      experiences: report.experiences.map((exp) =>
        exp.id === id ? { ...exp, ...updates, source: "edited" } : exp
      ),
    });
  };

  const addExperience = () => {
    const next: ExperienceEntry = {
      id: `exp-${Date.now()}`,
      role: "",
      organization: "",
      type: "internship",
      duration: "",
      highlights: [],
      source: "edited",
    };
    onUpdateReport({
      ...report,
      experiences: [...report.experiences, next],
    });
  };

  const removeExperience = (id: string) => {
    onUpdateReport({
      ...report,
      experiences: report.experiences.filter((e) => e.id !== id),
    });
  };

  const updateProject = (
    id: string,
    updates: Partial<ParsedProjectEntry>
  ) => {
    onUpdateReport({
      ...report,
      projects: report.projects.map((p) =>
        p.id === id ? { ...p, ...updates, source: "edited" } : p
      ),
    });
  };

  const removeProject = (id: string) => {
    onUpdateReport({
      ...report,
      projects: report.projects.filter((p) => p.id !== id),
    });
  };

  return (
    <div className="space-y-5">
      {/* Header & Raw Text Preservation Toggle */}
      <Card className="border-[#D4E3FF] bg-gradient-to-r from-white via-[#F8FBFF] to-[#EEF4FF]">
        <CardContent className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">Step 2: Extracted Information</Badge>
              <Badge variant="outline">
                Engine:{" "}
                {report.analysisEngine === "gemini-ai"
                  ? "Gemini AI"
                  : "Deterministic Parser"}
              </Badge>
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-[#526484]">
              Review and correct any extracted fields below. Original document
              text is preserved verbatim and never overwritten.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowRawText((v) => !v)}
            >
              {showRawText ? (
                <>
                  Hide Original Text <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  View Original Text <ChevronDown className="h-4 w-4" />
                </>
              )}
            </Button>
            <Button type="button" size="sm" onClick={onNext}>
              Analyse Skills
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {report.fallbackReason && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>{report.fallbackReason}</span>
        </div>
      )}

      {showRawText && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">
              Preserved Original Resume Text ({report.fileMeta.fileName} •{" "}
              {report.fileMeta.wordCount} words)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-72 overflow-y-auto rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-4 font-mono text-xs leading-relaxed text-[#081B3A] whitespace-pre-wrap">
              {report.rawText}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Contact Information */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-base">
                Identity &amp; Contact Information
              </CardTitle>
            </div>
            <SourceBadge source={report.contact.source} />
          </div>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#526484]">
              Full Name
            </label>
            <Input
              value={report.contact.fullName}
              placeholder="Not detected"
              onChange={(e) => updateContact("fullName", e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#526484]">
              Email
            </label>
            <Input
              value={report.contact.email}
              placeholder="Not detected"
              onChange={(e) => updateContact("email", e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#526484]">
              Phone
            </label>
            <Input
              value={report.contact.phone}
              placeholder="Not detected"
              onChange={(e) => updateContact("phone", e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#526484]">
              Location
            </label>
            <Input
              value={report.contact.location}
              placeholder="Not detected"
              onChange={(e) => updateContact("location", e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#526484]">
              GitHub URL
            </label>
            <Input
              value={report.contact.githubUrl}
              placeholder="Not detected"
              onChange={(e) => updateContact("githubUrl", e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#526484]">
              LinkedIn URL
            </label>
            <Input
              value={report.contact.linkedinUrl}
              placeholder="Not detected"
              onChange={(e) => updateContact("linkedinUrl", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Education */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-[#1463FF]" />
              <div>
                <CardTitle className="text-base">Education</CardTitle>
                <CardDescription>
                  Extracted academic degrees and institutions
                </CardDescription>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addEducation}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Entry
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {report.education.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#DCE6F7] p-4 text-xs text-[#526484]">
              No education entries were found in the resume. Click &quot;Add
              Entry&quot; if you wish to supply your academic details.
            </p>
          ) : (
            report.education.map((edu) => (
              <div
                key={edu.id}
                className="grid gap-3 rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5 sm:grid-cols-12"
              >
                <div className="sm:col-span-4">
                  <Input
                    value={edu.institution}
                    placeholder="Institution"
                    onChange={(e) =>
                      updateEducation(edu.id, { institution: e.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-3">
                  <Input
                    value={edu.degree}
                    placeholder="Degree"
                    onChange={(e) =>
                      updateEducation(edu.id, { degree: e.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-3">
                  <Input
                    value={edu.branch}
                    placeholder="Branch / Major"
                    onChange={(e) =>
                      updateEducation(edu.id, { branch: e.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-1">
                  <Input
                    value={edu.graduationYear}
                    placeholder="Year"
                    onChange={(e) =>
                      updateEducation(edu.id, {
                        graduationYear: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="sm:col-span-1 flex items-center justify-end gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeEducation(edu.id)}
                    className="h-9 w-9 text-[#526484] hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Experience & Internships */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-[#1463FF]" />
              <div>
                <CardTitle className="text-base">
                  Work Experience &amp; Internships
                </CardTitle>
                <CardDescription>
                  Extracted internships and employment history
                </CardDescription>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addExperience}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Entry
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {report.experiences.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#DCE6F7] p-4 text-xs text-[#526484]">
              No work experience or internships were detected in this resume.
            </p>
          ) : (
            report.experiences.map((exp) => (
              <div
                key={exp.id}
                className="space-y-2.5 rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5"
              >
                <div className="grid gap-2.5 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <Input
                      value={exp.role}
                      placeholder="Role / Title"
                      onChange={(e) =>
                        updateExperience(exp.id, { role: e.target.value })
                      }
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Input
                      value={exp.organization}
                      placeholder="Organization"
                      onChange={(e) =>
                        updateExperience(exp.id, {
                          organization: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <select
                      value={exp.type}
                      onChange={(e) =>
                        updateExperience(exp.id, {
                          type: e.target.value as ExperienceEntry["type"],
                        })
                      }
                      className="flex h-10 w-full rounded-xl border border-[#DCE6F7] bg-white px-3 text-sm text-[#081B3A]"
                    >
                      <option value="internship">Internship</option>
                      <option value="work">Work</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <Input
                      value={exp.duration}
                      placeholder="Duration"
                      onChange={(e) =>
                        updateExperience(exp.id, { duration: e.target.value })
                      }
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeExperience(exp.id)}
                      className="h-9 w-9 text-[#526484] hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Textarea
                  value={exp.highlights.join("\n")}
                  placeholder="Key responsibilities & outcomes (one per line)"
                  className="min-h-[70px] text-xs"
                  onChange={(e) =>
                    updateExperience(exp.id, {
                      highlights: e.target.value
                        .split("\n")
                        .map((l) => l.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Projects & Credentials */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-base">
                Extracted Projects ({report.projects.length})
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.projects.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DCE6F7] p-4 text-xs text-[#526484]">
                No Projects section was found in this resume.
              </p>
            ) : (
              report.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="space-y-2 rounded-xl border border-[#DCE6F7] bg-[#FAFCFF] p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <Input
                      value={proj.title}
                      onChange={(e) =>
                        updateProject(proj.id, { title: e.target.value })
                      }
                      className="font-semibold"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeProject(proj.id)}
                      className="h-9 w-9 shrink-0 text-[#526484] hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <Textarea
                    value={proj.summary}
                    onChange={(e) =>
                      updateProject(proj.id, { summary: e.target.value })
                    }
                    className="min-h-[64px] text-xs"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {proj.technologies.map((tech) => (
                      <Badge key={tech} variant="default" className="text-[11px]">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[#1463FF]" />
              <CardTitle className="text-base">
                Certifications &amp; Achievements
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#526484]">
                Certifications (one per line)
              </label>
              <Textarea
                value={report.certifications.join("\n")}
                placeholder="No certifications detected"
                className="min-h-[90px] text-xs"
                onChange={(e) =>
                  onUpdateReport({
                    ...report,
                    certifications: e.target.value
                      .split("\n")
                      .map((l) => l.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#526484]">
                Achievements &amp; Awards (one per line)
              </label>
              <Textarea
                value={report.achievements.join("\n")}
                placeholder="No achievements detected"
                className="min-h-[90px] text-xs"
                onChange={(e) =>
                  onUpdateReport({
                    ...report,
                    achievements: e.target.value
                      .split("\n")
                      .map((l) => l.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button type="button" onClick={onNext}>
          Proceed to Step 3: Skill Intelligence
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
