# SkiezBot — FastAPI Website Chatbot

This project recreates the supplied SkiezBot launcher and chat-window design. It uses HTML/CSS/JavaScript for the widget, FastAPI for the backend, and Groq for AI responses.

## Run locally (Windows / VS Code)

1. Extract the ZIP and open the `SkiezBot_FastAPI_Website` folder in VS Code.
2. Open Terminal → New Terminal.
3. Create and activate a virtual environment:

   ```powershell
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

   If PowerShell blocks activation, use `.\.venv\Scripts\python.exe` in place of `python` for the commands below.

4. Install packages:

   ```powershell
   python -m pip install -r requirements.txt
   ```

5. Copy `.env.example` to `.env` and add your Groq key:

   ```env
   GROQ_API_KEY=your_real_groq_api_key
   GROQ_MODEL=openai/gpt-oss-20b
   ```

   Get a key at https://console.groq.com/keys. Keep it private; do not put it in `static/chat.js`.

6. Edit `company_faq.json` with your real, approved company name, services, about text, official contact details, location and working hours. The assistant uses this file as its company knowledge.

7. Start the website and API together:

   ```powershell
   python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
   ```

8. Open http://127.0.0.1:8000 in Chrome. The website and `/api/chat` are served by the same FastAPI app, so no separate frontend server is needed.

9. Check API status at http://127.0.0.1:8000/api/health and interactive API docs at http://127.0.0.1:8000/docs.

## Connect to the company's existing website

This ZIP serves a minimal standalone chatbot preview with only the launcher and conversation panel. To embed it in a live company website, deploy this FastAPI app to a public HTTPS host, then copy the launcher and chat panel markup from `index.html`, plus `static/style.css`, `static/chat.js`, and `static/skiez-avatar.png` into the website. Change the frontend fetch URL `/api/chat` to the deployed API URL. Configure allowed origins, HTTPS, rate limits and monitoring before production. Do not expose the Groq key in browser code.

## Important

- An API key is required for AI answers. Without it, the widget still opens and displays a clear configuration message.
- The company details in `company_faq.json` are placeholders. Replace them before showing the chatbot to customers.
- This project does not automatically publish itself to your company's domain; hosting access is required for that.
