import type { ArxivSearchResult, ChatMessage, ReadPdfResult, RenderPdfResult } from "./types";

// Point this at your FastAPI wrapper around ai_researcher2.py's LangGraph agent.
// See README.md for the minimal endpoint contract this client expects.
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}: ${body || "request failed"}`);
  }
  return res.json() as Promise<T>;
}

/** Maps to arxiv_tool.py -> arxiv_search(topic) */
export function searchArxiv(topic: string, maxResults = 8): Promise<ArxivSearchResult> {
  return request<ArxivSearchResult>("/api/search", {
    method: "POST",
    body: JSON.stringify({ topic, max_results: maxResults }),
  });
}

/** Maps to read_pdf.py -> read_pdf_from_url(pdf_url) */
export function readPdf(pdfUrl: string): Promise<ReadPdfResult> {
  return request<ReadPdfResult>("/api/read-pdf", {
    method: "POST",
    body: JSON.stringify({ pdf_url: pdfUrl }),
  });
}

/** Maps to write_pdf.py -> render_latex_to_pdf(latex_code) */
export function renderPdf(latexCode: string): Promise<RenderPdfResult> {
  return request<RenderPdfResult>("/api/render-pdf", {
    method: "POST",
    body: JSON.stringify({ latex_code: latexCode }),
  });
}

/** Maps to the LangGraph agent turn (ai_researcher2.py graph.stream) */
export function sendChatMessage(
  messages: ChatMessage[],
  threadId = "default"
): Promise<{ reply: string }> {
  return request<{ reply: string }>("/api/chat", {
    method: "POST",
    body: JSON.stringify({
      thread_id: threadId,
      messages: messages.map(({ role, content }) => ({ role, content })),
    }),
  });
}
