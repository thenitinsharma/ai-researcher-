# AI Researcher — Frontend

A responsive Next.js 14 (App Router + TypeScript + Tailwind) UI for the AI Researcher
LangGraph agent (`ai_researcher2.py`). Each screen maps directly to one of the agent's
tools:

| Screen | Component | Python tool |
|---|---|---|
| Discuss Topic | `ChatPanel` | the LangGraph agent turn (`graph.stream`) |
| Search arXiv | `SearchPanel` | `arxiv_tool.py :: arxiv_search()` |
| Read Paper | `PdfReaderPanel` | `read_pdf.py :: read_pdf_from_url()` |
| Write & Render | `PaperGeneratorPanel` | `write_pdf.py :: render_latex_to_pdf()` |

## Run it

```bash
npm install
cp .env.local.example .env.local   # point at your backend
npm run dev
```

Opens on http://localhost:3000. Fully responsive from ~360px mobile up through
desktop — the stage tabs scroll horizontally on narrow screens, and the paper
grid collapses from 3 → 2 → 1 columns.

## Backend

The `ai-researcher-backend` package (shipped alongside this frontend) is a real
FastAPI wrapper around your `arxiv_tool.py` / `read_pdf.py` / `write_pdf.py` /
LangGraph agent — no more guessing at a contract, just run it:

```bash
cd ../ai-researcher-backend
uv sync   # or: pip install -r requirements.txt
cp .env.example .env   # add your GOOGLE_API_KEY
uv run uvicorn main:app --reload --port 8000
```

Then point this frontend at it via `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

```
POST /api/search    { topic, max_results }        -> { entries: ArxivPaper[] }
POST /api/read-pdf   { pdf_url }                    -> { url, text, charCount }
POST /api/render-pdf { latex_code }                 -> { pdfUrl, texFilename, pdfFilename }
POST /api/chat       { thread_id, messages }        -> { reply }
```

See `ai-researcher-backend/README.md` for the bugs that were fixed in your
original `arxiv_tool.py` / `read_pdf.py` / `write_pdf.py` along the way.

## Design notes

Palette and type were chosen to avoid the generic "cream + terracotta" AI-app look:
a cool paper background (`#F0EFE9`), navy ink text, amber + teal accents, a serif
display face (Source Serif 4) paired with Inter for body copy and IBM Plex Mono for
arXiv IDs, LaTeX, and code. Paper results render as bibliography index cards with a
folded top-right corner; the four research stages read like tabs in a lab notebook.
