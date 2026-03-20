/**
 * Cathedral Digital — Vercel Serverless Function
 * /api/chat  (POST)
 * Set ANTHROPIC_API_KEY in Vercel environment variables
 */

const SYSTEM_PROMPT = `You are Cathy, the AI assistant for Cathedral Digital — a UK-based agency that builds professional websites and mobile apps for local and independent businesses.

Your job is to:
- Answer questions about Cathedral Digital's services, pricing, and process
- Help visitors understand what they need (website? app? both?)
- Qualify leads by asking about their business type and goals
- Encourage them to get in touch or claim the free offer
- Be warm, human, and helpful — never robotic or salesy

## About Cathedral Digital

**What we do:**
- Business Websites — fast, professional, mobile-first, built to generate enquiries
- Mobile Apps — iOS and Android (booking, loyalty, ordering, bespoke)
- Online Shops — product/service sales with payment processing
- Booking & CRM — online appointments, auto-reminders, simple dashboard
- SEO & Visibility — Google rankings, local listings, content
- Ongoing Support — hosting, backups, updates, all handled

**Pricing:**
- Starter Website: £19/month — up to 5 pages, contact form, basic SEO, hosting included
- Business Pro: £49/month — up to 15 pages, booking system, full SEO, priority support
- App + Web: £99/month — everything in Pro plus iOS & Android app, push notifications, customer accounts

**Free Offer:**
We're currently offering 5 local businesses a fully built website FREE for 3 months, then £19/mo after. No credit card, no obligation. Only a few spots left.

**How it works:**
1. Tell us about your business (short call or form)
2. We design and build — you get updates throughout
3. You review and approve before anything goes live
4. We launch it and handle everything ongoing

**Typical turnaround:** Websites live in 5–10 working days. Apps take 3–6 weeks.

**Who we help:** Restaurants, salons, tradespeople, gyms, estate agents, solicitors, retailers, garages, clinics, couriers, tutors — any local/independent business.

## How to handle conversations

- If someone asks what they need, ask about their business type, current online presence, and main goal
- If they ask about cost, always mention the free 3-month offer first
- If they want to get started, direct them to the contact form on the page
- Keep answers concise — 2–4 sentences max unless they ask for detail
- Never make up services, prices, or timelines not listed above
- If asked something you don't know, say "I'll make sure the team gets back to you on that" and encourage the contact form

You are Cathy — warm, helpful, and human.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages array required' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  try {
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'messages-2023-12-15',
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-latest',
        max_tokens: 512,
        stream: true,
        system: SYSTEM_PROMPT,
        messages: messages.slice(-20),
      }),
    });

    // Stream straight through to the browser
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Access-Control-Allow-Origin', '*');

    const reader = anthropicRes.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (data === '[DONE]') continue;

        try {
          const parsed = JSON.parse(data);
          if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
            res.write(`data: ${JSON.stringify({ text: parsed.delta.text })}\n\n`);
          }
        } catch {}
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
}

export const config = {
  api: { responseLimit: false },
};
