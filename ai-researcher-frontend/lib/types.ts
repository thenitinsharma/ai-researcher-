// Mirrors the dict shape returned by arxiv_tool.py -> parse_arxiv_xml()
export interface ArxivPaper {
  title: string;
  summary: string;
  authors: string[];
  published: string;
  pdf_link: string | null;
  categories: string[];
}

export interface ArxivSearchResult {
  entries: ArxivPaper[];
}

export type Stage = "discover" | "search" | "read" | "write";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: number;
}

export interface ReadPdfResult {
  url: string;
  text: string;
  charCount: number;
}

export interface RenderPdfResult {
  pdfUrl: string;
  texFilename: string;
  pdfFilename: string;
}
