(() => {
  const launcher = document.getElementById("launcher");
  const panel = document.getElementById("chatWindow");
  const close = document.getElementById("close");
  const minimize = document.getElementById("minimize");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("messageInput");
  const send = document.getElementById("sendButton");
  const scroll = document.getElementById("chatScroll");
  const quickActions = document.getElementById("quickActions");
  const history = [];

  function toggle(open) {
    panel.classList.toggle("open", open);
    panel.setAttribute("aria-hidden", String(!open));
    launcher.setAttribute("aria-expanded", String(open));
    if (open) setTimeout(() => input.focus(), 180);
  }
  launcher.addEventListener("click", () => toggle(!panel.classList.contains("open")));
  close.addEventListener("click", () => toggle(false));
  minimize.addEventListener("click", () => toggle(false));

  function addMessage(role, text) {
    const row = document.createElement("div");
    row.className = `message-row ${role === "user" ? "user-row" : "bot-row"}`;
    if (role === "bot") {
      const avatar = document.createElement("img");
      avatar.className = "mini-avatar";
      avatar.src = "/static/skiez-friendly-chat-assistant-badge.png";
      avatar.alt = "";
      row.appendChild(avatar);
    }
    const wrap = document.createElement("div");
    const bubble = document.createElement("div");
    bubble.className = `bubble ${role === "user" ? "user-bubble" : "bot-bubble"}`;
    bubble.textContent = text;
    const time = document.createElement("time");
    time.textContent = new Date().toLocaleTimeString([], {hour:"numeric", minute:"2-digit"});
    wrap.append(bubble, time);
    row.appendChild(wrap);
    scroll.appendChild(row);
    scroll.scrollTop = scroll.scrollHeight;
  }

  async function sendMessage(value) {
    const text = value.trim();
    if (!text || send.disabled) return;
    quickActions?.remove();
    addMessage("user", text);
    history.push({role:"user", content:text});
    input.value = "";
    send.disabled = true;

    const typing = document.createElement("div");
    typing.className = "typing";
    typing.textContent = "Aira is typing…";
    scroll.appendChild(typing);
    scroll.scrollTop = scroll.scrollHeight;

    try {
      const response = await fetch("/api/chat", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({messages:history.slice(-12)})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "The assistant is temporarily unavailable.");
      const reply = data.reply || "I couldn't prepare a reply. Please try again.";
      history.push({role:"assistant", content:reply});
      addMessage("bot", reply);
    } catch (err) {
      addMessage("bot", err.message || "Connection problem. Please try again.");
    } finally {
      typing.remove();
      send.disabled = false;
      input.focus();
    }
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    sendMessage(input.value);
  });
  quickActions?.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => sendMessage(button.dataset.prompt));
  });
})();
