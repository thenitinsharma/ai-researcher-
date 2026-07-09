"use client";

import { useState } from "react";
import Header from "@/components/Header";
import StageTabs from "@/components/StageTabs";
import ChatPanel from "@/components/ChatPanel";
import SearchPanel from "@/components/SearchPanel";
import PdfReaderPanel from "@/components/PdfReaderPanel";
import PaperGeneratorPanel from "@/components/PaperGeneratorPanel";
import type { Stage } from "@/lib/types";

export default function Home() {
  const [stage, setStage] = useState<Stage>("discover");
  const [readerUrl, setReaderUrl] = useState<string | null>(null);

  function handleRead(pdfUrl: string) {
    setReaderUrl(pdfUrl);
    setStage("read");
  }

  return (
    <div className="ledger-bg min-h-screen">
      <Header />

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <div className="mb-6 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-teal-deep">
            Fields · Physics — Math — CS — Q-Bio — Q-Finance — Stats — EESS — Econ
          </p>
          <h2 className="mt-2 font-serif text-2xl font-semibold leading-tight text-ink sm:text-3xl">
            Discover, read, and draft new research — end to end.
          </h2>
        </div>

        <StageTabs active={stage} onChange={setStage} />

        <div className="rounded-b-lg border border-t-0 border-line bg-surface p-4 shadow-card sm:p-6 lg:p-8">
          {stage === "discover" && <ChatPanel />}
          {stage === "search" && <SearchPanel onRead={handleRead} />}
          {stage === "read" && <PdfReaderPanel prefillUrl={readerUrl} />}
          {stage === "write" && <PaperGeneratorPanel />}
        </div>

        <footer className="mt-10 border-t border-dashed border-line pt-6 text-xs text-inkSoft">
          <p>
            Backed by a LangGraph ReAct agent over Gemini 2.5 Pro, with tools for arXiv search,
            PDF extraction, and Tectonic LaTeX rendering.
          </p>
        </footer>
      </main>
    </div>
  );
}
