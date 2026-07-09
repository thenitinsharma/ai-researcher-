import os

from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from arxiv_tool import get_arxiv_data, arxiv_search
from read_pdf import extract_pdf_text, read_pdf_from_url
from write_pdf import compile_latex, render_latex_to_pdf

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------

app = FastAPI(title="AI Researcher API")

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

OUTPUT_DIR = "output"
os.makedirs(OUTPUT_DIR, exist_ok=True)
app.mount("/files", StaticFiles(directory=OUTPUT_DIR), name="files")


# ---------------------------------------------------------------------------
# POST /api/search  ->  arxiv_tool.py :: get_arxiv_data()
# ---------------------------------------------------------------------------

class SearchBody(BaseModel):
    topic: str
    max_results: int = Field(default=8, ge=1, le=25)


@app.post("/api/search")
def search(body: SearchBody):
    try:
        return get_arxiv_data(body.topic, body.max_results)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# ---------------------------------------------------------------------------
# POST /api/read-pdf  ->  read_pdf.py :: extract_pdf_text()
# ---------------------------------------------------------------------------

class ReadPdfBody(BaseModel):
    pdf_url: str


@app.post("/api/read-pdf")
def read_pdf(body: ReadPdfBody):
    try:
        text = extract_pdf_text(body.pdf_url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"url": body.pdf_url, "text": text, "charCount": len(text)}


# ---------------------------------------------------------------------------
# POST /api/render-pdf  ->  write_pdf.py :: compile_latex()
# ---------------------------------------------------------------------------

class RenderPdfBody(BaseModel):
    latex_code: str


@app.post("/api/render-pdf")
def render_pdf(body: RenderPdfBody):
    try:
        pdf_path = compile_latex(body.latex_code)
    except (EnvironmentError, FileNotFoundError) as e:
        raise HTTPException(status_code=500, detail=str(e))
    return {
        "pdfUrl": f"/files/{pdf_path.name}",
        "texFilename": pdf_path.with_suffix(".tex").name,
        "pdfFilename": pdf_path.name,
    }


# ---------------------------------------------------------------------------
# POST /api/chat  ->  LangGraph ReAct agent (arxiv_search, read_pdf_from_url,
#                      render_latex_to_pdf tools), stateless: the frontend
#                      sends the full message history on every turn.
# ---------------------------------------------------------------------------

INITIAL_PROMPT = """You are an expert researcher in the fields of physics, mathematics,
computer science, quantitative biology, quantitative finance, statistics,
electrical engineering and systems science, and economics.

You are going to analyze recent research papers in one of these fields in
order to identify promising new research directions and then write a new
research paper. For research information or getting papers, ALWAYS use arxiv.org.
You will use the tools provided to search for papers, read them, and write a new
paper based on the ideas you find.

To start with, have a conversation with the user in order to figure out what topic
to research. Then tell them about some recently published papers on that topic.
Once they've decided which paper they're interested in, read it in order
to understand the research that was done and the outcomes.

Pay particular attention to ideas for future research and think carefully
about them, then propose a few. Once the user picks one, write a paper about it,
including mathematical equations, and render it as a LaTeX PDF using the
render_latex_to_pdf tool. When you cite papers, always attach their PDF links."""


class ChatTurn(BaseModel):
    role: str
    content: str


class ChatBody(BaseModel):
    thread_id: str = "default"
    messages: list[ChatTurn]


def _build_agent():
    from langchain_google_genai import ChatGoogleGenerativeAI
    from langgraph.prebuilt import create_react_agent

    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="GOOGLE_API_KEY is not set on the server.")

    model = ChatGoogleGenerativeAI(model="gemini-2.5-pro", api_key=api_key)
    tools = [arxiv_search, read_pdf_from_url, render_latex_to_pdf]
    return create_react_agent(model, tools=tools)


_agent = None


@app.post("/api/chat")
def chat(body: ChatBody):
    global _agent
    if _agent is None:
        _agent = _build_agent()

    messages = [{"role": "system", "content": INITIAL_PROMPT}]
    messages += [{"role": m.role, "content": m.content} for m in body.messages]

    try:
        result = _agent.invoke({"messages": messages})
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Agent error: {e}")

    last = result["messages"][-1]
    reply = getattr(last, "content", None) or str(last)
    return {"reply": reply}


@app.get("/api/health")
def health():
    return {"status": "ok"}
