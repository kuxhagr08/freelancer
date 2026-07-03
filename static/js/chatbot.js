/**
 * KAI — KuxhWeb AI Chatbot
 * Sends messages to Django /api/chat/ → Gemini API
 * Features: streaming-feel typing, markdown rendering,
 *           quick chips, chat history, local storage
 */

(function () {
  const launcher    = document.getElementById('kai-chat-launcher');
  const chatWindow  = document.getElementById('kai-chat-window');
  const closeBtn    = document.getElementById('kai-close');
  const clearBtn    = document.getElementById('kai-clear');
  const sendBtn     = document.getElementById('kai-send');
  const inputEl     = document.getElementById('kai-input');
  const messagesEl  = document.getElementById('kai-messages');
  const typingEl    = document.getElementById('kai-typing');
  const chips       = document.querySelectorAll('.kai-chip');

  if (!launcher || !chatWindow) return;

  // Chat conversation history (for context)
  let chatHistory = [];
  let isOpen      = false;
  let isThinking  = false;

  // ─── CSRF Token helper ────────────────────────────────────────────────────
  function getCsrf() {
    const name   = 'csrftoken';
    const cookies = document.cookie.split(';');
    for (let c of cookies) {
      const [k, v] = c.trim().split('=');
      if (k === name) return decodeURIComponent(v);
    }
    return '';
  }

  // ─── Toggle open/close ────────────────────────────────────────────────────
  function openChat() {
    chatWindow.classList.add('kai-open');
    launcher.classList.add('kai-launcher-hidden');
    isOpen = true;
    inputEl.focus();
    scrollToBottom();
  }

  function closeChat() {
    chatWindow.classList.remove('kai-open');
    launcher.classList.remove('kai-launcher-hidden');
    isOpen = false;
  }

  launcher.addEventListener('click', openChat);
  closeBtn.addEventListener('click', closeChat);

  // ─── Clear chat ───────────────────────────────────────────────────────────
  clearBtn.addEventListener('click', () => {
    chatHistory = [];
    messagesEl.innerHTML = `
      <div class="kai-msg bot">
        <div class="kai-msg-avatar">K</div>
        <div class="kai-msg-bubble">
          Chat clear kar diya! 🧹 Main phir se ready hoon. Kuch puchna hai? 😊
        </div>
      </div>`;
    scrollToBottom();
  });

  // ─── Quick Chips ──────────────────────────────────────────────────────────
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const msg = chip.dataset.msg;
      sendMessage(msg);
    });
  });

  // ─── Send on Enter ────────────────────────────────────────────────────────
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isThinking) sendMessage(inputEl.value);
    }
  });

  sendBtn.addEventListener('click', () => {
    if (!isThinking) sendMessage(inputEl.value);
  });

  // ─── Render simple markdown ──────────────────────────────────────────────
  function renderMarkdown(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code style="background:rgba(124,58,237,0.1);padding:2px 6px;border-radius:4px;font-size:0.85em;">$1</code>')
      .replace(/\n/g, '<br>');
  }

  // ─── Append message bubble ────────────────────────────────────────────────
  function appendMessage(role, text, animate = false) {
    const div = document.createElement('div');
    div.className = `kai-msg ${role}`;

    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'kai-msg-avatar';
    avatarDiv.textContent = role === 'bot' ? 'K' : 'U';

    const bubble = document.createElement('div');
    bubble.className = 'kai-msg-bubble';

    if (animate && role === 'bot') {
      // Typing animation: reveal text char by char
      bubble.innerHTML = '';
      div.appendChild(avatarDiv);
      div.appendChild(bubble);
      messagesEl.appendChild(div);
      scrollToBottom();

      const rendered = renderMarkdown(text);
      const temp = document.createElement('div');
      temp.innerHTML = rendered;
      const fullText = temp.innerHTML;
      let i = 0;

      function typeChar() {
        if (i < fullText.length) {
          bubble.innerHTML = fullText.substring(0, ++i);
          if (i % 8 === 0) scrollToBottom();
          setTimeout(typeChar, 10);
        }
      }
      typeChar();
    } else {
      bubble.innerHTML = renderMarkdown(text);
      div.appendChild(avatarDiv);
      div.appendChild(bubble);
      messagesEl.appendChild(div);
      scrollToBottom();
    }
  }

  // ─── Scroll to bottom ─────────────────────────────────────────────────────
  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  // ─── Show/hide typing indicator ───────────────────────────────────────────
  function showTyping() {
    typingEl.style.display = 'flex';
    scrollToBottom();
  }

  function hideTyping() {
    typingEl.style.display = 'none';
  }

  // ─── MAIN: Send message to backend ───────────────────────────────────────
  async function sendMessage(text) {
    text = text.trim();
    if (!text) return;

    inputEl.value = '';
    isThinking    = true;
    sendBtn.disabled = true;
    sendBtn.style.opacity = '0.5';

    // Append user bubble
    appendMessage('user', text);

    // Add to history
    chatHistory.push({ role: 'user', content: text });

    // Show typing dots
    showTyping();

    try {
      const response = await fetch('/api/chat/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCsrf(),
        },
        body: JSON.stringify({
          message: text,
          history: chatHistory.slice(-12),  // Last 12 for context
        }),
      });

      const data = await response.json();
      hideTyping();

      const reply = data.reply || 'Kuch gadbad ho gayi! Please retry karein. 🙏';

      // Add to history
      chatHistory.push({ role: 'assistant', content: reply });

      // Append with typing animation
      appendMessage('bot', reply, true);

    } catch (err) {
      hideTyping();
      appendMessage('bot', '⚠️ Network error! Please check your connection and try again.', false);
    } finally {
      isThinking       = false;
      sendBtn.disabled = false;
      sendBtn.style.opacity = '1';
      inputEl.focus();
    }
  }

})();
