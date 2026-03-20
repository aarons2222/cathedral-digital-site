/**
 * Cathedral Digital — AI Chat Widget
 * Drop one <script> tag into any page to add the chat bubble.
 * Config via window.CathedralChat before the script loads.
 */

(function () {
  'use strict';

  const cfg = window.CathedralChat || {};
  const API_URL = cfg.apiUrl || '/api/chat';
  const ACCENT  = cfg.accent  || '#c8a96e';
  const DARK    = cfg.dark    || '#0d0d0d';

  // ── Styles ─────────────────────────────────────────────────────────────────
  const css = `
    #cd-chat-bubble {
      position: fixed;
      bottom: 24px;
      right: 24px;
      width: 56px;
      height: 56px;
      background: ${ACCENT};
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 20px rgba(0,0,0,0.25);
      z-index: 9999;
      transition: transform 0.2s;
    }
    #cd-chat-bubble:hover { transform: scale(1.08); }
    #cd-chat-bubble svg { width: 26px; height: 26px; fill: ${DARK}; }

    #cd-chat-badge {
      position: absolute;
      top: -4px;
      right: -4px;
      background: #ef4444;
      color: white;
      font-size: 11px;
      font-weight: 700;
      font-family: sans-serif;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      display: none;
    }

    #cd-chat-window {
      position: fixed;
      bottom: 92px;
      right: 24px;
      width: 360px;
      max-width: calc(100vw - 32px);
      height: 520px;
      max-height: calc(100vh - 120px);
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.18);
      display: flex;
      flex-direction: column;
      z-index: 9998;
      overflow: hidden;
      transform: scale(0.85) translateY(20px);
      opacity: 0;
      pointer-events: none;
      transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), opacity 0.2s;
      transform-origin: bottom right;
    }
    #cd-chat-window.open {
      transform: scale(1) translateY(0);
      opacity: 1;
      pointer-events: all;
    }

    #cd-chat-header {
      background: ${DARK};
      color: #fff;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    #cd-chat-header .cd-avatar {
      width: 36px;
      height: 36px;
      background: ${ACCENT};
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      flex-shrink: 0;
    }
    #cd-chat-header .cd-info { flex: 1; }
    #cd-chat-header .cd-name {
      font-family: Georgia, serif;
      font-size: 0.95rem;
      font-weight: 700;
    }
    #cd-chat-header .cd-status {
      font-family: sans-serif;
      font-size: 0.72rem;
      color: #a3a3a3;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    #cd-chat-header .cd-status::before {
      content: '';
      display: inline-block;
      width: 7px;
      height: 7px;
      background: #22c55e;
      border-radius: 50%;
    }
    #cd-close-btn {
      background: none;
      border: none;
      color: #888;
      cursor: pointer;
      font-size: 20px;
      line-height: 1;
      padding: 4px;
      transition: color 0.15s;
    }
    #cd-close-btn:hover { color: #fff; }

    #cd-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: #f9f7f4;
    }
    #cd-messages::-webkit-scrollbar { width: 4px; }
    #cd-messages::-webkit-scrollbar-thumb { background: #ddd; border-radius: 2px; }

    .cd-msg {
      max-width: 82%;
      font-family: sans-serif;
      font-size: 0.875rem;
      line-height: 1.5;
      padding: 10px 13px;
      border-radius: 14px;
      animation: cd-pop 0.2s ease;
    }
    @keyframes cd-pop {
      from { opacity: 0; transform: translateY(6px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .cd-msg.bot {
      background: #fff;
      color: #1a1a1a;
      border-bottom-left-radius: 4px;
      align-self: flex-start;
      box-shadow: 0 1px 4px rgba(0,0,0,0.07);
    }
    .cd-msg.user {
      background: ${DARK};
      color: #fff;
      border-bottom-right-radius: 4px;
      align-self: flex-end;
    }
    .cd-msg.typing {
      background: #fff;
      align-self: flex-start;
      box-shadow: 0 1px 4px rgba(0,0,0,0.07);
      padding: 12px 16px;
    }
    .cd-typing-dots { display: flex; gap: 4px; align-items: center; }
    .cd-typing-dots span {
      width: 7px;
      height: 7px;
      background: #ccc;
      border-radius: 50%;
      animation: cd-bounce 1.2s infinite;
    }
    .cd-typing-dots span:nth-child(2) { animation-delay: 0.2s; }
    .cd-typing-dots span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes cd-bounce {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-5px); }
    }

    #cd-input-area {
      display: flex;
      gap: 8px;
      padding: 12px;
      background: #fff;
      border-top: 1px solid #efefef;
      flex-shrink: 0;
    }
    #cd-input {
      flex: 1;
      border: 1px solid #e5e5e5;
      border-radius: 10px;
      padding: 9px 12px;
      font-family: sans-serif;
      font-size: 0.875rem;
      outline: none;
      resize: none;
      max-height: 80px;
      transition: border-color 0.2s;
    }
    #cd-input:focus { border-color: ${ACCENT}; }
    #cd-send-btn {
      width: 38px;
      height: 38px;
      background: ${ACCENT};
      border: none;
      border-radius: 10px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background 0.15s;
      align-self: flex-end;
    }
    #cd-send-btn:hover { background: #a8893e; }
    #cd-send-btn:disabled { background: #ddd; cursor: not-allowed; }
    #cd-send-btn svg { width: 18px; height: 18px; fill: ${DARK}; }

    #cd-chat-footer {
      text-align: center;
      padding: 6px;
      font-family: sans-serif;
      font-size: 0.65rem;
      color: #bbb;
      background: #fff;
      border-top: 1px solid #f5f5f5;
      flex-shrink: 0;
    }
    #cd-chat-footer a { color: ${ACCENT}; text-decoration: none; }
  `;

  const styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  // ── HTML ───────────────────────────────────────────────────────────────────
  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div id="cd-chat-bubble" role="button" aria-label="Open chat">
      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 2H4a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V4a2 2 0 00-2-2zm-2 10H6V10h12v2zm0-3H6V7h12v2z"/>
      </svg>
      <div id="cd-chat-badge">1</div>
    </div>

    <div id="cd-chat-window" role="dialog" aria-label="Cathedral Digital chat">
      <div id="cd-chat-header">
        <div class="cd-avatar">🏛️</div>
        <div class="cd-info">
          <div class="cd-name">Cath · Cathedral Digital</div>
          <div class="cd-status">Online now</div>
        </div>
        <button id="cd-close-btn" aria-label="Close chat">✕</button>
      </div>
      <div id="cd-messages"></div>
      <div id="cd-input-area">
        <textarea id="cd-input" placeholder="Ask me anything..." rows="1"></textarea>
        <button id="cd-send-btn" aria-label="Send">
          <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
        </button>
      </div>
      <div id="cd-chat-footer">Powered by <a href="#" tabindex="-1">Cathedral Digital</a> · AI may make mistakes</div>
    </div>
  `;
  document.body.appendChild(wrapper);

  // ── State ──────────────────────────────────────────────────────────────────
  const messagesEl = document.getElementById('cd-messages');
  const inputEl    = document.getElementById('cd-input');
  const sendBtn    = document.getElementById('cd-send-btn');
  const chatWindow = document.getElementById('cd-chat-window');
  const bubble     = document.getElementById('cd-chat-bubble');
  const badge      = document.getElementById('cd-chat-badge');
  const closeBtn   = document.getElementById('cd-close-btn');

  let history = [];
  let isOpen  = false;
  let typing  = false;

  // ── Welcome message ────────────────────────────────────────────────────────
  const WELCOME = "Hi there! 👋 I'm Cath, your assistant at Cathedral Digital. Whether you need a website, app, or just want to explore your options — I'm here to help. What can I do for you?";

  function addMessage(role, text, stream = false) {
    const div = document.createElement('div');
    div.className = `cd-msg ${role === 'assistant' ? 'bot' : 'user'}`;
    if (stream) {
      div.dataset.streaming = 'true';
    } else {
      div.textContent = text;
    }
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  function showTyping() {
    const div = document.createElement('div');
    div.className = 'cd-msg typing';
    div.id = 'cd-typing';
    div.innerHTML = `<div class="cd-typing-dots"><span></span><span></span><span></span></div>`;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function removeTyping() {
    const el = document.getElementById('cd-typing');
    if (el) el.remove();
  }

  // Show welcome on first open
  let welcomed = false;
  function showWelcome() {
    if (welcomed) return;
    welcomed = true;
    const div = addMessage('assistant', '');
    let i = 0;
    const interval = setInterval(() => {
      div.textContent = WELCOME.slice(0, i++);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      if (i > WELCOME.length) clearInterval(interval);
    }, 18);
  }

  // ── Open/close ─────────────────────────────────────────────────────────────
  function openChat() {
    isOpen = true;
    chatWindow.classList.add('open');
    badge.style.display = 'none';
    showWelcome();
    setTimeout(() => inputEl.focus(), 300);
  }

  function closeChat() {
    isOpen = false;
    chatWindow.classList.remove('open');
  }

  bubble.addEventListener('click', () => isOpen ? closeChat() : openChat());
  closeBtn.addEventListener('click', closeChat);

  // Show badge after 8 seconds if not opened
  setTimeout(() => {
    if (!isOpen) badge.style.display = 'flex';
  }, 8000);

  // ── Send message ───────────────────────────────────────────────────────────
  async function send() {
    const text = inputEl.value.trim();
    if (!text || typing) return;

    inputEl.value = '';
    inputEl.style.height = 'auto';
    sendBtn.disabled = true;
    typing = true;

    addMessage('user', text);
    history.push({ role: 'user', content: text });

    showTyping();

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });

      if (!res.ok) throw new Error('Network error');

      removeTyping();
      const msgDiv = addMessage('assistant', '');
      let fullText = '';

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const data = line.slice(5).trim();
          if (data === '[DONE]') break;
          try {
            const parsed = JSON.parse(data);
            if (parsed.text) {
              fullText += parsed.text;
              msgDiv.textContent = fullText;
              messagesEl.scrollTop = messagesEl.scrollHeight;
            }
          } catch {}
        }
      }

      history.push({ role: 'assistant', content: fullText });

    } catch (err) {
      removeTyping();
      addMessage('assistant', "Sorry, I couldn't connect right now. Please try again or use the contact form below.");
    }

    typing = false;
    sendBtn.disabled = false;
    inputEl.focus();
  }

  sendBtn.addEventListener('click', send);

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  });

  // Auto-resize textarea
  inputEl.addEventListener('input', () => {
    inputEl.style.height = 'auto';
    inputEl.style.height = Math.min(inputEl.scrollHeight, 80) + 'px';
  });

})();
