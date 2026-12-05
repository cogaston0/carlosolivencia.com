(()=>{"use strict";
if(location.protocol==="http:"&&location.hostname==="www.carlosolivencia.com"){location.replace("https://carlosolivencia.com"+location.pathname+location.search+location.hash)}
const $=(s,r=document)=>r.querySelector(s);
const languageBox=$("#google_translate_element");
const languageSelect=document.createElement("select");
languageSelect.id="siteLanguageSelect";
languageSelect.setAttribute("aria-label","Choose your language");
languageSelect.innerHTML='<option value="">Loading all languages…</option>';
if(languageBox)languageBox.before(languageSelect);
function currentLanguage(){const match=document.cookie.match(/(?:^|; )googtrans=\/en\/([^;]+)/);return match?decodeURIComponent(match[1]):""}
const savedLanguage=localStorage.getItem("carlosLanguage")||currentLanguage();if(savedLanguage)languageSelect.value=savedLanguage;
function loadTranslate(){if(window.__translateLoaded)return;window.__translateLoaded=true;const s=document.createElement("script");s.src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";s.async=true;s.onerror=()=>{languageSelect.value="";languageSelect.options[0].text="Translation unavailable — try again";};document.body.appendChild(s)}
function applyGoogleLanguage(code){let tries=0;const timer=setInterval(()=>{const combo=$(".goog-te-combo");if(combo){clearInterval(timer);combo.value=code;combo.dispatchEvent(new Event("change"));return}if(++tries>40)clearInterval(timer)},100)}
function syncAllGoogleLanguages(){let tries=0;const timer=setInterval(()=>{const combo=$(".goog-te-combo");if(!combo){if(++tries>60)clearInterval(timer);return}clearInterval(timer);languageSelect.innerHTML='<option value="">Choose your language</option>';Array.from(combo.options).slice(1).forEach(option=>languageSelect.add(new Option(option.text,option.value)));languageSelect.add(new Option("English","en"),1);const code=localStorage.getItem("carlosLanguage")||currentLanguage();if(code)languageSelect.value=code},100)}
window.googleTranslateElementInit=function(){if(window.google?.translate&&languageBox){languageBox.innerHTML="";new google.translate.TranslateElement({pageLanguage:"en",autoDisplay:false,layout:google.translate.TranslateElement.InlineLayout.SIMPLE},"google_translate_element");syncAllGoogleLanguages();const code=localStorage.getItem("carlosLanguage");if(code&&code!=="en")applyGoogleLanguage(code)}};
languageSelect.addEventListener("change",()=>{const code=languageSelect.value;if(!code)return;localStorage.setItem("carlosLanguage",code);if(code==="en"){document.cookie="googtrans=; Max-Age=0; path=/";document.cookie="googtrans=; Max-Age=0; path=/; domain=.carlosolivencia.com";location.reload();return}localStorage.setItem("carlosCookieChoice","accepted");document.cookie="googtrans=/en/"+code+"; path=/; max-age=31536000; SameSite=Lax";loadTranslate();applyGoogleLanguage(code)});
const consent=localStorage.getItem("carlosCookieChoice");
const notice=document.createElement("aside");notice.id="cookieNotice";notice.setAttribute("role","dialog");notice.setAttribute("aria-label","Cookie choices");notice.innerHTML='<p><strong>Cookie notice</strong><br>This website uses essential storage to remember your choice. If you accept, Google Translate may use cookies to provide multilingual translation.</p><div class="cookie-actions"><button class="cookie-accept">Accept</button><button class="cookie-deny">Deny</button></div>';document.body.appendChild(notice);
if(!consent)notice.style.display="flex";loadTranslate();
$(".cookie-accept",notice).onclick=()=>{localStorage.setItem("carlosCookieChoice","accepted");notice.style.display="none";loadTranslate()};
$(".cookie-deny",notice).onclick=()=>{localStorage.setItem("carlosCookieChoice","denied");notice.style.display="none"};
})();
