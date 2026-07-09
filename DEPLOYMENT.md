# Deploying AI Researcher

Two separate deployments: the Next.js frontend goes on **Vercel**, the FastAPI
backend goes somewhere that runs a persistent container (**Render**, **Railway**,
**Fly.io**, or **Hugging Face Spaces**) — not a serverless platform, because it
needs the Tectonic binary on disk and the agent calls can run long.

---

## 1. Backend first (you need its URL before configuring the frontend)

### Option A — Render (easiest, has a free tier)

1. Push `ai-researcher-backend/` to a GitHub repo (its own repo, or a subfolder —
   if it's a subfolder, set Render's **Root Directory** to `ai-researcher-backend`).
2. Render dashboard → **New → Web Service** → connect the repo.
3. Render auto-detects the `Dockerfile` — leave environment as **Docker**.
4. Environment variables (Render → your service → Environment):
   - `GOOGLE_API_KEY` = your Gemini key
   - `FRONTEND_URL` = your Vercel URL (add this **after** step 2 below; you can
     redeploy to update it, or just set `*` temporarily during setup)
5. Deploy. Render gives you a URL like `https://ai-researcher-backend.onrender.com`.
6. **Note the free tier's disk is ephemeral** — generated PDFs in `output/` are
   lost on redeploy/restart. Fine for demoing; for anything longer-lived, add a
   Render **persistent disk** (Settings → Disks) mounted at `/app/output`, or
   swap the render-pdf route to upload to S3/Cloudinary instead of serving from
   local disk.

### Option B — Railway

Same idea: connect repo → it detects the Dockerfile → set `GOOGLE_API_KEY` and
`FRONTEND_URL` in Variables → deploy → copy the generated `*.up.railway.app` URL.
Railway volumes work the same way if you need persistent PDF storage.

### Option C — Fly.io (more control, still free-tier friendly)

```bash
cd ai-researcher-backend
fly launch          # detects the Dockerfile, asks region/name
fly secrets set GOOGLE_API_KEY=your-key FRONTEND_URL=https://your-app.vercel.app
fly volumes create researcher_output --size 1   # optional, for persistent output/
fly deploy
```

### Option D — Hugging Face Spaces (Docker SDK)

Good fit since it's free and you're already using HF Spaces for your other
project. Same `Dockerfile` works — it's already set up for HF's port (7860)
and non-root container requirement.

1. huggingface.co → **New Space** → pick a name → **SDK: Docker** → Public or
   Private → Create Space.
2. Clone the empty Space repo it gives you:
   ```bash
   git clone https://huggingface.co/spaces/<your-username>/<space-name>
   cd <space-name>
   ```
3. Copy in everything from `ai-researcher-backend/` **except** its `README.md`
   — HF needs its own `README.md` with metadata at the repo root. Use
   `SPACE_README.md` for that instead:
   ```bash
   cp -r /path/to/ai-researcher-backend/* .
   rm README.md
   mv SPACE_README.md README.md
   ```
4. Commit and push:
   ```bash
   git add .
   git commit -m "Deploy AI Researcher backend"
   git push
   ```
   (First push will prompt for a username + an [access token](https://huggingface.co/settings/tokens)
   as the password — use a token with **write** access.)
5. The Space builds automatically from the Dockerfile — watch progress under
   the **Logs** tab on the Space page.
6. Once built: Space page → **Settings → Variables and secrets** → add:
   - `GOOGLE_API_KEY` (as a **secret**)
   - `FRONTEND_URL` (as a **secret** or variable — your Vercel URL)
7. Your backend is live at `https://<your-username>-<space-name>.hf.space`
   (note the hyphen, not slash — this is the direct API URL, different from
   the `huggingface.co/spaces/...` page you see in the browser). Use this as
   `NEXT_PUBLIC_API_URL` in Vercel.

**HF-specific caveats:**
- Free Spaces sleep after inactivity and rebuild storage from scratch each
  time they restart — same ephemeral-`output/`-folder caveat as Render's free
  tier applies here too.
- Public Spaces are, well, public — anyone can hit your API routes once they
  have the URL. Fine for a portfolio project; add basic auth or a shared
  secret header if that's a concern.
- If the build fails on the Tectonic install step, check the **Logs** tab —
  HF's build environment occasionally needs the `curl` step retried; re-running
  the build (Settings → Factory reboot) usually fixes transient network blips.

### Quick sanity check once deployed (any option)

```bash
curl https://your-backend-url/api/health
# -> {"status":"ok"}
```

---

## 2. Frontend on Vercel

1. Push `ai-researcher-frontend/` to GitHub (same repo/subfolder note as above —
   set **Root Directory** to `ai-researcher-frontend` in Vercel's project settings).
2. Vercel dashboard → **Add New → Project** → import the repo.
3. Framework preset: Next.js (auto-detected, no build command changes needed).
4. Environment variable:
   - `NEXT_PUBLIC_API_URL` = your backend URL from step 1 (e.g.
     `https://ai-researcher-backend.onrender.com` or
     `https://your-username-space-name.hf.space`)
5. Deploy. You get `https://your-app.vercel.app`.
6. Go back to the backend's env vars and set `FRONTEND_URL` to this exact URL
   (needed for CORS to allow the browser to call it), then redeploy the backend.

---

## 3. Connect the loop

- Frontend calls `${NEXT_PUBLIC_API_URL}/api/...` (set in Vercel).
- Backend's CORS only allows `FRONTEND_URL` (set wherever the backend lives).
- Both need updating any time either URL changes (custom domain, preview
  deploys, etc.) — for preview deploys on Vercel, either widen CORS to a
  wildcard pattern during testing or add each preview URL to the allow list.

## 4. Things that will bite you in production (not demo/local)

- **Ephemeral disk**: rendered PDFs disappear on container restart unless you
  add a persistent volume (Render disk, Fly volume, HF persistent storage
  add-on) or move to object storage (S3, Cloudinary, R2).
- **Cold starts / sleep**: Render, Railway, and HF Spaces free tiers all spin
  down on idle — first request after inactivity can take 20–50s. Fine for a
  portfolio demo, mention it if showing this live.
- **Gemini rate limits**: `/api/chat` makes a live Gemini call per turn; add
  basic rate limiting (e.g. `slowapi`) before sharing the URL publicly.
- **`localhost` CORS**: keep `http://localhost:3000` in the allow list (already
  done in `main.py`) so local frontend dev still works against the deployed
  backend if you want that.
