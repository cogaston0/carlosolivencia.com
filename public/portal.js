(()=>{"use strict";
const API=location.hostname==="localhost"?"http://localhost:8787":"https://client-portal.facesmart.workers.dev";
const $=(s)=>document.querySelector(s);
const T={
en:{title:"Login / Create account",intro:"Enter your email and we will send you a 6-digit code. New here? This also creates your account.",email:"Email",send:"Send my code",check:"Check your email",sent:"Your code is on its way. It expires in 10 minutes.",code:"Email code",next:"Continue",restart:"Start over",second:"One more step",setup1:"First time only: install an authenticator app on your phone (Google Authenticator or Microsoft Authenticator).",setup2:"In the app, tap + and scan this square.",open:"On this phone? Tap here to open your app.",key:"Or type this key into the app:",appintro:"Open the authenticator app on your phone and type the 6 numbers it shows.",appcode:"Phone app code",signin:"Sign in",hello:"Welcome, ",in:"You are signed in. Coming soon to this page:",soon1:"The status of your return",soon2:"More questions for the assistant",soon3:"Sending us your tax documents",help:"Questions? Call 917-530-0000.",out:"Sign out",staff:"Staff: clients",name:"Client name",language:"Language",add:"Add client",find:"Search clients",off:"Block",on:"Unblock",reset:"Reset phone",remove:"Remove",blocked:"blocked",never:"has not set up the phone app",ready:"phone app set up",sureRemove:"Remove this client?",sureReset:"Reset this client's phone app? Confirm who they are first.",added:"Client added.",none:"No clients yet.",whoname:"What is your full name?",save:"Save",waiting:"Your account is waiting for approval. We will email you when it is ready.",thanks:"Welcome",approve:"Approve",wait:"WAITING FOR APPROVAL",e_name:"Please type your name.",
e_email:"Please check the email address.",e_wait:"Too many tries. Wait 15 minutes.",e_code:"That code is not right, or it expired.",e_locked:"Too many wrong codes. Wait 15 minutes.",e_expired:"This took too long. Please start over.",e_signin:"Please sign in again.",e_exists:"That email is already on the list.",e_fields:"Enter a name and a valid email.",e_other:"Something went wrong. Please try again or call 917-530-0000."},
es:{title:"Entrar / Crear cuenta",intro:"Escriba su correo y le enviaremos un código de 6 números. ¿Es nuevo? Así también crea su cuenta.",email:"Correo electrónico",send:"Enviar mi código",check:"Revise su correo",sent:"Su código va en camino. Vence en 10 minutos.",code:"Código del correo",next:"Continuar",restart:"Empezar de nuevo",second:"Un paso más",setup1:"Solo la primera vez: instale en su teléfono una aplicación de autenticación (Google Authenticator o Microsoft Authenticator).",setup2:"En la aplicación, toque + y escanee este cuadro.",open:"¿Está en el mismo teléfono? Toque aquí para abrir la aplicación.",key:"O escriba esta clave en la aplicación:",appintro:"Abra la aplicación en su teléfono y escriba los 6 números que muestra.",appcode:"Código de la aplicación",signin:"Entrar",hello:"Bienvenido, ",in:"Ya entró. Pronto en esta página:",soon1:"El estado de su declaración",soon2:"Más preguntas para el asistente",soon3:"Enviarnos sus documentos de impuestos",help:"¿Preguntas? Llame al 917-530-0000.",out:"Salir",staff:"Personal: clientes",name:"Nombre del cliente",language:"Idioma",add:"Añadir cliente",find:"Buscar clientes",off:"Bloquear",on:"Desbloquear",reset:"Reiniciar teléfono",remove:"Borrar",blocked:"bloqueado",never:"no ha puesto la aplicación",ready:"aplicación puesta",sureRemove:"¿Borrar este cliente?",sureReset:"¿Reiniciar la aplicación de este cliente? Primero confirme quién es.",added:"Cliente añadido.",none:"Todavía no hay clientes.",whoname:"¿Cuál es su nombre completo?",save:"Guardar",waiting:"Su cuenta espera aprobación. Le enviaremos un correo cuando esté lista.",thanks:"Bienvenido",approve:"Aprobar",wait:"ESPERA APROBACIÓN",e_name:"Escriba su nombre.",
e_email:"Revise el correo electrónico.",e_wait:"Demasiados intentos. Espere 15 minutos.",e_code:"El código no es correcto o ya venció.",e_locked:"Demasiados códigos equivocados. Espere 15 minutos.",e_expired:"Pasó mucho tiempo. Empiece de nuevo.",e_signin:"Entre otra vez.",e_exists:"Ese correo ya está en la lista.",e_fields:"Escriba un nombre y un correo válido.",e_other:"Algo salió mal. Intente otra vez o llame al 917-530-0000."}};
Object.assign(T.en,{"returnStatus":"2026 return status","statusNotice":"Status is updated manually by our office, not synchronized with the IRS or ProConnect.","documents":"Secure tax documents","linkInstructions":"Ask our office for your personal Intuit Link invitation. Use that invitation to submit tax documents securely. Do not send tax documents by ordinary email.","linkOpen":"Open Intuit Link (invited clients)","estimateOpen":"Tax checklist and fee estimate","in":"You are signed in.","statusUnavailable":"Status not available yet.","statusSaved":"Status saved.","statusLabel":"2026 return status","saveStatus":"Save status","status_received":"Intake received","status_invited":"Intuit Link invitation sent","status_documents":"Documents received","status_review":"In preparation","status_signature":"Awaiting signature","status_filed":"Filed","status_accepted":"Accepted by tax authority","status_action":"Contact office","status_none":"Not started"});Object.assign(T.es,{"returnStatus":"Estado de la declaración 2026","statusNotice":"La oficina actualiza este estado manualmente; no está sincronizado con el IRS ni ProConnect.","documents":"Documentos fiscales seguros","linkInstructions":"Solicite a nuestra oficina su invitación personal a Intuit Link. Use esa invitación para entregar documentos fiscales de forma segura. No envíe documentos fiscales por correo ordinario.","linkOpen":"Abrir Intuit Link (clientes invitados)","estimateOpen":"Lista de documentos y estimado","in":"Ha iniciado sesión.","statusUnavailable":"Estado aún no disponible.","statusSaved":"Estado guardado.","statusLabel":"Estado de declaración 2026","saveStatus":"Guardar estado","status_received":"Solicitud recibida","status_invited":"Invitación a Intuit Link enviada","status_documents":"Documentos recibidos","status_review":"En preparación","status_signature":"Pendiente de firma","status_filed":"Presentada","status_accepted":"Aceptada por la agencia fiscal","status_action":"Contacte la oficina","status_none":"Sin comenzar"});
const states=["none","received","invited","documents","review","signature","filed","accepted","action"];let returnState="";function paintStatus(){ $("#return-status").textContent=returnState&&states.includes(returnState)?t("status_"+returnState):t("statusUnavailable") }
// sessionStorage: the sign-in ends when the tab is closed.
const store={get:(k)=>{try{return sessionStorage.getItem(k)||""}catch{return""}},set:(k,v)=>{try{v?sessionStorage.setItem(k,v):sessionStorage.removeItem(k)}catch{}}};
let lang=store.get("portalLang")||((navigator.language||"").startsWith("es")?"es":"en");
let token=store.get("portalToken"),email="",ticket="",me=null,clients=[];
const t=(k)=>T[lang][k];
function words(){
  document.documentElement.lang=lang;
  document.querySelectorAll("[data-t]").forEach((el)=>{el.textContent=t(el.dataset.t)});
  $("#lang").textContent=lang==="en"?"Español":"English";
  if(me){greet();list();paintStatus()}
}
function say(key){const m=$("#msg");m.textContent=key?t(key):"";m.hidden=!key}
function show(...ids){document.querySelectorAll("main section").forEach((s)=>{s.hidden=!ids.includes(s.id)})}
async function api(path,body){
  const headers={};if(token)headers.Authorization="Bearer "+token;if(body)headers["Content-Type"]="application/json";
  let r,data={};
  try{r=await fetch(API+path,{method:body?"POST":"GET",headers,body:body?JSON.stringify(body):undefined});data=await r.json()}catch{throw"e_other"}
  if(!r.ok){
    if(data.error==="signin")signedOut();
    throw T.en["e_"+data.error]?"e_"+data.error:"e_other";
  }
  return data;
}
function signedOut(){returnState="";paintStatus();token="";me=null;clients=[];ticket="";store.set("portalToken","");$("#clients").replaceChildren();$("#key").textContent="";$("#qr").replaceChildren();document.querySelectorAll("form").forEach((f)=>f.reset());show("s-email")}
function greet(){const h=me.name?t("hello")+me.name:t("thanks");$("#hello").textContent=h;$("#hello2").textContent=h}
async function signedIn(){
  me=await api("/me");
  greet();
  if(me.pending){show("s-wait");$("#f-name").hidden=!!me.name;$("#waiting").hidden=!me.name}
  else if(me.staff){show("s-home","s-staff");clients=(await api("/staff/clients")).clients;list()}else{show("s-home");try{const result=await api("/me/return-status");returnState=result.status}catch{returnState=""}paintStatus()}
}
function list(){
  if(!me||!me.staff)return;
  const q=$("#find").value.toLowerCase(),box=$("#clients");
  const rows=clients.filter((c)=>(c.name+" "+c.email).toLowerCase().includes(q)).map((c)=>{
    const li=document.createElement("li"),b=document.createElement("strong"),info=document.createElement("div");
    b.textContent=c.name||c.email;
    info.textContent=c.email+" · "+(c.active?(c.pending?t("wait"):c.enrolled?t("ready"):t("never")):t("blocked"));
    li.append(b,info);if(c.active&&!c.pending){const select=document.createElement("select"),label=document.createElement("label"),save=document.createElement("button");label.textContent=t("statusLabel");for(const state of states){const opt=new Option(t("status_"+state),state);select.add(opt)}select.value=states.includes(c.return_status)?c.return_status:"none";label.append(select);save.type="button";save.textContent=t("saveStatus");save.onclick=()=>run(save,async()=>{await api("/staff/return-status",{id:c.id,status:select.value});clients=(await api("/staff/clients")).clients;list();say("statusSaved")});li.append(label,save)}
    for(const action of [...(c.pending&&c.active?["approve"]:[]),c.active?"off":"on","reset","remove"]){
      const btn=document.createElement("button");btn.type="button";btn.textContent=t(action);
      btn.onclick=()=>run(btn,async()=>{
        if(action==="remove"&&!confirm(t("sureRemove")+"\n"+c.name))return;
        if(action==="reset"&&!confirm(t("sureReset")+"\n"+c.name))return;
        await api("/staff/change",{id:c.id,action});clients=(await api("/staff/clients")).clients;list();
      });
      li.append(btn);
    }
    return li;
  });
  if(!rows.length){const li=document.createElement("li");li.textContent=t("none");rows.push(li)}
  box.replaceChildren(...rows);
}
async function run(button,job){say("");button.disabled=true;try{await job()}catch(e){say(typeof e==="string"?e:"e_other")}finally{button.disabled=false}}
function form(id,job){$(id).addEventListener("submit",(e)=>{e.preventDefault();run($(id+" button"),job)})}
form("#f-email",async()=>{email=$("#email").value.trim();await api("/auth/start",{email,lang});show("s-code");$("#code").focus()});
form("#f-code",async()=>{
  const r=await api("/auth/code",{email,code:$("#code").value,lang});ticket=r.ticket;
  const setup=r.step==="setup";$("#setup").hidden=!setup;$("#appintro").hidden=setup;
  if(setup){
    const q=qrcode(0,"M");q.addData(r.uri);q.make();
    const img=new Image();img.src=q.createDataURL(6,12);img.alt="QR";$("#qr").replaceChildren(img);
    $("#openapp").href=r.uri;$("#key").textContent=r.key.match(/.{1,4}/g).join(" ");
  }
  show("s-app");$("#appcode").value="";
});
form("#f-app",async()=>{const r=await api("/auth/app",{ticket,code:$("#appcode").value});token=r.token;store.set("portalToken",token);$("#key").textContent="";$("#qr").replaceChildren();document.querySelectorAll("form").forEach((f)=>f.reset());await signedIn()});
form("#f-name",async()=>{await api("/me/name",{name:$("#myname").value});await signedIn()});
form("#f-add",async()=>{await api("/staff/add",{name:$("#c-name").value,email:$("#c-email").value,lang:$("#c-lang").value});$("#f-add").reset();clients=(await api("/staff/clients")).clients;list();say("added")});
$("#find").addEventListener("input",list);
document.querySelectorAll(".out").forEach((b)=>b.addEventListener("click",()=>run(b,async()=>{try{await api("/auth/logout",{})}finally{signedOut()}})));
document.querySelectorAll(".restart").forEach((b)=>b.addEventListener("click",()=>{say("");signedOut()}));
$("#lang").addEventListener("click",()=>{lang=lang==="en"?"es":"en";store.set("portalLang",lang);say("");words()});
words();
if(token)signedIn().catch(()=>signedOut());else show("s-email");
})();
