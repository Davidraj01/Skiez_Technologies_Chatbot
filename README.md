# SkiezBot: website chatbot (FastAPI + Groq)

Aira is the AI chat assistant for https://www.skieztechnologies.org. Built by the Skiez AI/ML team;
prepared for deployment on Render and embedding with a single script tag.

## What's here

| File | Purpose |
|---|---|
| `main.py` | FastAPI API: `/api/chat` (Groq), `/api/health`, serves `/static/*` |
| `company_faq.json` | The **only** company facts the bot may use; edit to update its knowledge |
| `static/embed.js` | The widget. One `<script>` line adds it to any website |
| `static/style.css`, `static/skiez-friendly-chat-assistant-badge.png` | Widget styles and assistant avatar |
| `index.html` | Standalone preview page at `/` |
| `render.yaml` | Render Blueprint (service settings) |
| `.env.example` | Environment variables (copy to `.env` for local runs; **never commit `.env`**) |

## Deploy on Render

1. Push this folder to its own GitHub repository (the `.gitignore` keeps `.env` out).
2. On https://dashboard.render.com: **New + → Blueprint**, pick the repository.
   Render reads `render.yaml` and asks for **`GROQ_API_KEY`**: paste the key from
   https://console.groq.com/keys.
   *(Or: New + → Web Service, Runtime Python, Build `pip install -r requirements.txt`,
   Start `uvicorn main:app --host 0.0.0.0 --port $PORT`, and add the env vars below.)*
3. When it's live, open `https://<your-service>.onrender.com/api/health` → `{"status":"ok"}`
   and `https://<your-service>.onrender.com/` to try the bot.

Environment variables:

| Name | Value |
|---|---|
| `GROQ_API_KEY` | your Groq key (secret) |
| `GROQ_MODEL` | `openai/gpt-oss-20b` |
| `ALLOWED_ORIGINS` | `https://www.skieztechnologies.org,https://skieztechnologies.org` |
| `RATE_LIMIT` / `RATE_WINDOW_SEC` | optional, default 20 messages per 600 s per visitor |

## Add it to the website (one line)

In the website's `Client/index.html`, just before `</body>`:

```html
<script src="https://<your-service>.onrender.com/static/embed.js" defer></script>
```

The widget is isolated in a Shadow DOM (the site's CSS and the widget's CSS can't clash), and it's hidden on `/admin` pages.

## Notes

- **Render free plan sleeps after ~15 minutes without traffic.** The first message after that can
  take ~30–60 s while it wakes up. A paid instance (or an uptime ping to `/api/health`) avoids this.
- Keep `company_faq.json` accurate: the bot is told to use only these facts.
- Local run: `python -m venv .venv`, `.venv\Scripts\python -m pip install -r requirements.txt`,
  copy `.env.example` to `.env` and add the key, set `ALLOWED_ORIGINS=http://localhost:5173` to test
  with the website dev server, then `.venv\Scripts\python -m uvicorn main:app --port 8000`.
