"use client";

import { useEffect, useState } from "react";

const languages = [
  ["af", "Afrikaans"], ["sq", "Albanian"], ["am", "Amharic"], ["ar", "Arabic"], ["hy", "Armenian"], ["az", "Azerbaijani"],
  ["eu", "Basque"], ["be", "Belarusian"], ["bn", "Bengali"], ["bs", "Bosnian"], ["bg", "Bulgarian"], ["my", "Burmese"],
  ["ca", "Catalan"], ["ceb", "Cebuano"], ["zh-CN", "Chinese (Simplified)"], ["zh-TW", "Chinese (Traditional)"], ["hr", "Croatian"],
  ["cs", "Czech"], ["da", "Danish"], ["nl", "Dutch"], ["en", "English"], ["et", "Estonian"], ["fa", "Farsi"], ["fi", "Finnish"],
  ["fr", "French"], ["gl", "Galician"], ["ka", "Georgian"], ["de", "German"], ["el", "Greek"], ["gu", "Gujarati"],
  ["ht", "Haitian Creole"], ["ha", "Hausa"], ["he", "Hebrew"], ["hi", "Hindi"], ["hmn", "Hmong"], ["hu", "Hungarian"],
  ["is", "Icelandic"], ["ig", "Igbo"], ["id", "Indonesian"], ["ga", "Irish"], ["it", "Italian"], ["ja", "Japanese"],
  ["jv", "Javanese"], ["kn", "Kannada"], ["kk", "Kazakh"], ["km", "Khmer"], ["ko", "Korean"], ["ku", "Kurdish"],
  ["ky", "Kyrgyz"], ["lo", "Lao"], ["lv", "Latvian"], ["lt", "Lithuanian"], ["mk", "Macedonian"], ["mg", "Malagasy"],
  ["ms", "Malay"], ["ml", "Malayalam"], ["mt", "Maltese"], ["mi", "Māori"], ["mr", "Marathi"], ["mn", "Mongolian"],
  ["ne", "Nepali"], ["no", "Norwegian"], ["ps", "Pashto"], ["pl", "Polish"], ["pt", "Portuguese"], ["pa", "Punjabi"],
  ["ro", "Romanian"], ["ru", "Russian"], ["sm", "Samoan"], ["sr", "Serbian"], ["sk", "Slovak"], ["sl", "Slovenian"],
  ["so", "Somali"], ["es", "Spanish"], ["sw", "Swahili"], ["sv", "Swedish"], ["tl", "Tagalog"], ["tg", "Tajik"],
  ["ta", "Tamil"], ["te", "Telugu"], ["th", "Thai"], ["tr", "Turkish"], ["uk", "Ukrainian"], ["ur", "Urdu"],
  ["uz", "Uzbek"], ["vi", "Vietnamese"], ["cy", "Welsh"], ["xh", "Xhosa"], ["yi", "Yiddish"], ["yo", "Yoruba"], ["zu", "Zulu"],
] as const;

const copy = {
  en: {
    nav: ["Services", "About", "Contact"], eyebrow: "Professional services • Bronx, New York",
    title: "Trusted help for the documents and numbers that matter.", intro: "Notary, translation, and QuickBooks accounting support—delivered with care, clarity, and personal attention.",
    primary: "Request a consultation", secondary: "Explore services", servicesTitle: "Professional services, all in one place", servicesIntro: "Practical, reliable assistance for individuals, families, and small businesses worldwide.",
    cards: [
      { icon: "✦", title: "Notary Services", text: "Professional notarization for affidavits, acknowledgments, jurats, powers of attorney, business documents, and other eligible records.", items: ["New York State Notary Public", "Electronic notary services", "Signing-agent assistance"] },
      { icon: "文", title: "Translation Services", text: "Professional document translation between languages worldwide for personal, business, and administrative needs.", items: ["Any language ↔ Any language", "Letters and forms", "Careful, confidential service"] },
      { icon: "QB", title: "QuickBooks Accounting", text: "Hands-on bookkeeping and QuickBooks support to help your business stay organized, current, and ready for tax time.", items: ["QuickBooks setup and cleanup", "Bookkeeping and reconciliation", "Financial reports and payroll support"] },
    ],
    aboutKicker: "Experience you can rely on", aboutTitle: "Professional guidance with a personal approach.", aboutText: "Carlos Olivencia brings years of tax, accounting, notarial, and client-service experience to every engagement. You receive straightforward explanations, careful work, and respectful service from beginning to end.",
    credentials: ["NYS Electronic Notary", "Notary Signing Agent", "IRS Electronic Return Originator", "NY Registered Tax Return Preparer", "QuickBooks accounting support"],
    contactKicker: "Let’s get started", contactTitle: "Tell me how I can help.", contactText: "Contact Carlos to discuss the service you need and arrange an appointment. Worldwide language assistance is available.", email: "Send an email", location: "Serving the Bronx and New York City", footer: "Professional Notary, Translation & Accounting Services",
  },
  es: {
    nav: ["Servicios", "Acerca de", "Contacto"], eyebrow: "Servicios profesionales • Bronx, Nueva York",
    title: "Ayuda confiable para los documentos y números que importan.", intro: "Servicios notariales, traducciones y contabilidad con QuickBooks—con cuidado, claridad y atención personal.",
    primary: "Solicitar una consulta", secondary: "Ver servicios", servicesTitle: "Servicios profesionales en un solo lugar", servicesIntro: "Asistencia práctica y confiable para personas, familias y pequeños negocios—en inglés y español.",
    cards: [
      { icon: "✦", title: "Servicios Notariales", text: "Notarización profesional de declaraciones juradas, reconocimientos, poderes, documentos comerciales y otros documentos elegibles.", items: ["Notario Público del Estado de Nueva York", "Servicios de notario electrónico", "Asistencia como agente de firmas"] },
      { icon: "文", title: "Servicios de Traducción", text: "Traducción profesional de documentos entre idiomas de todo el mundo para necesidades personales, comerciales y administrativas.", items: ["Cualquier idioma ↔ Cualquier idioma", "Cartas y formularios", "Servicio cuidadoso y confidencial"] },
      { icon: "QB", title: "Contabilidad con QuickBooks", text: "Contabilidad y apoyo práctico con QuickBooks para mantener su negocio organizado, actualizado y preparado para los impuestos.", items: ["Configuración y corrección de QuickBooks", "Contabilidad y conciliaciones", "Informes financieros y apoyo de nómina"] },
    ],
    aboutKicker: "Experiencia en la que puede confiar", aboutTitle: "Orientación profesional con atención personal.", aboutText: "Carlos Olivencia aporta años de experiencia en impuestos, contabilidad, notarización y servicio al cliente. Recibirá explicaciones claras, trabajo cuidadoso y trato respetuoso de principio a fin.",
    credentials: ["Notario Electrónico del Estado de NY", "Agente de Firmas Notariales", "Originador Electrónico del IRS", "Preparador de Impuestos Registrado en NY", "Apoyo contable con QuickBooks"],
    contactKicker: "Comencemos", contactTitle: "Dígame cómo puedo ayudarle.", contactText: "Comuníquese con Carlos para hablar sobre el servicio que necesita y coordinar una cita. La asistencia está disponible en inglés y español.", email: "Enviar un correo", location: "Sirviendo al Bronx y la ciudad de Nueva York", footer: "Servicios Profesionales de Notaría, Traducción y Contabilidad",
  },
};

export default function Home() {
  const [lang] = useState<"en" | "es">("en"); const t = copy[lang];
  const [websiteLanguage, setWebsiteLanguage] = useState("en");
  const [fromLanguage, setFromLanguage] = useState("English");
  const [toLanguage, setToLanguage] = useState("Spanish");
  useEffect(() => {
    const w = window as typeof window & { google?: any; googleTranslateElementInit?: () => void };
    w.googleTranslateElementInit = () => {
      if (!w.google?.translate?.TranslateElement) return;
      new w.google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "google_translate_element");
    };
    if (document.querySelector('script[data-site-translate="true"]')) return;
    const script = document.createElement("script");
    script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    script.dataset.siteTranslate = "true";
    document.body.appendChild(script);
  }, []);
  const chooseWebsiteLanguage = (code: string) => {
    setWebsiteLanguage(code);
    const applyLanguage = () => {
      const combo = document.querySelector<HTMLSelectElement>(".goog-te-combo");
      if (!combo) { window.setTimeout(applyLanguage, 400); return; }
      combo.value = code;
      combo.dispatchEvent(new Event("change", { bubbles: true }));
    };
    applyLanguage();
  };
  const requestTranslation = () => {
    const subject = encodeURIComponent(`Translation request: ${fromLanguage} to ${toLanguage}`);
    const body = encodeURIComponent(`Hello Carlos,\n\nI need a translation from ${fromLanguage} to ${toLanguage}.\n\nDocument/details:`);
    window.location.href = `mailto:cogaston@carlosolivencia.com?subject=${subject}&body=${body}`;
  };
  return <main>
    <div id="google_translate_element" className="translation-engine" aria-hidden="true" />
    <header className="nav-wrap"><a className="brand" href="#top"><img className="brand-logo" src="/boriken-logo.png" alt="Borikèn emblem" /><span><b>Carlos Olivencia</b><small>Professional Services</small></span></a><nav><a href="#services">{t.nav[0]}</a><a href="#about">{t.nav[1]}</a><a href="#contact">{t.nav[2]}</a></nav><label className="site-language"><span>🌐</span><select aria-label="Choose website language" value={websiteLanguage} onChange={e => chooseWebsiteLanguage(e.target.value)}>{languages.map(([code, name]) => <option value={code} key={code}>{name}</option>)}</select></label></header>
    <section className="hero" id="top"><div className="hero-copy"><p className="eyebrow">{t.eyebrow}</p><h1>{t.title}</h1><p className="lead">{t.intro}</p><div className="actions"><a className="button gold" href="#contact">{t.primary}</a><a className="button ghost" href="#services">{t.secondary} ↓</a></div></div><div className="hero-card"><img className="hero-logo" src="/boriken-logo.png" alt="Borikèn gold and emerald emblem" /><p>CARLOS OLIVENCIA</p><small>NOTARY • TRANSLATION • ACCOUNTING</small><div className="bilingual">ENGLISH <i /> ESPAÑOL</div></div></section>
    <section className="services" id="services"><div className="section-heading"><p className="eyebrow">{t.nav[0]}</p><h2>{t.servicesTitle}</h2><p>{t.servicesIntro}</p></div><div className="service-grid">{t.cards.map(card => <article className="service-card" key={card.title}><span className="service-icon">{card.icon}</span><h3>{card.title}</h3><p>{card.text}</p><ul>{card.items.map(i => <li key={i}>{i}</li>)}</ul></article>)}</div></section>
    <section className="about" id="about"><div><p className="eyebrow">{t.aboutKicker}</p><h2>{t.aboutTitle}</h2><p className="about-copy">{t.aboutText}</p></div><ul className="credentials">{t.credentials.map(i => <li key={i}><span>✓</span>{i}</li>)}</ul></section>
    <section className="language-request" id="language-request"><div className="section-heading"><p className="eyebrow">Worldwide language service</p><h2>Any language to any language</h2><p>Select the language of your document and the language you need. Availability is confirmed before work begins.</p></div><div className="language-controls"><label><span>Translate from</span><select value={fromLanguage} onChange={e => setFromLanguage(e.target.value)}>{languages.map(([, name]) => <option value={name} key={`from-${name}`}>{name}</option>)}</select></label><span className="language-arrow">→</span><label><span>Translate to</span><select value={toLanguage} onChange={e => setToLanguage(e.target.value)}>{languages.map(([, name]) => <option value={name} key={`to-${name}`}>{name}</option>)}</select></label><button className="button gold" onClick={requestTranslation}>Request translation</button></div></section>
    <section className="contact" id="contact"><div><p className="eyebrow">{t.contactKicker}</p><h2>{t.contactTitle}</h2><p>{t.contactText}</p><p className="location">⌖ {t.location}</p></div><a className="button light" href="mailto:cogaston@carlosolivencia.com">{t.email}<span>→</span></a></section>
    <footer><div className="brand"><img className="brand-logo" src="/boriken-logo.png" alt="Borikèn emblem" /><span><b>Carlos Olivencia</b><small>{t.footer}</small></span></div><p>© 2026 Carlos Olivencia</p></footer>
  </main>;
}
