// Client login for carlosolivencia.com (Cloudflare Worker). Paste into a Worker named client-portal.
// Needs: D1 database bound as DB. Secrets: DATA_KEY (32+ random characters), RESEND_API_KEY.
// Variables: STAFF_EMAILS (comma separated), MAIL_FROM (an address on your verified domain).
const SITES = ["https://carlosolivencia.com", "https://www.carlosolivencia.com"];
const MIN = 60, CODE_LIFE = 10 * MIN, IDLE = 30 * MIN, SESSION_LIFE = 8 * 60 * MIN, LOCK = 15 * MIN;
const TABLES = [
  "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, lang TEXT NOT NULL DEFAULT 'en', active INTEGER NOT NULL DEFAULT 1, secret TEXT, enrolled INTEGER NOT NULL DEFAULT 0, step INTEGER NOT NULL DEFAULT 0, fails INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS codes (email TEXT PRIMARY KEY, hash TEXT NOT NULL, expires INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS hits (k TEXT NOT NULL, at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS tickets (hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, seen INTEGER NOT NULL, expires INTEGER NOT NULL)",
];
const enc = new TextEncoder();
const now = () => Math.floor(Date.now() / 1000);
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const token = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const sha = async (s) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
async function mac(env, s) {
  const k = await crypto.subtle.importKey("raw", enc.encode(env.DATA_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(s)));
}
async function boxKey(env) {
  const raw = await crypto.subtle.digest("SHA-256", enc.encode("box:" + env.DATA_KEY));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function seal(env, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return b64(iv) + "." + b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await boxKey(env), bytes));
}
async function open(env, text) {
  const [iv, data] = text.split(".");
  return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, await boxKey(env), unb64(data)));
}
// Phone app codes (the standard 6-digit, 30-second kind).
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function base32(bytes) {
  let bits = 0, value = 0, out = "";
  for (const b of bytes) {
    value = ((value << 8) | b) & 0xffffff; bits += 8;
    while (bits >= 5) { out += B32[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  return bits ? out + B32[(value << (5 - bits)) & 31] : out;
}
async function appCode(secret, step) {
  const counter = new ArrayBuffer(8);
  new DataView(counter).setUint32(4, step);
  const k = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const h = new Uint8Array(await crypto.subtle.sign("HMAC", k, counter));
  const o = h[19] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1000000).padStart(6, "0");
}
const staffList = (env) => String(env.STAFF_EMAILS || "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
const cleanEmail = (v) => {
  const e = String(v || "").trim().toLowerCase();
  return e.length <= 254 && /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(e) ? e : "";
};
async function sendMail(env, to, subject, text) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, text }),
  });
  if (!r.ok) console.log("email failed", r.status);
}
// Counts an attempt and says whether it is still within the limit.
async function allow(db, key, max) {
  const t = now();
  await db.prepare("DELETE FROM hits WHERE at < ?").bind(t - LOCK).run();
  await db.prepare("INSERT INTO hits (k, at) VALUES (?, ?)").bind(key, t).run();
  const row = await db.prepare("SELECT COUNT(*) AS n FROM hits WHERE k = ?").bind(key).first();
  return row.n <= max;
}

const returnStates=new Set(["none","received","requested","documents","review","signature","filed","accepted","action"]);

// Document intake is intentionally staging-only. No production upload or retrieval is enabled.
const docTypes = new Set(["w2","1099","identity","business","other"]);
const docAccess = me => !!me && !me.pending && !!me.enrolled;
const docId = v => typeof v === "string" && /^[a-f0-9]{32}$/.test(v);
const MAX_DOC = 5 * 1024 * 1024;
function fileType(a) {
  if(a.length>=5 && a[0]===37 && a[1]===80 && a[2]===68 && a[3]===70 && a[4]===45)return "application/pdf";
  if(a.length>=8 && [137,80,78,71,13,10,26,10].every((v,i)=>a[i]===v))return "image/png";
  if(a.length>=3 && a[0]===255 && a[1]===216 && a[2]===255)return "image/jpeg";
  return "";
}
async function docAudit(db,id,actor,event){await db.prepare("INSERT INTO document_audit(document_id,actor_id,event) VALUES(?,?,?)").bind(id,actor,event).run()}
async function documentRoute({request,env,db,me,reply,headers,path}) {
  if(env.DOCUMENT_MODE!=="synthetic-staging" || env.TEST_ORIGIN!=="http://localhost:8787" || new URL(request.url).hostname==="client-portal.facesmart.workers.dev" || !env.DOCUMENTS)return reply({error:"disabled"},503);
  if(!docAccess(me))return reply({error:"signin"},401);
  if(!(await allow(db,"docs:"+me.id,30)))return reply({error:"wait"},429);
  if(request.method==="GET" && path==="/documents"){
    const year=Number(new URL(request.url).searchParams.get("year"));
    if(!Number.isInteger(year)||year<2020||year>2026)return reply({error:"fields"},400);
    const client=me.staff?Number(new URL(request.url).searchParams.get("client")):me.id;
    if(!Number.isSafeInteger(client)||client<1)return reply({error:"fields"},400);
    const {results}=await db.prepare("SELECT id,tax_year,category,mime,size,status,created_at FROM tax_documents WHERE user_id=? AND tax_year=? ORDER BY created_at DESC LIMIT 100").bind(client,year).all();
    return reply({documents:results});
  }
  if(request.method==="POST" && path==="/documents/upload"){
    if(me.staff)return reply({error:"staff"},403);
    const year=Number(request.headers.get("X-Tax-Year")),category=request.headers.get("X-Document-Category");
    if(!Number.isInteger(year)||year<2020||year>2026||!docTypes.has(category))return reply({error:"fields"},400);
    const declared=request.headers.get("Content-Length");
    if(declared!==null && (!/^\d+$/.test(declared)||Number(declared)>MAX_DOC))return reply({error:"size"},413);
    if(!request.body)return reply({error:"fields"},400);
    const reader=request.body.getReader(), chunks=[];let total=0;
    for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_DOC){await reader.cancel();return reply({error:"size"},413)}chunks.push(value)}
    const data=new Uint8Array(total);let offset=0;for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.byteLength}
    const mime=fileType(data);if(!mime||request.headers.get("Content-Type")!==mime)return reply({error:"type"},415);
    const id=token().slice(0,32),key="quarantine/"+id;
    // Reserve metadata before storing. Unfinished records cannot be released or downloaded.
    await db.batch([db.prepare("INSERT INTO tax_documents(id,user_id,tax_year,category,mime,size,status,object_key) VALUES(?,?,?,?,?,?,'uploading',?)").bind(id,me.id,year,category,mime,total,key),db.prepare("INSERT INTO document_audit(document_id,actor_id,event) VALUES(?,?,'reserved')").bind(id,me.id)]);
    try{
      await env.DOCUMENTS.put(key,data,{httpMetadata:{contentType:"application/octet-stream"}});
      await db.batch([db.prepare("UPDATE tax_documents SET status='quarantined' WHERE id=? AND status='uploading'").bind(id),db.prepare("INSERT INTO document_audit(document_id,actor_id,event) VALUES(?,?,'quarantined')").bind(id,me.id)]);
    }catch{try{await env.DOCUMENTS.delete(key)}catch{};await db.prepare("UPDATE tax_documents SET status='failed' WHERE id=? AND status='uploading'").bind(id).run();return reply({error:"server"},500)}
    return reply({id,status:"quarantined"},201);
  }
  // Fail closed: no download/release route until trusted scanner integration and review.
  return reply({error:"missing"},404);
}

const routes = {
  async "GET /me/return-status"({db,me}){if(!me||me.pending||me.staff)return [{error:"signin"},401];const row=await db.prepare("SELECT status FROM tax_workflow WHERE user_id=? AND tax_year=2026").bind(me.id).first();return [{status:row?.status||"none"}]},
  async "POST /staff/return-status"({env,db,me,body}){if(!me?.staff)return [{error:"staff"},403];if(!Number.isSafeInteger(body.id)||!returnStates.has(body.status))return [{error:"fields"},400];const user=await db.prepare("SELECT id,email FROM users WHERE id=? AND active=1 AND pending=0").bind(body.id).first();if(!user||staffList(env).includes(user.email))return [{error:"missing"},404];await db.batch([db.prepare("INSERT INTO tax_workflow(user_id,tax_year,status,updated_at) VALUES(?,2026,?,CURRENT_TIMESTAMP) ON CONFLICT(user_id,tax_year) DO UPDATE SET status=excluded.status,updated_at=CURRENT_TIMESTAMP").bind(user.id,body.status),db.prepare("INSERT INTO tax_workflow_audit(user_id,tax_year,status,actor_id) VALUES(?,2026,?,?)").bind(user.id,body.status,me.id)]);return [{ok:true}]},
  // Step 1: email a code. New people get one too: that is how an account is created.
  async "POST /auth/start"({ env, db, body, ip, ctx }) {
    const email = cleanEmail(body.email);
    if (!email) return [{ error: "email" }, 400];
    if (!(await allow(db, "ip:" + ip, 10)) || !(await allow(db, "to:" + email, 3))) return [{ error: "wait" }, 429];
    const user = await db.prepare("SELECT active FROM users WHERE email = ?").bind(email).first();
    // Blocked people get nothing. Codes to new addresses are capped so the form cannot be used to flood inboxes.
    if (user ? user.active : staffList(env).includes(email) || (await allow(db, "new", 20))) {
      const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0");
      await db.prepare("INSERT OR REPLACE INTO codes (email, hash, expires, tries) VALUES (?, ?, ?, 0)")
        .bind(email, await mac(env, email + ":" + code), now() + CODE_LIFE).run();
      const es = body.lang === "es";
      ctx.waitUntil(sendMail(env, email,
        es ? "Su código de acceso" : "Your sign-in code",
        es ? `Su código es ${code}. Vence en 10 minutos. Si no lo pidió, no haga nada.` : `Your code is ${code}. It expires in 10 minutes. If you did not ask for it, do nothing.`));
    }
    return [{ ok: true }];
  },
  // Step 2: check the emailed code.
  async "POST /auth/code"({ env, db, body, ip }) {
    const email = cleanEmail(body.email);
    if (!(await allow(db, "try:" + ip, 20))) return [{ error: "wait" }, 429];
    const row = await db.prepare("UPDATE codes SET tries = tries + 1 WHERE email = ? AND tries < 5 AND expires > ? RETURNING hash").bind(email, now()).first();
    if (!row || row.hash !== (await mac(env, email + ":" + String(body.code || "").trim()))) return [{ error: "code" }, 401];
    const used = await db.prepare("DELETE FROM codes WHERE email = ? AND hash = ?").bind(email, row.hash).run();
    if (!used.meta.changes) return [{ error: "code" }, 401];
    // The email is now proven. A new person gets an account that waits for staff approval.
    const isStaff = staffList(env).includes(email);
    await db.prepare("INSERT OR IGNORE INTO users (email, name, lang, pending) VALUES (?, ?, ?, ?)")
      .bind(email, isStaff ? email.split("@")[0] : "", body.lang === "es" ? "es" : "en", isStaff ? 0 : 1).run();
    const user = await db.prepare("SELECT * FROM users WHERE email = ? AND active = 1").bind(email).first();
    if (!user) return [{ error: "code" }, 401];
    const ticket = token();
    await db.prepare("DELETE FROM tickets WHERE expires < ? OR user_id = ?").bind(now(), user.id).run();
    await db.prepare("INSERT INTO tickets (hash, user_id, expires) VALUES (?, ?, ?)").bind(await sha(ticket), user.id, now() + CODE_LIFE).run();
    if (user.enrolled) return [{ step: "app", ticket }];
    const secret = crypto.getRandomValues(new Uint8Array(20));
    await db.prepare("UPDATE users SET secret = ?, step = 0 WHERE id = ?").bind(await seal(env, secret), user.id).run();
    const key = base32(secret);
    const uri = `otpauth://totp/Carlos%20Olivencia:${encodeURIComponent(email)}?secret=${key}&issuer=Carlos%20Olivencia`;
    return [{ step: "setup", ticket, key, uri }];
  },
  // Step 3: check the phone app code and sign in.
  async "POST /auth/app"({ env, db, body, ctx }) {
    const t = now();
    const user = await db.prepare("SELECT u.*, k.hash AS ticket FROM tickets k JOIN users u ON u.id = k.user_id WHERE k.hash = ? AND k.expires > ? AND u.active = 1")
      .bind(await sha(String(body.ticket || "")), t).first();
    if (!user || !user.secret) return [{ error: "expired" }, 401];
    if (user.locked_until > t) return [{ error: "locked" }, 429];
    if (user.locked_until) await db.prepare("UPDATE users SET fails = 0, locked_until = 0 WHERE id = ? AND locked_until <= ?").bind(user.id, t).run();
    const attempt = await db.prepare("UPDATE users SET fails = fails + 1 WHERE id = ? AND fails < 5 RETURNING fails").bind(user.id).first();
    if (!attempt) return [{ error: "locked" }, 429];
    const secret = await open(env, user.secret);
    let match = 0;
    for (const s of [-1, 0, 1].map((d) => Math.floor(t / 30) + d)) {
      if ((await appCode(secret, s)) === String(body.code || "").trim()) match = s;
    }
    const fresh = match && (await db.prepare("UPDATE users SET step = ? WHERE id = ? AND step < ?").bind(match, user.id, match).run()).meta.changes;
    if (!fresh) {
      if (attempt.fails >= 5) await db.prepare("UPDATE users SET locked_until = ? WHERE id = ?").bind(t + LOCK, user.id).run();
      return [{ error: "code" }, 401];
    }
    const used = await db.prepare("DELETE FROM tickets WHERE hash = ?").bind(user.ticket).run();
    if (!used.meta.changes) return [{ error: "expired" }, 401];
    await db.prepare("UPDATE users SET fails = 0, locked_until = 0, enrolled = 1 WHERE id = ?").bind(user.id).run();
    if (!user.enrolled) ctx.waitUntil(sendMail(env, user.email, "Phone app added / Aplicación agregada",
      "A phone app was just set up for your sign-in. If this was not you, call 917-530-0000.\n\nSe agregó una aplicación a su acceso. Si no fue usted, llame al 917-530-0000."));
    const session = token();
    await db.prepare("DELETE FROM sessions WHERE expires < ? OR seen < ?").bind(t, t - IDLE).run();
    await db.prepare("INSERT INTO sessions (hash, user_id, seen, expires) VALUES (?, ?, ?, ?)").bind(await sha(session), user.id, t, t + SESSION_LIFE).run();
    return [{ token: session }];
  },
  async "GET /me"({ me }) {
    return me ? [{ name: me.name, email: me.email, lang: me.lang, staff: me.staff, pending: !me.staff && !!me.pending }] : [{ error: "signin" }, 401];
  },
  // A new person gives their name once; staff are told someone is waiting.
  async "POST /me/name"({ env, db, me, body, ctx }) {
    if (!me) return [{ error: "signin" }, 401];
    const name = String(body.name || "").trim().slice(0, 100);
    if (!name) return [{ error: "name" }, 400];
    const r = await db.prepare("UPDATE users SET name = ? WHERE id = ? AND name = ''").bind(name, me.id).run();
    if (r.meta.changes) {
      for (const to of staffList(env)) ctx.waitUntil(sendMail(env, to, "New account waiting for approval",
        `${name} (${me.email}) created an account. Sign in at https://carlosolivencia.com/client-login.html to approve or remove it.`));
    }
    return [{ ok: true }];
  },
  async "POST /auth/logout"({ db, me }) {
    if (me) await db.prepare("DELETE FROM sessions WHERE hash = ?").bind(me.hash).run();
    return [{ ok: true }];
  },
  // Staff page: only emails listed in STAFF_EMAILS.
  async "GET /staff/clients"({ env, db, me }) {
    if (!me?.staff) return [{ error: "staff" }, 403];
    const staff = staffList(env);
    const { results } = await db.prepare("SELECT u.id,u.name,u.email,u.lang,u.active,u.enrolled,u.pending,w.status AS return_status FROM users u LEFT JOIN tax_workflow w ON u.id=w.user_id AND w.tax_year=2026 ORDER BY u.pending DESC,u.name COLLATE NOCASE").all();
    return [{ clients: results.filter((u) => !staff.includes(u.email)) }];
  },
  async "POST /staff/add"({ env, db, me, body }) {
    if (!me?.staff) return [{ error: "staff" }, 403];
    const email = cleanEmail(body.email), name = String(body.name || "").trim().slice(0, 100);
    if (!email || !name) return [{ error: "fields" }, 400];
    if (staffList(env).includes(email)) return [{ error: "exists" }, 409];
    const r = await db.prepare("INSERT OR IGNORE INTO users (email, name, lang) VALUES (?, ?, ?)").bind(email, name, body.lang === "es" ? "es" : "en").run();
    return r.meta.changes ? [{ ok: true }] : [{ error: "exists" }, 409];
  },
  async "POST /staff/change"({ env, db, me, body, ctx }) {
    if (!me?.staff) return [{ error: "staff" }, 403];
    const user = await db.prepare("SELECT id, email, lang, pending FROM users WHERE id = ?").bind(Number(body.id) || 0).first();
    if (!user || staffList(env).includes(user.email)) return [{ error: "missing" }, 404];
    const sql = {
      approve: "UPDATE users SET pending = 0 WHERE id = ?",
      off: "UPDATE users SET active = 0 WHERE id = ?",
      on: "UPDATE users SET active = 1 WHERE id = ?",
      reset: "UPDATE users SET secret = NULL, enrolled = 0, step = 0, fails = 0, locked_until = 0 WHERE id = ?",
      remove: "DELETE FROM users WHERE id = ?",
    };
    if (!Object.hasOwn(sql, body.action)) return [{ error: "action" }, 400];
    if(body.action==="remove"){if(await db.prepare("SELECT id FROM tax_documents WHERE user_id=? LIMIT 1").bind(user.id).first())return [{error:"retention"},409];await db.batch([db.prepare("DELETE FROM tax_workflow WHERE user_id=?").bind(user.id),db.prepare("DELETE FROM tax_workflow_audit WHERE user_id=?").bind(user.id),db.prepare(sql[body.action]).bind(user.id)])}else await db.prepare(sql[body.action]).bind(user.id).run();
    if (body.action === "approve" && user.pending) {
      ctx.waitUntil(sendMail(env, user.email, user.lang === "es" ? "Su cuenta fue aprobada" : "Your account is approved",
        (user.lang === "es" ? "Su cuenta fue aprobada. Entre en " : "Your account is approved. Sign in at ") + "https://carlosolivencia.com/client-login.html"));
    }
    if (body.action !== "on" && body.action !== "approve") { // end any open sign-in right away
      await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id).run();
      await db.prepare("DELETE FROM tickets WHERE user_id = ?").bind(user.id).run();
      await db.prepare("DELETE FROM codes WHERE email = ?").bind(user.email).run();
    }
    return [{ ok: true }];
  },
};

async function whoIs(env, db, request) {
  const bearer = (request.headers.get("Authorization") || "").replace(/^Bearer /, "");
  if (!bearer) return null;
  const hash = await sha(bearer), t = now();
  const user = await db.prepare("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.hash = ? AND s.expires > ? AND s.seen > ? AND u.active = 1")
    .bind(hash, t, t - IDLE).first();
  if (!user) return null;
  await db.prepare("UPDATE sessions SET seen = ? WHERE hash = ?").bind(t, hash).run();
  return { ...user, hash, staff: staffList(env).includes(user.email) };
}

let ready = false;
export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get("Origin") || "";
    const sites = env.TEST_ORIGIN ? [...SITES, env.TEST_ORIGIN] : SITES;
    if (!sites.includes(origin)) return new Response("Forbidden", { status: 403 });
    const headers = {
      "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Tax-Year, X-Document-Category",
      "Access-Control-Allow-Methods": "GET, POST", "Cache-Control": "no-store", Vary: "Origin",
    };
    const reply = (body, status = 200) => Response.json(body, { status, headers });
    if (request.method === "OPTIONS") return new Response(null, { headers });
    const path = new URL(request.url).pathname;
    const isDocument = path === "/documents" || path.startsWith("/documents/");
    const route = routes[request.method + " " + path];
    if (!route && !isDocument) return reply({ error: "missing" }, 404);
    if (!env.DB || String(env.DATA_KEY || "").length < 32 || !env.RESEND_API_KEY || !env.MAIL_FROM) return reply({ error: "setup" }, 503);
    try {
      const db = env.DB;
      if (!ready) {
        await db.batch([...TABLES,"CREATE TABLE IF NOT EXISTS tax_documents(id TEXT PRIMARY KEY,user_id INTEGER NOT NULL,tax_year INTEGER NOT NULL,category TEXT NOT NULL,mime TEXT NOT NULL,size INTEGER NOT NULL,status TEXT NOT NULL,object_key TEXT NOT NULL UNIQUE,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)","CREATE INDEX IF NOT EXISTS tax_documents_owner ON tax_documents(user_id,tax_year)","CREATE TABLE IF NOT EXISTS document_audit(id INTEGER PRIMARY KEY AUTOINCREMENT,document_id TEXT NOT NULL,actor_id INTEGER NOT NULL,event TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)","CREATE TABLE IF NOT EXISTS tax_workflow(user_id INTEGER NOT NULL,tax_year INTEGER NOT NULL,status TEXT NOT NULL,updated_at TEXT NOT NULL,PRIMARY KEY(user_id,tax_year))","CREATE TABLE IF NOT EXISTS tax_workflow_audit(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,tax_year INTEGER NOT NULL,status TEXT NOT NULL,actor_id INTEGER NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)"].map(q=>db.prepare(q)));
        // Adds the approval column to a database made by the first version.
        await db.prepare("ALTER TABLE users ADD COLUMN pending INTEGER NOT NULL DEFAULT 0").run()
          .catch((e) => { if (!/duplicate column/i.test(e.message)) throw e; });
        ready = true;
      }
      const me = await whoIs(env, db, request);
      if(isDocument) return await documentRoute({request,env,db,me,reply,headers,path});
      const body = request.method === "POST" ? JSON.parse((await request.text()).slice(0, 4000) || "{}") : {};
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const [data, status] = await route({ env, db, body, me, ip, ctx });
      return reply(data, status);
    } catch (e) {
      console.log("portal error");
      return reply({ error: "server" }, 500);
    }
  },
};
