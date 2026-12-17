/* "What do I need?" questions and personal list of tax papers. Checklist answers stay on the page unless shared by the visitor. */
(()=>{"use strict";
const UI={en:{h:"What do I need for my taxes?",intro:"Tap your answers. You will get your own list, and where to get each paper. For your 2026 tax return (filed in 2027).",safe:"We never ask for your Social Security, ITIN or bank numbers. Your answers are not saved.",yes:"Yes",no:"No",go:"Show my list",need:"Please answer every question.",list:"Your list",how:"How to get it: ",ask:"Ask the assistant",call:"Do my taxes for me: 917-530-0000",print:"Print my list",again:"Start over",note:"This is a starting list. Your situation may need more papers."},
es:{h:"¿Qué necesito para mis impuestos?",intro:"Toque sus respuestas. Recibirá su propia lista y dónde conseguir cada papel. Para su declaración de 2026 (se presenta en 2027).",safe:"Nunca le pedimos números de Seguro Social, ITIN ni de banco. Sus respuestas no se guardan.",yes:"Sí",no:"No",go:"Ver mi lista",need:"Conteste todas las preguntas.",list:"Su lista",how:"Cómo conseguirlo: ",ask:"Preguntar al asistente",call:"Háganme los impuestos: 917-530-0000",print:"Imprimir mi lista",again:"Empezar de nuevo",note:"Esta es una lista inicial. Su caso puede necesitar más papeles."}};
/* each question: id, English, Spanish */
const Q=[["job","Did you work for an employer who paid you a W-2?","¿Trabajó para un patrono que le da un W-2?"],
["self","Did you work for yourself (gig, cash, 1099, own business)?","¿Trabajó por su cuenta (apps, efectivo, 1099, negocio propio)?"],
["unemp","Did you get unemployment money?","¿Cobró desempleo?"],
["ss","Did you get Social Security or a pension?","¿Recibió Seguro Social o una pensión?"],
["bank","Did you earn bank interest or sell stocks or crypto?","¿Ganó intereses del banco o vendió acciones o criptomonedas?"],
["kids","Do you have children or other people you support?","¿Tiene hijos u otras personas que mantiene?"],
["care","Did you pay for child care or after-school?","¿Pagó cuido de niños o programa después de la escuela?"],
["school","Did you or a dependent pay for college?","¿Usted o un dependiente pagó universidad?"],
["market","Did you have health insurance from the Marketplace (NY State of Health or HealthCare.gov)?","¿Tuvo seguro médico del Mercado (NY State of Health o HealthCare.gov)?"],
["rent","Do you pay rent?","¿Paga renta?"],
["home","Do you own your home?","¿Es dueño de su casa?"],
["itin","Does anyone on the return need an ITIN (no Social Security number)?","¿Alguien en la declaración necesita un ITIN (no tiene Seguro Social)?"]];
/* each paper: when, [title, how] English, [title, how] Spanish */
const D=[
["",["Photo ID","Driver license, state ID or passport that is not expired."],["Identificación con foto","Licencia, identificación estatal o pasaporte vigente."]],
["",["Social Security cards or ITIN letters for everyone on the return","Lost a card? Ask for a new one at ssa.gov or a Social Security office."],["Tarjetas de Seguro Social o cartas de ITIN de todos","¿La perdió? Pida otra en ssa.gov o en una oficina del Seguro Social."]],
["",["Last year's tax return","Ask whoever prepared it, or get a free transcript at irs.gov/account."],["La declaración del año pasado","Pídala a quien la preparó, o saque una transcripción gratis en irs.gov/account."]],
["",["Bank information for your refund","Look at a check or your bank's app. Do not type it here."],["Datos del banco para su reembolso","Mire un cheque o la aplicación del banco. No los escriba aquí."]],
["job",["W-2 from each job","Your employer must give it to you by early February. Ask payroll, even if you no longer work there."],["W-2 de cada trabajo","El patrono debe dárselo a principios de febrero. Pídalo en nómina, aunque ya no trabaje allí."]],
["job",["Last pay stub of 2026, if you earned tips or overtime","Ask payroll or download it. Tips and overtime may lower your tax."],["Último talón de pago de 2026, si tuvo propinas u horas extra","Pídalo en nómina o descárguelo. Propinas y horas extra pueden bajar su impuesto."]],
["self",["1099 forms (1099-NEC, 1099-K, 1099-MISC)","Ask whoever paid you, or download them from the app (Uber, DoorDash, PayPal and others)."],["Formularios 1099 (1099-NEC, 1099-K, 1099-MISC)","Pídalos a quien le pagó, o bájelos de la aplicación (Uber, DoorDash, PayPal y otras)."]],
["self",["List of business income and expenses, with miles driven","Use bank statements, receipts and a mileage log."],["Lista de ingresos y gastos del negocio, con las millas","Use estados de banco, recibos y un registro de millas."]],
["unemp",["Form 1099-G (unemployment)","Sign in to your account at the New York Department of Labor (dol.ny.gov), or your state's office."],["Formulario 1099-G (desempleo)","Entre a su cuenta del Departamento del Trabajo de Nueva York (dol.ny.gov) o de su estado."]],
["ss",["SSA-1099 and pension 1099-R","Social Security: ssa.gov/myaccount. Pension: call the company that pays you."],["SSA-1099 y 1099-R de la pensión","Seguro Social: ssa.gov/myaccount. Pensión: llame a quien le paga."]],
["bank",["1099-INT, 1099-DIV, 1099-B or 1099-DA","Download them from your bank, broker or crypto app."],["1099-INT, 1099-DIV, 1099-B o 1099-DA","Bájelos de su banco, corredor o aplicación de criptomonedas."]],
["kids",["Proof each child or dependent lived with you","A school, doctor or agency letter showing the name and your address."],["Prueba de que cada hijo o dependiente vivió con usted","Carta de la escuela, médico o agencia con el nombre y su dirección."]],
["care",["Child care provider's name, address, tax number and amount paid","Ask the provider for a year-end statement."],["Nombre, dirección, número de impuestos y pago al cuido","Pida al proveedor un resumen del año."]],
["school",["Form 1098-T and receipts for books","Download it from the college's student website."],["Formulario 1098-T y recibos de libros","Bájelo de la página de estudiante de la universidad."]],
["market",["Form 1095-A","Sign in to your NY State of Health or HealthCare.gov account. Without it your return can be held up."],["Formulario 1095-A","Entre a su cuenta de NY State of Health o HealthCare.gov. Sin él su declaración puede atrasarse."]],
["rent",["How much rent you paid and your landlord's name","Use receipts, money order stubs or bank records."],["Cuánto pagó de renta y el nombre del casero","Use recibos, talones de giros o estados de banco."]],
["home",["Form 1098 (mortgage interest) and property tax bills","Your mortgage company's website, and your city or county tax office."],["Formulario 1098 (intereses hipotecarios) y recibos de impuesto de propiedad","La página del banco de su hipoteca y la oficina de impuestos."]],
["itin",["Passport for each person who needs an ITIN","Get or renew it at that country's consulate. Carlos is an IRS Certified Acceptance Agent: he can verify it and prepare Form W-7."],["Pasaporte de cada persona que necesita ITIN","Sáquelo o renuévelo en el consulado de ese país. Carlos es Agente Certificado de Aceptación del IRS: puede verificarlo y preparar el W-7."]]];
const root=document.getElementById("quiz"),ans={};let done=false;
/* All languages: our own Spanish is used for Spanish; every other language is translated from the English text. */
const chosen=()=>{const m=document.cookie.match(/(?:^|; )googtrans=\/en\/([^;]+)/);let c="";try{c=localStorage.getItem("carlosLanguage")||""}catch(e){}return c||(m?decodeURIComponent(m[1]):"")};
const pick=c=>c?(c==="es"?"es":"en"):((navigator.language||"en").startsWith("es")?"es":"en");
let lang=pick(chosen());
/* the page's own language menu, a copy of the full list in the header */
const menu=el_("select","notranslate");menu.setAttribute("translate","no");menu.setAttribute("aria-label","Language / Idioma");
function el_(tag,cls){const e=document.createElement(tag);e.className=cls;return e}
function fill(){const top=document.getElementById("siteLanguageSelect");const full=top&&top.options.length>2;menu.textContent="";menu.add(new Option("🌐 Language / Idioma",""));setTimeout(()=>{const c=chosen();if(c)menu.value=c});
if(full)Array.from(top.options).slice(1).forEach(o=>menu.add(new Option(o.text,o.value)));else{menu.add(new Option("English","en"));menu.add(new Option("Spanish","es"))}return full}
fill();let tries=0;const wait=setInterval(()=>{const top=document.getElementById("siteLanguageSelect");if((top&&top.options.length>2&&fill())||++tries>200)clearInterval(wait)},150);
menu.onchange=()=>{const c=menu.value,top=document.getElementById("siteLanguageSelect");if(!c||!top)return;if(!Array.from(top.options).some(o=>o.value===c))top.add(new Option(c,c));top.value=c;top.dispatchEvent(new Event("change",{bubbles:true}))};
document.addEventListener("change",e=>{if(e.target.id!=="siteLanguageSelect"||!e.target.value)return;const next=pick(e.target.value);if(next!==lang){lang=next;paint()}});
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const btn=(text,fn,cls)=>{const b=el("button",cls,text);b.type="button";b.onclick=fn;return b};
/* Answer by voice: one tap starts the microphone and it stays on for every question. The page reads each question; words heard while it is talking are thrown away. */
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
const V={en:{start:"🎤 Answer by voice",stop:"⏹ Stop",wait:"Starting the microphone…",listen:"🎤 Listening… say yes or no",tap:"🎤 The microphone stopped. Tap here.",blocked:"The microphone is blocked. Allow it in your phone's settings.",none:"This phone or browser cannot hear answers. Try Safari or Chrome.",note:"Your phone or browser's voice service hears what you say."},
es:{start:"🎤 Contestar hablando",stop:"⏹ Parar",wait:"Abriendo el micrófono…",listen:"🎤 Escuchando… diga sí o no",tap:"🎤 El micrófono se paró. Toque aquí.",blocked:"El micrófono está bloqueado. Permítalo en los ajustes del teléfono.",none:"Este teléfono o navegador no puede oír respuestas. Pruebe Safari o Chrome.",note:"El servicio de voz de su teléfono o navegador escucha lo que dice."}};
let talking=false,rec=null,used={},last=0,starts=[],state="wait",code="",talk=0;
function say(text){const ss=window.speechSynthesis;if(!ss)return;const u=new SpeechSynthesisUtterance(text),id=++talk,from=Date.now();u.lang=speechCode();window.femaleVoice?.(u);speaking=true;
const end=()=>{if(id===talk&&speaking){speaking=false;last=0;clearInterval(poll)}};u.onend=u.onerror=end;const poll=setInterval(()=>{const t=Date.now()-from;if(id!==talk)clearInterval(poll);else if((t>800&&!ss.speaking)||t>Math.min(1500+text.length*75,11000))end()},200);if(ss.speaking||ss.pending)ss.cancel();ss.speak(u)}
let speaking=false;
const speechCode=()=>{if(lang==="es")return"es-US";const c=chosen();return !c||c==="en"?"en-US":c==="iw"?"he":c};
function quietRec(){const r=rec;rec=null;if(r){try{r.abort()}catch(e){}}}
const clearRow=()=>{root.querySelectorAll(".q").forEach(q=>q.classList.remove("now"));root.querySelector(".qmic")?.remove();root.querySelector(".heard")?.remove()};
function hush(){talking=false;talk++;speaking=false;window.speechSynthesis?.cancel();quietRec();clearRow();const b=root.querySelector(".mic");if(b)b.textContent=V[lang].start}
function show(next){state=next;const m=root.querySelector(".qmic");if(m)m.textContent=V[lang][state]+(code&&state!=="listen"?" ("+code+")":"")}
/* every yes (true) and no (false) in the words heard, in the order said */
function answersIn(text,yesBtn,noBtn){const clean=t=>t.toLowerCase().replace(/[.,!?¿¡。，！？]/g," ").replace(/\s+/g," ").trim();
const t=" "+clean(text)+" ",found=new Map();
[[true,["yes","yeah","yep","sí",clean(yesBtn.innerText)]],[false,["no","nope",clean(noBtn.innerText)]]].forEach(([v,words])=>words.forEach(w=>{if(!w)return;const k=/[\u0E00-\u0E7F\u3040-\u30ff\u3400-\u9fff]/.test(w)?w:" "+w+" ";for(let i=t.indexOf(k);i>-1;i=t.indexOf(k,i+w.length))found.set(k[0]===" "?i+1:i,v)}));
return Array.from(found.keys()).sort((x,y)=>x-y).map(i=>found.get(i))}
function onWords(e){for(let i=e.resultIndex||0;i<e.results.length;i++){const row=root.querySelector(".q.now");if(!row)return;const [y,n]=row.querySelectorAll(".answers button"),alts=Array.from(e.results[i]).map(a=>a.transcript);
const h=root.querySelector(".heard");if(h&&alts[0])h.textContent="“"+alts[0].trim()+"”";
const norm=t=>t.toLowerCase().replace(/[.,!?¿¡。，！？]/g," ").replace(/\s+/g," ").trim(),now=norm(alts[0]||""),before=used[i]||"";if(now===before)continue;used[i]=now;
const fresh=before&&now.startsWith(before)?[now.slice(before.length)]:alts,all=fresh.map(a=>answersIn(a,y,n)).find(a=>a.length)||[];if(!all.length)continue;
if(speaking)continue;
if(Date.now()-last<900)continue;last=Date.now();(all[all.length-1]?y:n).click()}}
function listen(){quietRec();used={};code="";const r=rec=new Rec();r.lang=speechCode();r.continuous=true;r.interimResults=true;r.maxAlternatives=4;
r.onstart=r.onaudiostart=()=>{if(rec===r)show("listen")};r.onresult=e=>{if(rec===r)onWords(e)};
r.onerror=e=>{if(rec!==r)return;const err=e.error||"";if(err==="no-speech"||err==="aborted")return;code=err;if(err==="not-allowed")show("blocked");else if(err==="service-not-allowed"||err==="language-not-supported"||err==="audio-capture")show("none");else show("tap")};
/* phones stop listening on their own: start again, but not endlessly */
r.onend=()=>{if(rec!==r||!talking)return;rec=null;if(state==="blocked"||state==="none")return;const now=Date.now();starts=starts.filter(x=>now-x<10000);if(starts.length>=5){show("tap");return}starts.push(now);listen()};
show("wait");try{r.start()}catch(e){rec=null;show("tap")}}
function step(){const rows=Array.from(root.querySelectorAll(".q")),n=Q.findIndex(q=>!(q[0] in ans));clearRow();
if(n<0){hush();root.querySelector(".actions.show button").click();return}
const row=rows[n];row.classList.add("now");row.append(btn("",()=>{starts=[];listen()},"qmic"),el("p","heard"));show(state);row.scrollIntoView({behavior:"smooth",block:"center"});say(row.querySelector("b").innerText)}
function paint(){hush();const t=UI[lang],i=lang==="es"?2:1;root.textContent="";root.lang=lang;const box=root.closest("main");box.classList.toggle("notranslate",lang==="es");box.setAttribute("translate",lang==="es"?"no":"yes");
const l=el("div","langs");l.append(menu);
root.append(l,el("h1","",t.h),el("p","",t.intro),el("p","warn",t.safe));
if(Rec){const v=V[lang],box=el("div","voice");const mic=btn(v.start,()=>{if(talking){hush();return}talking=true;mic.textContent=v.stop;starts=[];state="wait";listen();step()},"mic");
box.append(mic,el("p","small",v.note));root.append(box)}
Q.forEach(q=>{const box=el("div","q");box.append(el("b","",q[i]));const r=el("div","answers");[[true,t.yes],[false,t.no]].forEach(([v,n])=>{const b=btn(n,()=>{ans[q[0]]=v;Array.from(r.children).forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",x===b)});if(done)list();if(talking)step()},ans[q[0]]===v?"on":"");b.setAttribute("aria-pressed",ans[q[0]]===v);r.append(b)});box.append(r);root.append(box)});
const msg=el("p");msg.setAttribute("role","alert");const go=el("div","actions show");go.append(btn(t.go,()=>{if(Q.some(q=>!(q[0] in ans))){msg.textContent=t.need;return}done=true;list();document.getElementById("myList").scrollIntoView({behavior:"smooth"})},"on"));root.append(go,msg);
if(done)list();}

const ESTIMATE = {
  en: {
    open: "Tap to get an estimate", self: "Do it myself", soon: "Coming soon",
    name: "Name", contact: "Phone or email", language: "Preferred language",
    review: "Preview message", heading: "Review your message",
    privacy: "The message includes your contact information and all 12 checklist answers. Leave out Social Security, ITIN and bank numbers.",
    send: "Your email or text app opens a draft for you to send. Carlos will reply with your price.",
    email: "Open email", sms: "Open text message", copy: "Copy message",
    copied: "Message copied.", paste: "If the text draft opens blank, paste the message before sending.",
    manual: "Select and copy the message from the preview.", missing: "Please fill in all three fields.",
    subject: "Tax preparation estimate request"
  },
  es: {
    open: "Toque para pedir una cotización", self: "Preparar mis propios impuestos", soon: "Próximamente",
    name: "Nombre", contact: "Teléfono o correo electrónico", language: "Idioma de preferencia",
    review: "Ver el mensaje", heading: "Revise su mensaje",
    privacy: "El mensaje incluye sus datos de contacto y las 12 respuestas. Omita los números de Seguro Social, ITIN y de cuentas bancarias.",
    send: "Su aplicación de correo o mensajes abrirá un borrador para que usted lo envíe. Carlos le responderá con el precio.",
    email: "Abrir correo", sms: "Abrir mensaje de texto", copy: "Copiar mensaje",
    copied: "Mensaje copiado.", paste: "Si se abre un borrador de texto vacío, pegue el mensaje antes de enviarlo.",
    manual: "Seleccione y copie el mensaje de la vista previa.", missing: "Complete los tres campos.",
    subject: "Solicitud de cotización para preparar impuestos"
  }
};

function addResultOptions(out) {
  const t = ESTIMATE[lang];
  const options = el("div", "result-options");
  const form = el("form", "estimate-form");
  form.id = "estimate-form";
  form.hidden = true;
  const open = btn(t.open, () => {
    form.hidden = !form.hidden;
    open.setAttribute("aria-expanded", String(!form.hidden));
    if (!form.hidden) name.focus();
  }, "estimate-open");
  open.setAttribute("aria-controls", form.id);
  open.setAttribute("aria-expanded", "false");

  function addField(labelText, autocomplete) {
    const label = el("label");
    const input = el("input", "notranslate");
    input.setAttribute("translate", "no");
    input.required = true;
    input.maxLength = 100;
    input.autocomplete = autocomplete;
    label.append(el("span", "", labelText), input);
    form.append(label);
    return input;
  }

  form.append(el("p", "", t.privacy));
  const name = addField(t.name, "name");
  const contact = addField(t.contact, "off");
  const language = addField(t.language, "language");
  const review = el("button", "", t.review);
  review.type = "submit";
  const validation = el("p");
  validation.setAttribute("role", "alert");

  const preview = el("div", "estimate-preview");
  preview.hidden = true;
  const message = el("textarea", "notranslate");
  message.readOnly = true;
  message.rows = 9;
  message.setAttribute("translate", "no");
  const heading = el("h3", "", t.heading);
  heading.id = "estimate-preview-heading";
  message.setAttribute("aria-labelledby", heading.id);
  const email = el("a", "button main", t.email);
  const sms = el("a", "button main", t.sms);
  const status = el("p");
  status.setAttribute("role", "status");
  const copy = btn(t.copy, async () => {
    try {
      await navigator.clipboard.writeText(message.value);
      status.textContent = t.copied;
    } catch {
      message.focus();
      message.select();
      status.textContent = t.manual;
    }
  });

  const channels = el("div", "actions");
  channels.append(email, sms, copy);
  preview.append(heading, message, el("p", "", t.send), channels, el("p", "", t.paste), status);
  form.append(review, validation, preview);

  form.addEventListener("input", () => {
    preview.hidden = true;
    validation.textContent = "";
    status.textContent = "";
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const fields = [name, contact, language].map(input => input.value.trim());
    if (fields.some(value => !value)) {
      validation.textContent = t.missing;
      [name, contact, language][fields.findIndex(value => !value)].focus();
      return;
    }
    const index = lang === "es" ? 2 : 1;
    const answers = Q.map(question => question[index] + " " + UI[lang][ans[question[0]] ? "yes" : "no"]);
    message.value = [
      t.subject,
      t.name + ": " + fields[0],
      t.contact + ": " + fields[1],
      t.language + ": " + fields[2],
      "",
      ...answers
    ].join("\n");
    const body = encodeURIComponent(message.value);
    email.href = "mailto:cogaston@carlosolivencia.com?subject=" + encodeURIComponent(t.subject) + "&body=" + body;
    const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    sms.href = "sms:+19175300000" + (appleMobile ? "&" : "?") + "body=" + body;
    preview.hidden = false;
    message.focus();
  });

  const selfInfo = el("p");
  selfInfo.id = "self-filing-info";
  selfInfo.hidden = true;
  const self = btn(t.self, () => {
    selfInfo.hidden = !selfInfo.hidden;
    self.setAttribute("aria-expanded", String(!selfInfo.hidden));
  });
  self.setAttribute("aria-controls", selfInfo.id);
  self.setAttribute("aria-expanded", "false");
  const phone = el("a", "", "917-530-0000");
  phone.href = "tel:+19175300000";
  selfInfo.append(el("span", "", t.soon + ". "), phone);
  options.append(open, form, self, selfInfo);
  out.append(options);
}

function list(){const t=UI[lang],i=lang==="es"?2:1;document.getElementById("result")?.remove();const out=el("div");out.id="result";root.append(out);const h=el("h2","",t.list);h.id="myList";h.style.scrollMarginTop="100px";out.append(h);addResultOptions(out);
D.filter(d=>!d[0]||ans[d[0]]).forEach(d=>{const [title,how]=d[i];const c=el("div","doc");c.append(el("h3","","✓ "+title),el("p","",t.how+how));const a=btn(t.ask,null);a.dataset.aiAsk=(lang==="es"?"¿Cómo consigo esto para mis impuestos?: ":"How do I get this for my taxes?: ")+title;a.dataset.lang=lang;const c2=chosen();if(c2&&c2!=="en"&&c2!=="es"){const n=Array.from(menu.options).find(o=>o.value===c2);a.dataset.aiAsk+=" Answer in "+(n?n.text:c2)+"."}c.append(a);out.append(c)});
out.append(el("p","warn",t.note));const acts=el("div","actions");const call=el("a","button main",t.call);call.href="tel:+19175300000";acts.append(call,btn(t.print,()=>window.print()),btn(t.again,()=>{Object.keys(ans).forEach(k=>delete ans[k]);done=false;paint();scrollTo(0,0)}));out.append(acts)}
paint();
})();
