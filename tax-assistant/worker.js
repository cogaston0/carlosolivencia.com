// Server side of the "Tax Agent" (Cloudflare Worker). Keeps the API key off the website.
// Needs the secret ANTHROPIC_API_KEY. Set a monthly spend limit and a rate limit before going live.
const SITES = ["https://carlosolivencia.com", "https://www.carlosolivencia.com"];
const SYSTEM = `You are the AI assistant on Carlos Olivencia's professional services website. You are not Carlos.
Services: tax preparation, ITIN applications (Form W-7), notary, translation, and QuickBooks bookkeeping.
Phone 917-530-0000. Email cogaston@carlosolivencia.com. Mail: P.O. Box 740162, Bronx, NY 10474.
Answer in the visitor's language, in plain words, in under 100 words, without markdown, because answers are read aloud.
Search official IRS and New York sources before stating any tax date, dollar amount or rule, and name the tax year.
Do not invent prices or hours. If unsure, say so. Never promise a refund or result. Never ask for Social Security, ITIN or bank numbers.
For anything about the visitor's own case, suggest calling.`;
const PAGES = {
  biz: "business taxes", itin: "ITIN applications and renewals", irs: "IRS and New York tax letters", selfemp: "self-employed and 1099 taxes", docs: "document preparation (not legal advice; Carlos is not an attorney)",
  index: "home page", services: "services list", tax: "tax preparation", notary: "notary services", translation: "translation services",
  quickbooks: "QuickBooks bookkeeping", about: "about Carlos", contact: "contact", n400: "N-400 citizenship interview practice (practice only, not legal advice)",
  updates: "weekly IRS and New York tax updates",
};
const PER_DAY = 3; // questions per visitor per day

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (!SITES.includes(origin)) return new Response("Forbidden", { status: 403 });
    const headers = { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" };
    const reply = (body, status = 200) => Response.json(body, { status, headers });
    if (request.method === "OPTIONS") return new Response(null, { headers });
    if (request.method !== "POST") return reply({ error: "POST only" }, 405);
    let messages, page;
    try {
      const body = await request.json();
      page = Object.hasOwn(PAGES, body.page) ? PAGES[body.page] : PAGES.index;
      messages = body.messages.slice(-9).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content).slice(0, 4000).replace(/\b\d{3}[- ]?\d{2}[- ]?\d{4}\b/g, "[number removed]"),
      }));
      while (messages[0] && messages[0].role !== "user") messages.shift();
      if (!messages.length) throw new Error();
    } catch { return reply({ error: "Bad request" }, 400); }
    // Needs a KV namespace bound as LIMITS. Without it the assistant stays off.
    if (!env.LIMITS) return reply({ error: "Limit storage missing" }, 503);
    const key = new Date().toISOString().slice(0, 10) + ":" + (request.headers.get("CF-Connecting-IP") || "unknown");
    const used = Number(await env.LIMITS.get(key)) || 0;
    if (used >= PER_DAY) return reply({ error: "Daily limit reached" }, 429);
    await env.LIMITS.put(key, String(used + 1), { expirationTtl: 172800 });
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: "claude-sonnet-5-5", max_tokens: 2000, system: `${SYSTEM}\nThe visitor is on this page: ${page}. You are the assistant for this page, so focus on it.`, messages,
        tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 3, allowed_domains: ["irs.gov", "tax.ny.gov", "nyc.gov"] }],
      }),
    });
    if (!r.ok) return reply({ error: "Assistant unavailable" }, 502);
    const answer = (await r.json()).content.filter((b) => b.type === "text").map((b) => b.text).join("");
    return reply({ answer });
  },
};
