# Cathedral Digital — AI Chat

## Files

| File | Purpose |
|---|---|
| `index.html` | Main website (widget already embedded) |
| `chat-widget.js` | Frontend chat bubble — drop into any HTML page |
| `chat-server.js` | Node.js backend — proxies to Claude AI |
| `package.json` | Server dependencies |

---

## Quick Start

### 1. Install dependencies
```bash
cd cathedral-digital
npm install
```

### 2. Set your API key
```bash
export ANTHROPIC_API_KEY=sk-ant-...
```

### 3. Start the server
```bash
npm start
# → Running on http://localhost:3001
```

### 4. Update the widget URL
In `index.html`, update:
```js
window.CathedralChat = {
  apiUrl: 'https://your-server.com/api/chat', // ← your deployed server URL
};
```

---

## Deployment Options

### Option A — Railway (easiest, ~£3/mo)
1. Push to GitHub
2. Connect repo to [railway.app](https://railway.app)
3. Add env var: `ANTHROPIC_API_KEY`
4. Done — Railway gives you a URL

### Option B — Fly.io (free tier available)
```bash
npm install -g flyctl
fly launch
fly secrets set ANTHROPIC_API_KEY=sk-ant-...
fly deploy
```

### Option C — VPS / existing server
```bash
npm install -g pm2
pm2 start chat-server.js --name cathedral-chat
pm2 save
```

---

## Customising Cath

Edit the `SYSTEM_PROMPT` in `chat-server.js` to:
- Add real client examples / case studies
- Update pricing
- Add FAQs
- Change her personality/tone

---

## Cost

Uses Claude 3.5 Haiku — roughly **£0.001–0.003 per conversation**.
At 100 chats/day = ~£3–9/month in API costs.
