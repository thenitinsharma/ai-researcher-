"use client";

import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { readPdf } from "@/lib/api";
import StatusBadge, { Status } from "./StatusBadge";

export default function PdfReaderPanel({
  prefillUrl,
}: {
  prefillUrl: string | null;
}) {
  const [url, setUrl] = useState(prefillUrl ?? "");
  const [status, setStatus] = useState<Status>("idle");
  const [text, setText] = useState("");
  const [charCount, setCharCount] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (prefillUrl) {
      setUrl(prefillUrl);
      run(prefillUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillUrl]);

  async function run(target: string) {
    if (!target.trim()) return;
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await readPdf(target.trim());
      setText(res.text);
      setCharCount(res.charCount);
      setStatus("success");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not read PDF");
      setStatus("error");
    }
  }

  return (
    <section className="flex flex-col gap-5">
      <div>
        <h2 className="font-serif text-lg font-semibold text-ink sm:text-xl">Read Paper</h2>
        <p className="mt-1 text-sm text-inkSoft">
          Extracts full text from a PDF URL — wraps{" "}
          <code className="font-mono text-xs">read_pdf_from_url()</code>.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(url);
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <div className="relative flex-1">
          <BookOpen
            size={16}
            strokeWidth={1.75}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-inkSoft"
          />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://arxiv.org/pdf/xxxx.xxxxx"
            className="w-full rounded-full border border-line bg-surface py-2.5 pl-9 pr-3 font-mono text-sm text-ink placeholder:text-inkSoft/70 focus:border-teal"
          />
        </div>
        <button
          type="submit"
          className="rounded-full bg-ink px-5 py-2.5 font-mono text-xs text-paper transition hover:bg-teal-deep sm:text-sm"
        >
          Read PDF
        </button>
      </form>

      <StatusBadge
        status={status}
        label={
          status === "loading"
            ? "Extracting text…"
            : status === "error"
            ? errorMsg
            : status === "success"
            ? `${charCount.toLocaleString()} characters extracted`
            : undefined
        }
      />

      {status === "success" && (
        <div className="max-h-[28rem] overflow-y-auto rounded-md border border-line bg-surface p-4 sm:p-6">
          <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-ink">
            {text}
          </pre>
        </div>
      )}
    </section>
  );
}
