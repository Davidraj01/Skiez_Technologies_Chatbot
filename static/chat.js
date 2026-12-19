(() => {
  const launcher = document.getElementById("launcher");
  const panel = document.getElementById("chatWindow");
  const close = document.getElementById("close");
  const minimize = document.getElementById("minimize");
  const newChat = document.getElementById("newChat");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("messageInput");
  const send = document.getElementById("sendButton");
  const scroll = document.getElementById("chatScroll");

  const AVATAR = "/static/skiez-friendly-chat-assistant-badge.png";
  const welcomeHtml = scroll.innerHTML;
  let history = [];
  let busy = false;

  function toggle(open) {
    panel.classList.toggle("open", open);
    panel.setAttribute("aria-hidden", String(!open));
    launcher.setAttribute("aria-expanded", String(open));
    if (open) setTimeout(() => input.focus(), 180);
  }
  launcher.addEventListener("click", () => toggle(!panel.classList.contains("open")));
  close.addEventListener("click", () => toggle(false));
  minimize.addEventListener("click", () => toggle(false));

  const escapeHtml = (s) =>
    s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const formatReply = (text) =>
    escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/^\s*[-*•]\s+/gm, "• ")
      .replace(/\n/g, "<br>");

  function addMessage(role, text) {
    const row = document.createElement("div");
    row.className = `message-row ${role === "user" ? "user-row" : "bot-row"}`;
    if (role === "bot") {
      const avatar = document.createElement("img");
      avatar.className = "mini-avatar";
      avatar.src = AVATAR;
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
  }

  function addTyping() {
    const row = document.createElement("div");
    row.className = "message-row bot-row";
    row.innerHTML = `<img class="mini-avatar" src="${AVATAR}" alt=""><div><div class="bubble bot-bubble typing-bubble" role="status" aria-label="Aira is typing"><i></i><i></i><i></i></div></div>`;
    scroll.appendChild(row);
    scroll.scrollTop = scroll.scrollHeight;
    return row;
  }

  function bindQuickActions() {
    scroll.querySelectorAll(".quick-actions button").forEach((button) => {
      button.addEventListener("click", () => sendMessage(button.dataset.prompt));
    });
  }

  function resetChat() {
    if (busy) return;
    history = [];
    scroll.innerHTML = welcomeHtml;
    bindQuickActions();
    input.value = "";
    input.focus();
  }
  newChat?.addEventListener("click", resetChat);

  async function sendMessage(value) {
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
      const response = await fetch("/api/chat", {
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
      history.pop();
      addMessage("bot", err.message || "Connection problem. Please try again.");
    } finally {
      typing.remove();
      send.disabled = false;
      busy = false;
      input.focus();
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    sendMessage(input.value);
  });
  bindQuickActions();
})();
