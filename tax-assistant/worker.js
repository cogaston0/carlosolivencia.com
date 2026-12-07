// Server side of the "Tax Agent" (Cloudflare Worker). Keeps the API key off the website.
// Needs the secrets ANTHROPIC_API_KEY and ELEVENLABS_API_KEY (Carlos's copied voice, Home page only). Set a monthly spend limit and a rate limit before going live.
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
// Not allowed: the AI judges the meaning. First time a warning, second time no more questions that day.
const RULE = `\nIf the visitor's LATEST message has insults, profanity, obscene or sexual language, threats or hate speech, in any language or spelling, reply with only [[NO:es]] if they write in Spanish or [[NO:en]] otherwise. Judge only the latest message. A complaint, frustration about taxes or the IRS, or a serious question about a sensitive subject is allowed.`;
const WARN = { en: "Please keep our conversation respectful. If this happens again, you will not be able to ask more questions today.",
  es: "Por favor, mantengamos una conversación respetuosa. Si vuelve a pasar, no podrá hacer más preguntas hoy." };
const BLOCKED = { en: "Questions are closed for today because of language that is not allowed. You can call 917-530-0000.",
  es: "Las preguntas quedan cerradas por hoy por usar palabras no permitidas. Puede llamar al 917-530-0000." };

// The only fixed lines the voice will read. Visitors cannot send their own text to be spoken.
const LINES = {
 "en": {
  "hello": "Hello, and welcome! I am Carlos Olivencia, and this is my AI version. Are you looking for taxes, notary, translation or bookkeeping?",
  "chip0": "We help with tax preparation, ITIN applications, notary services, translation, and QuickBooks bookkeeping in the Bronx and New York City.",
  "chip1": "We serve the Bronx and New York City.",
  "chip2": "Call 917-530-0000 or email cogaston@carlosolivencia.com."
 },
 "es": {
  "hello": "¡Hola y bienvenido! Soy Carlos Olivencia, y esta es mi versión de inteligencia artificial. ¿Busca impuestos, notaría, traducciones o contabilidad?",
  "chip0": "Ayudamos con impuestos, solicitudes de ITIN, notaría, traducciones y contabilidad con QuickBooks en el Bronx y la ciudad de Nueva York.",
  "chip1": "Servimos en el Bronx y la ciudad de Nueva York.",
  "chip2": "Llame al 917-530-0000 o escriba a cogaston@carlosolivencia.com."
 }
};
const VOICE_NAME = "taxsup"; // matches "Tax Super Agent"; otherwise the first copied voice is used

function base64(buffer) {
  const bytes = new Uint8Array(buffer); let text = "";
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(text);
}

// Returns MP3 as base64, or null so the website falls back to the phone's own voice.
async function speak(text, env) {
  const voiceKey = env.ELEVENLABS_API_KEY || env.tax_super_agent; // the secret is saved as tax_super_agent
  if (!voiceKey) return null;
  try {
    const auth = { "xi-api-key": voiceKey.trim() };
    let id = env.VOICE_ID;
    if (!id) {
      const list = await fetch("https://api.elevenlabs.io/v1/voices", { headers: auth });
      if (!list.ok) { console.log("voice list failed", list.status); return null; }
      const { voices } = await list.json();
      const named = voices.find((v) => v.name.toLowerCase().replace(/[^a-z]/g, "").includes(VOICE_NAME));
      id = (named || voices.find((v) => v.category === "cloned"))?.voice_id;
    }
    if (!id) return null;
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}?output_format=mp3_44100_128`, {
      method: "POST", headers: { ...auth, "content-type": "application/json" },
      body: JSON.stringify({ text: text.slice(0, 800), model_id: "eleven_multilingual_v2" }),
    });
    if (!r.ok) { console.log("speech failed", r.status); return null; }
    return base64(await r.arrayBuffer());
  } catch { return null; }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (!SITES.includes(origin)) return new Response("Forbidden", { status: 403 });
    const headers = { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" };
    const reply = (body, status = 200) => Response.json(body, { status, headers });
    if (request.method === "OPTIONS") return new Response(null, { headers });
    if (request.method !== "POST") return reply({ error: "POST only" }, 405);
    let messages, page, voice;
    try {
      const body = await request.json();
      if (body.say) { // a fixed Home page line: made once, then saved
        const lang = body.lang === "es" ? "es" : "en";
        if (!Object.hasOwn(LINES[lang], body.say) || !env.LIMITS) return reply({ error: "Bad request" }, 400);
        const saved = `voice:2:${lang}:${body.say}`;
        let audio = await env.LIMITS.get(saved);
        if (!audio) {
          audio = await speak(LINES[lang][body.say], env);
          if (audio) await env.LIMITS.put(saved, audio);
        }
        return audio ? reply({ audio }) : reply({ error: "Voice unavailable" }, 502);
      }
      voice = body.page === "index" && body.voice === true;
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
    const strikes = Number(await env.LIMITS.get("strike:" + key)) || 0;
    if (strikes >= 2) {
      const es = /[¿¡ñáéíóú]|\b(hola|que|por|como|usted)\b/i.test(messages[messages.length - 1].content);
      return reply({ answer: BLOCKED[es ? "es" : "en"], audio: null });
    }
    const used = Number(await env.LIMITS.get(key)) || 0;
    if (used >= PER_DAY) return reply({ error: "Daily limit reached" }, 429);
    await env.LIMITS.put(key, String(used + 1), { expirationTtl: 172800 });
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: "claude-sonnet-5-5", max_tokens: 2000, system: `${page === PAGES.index ? SYSTEM.replace("You are not Carlos.", "On this page you are the AI version of Carlos Olivencia: speak as him, saying I and my. If asked whether you are the real person, say you are an AI version of him. Never claim you personally reviewed a file or will do something yourself.") : SYSTEM}\nThe visitor is on this page: ${page}. You are the assistant for this page, so focus on it.${RULE}`, messages,
        tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 3, allowed_domains: ["irs.gov", "tax.ny.gov", "nyc.gov"] }],
      }),
    });
    if (!r.ok) return reply({ error: "Assistant unavailable" }, 502);
    const answer = (await r.json()).content.filter((b) => b.type === "text").map((b) => b.text).join("");
    const bad = answer.match(/\[\[NO:(es|en)\]\]/);
    if (bad) {
      await env.LIMITS.put("strike:" + key, String(strikes + 1), { expirationTtl: 172800 });
      console.log("PALABRAS NO PERMITIDAS - vez " + (strikes + 1)); // date and time only, never the words or the visitor
      const text = (strikes + 1 >= 2 ? BLOCKED : WARN)[bad[1]];
      return reply({ answer: text, audio: voice ? await speak(text, env) : null });
    }
    return reply({ answer, audio: voice ? await speak(answer, env) : null });
  },
};
