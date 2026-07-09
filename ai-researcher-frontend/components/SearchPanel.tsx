"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { searchArxiv } from "@/lib/api";
import type { ArxivPaper } from "@/lib/types";
import PaperCard from "./PaperCard";
import StatusBadge, { Status } from "./StatusBadge";

const SUGGESTIONS = [
  "sparse mixture of experts",
  "diffusion language models",
  "vernacular NLP low resource",
  "retrieval augmented generation",
];

export default function SearchPanel({ onRead }: { onRead: (pdfUrl: string) => void }) {
  const [topic, setTopic] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [papers, setPapers] = useState<ArxivPaper[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  async function runSearch(q: string) {
    if (!q.trim()) return;
    setStatus("loading");
    setErrorMsg("");
    try {
      const result = await searchArxiv(q.trim());
      setPapers(result.entries);
      setStatus("success");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Search failed");
      setStatus("error");
    }
  }

  return (
    <section className="flex flex-col gap-5">
      <div>
        <h2 className="font-serif text-lg font-semibold text-ink sm:text-xl">
          Search arXiv
        </h2>
        <p className="mt-1 text-sm text-inkSoft">
          Finds recent papers by topic — wraps <code className="font-mono text-xs">arxiv_search()</code>.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(topic);
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search
            size={16}
            strokeWidth={1.75}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-inkSoft"
          />
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. sparse mixture of experts"
            className="w-full rounded-full border border-line bg-surface py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-inkSoft/70 focus:border-teal"
          />
        </div>
        <button
          type="submit"
          className="rounded-full bg-ink px-5 py-2.5 font-mono text-xs text-paper transition hover:bg-teal-deep sm:text-sm"
        >
          Search
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => {
              setTopic(s);
              runSearch(s);
            }}
            className="rounded-full border border-dashed border-line px-3 py-1 font-mono text-[11px] text-inkSoft transition hover:border-teal hover:text-teal-deep"
          >
            {s}
          </button>
        ))}
      </div>

      <StatusBadge
        status={status}
        label={
          status === "loading"
            ? "Querying arXiv…"
            : status === "error"
            ? errorMsg
            : status === "success"
            ? `${papers.length} papers found`
            : undefined
        }
      />

      {status === "success" && papers.length === 0 && (
        <p className="rounded-md border border-dashed border-line p-6 text-center text-sm text-inkSoft">
          No papers matched that topic. Try broader terms.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {papers.map((p, i) => (
          <PaperCard key={`${p.title}-${i}`} paper={p} onRead={onRead} />
        ))}
      </div>
    </section>
  );
}
