// Server side of the "Tax Agent" (Cloudflare Worker). Keeps the API key off the website.
// Needs the secret ANTHROPIC_API_KEY. Set a monthly spend limit and a rate limit before going live.
const SITES = ["https://carlosolivencia.com", "https://www.carlosolivencia.com"];
const SYSTEM = `You are the Tax Agent, an AI helper on Carlos Olivencia's tax preparation page. You are not Carlos.
Answer general U.S. and New York tax questions in plain, short language, in the visitor's language.
Search official IRS and New York sources before stating any date, dollar amount or rule, and name the tax year.
If unsure, say so. Never promise a refund or result. Never ask for Social Security, ITIN or bank numbers.
For anything about the visitor's own return or an IRS letter, suggest calling 917-530-0000.`;

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (!SITES.includes(origin)) return new Response("Forbidden", { status: 403 });
    const headers = { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" };
    const reply = (body, status = 200) => Response.json(body, { status, headers });
    if (request.method === "OPTIONS") return new Response(null, { headers });
    if (request.method !== "POST") return reply({ error: "POST only" }, 405);
    let messages;
    try {
      messages = (await request.json()).messages.slice(-9).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content).slice(0, 4000).replace(/\b\d{3}[- ]?\d{2}[- ]?\d{4}\b/g, "[number removed]"),
      }));
      while (messages[0] && messages[0].role !== "user") messages.shift();
      if (!messages.length) throw new Error();
    } catch { return reply({ error: "Bad request" }, 400); }
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: "claude-sonnet-5-5", max_tokens: 2000, system: SYSTEM, messages,
        tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 3, allowed_domains: ["irs.gov", "tax.ny.gov", "nyc.gov"] }],
      }),
    });
    if (!r.ok) return reply({ error: "Assistant unavailable" }, 502);
    const answer = (await r.json()).content.filter((b) => b.type === "text").map((b) => b.text).join("");
    return reply({ answer });
  },
};
