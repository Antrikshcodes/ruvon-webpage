"use client";

import { type PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";

type Project = { title: string; type: string; url: string; description: string };

const previewCopy = [
  { eyebrow: "Software × real world", headline: "ANT\nRIKSH", detail: "Building useful things at the edge of AI, code & robotics." },
  { eyebrow: "Autonomous warehouse intelligence", headline: "THE FUTURE\nMOVES TOGETHER.", detail: "One shared intelligence. Every move in sync." },
  { eyebrow: "Autonomous risk intelligence", headline: "Trust, but\nverify.", detail: "Evidence-led supplier intelligence." },
  { eyebrow: "Developer spotlight", headline: "Saureet\nChakrabarti", detail: "CS & AI developer · Building systems that turn ideas into reality." },
];

function securePreviewUrl(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const copy = previewCopy[index] ?? { eyebrow: project.type, headline: project.title, detail: project.description };
  const previewUrl = securePreviewUrl(project.url);

  function tiltCard(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty("--project-tilt-x", `${x * 5}deg`);
    event.currentTarget.style.setProperty("--project-tilt-y", `${y * -5}deg`);
    event.currentTarget.style.setProperty("--project-light-x", `${(x + 0.5) * 100}%`);
    event.currentTarget.style.setProperty("--project-light-y", `${(y + 0.5) * 100}%`);
  }

  function resetTilt(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.setProperty("--project-tilt-x", "0deg");
    event.currentTarget.style.setProperty("--project-tilt-y", "0deg");
  }

  return (
    <article
      className={`project-card project-${index + 1}`}
      onPointerMove={tiltCard}
      onPointerLeave={resetTilt}
    >
      <div className={`project-visual project-visual-${index + 1}`}>
        <div className="project-poster" aria-hidden={Boolean(previewUrl)}>
          <span className="project-poster-orbit" />
          <span className="project-poster-label">{copy.eyebrow}</span>
          <strong>{copy.headline.split("\n").map((line) => <span key={line}>{line}</span>)}</strong>
          <span className="project-poster-detail">{copy.detail}</span>
          {index === 1 && <span className="preview-robot" aria-hidden="true"><i /><b /><em /></span>}
          {index === 2 && <span className="preview-orb" aria-hidden="true" />}
          {index === 3 && <span className="preview-terminal" aria-hidden="true"><i /><i /><i /></span>}
        </div>
        {previewUrl && (
          <iframe
            className="project-live-frame"
            src={previewUrl}
            title={`${project.title} live hero preview`}
            loading="lazy"
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock"
            allow="autoplay; fullscreen; xr-spatial-tracking"
            aria-hidden="true"
            tabIndex={-1}
          />
        )}
        <span className="project-preview-badge" aria-hidden="true">{previewUrl ? "LIVE PREVIEW" : "PROJECT PREVIEW"}</span>
        <span className="project-number">0{index + 1}</span>
      </div>
      <div className="project-meta">
        <div><span className="eyebrow">{project.type}</span><h3>{project.title}</h3></div>
        <a className="project-open-link" href={project.url} target="_blank" rel="noreferrer" aria-label={`Open ${project.title} in a new tab`}><ArrowUpRight size={18}/></a>
      </div>
      <p>{project.description}</p>
    </article>
  );
}
