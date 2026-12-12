import {
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import type { OptimizedResumeVersion } from "@/types";

function sectionHeading(title: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 220, after: 80 },
    border: {
      bottom: {
        color: "1463FF",
        space: 4,
        style: BorderStyle.SINGLE,
        size: 6,
      },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        color: "081B3A",
        size: 22,
      }),
    ],
  });
}

export function buildOptimizedResumeDocx(
  composed: OptimizedResumeVersion["composedResume"]
): Document {
  const children: Paragraph[] = [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: composed.fullName,
          bold: true,
          color: "081B3A",
          size: 32,
        }),
      ],
    }),
  ];

  if (composed.contactLine) {
    children.push(
      new Paragraph({
        spacing: { after: 160 },
        children: [
          new TextRun({
            text: composed.contactLine,
            color: "526484",
            size: 18,
          }),
        ],
      })
    );
  }

  if (composed.summary) {
    children.push(sectionHeading("Professional Summary"));
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ text: composed.summary, size: 20 })],
      })
    );
  }

  if (composed.educationLines.length > 0) {
    children.push(sectionHeading("Education"));
    for (const line of composed.educationLines) {
      children.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [new TextRun({ text: line, size: 20 })],
        })
      );
    }
  }

  if (composed.skillsLine) {
    children.push(sectionHeading("Technical Skills"));
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ text: composed.skillsLine, size: 20 })],
      })
    );
  }

  if (composed.experienceBlocks.length > 0) {
    children.push(sectionHeading("Experience"));
    for (const exp of composed.experienceBlocks) {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({ text: exp.header, bold: true, size: 20 }),
          ],
        })
      );
      for (const bullet of exp.bullets) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 40 },
            children: [new TextRun({ text: bullet, size: 20 })],
          })
        );
      }
    }
  }

  if (composed.projectBlocks.length > 0) {
    children.push(sectionHeading("Projects"));
    for (const proj of composed.projectBlocks) {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({ text: proj.title, bold: true, size: 20 }),
          ],
        })
      );
      for (const bullet of proj.bullets) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 40 },
            children: [new TextRun({ text: bullet, size: 20 })],
          })
        );
      }
    }
  }

  if (composed.certifications.length > 0) {
    children.push(sectionHeading("Certifications"));
    for (const cert of composed.certifications) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 40 },
          children: [new TextRun({ text: cert, size: 20 })],
        })
      );
    }
  }

  if (composed.achievements.length > 0) {
    children.push(sectionHeading("Achievements"));
    for (const ach of composed.achievements) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 40 },
          children: [new TextRun({ text: ach, size: 20 })],
        })
      );
    }
  }

  return new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720,
              right: 720,
              bottom: 720,
              left: 720,
            },
          },
        },
        children,
      },
    ],
  });
}

export async function exportOptimizedResumeToDocxBlob(
  composed: OptimizedResumeVersion["composedResume"]
): Promise<Blob> {
  const doc = buildOptimizedResumeDocx(composed);
  return Packer.toBlob(doc);
}

export async function exportOptimizedResumeToDocxBuffer(
  composed: OptimizedResumeVersion["composedResume"]
): Promise<Buffer> {
  const doc = buildOptimizedResumeDocx(composed);
  return Packer.toBuffer(doc);
}
