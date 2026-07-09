"use client";

import { useState } from "react";
import { FileText, Download } from "lucide-react";
import { renderPdf } from "@/lib/api";
import StatusBadge, { Status } from "./StatusBadge";

const PLACEHOLDER = `\\documentclass{article}
\\usepackage{amsmath}
\\title{Working Title}
\\author{Your Name}
\\begin{document}
\\maketitle

\\section{Introduction}
...

\\end{document}`;

export default function PaperGeneratorPanel() {
  const [latex, setLatex] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  async function run() {
    if (!latex.trim()) return;
    setStatus("loading");
    setErrorMsg("");
    setPdfUrl(null);
    try {
      const res = await renderPdf(latex);
      setPdfUrl(res.pdfUrl);
      setStatus("success");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Rendering failed");
      setStatus("error");
    }
  }

  return (
    <section className="flex flex-col gap-5">
      <div>
        <h2 className="font-serif text-lg font-semibold text-ink sm:text-xl">
          Write &amp; Render
        </h2>
        <p className="mt-1 text-sm text-inkSoft">
          Compiles LaTeX to PDF with Tectonic — wraps{" "}
          <code className="font-mono text-xs">render_latex_to_pdf()</code>.
        </p>
      </div>

      <div className="rounded-md border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-4 py-2">
          <span className="font-mono text-[11px] uppercase tracking-wide text-inkSoft">
            paper.tex
          </span>
          <FileText size={14} strokeWidth={1.75} className="text-inkSoft" />
        </div>
        <textarea
          value={latex}
          onChange={(e) => setLatex(e.target.value)}
          placeholder={PLACEHOLDER}
          rows={14}
          spellCheck={false}
          className="w-full resize-y bg-transparent p-4 font-mono text-sm text-ink placeholder:text-inkSoft/50 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={run}
          disabled={!latex.trim() || status === "loading"}
          className="rounded-full bg-ink px-5 py-2.5 font-mono text-xs text-paper transition hover:bg-teal-deep disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
        >
          Compile to PDF
        </button>
        <StatusBadge
          status={status}
          label={
            status === "loading"
              ? "Running Tectonic…"
              : status === "error"
              ? errorMsg
              : status === "success"
              ? "PDF ready"
              : undefined
          }
        />
      </div>

      {pdfUrl && (
        <a
          href={pdfUrl}
          target="_blank"
          rel="noreferrer"
          className="flex w-fit items-center gap-2 rounded-full border border-teal-deep px-4 py-2 font-mono text-xs text-teal-deep transition hover:bg-teal-deep hover:text-paper"
        >
          <Download size={14} strokeWidth={1.75} />
          Download rendered PDF
        </a>
      )}
    </section>
  );
}
