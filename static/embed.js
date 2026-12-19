/**
 * SkiezBot embeddable chat widget.
 *
 * Add ONE line to any website (before </body> or in <head> with defer):
 *   <script src="https://YOUR-RENDER-URL.onrender.com/static/embed.js" defer></script>
 *
 * - Talks to the API on the same server the script was loaded from.
 * - Lives inside a Shadow DOM, so the website's CSS and the widget's CSS can't affect each other.
 * - Not shown on /admin pages.
 */
(() => {
  if (window.__skiezbotLoaded) return;
  window.__skiezbotLoaded = true;

  const script = document.currentScript;
  const BASE = script ? new URL(script.src, location.href).origin : location.origin;
  const asset = (path) => `${BASE}/static/${path}`;

  const start = () => {
    if (location.pathname.startsWith("/admin")) return;

    const host = document.createElement("div");
    host.id = "skiezbot-root";
    host.style.visibility = "hidden"; // shown once the stylesheet has loaded (no unstyled flash)
    document.body.appendChild(host);
    const root = host.attachShadow({ mode: "open" });

    root.innerHTML = `
      <link rel="stylesheet" href="${asset("style.css?v=14")}">
      <button class="launcher" id="launcher" aria-label="Open Aira chat" aria-expanded="false">
        <span class="launcher-label">Chat with Aira ✦</span>
        <span class="launcher-icon" aria-hidden="true">
          <img src="${asset("skiez-friendly-chat-assistant-badge.png")}" alt="">
          <span class="launcher-dot"></span>
        </span>
      </button>

      <section class="chat-window" id="chatWindow" aria-label="Aira chat" aria-hidden="true">
        <header class="chat-header">
          <div class="avatar-wrap"><img src="${asset("skiez-friendly-chat-assistant-badge.png")}" alt="Aira, Skiez friendly chat assistant"></div>
          <div class="header-copy">
            <strong>Aira</strong>
            <span class="subtitle">Skiez Technologies · AI Assistant</span>
            <span class="status"><i></i> Online · Ready to help</span>
          </div>
          <div class="header-actions">
            <button id="newChat" aria-label="Start a new chat" title="New chat">↻</button>
            <button id="minimize" aria-label="Minimize chat" title="Minimize">−</button>
            <button id="close" aria-label="Close chat" title="Close">×</button>
          </div>
        </header>

        <div class="chat-scroll" id="chatScroll">
          <div class="welcome-hero">
            <div class="hero-avatar"><img src="${asset("skiez-friendly-chat-assistant-badge.png")}" alt="Aira"></div>
            <h2>Hello! I'm Aira 👋</h2>
            <p>Your smart AI assistant from Skiez Technologies. Ask me about our services, projects, or support.</p>
            <div class="hero-chips"><span>Services</span><span>Support</span><span>Projects</span><span>Company</span></div>
            <div class="quick-actions" id="quickActions">
              <button data-prompt="What services do you offer?"><span>▣</span> Our Services</button>
              <button data-prompt="Tell me about your company."><span>▦</span> About Us</button>
              <button data-prompt="What are your frequently asked questions?"><span>?</span> FAQs</button>
              <button data-prompt="How can I get started?"><span>🚀</span> Get Started</button>
            </div>
          </div>
        </div>

        <form class="composer" id="chatForm">
          <label class="sr-only" for="messageInput">Type your message</label>
          <input id="messageInput" maxlength="3000" placeholder="Type your message..." autocomplete="off">
          <button type="submit" id="sendButton" aria-label="Send message">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3.5 21 12 3 20.5l3-8.5-3-8.5Zm3 8.5h14"/></svg>
          </button>
        </form>
        <footer class="chat-footer"><span>✦</span> Powered by <b>SkiezBot</b></footer>
      </section>`;

    const css = root.querySelector("link");
    const reveal = () => (host.style.visibility = "");
    css.addEventListener("load", reveal);
    css.addEventListener("error", reveal);

    const $ = (id) => root.getElementById(id);
    const launcher = $("launcher");
    const panel = $("chatWindow");
    const form = $("chatForm");
    const input = $("messageInput");
    const send = $("sendButton");
    const scroll = $("chatScroll");
    const history = [];
    const welcomeHtml = scroll.innerHTML;
    let busy = false;

    const toggle = (open) => {
      panel.classList.toggle("open", open);
      panel.setAttribute("aria-hidden", String(!open));
      launcher.setAttribute("aria-expanded", String(open));
      if (open) setTimeout(() => input.focus(), 180);
    };
    launcher.addEventListener("click", () => toggle(!panel.classList.contains("open")));
    $("close").addEventListener("click", () => toggle(false));
    $("minimize").addEventListener("click", () => toggle(false));

    const bindQuickActions = () => {
      scroll.querySelectorAll(".quick-actions button").forEach((button) => {
        button.addEventListener("click", () => sendMessage(button.dataset.prompt));
      });
    };
    bindQuickActions();

    $("newChat").addEventListener("click", () => {
      if (busy) return;
      history.length = 0;
      scroll.innerHTML = welcomeHtml;
      bindQuickActions();
      input.value = "";
      input.focus();
    });

    // Safe, minimal formatting for AI replies: escape everything, then allow **bold** and "- " bullets
    const escapeHtml = (s) =>
      s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const formatReply = (text) =>
      escapeHtml(text)
        .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
        .replace(/^\s*[-*•]\s+/gm, "• ")
        .replace(/\n/g, "<br>");

    const addMessage = (role, text) => {
      const row = document.createElement("div");
      row.className = `message-row ${role === "user" ? "user-row" : "bot-row"}`;
      if (role === "bot") {
        const avatar = document.createElement("img");
        avatar.className = "mini-avatar";
        avatar.src = asset("skiez-friendly-chat-assistant-badge.png");
        avatar.alt = "";
        row.appendChild(avatar);
      }
      const wrap = document.createElement("div");
      const bubble = document.createElement("div");
      bubble.className = `bubble ${role === "user" ? "user-bubble" : "bot-bubble"}`;
      if (role === "bot") bubble.innerHTML = formatReply(text);
      else bubble.textContent = text;
      const time = document.createElement("time");
      time.textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      wrap.append(bubble, time);
      row.appendChild(wrap);
      scroll.appendChild(row);
      scroll.scrollTop = scroll.scrollHeight;
    };

    const addTyping = () => {
      const row = document.createElement("div");
      row.className = "message-row bot-row";
      row.innerHTML = `<img class="mini-avatar" src="${asset("skiez-friendly-chat-assistant-badge.png")}" alt=""><div><div class="bubble bot-bubble typing-bubble" role="status" aria-label="Aira is typing"><i></i><i></i><i></i></div></div>`;
      scroll.appendChild(row);
      scroll.scrollTop = scroll.scrollHeight;
      return row;
    };

    const sendMessage = async (value) => {
      const text = value.trim();
      if (!text || busy) return;
      busy = true;
      scroll.querySelector(".quick-actions")?.remove();
      addMessage("user", text);
      history.push({ role: "user", content: text });
      input.value = "";
      send.disabled = true;

      const typing = addTyping();

      try {
        const response = await fetch(`${BASE}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.slice(-12) }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.detail || "The assistant is temporarily unavailable.");
        const reply = data.reply || "I couldn't prepare a reply. Please try again.";
        history.push({ role: "assistant", content: reply });
        addMessage("bot", reply);
      } catch (err) {
        history.pop(); // don't resend a message that never got an answer
        addMessage("bot", err.message || "Connection problem. Please try again.");
      } finally {
        typing.remove();
        send.disabled = false;
        busy = false;
        input.focus();
      }
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      sendMessage(input.value);
    });
  };

  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
