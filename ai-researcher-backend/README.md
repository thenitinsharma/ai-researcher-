# AI Researcher — Backend

FastAPI wrapper around your LangGraph research agent and its three tools. This is
what `ai-researcher-frontend` talks to.

## What was fixed from your original files

| File | Bug | Fix |
|---|---|---|
| `arxiv_tool.py` | `sortBY=submittedDate` — arXiv's query param is case-sensitive, so this was silently ignored (results weren't actually sorted by date) | `sortBy=submittedDate` |
| `arxiv_tool.py` | `if len(papers)==0` checked the dict's key count (always 1: `"entries"`), so the empty-results check never fired | checks `len(papers["entries"])` instead |
| `read_pdf.py` | returned `text.split()` — a list of individual words, destroying all readable structure | returns the joined text string |
| `write_pdf.py` | never wrote `latex_code` to the `.tex` file before invoking tectonic on it | writes the file first via `tex_path.write_text(...)` |
| `write_pdf.py` | `subprocess.run(..., cmd=output_dir, ...)` — `subprocess.run` has no `cmd` kwarg, this raises `TypeError` | changed to `cwd=output_dir` |
| `write_pdf.py` | didn't check `result.returncode`, so a failed compile could silently look successful | raises with tectonic's stderr on non-zero exit |
| `ai_researcher.py` | `from langchhain_google_genai import ...` typo | corrected in this backend's `main.py` |

## Setup

```bash
# using uv (recommended, matches your existing uv.lock workflow)
uv sync
uv run uvicorn main:app --reload --port 8000

# or plain pip
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

You also need:
- **Tectonic** installed and on `PATH` (you had `tectonic.exe` for Windows — on
  Linux/Mac install via `cargo install tectonic` or your package manager).
- A `.env` file (copy `.env.example`) with `GOOGLE_API_KEY` set for the `/api/chat`
  route's Gemini model.

## Endpoints

- `POST /api/search` `{ topic, max_results }` → arXiv results
- `POST /api/read-pdf` `{ pdf_url }` → extracted text
- `POST /api/render-pdf` `{ latex_code }` → compiled PDF, served from `/files/...`
- `POST /api/chat` `{ thread_id, messages }` → one turn of the ReAct research agent
- `GET /api/health` → `{ status: "ok" }`

Interactive docs at `http://localhost:8000/docs` once running.

## Verified in this environment

- App boots and all 5 routes register correctly.
- `/api/read-pdf` was tested end-to-end against a locally served PDF and returns
  clean, readable text (not the old word-list bug).
- `/api/render-pdf` was confirmed to fail gracefully (HTTP 500 with a clear
  message) when tectonic isn't installed, rather than crashing — install
  tectonic locally to exercise the full compile path.
- `/api/chat` needs `GOOGLE_API_KEY` and network access to Google's API, so it
  wasn't exercised here — test it once you've set your key.
