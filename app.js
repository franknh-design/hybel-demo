"use strict";
const LAGER = "hybel-demo-v4", $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* Datoer er alltid tekst (ÅÅÅÅ-MM-DD), regnet i UTC, så ingen dag kan forskyves av tidssone. */
const to2 = n => String(n).padStart(2, "0");
const iDag = () => { const d = new Date(); return `${d.getFullYear()}-${to2(d.getMonth()+1)}-${to2(d.getDate())}`; };
const utc = d => Date.parse(d + "T00:00:00Z");
const pluss = (d, n) => new Date(utc(d) + n * 864e5).toISOString().slice(0, 10);
const netter = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
const MND = ["januar","februar","mars","april","mai","juni","juli","august","september","oktober","november","desember"];
const kort = d => `${+d.slice(8)}. ${MND[+d.slice(5,7)-1].slice(0,3)}`;
const lang = d => `${to2(+d.slice(8))}.${d.slice(5,7)}.${d.slice(0,4)}`;
const mndNavn = m => { const t = MND[+m.slice(5)-1]; return t[0].toUpperCase() + t.slice(1) + " " + m.slice(0,4); };
const kr = n => Math.round(n).toLocaleString("nb-NO") + " kr";
const nyKode = () => "00" + (1000 + Math.floor(Math.random() * 9000));
const naa = () => { const d = new Date(); return iDag() + " " + to2(d.getHours()) + ":" + to2(d.getMinutes()); };

function startdata() {
  const t = iDag(); let id = 0;
  const b = (hybel, navn, tlf, fra, til, type, pris, kode, ekstra) =>
    ({ id: ++id, hybel, navn, tlf, fra: pluss(t, fra), til: pluss(t, til), type, pris, kode, laas: "ok", sms: true, firma: 0, kurs: "", adresse: `Eksempelgata ${id * 3}`, postnr: "0000", sted: "Eksempelby", ...ekstra });
  const bookinger = [
    b(1, "Jonas Eriksen", "000 00 101", -52, 68, "mnd", 9500, "004817", { kurs: "Yrkessjåfør grunnutdanning" }),
    b(2, "Marta Kowalska", "000 00 102", -6, 8, "natt", 650, "007362", { kurs: "Yrkessjåfør etterutdanning", firma: 1 }),
    b(2, "Pawel Nowak", "000 00 103", 10, 24, "natt", 650, "002951", { kurs: "Lastebil med henger", firma: 1, sms: false }),
    b(3, "Sara Lindqvist", "000 00 104", -20, -3, "natt", 700, "006148", { kurs: "Lastebil", firma: 1 }),
    b(3, "Henrik Moen", "000 00 105", 2, 9, "natt", 700, "009274", { kurs: "Lett lastebil", adresse: "", postnr: "", sted: "", sms: false }),
    b(4, "Amina Yusuf", "000 00 106", -95, 87, "mnd", 9200, "003586", { kurs: "Yrkessjåfør grunnutdanning" }),
    b(5, "Tomas Berg", "000 00 107", 0, 5, "natt", 750, "008439", { kurs: "Yrkessjåfør etterutdanning", firma: 2, laas: "feil", sms: false }),
    b(6, "Liv Karlsen", "000 00 108", -33, -12, "natt", 700, "005723", { kurs: "Lastebil", firma: 2 }),
  ];
  const logg = [];
  const l = (hybel, dag, kl, tekst) => logg.push({ hybel, t: pluss(t, dag) + " " + kl, tekst });
  for (const x of bookinger) {
    const start = netter(t, x.fra), slutt = Math.min(netter(t, x.til), 0);
    l(x.hybel, Math.min(start - 2, -1), "10:12", `Booking opprettet for ${x.navn}`);
    if (x.laas === "ok") l(x.hybel, Math.min(start - 2, -1), "10:13", `Kode ${x.kode} lagt på låsen`);
    else l(x.hybel, -1, "10:23", `Kode ${x.kode} nådde ikke låsen`);
    if (x.sms) l(x.hybel, Math.min(start - 1, -1), "12:30", `SMS med dørkode sendt til ${x.navn}`);
    if (x.laas === "ok") for (let d = Math.max(start, slutt - 4); d < slutt; d++) {
      l(x.hybel, d, `07:${to2(10 + (x.id * 7 + d * d) % 45)}`, `Døra åpnet innenfra`);
      l(x.hybel, d, `16:${to2(10 + (x.id * 11 + d * d) % 45)}`, `Døra åpnet med koden til ${x.navn}`);
    }
    if (netter(t, x.til) <= 0) l(x.hybel, netter(t, x.til), "11:00", `Koden til ${x.navn} sluttet å virke`);
  }
  const firmaer = [
    { id: 1, navn: "Eksempel Transport AS", orgnr: "000000001", adresse: "Prøveveien 10", postnr: "0000", sted: "Eksempelby", epost: "faktura@transport.example" },
    { id: 2, navn: "Demo Bygg AS", orgnr: "000000002", adresse: "Prøveveien 22", postnr: "0000", sted: "Eksempelby", epost: "faktura@bygg.example" },
  ];
  const o = {
    adresse: "Eksempelveien 1, Tromsø", inn: "15:00", ut: "11:00", kontakt: "000 00 900",
    ytter: "4417", wifi: "Hybler-gjest", wifipass: "eksempel-passord", prisNatt: 700, prisMnd: 9500, avsender: "Hybler",
    maler: {
      nb: "Hei {fornavn}! Velkommen til Hybel {hybel}, {adresse}.\nYtterdør: {ytterdør}\nHybeldør: {dørkode}\nWiFi: {wifi}, passord: {wifipassord}\nInnsjekk {fra} kl. {innsjekk}. Utsjekk {til} kl. {utsjekk}.\nSpørsmål? Ring {kontakt}.",
      en: "Hi {fornavn}! Welcome to room {hybel}, {adresse}.\nMain entrance: {ytterdør}\nRoom door: {dørkode}\nWiFi: {wifi}, password: {wifipassord}\nCheck-in {fra} at {innsjekk}. Check-out {til} at {utsjekk}.\nQuestions? Call {kontakt}.",
      ut: "Hei {fornavn}! Vi minner om utsjekk fra Hybel {hybel} {til} innen kl. {utsjekk}. God tur hjem!",
      kode: "Hei {fornavn}! Ytterdøra har fått ny kode: {ytterdør}. Koden til hybelen er den samme som før.",
    },
  };
  for (const x of bookinger) if (x.sms) x.fikkYtter = o.ytter;
  return { bookinger, logg, firmaer, oppsett: o, nesteFirma: 3, nesteId: id + 1, antall: 6, dag: t };
}
const KURS = ["Yrkessjåfør grunnutdanning", "Yrkessjåfør etterutdanning", "Lastebil", "Lastebil med henger", "Lett lastebil", "Personbil"];
const firma = id => D.firmaer.find(f => f.id === id);
const betaler = b => firma(b.firma) || b;
const adr = x => [x.adresse, [x.postnr, x.sted].filter(Boolean).join(" ")].filter(Boolean).join(", ");
const orgnr = n => n.replace(/(\d{3})(?=\d)/g, "$1 ");
let D;
function lagre() { try { localStorage.setItem(LAGER, JSON.stringify(D)); } catch {} }
try { D = JSON.parse(localStorage.getItem(LAGER)); } catch {}
if (!D || D.dag !== iDag()) D = startdata();
D.bookinger.forEach(b => { if (b.laas === "sender") b.laas = "ok"; });

let vis = "oversikt", kalFra = pluss(iDag(), -3), fMnd = iDag().slice(0, 7);
const finn = id => D.bookinger.find(b => b.id === id);
const naaBor = h => D.bookinger.find(b => b.hybel === h && b.fra <= iDag() && b.til > iDag());
const neste = h => D.bookinger.filter(b => b.hybel === h && b.fra > iDag()).sort((a, b) => a.fra < b.fra ? -1 : 1);
const krasj = (h, fra, til, unntatt) => D.bookinger.find(b => b.id !== unntatt && b.hybel === h && b.fra < til && fra < b.til);
const loggfor = (h, tekst) => D.logg.push({ hybel: h, t: naa(), tekst });
const prisTekst = b => `${kr(b.pris)} per ${b.type === "mnd" ? "måned" : "natt"}`;

let toastT;
function toast(s) { const e = $("#toast"); const d = $("#dlg"); (d.open ? d : document.body).append(e); e.textContent = s; e.classList.add("vis"); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove("vis"), 3200); }

/* ---------- SMS ---------- */
const MALER = { nb: "Velkomst på norsk", en: "Velkomst på engelsk", ut: "Påminnelse om utsjekk", kode: "Ny ytterdørkode" };
const FELT = ["fornavn", "navn", "hybel", "dørkode", "ytterdør", "wifi", "wifipassord", "adresse", "fra", "til", "innsjekk", "utsjekk", "kontakt"];
/* En linje utelates hvis den bruker et felt som er tomt, så gjesten aldri får «WiFi: ,». */
function flett(mal, b, o = D.oppsett) {
  const v = { fornavn: b.navn.split(" ")[0], navn: b.navn, hybel: b.hybel, "dørkode": b.kode, "ytterdør": o.ytter, wifi: o.wifi, wifipassord: o.wifipass, adresse: o.adresse, fra: lang(b.fra), til: lang(b.til), innsjekk: o.inn, utsjekk: o.ut, kontakt: o.kontakt };
  return mal.split("\n").filter(l => ![...l.matchAll(/\{([^{}]+)\}/g)].some(m => m[1] in v && String(v[m[1]]).trim() === "")).join("\n").replace(/\{([^{}]+)\}/g, (hel, n) => n in v ? v[n] : hel);
}
const ukjente = mal => [...mal.matchAll(/\{([^{}]*)\}/g)].map(m => m[1]).filter(n => !FELT.includes(n));
/* Vanlige tegn: 160 i én SMS, 153 per del. Spesialtegn (emoji, tankestrek): 70 og 67. */
function smsDeler(t) {
  const gsm = /^[@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&'()*+,\-./0-9:;<=>?¡A-ZÄÖÑÜ§¿a-zäöñüà^{}\\\[~\]|€]*$/.test(t);
  const n = gsm ? t.length + (t.match(/[\^{}\\\[~\]|€]/g) || []).length : t.length, [en, del] = gsm ? [160, 153] : [70, 67];
  const d = n <= en ? 1 : Math.ceil(n / del); return `${n} tegn, sendes som ${d} SMS${gsm ? "" : ". Et spesialtegn gjør meldingen dyrere"}`;
}
const manglerYtter = () => D.bookinger.filter(b => b.sms && b.til > iDag() && b.fikkYtter !== D.oppsett.ytter && D.oppsett.ytter);

/* ---------- Sider ---------- */
/* Design 2 bytter ut noen av sidene, resten er felles. */
const SIDER = { oversikt, kalender, faktura, firmaer, oppsett };
function tegn() {
  document.querySelectorAll("[data-vis]").forEach(k => k.dataset.vis === vis ? k.setAttribute("aria-current", "page") : k.removeAttribute("aria-current"));
  if (vis === "oppsett" && $("#oppsettForm")) return lagre();
  $("#main").innerHTML = SIDER[vis]();
  lagre(); forhandsvis(); window.etterTegn?.();
}

function oversikt() {
  const t = iDag(), dager = [...Array(14)].map((_, i) => pluss(t, i)); let ute = 0, rader = "";
  for (let h = 1; h <= 8; h++) {
    if (h > D.antall) { rader += `<button class="hybel ledig kommer" data-hybel="${h}"><span class="nr">${h}</span><span class="hvem"><b>Kommer snart</b><span>Ikke tatt i bruk ennå</span></span></button>`; continue; }
    const b = naaBor(h), n = neste(h)[0]; if (b) ute++;
    const strek = dager.map(d => { const x = D.bookinger.find(y => y.hybel === h && y.fra <= d && y.til > d); return `<i class="${!x ? "" : x === b ? "a" : "b"}"></i>`; }).join("");
    rader += `<button class="hybel ${b ? "" : "ledig"}" data-hybel="${h}" aria-label="Hybel ${h}, ${b ? esc(b.navn) : "ledig"}"><span class="nr">${h}</span><span class="hvem"><b>${b ? esc(b.navn) : "Ledig"}</b>${b ? `<span class="datoer">Fra ${kort(b.fra)} til ${kort(b.til)}</span>` : ""}${n ? `<span>Neste: ${esc(n.navn)}, ${kort(n.fra)} til ${kort(n.til)}</span>` : b ? "" : "<span>Ingen bookinger framover</span>"}</span>${
      !b ? `<span class="merke tom">Ledig</span>` : b.laas === "feil" ? `<span class="merke obs">Kode mangler</span>` : b.laas === "sender" ? `<span class="merke tom">Sender kode</span>` : `<span class="merke">Utleid</span>`}<span class="belegg" aria-hidden="true">${strek}</span></button>`;
  }
  const feil = D.bookinger.filter(b => b.laas === "feil" && b.til > t);
  const hend = [];
  for (const b of D.bookinger) {
    if (b.fra >= t && b.fra <= pluss(t, 14)) hend.push([b.fra, "kommer til", b]);
    if (b.til >= t && b.til <= pluss(t, 14)) hend.push([b.til, "reiser fra", b]);
  }
  hend.sort((a, b) => a[0] < b[0] ? -1 : 1);
  const dag = d => d === t ? "I dag" : d === pluss(t, 1) ? "I morgen" : kort(d), ledig = D.antall - ute;
  return `<section class="blaatime"><svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#5a1216" d="M0 105 90 78 170 92 280 40 350 66 430 30 520 74 610 52 700 88 790 36 860 60 960 18 1050 70 1130 50 1200 80V180H0Z"/><path fill="#2b0c0f" d="M0 130 120 98 210 118 330 74 420 108 540 84 660 122 760 82 880 112 980 64 1080 106 1200 92V180H0Z"/><path fill="#0b0506" d="M0 152 160 130 300 146 460 118 620 148 800 124 960 146 1090 122 1200 138V180H0Z"/></svg>
    <div class="tekst"><p class="stor">${ledig ? `${ute} av ${D.antall} utleid` : "Alt er utleid"}</p><p class="liten">${ledig === 0 ? "Ingen ledige hybler i dag" : ledig === 1 ? "Én hybel er ledig i dag" : `${ledig} hybler er ledige i dag`}</p></div></section>
  <div class="innhold"><section><div class="hybler">${rader}</div><p class="forklar">Strekene viser belegget de neste 14 nettene. Grått er neste gjest.</p></section>
  <section class="plan">${manglerYtter().length ? `<div class="varsel"><p><strong>Ytterdøra har fått ny kode.</strong> ${manglerYtter().length === 1 ? "1 gjest" : manglerYtter().length + " gjester"} har bare fått den gamle.</p><button class="knapp" data-ytter>Send ny kode</button></div>` : ""}${feil.map(b => `<div class="varsel"><p><strong>Koden til ${esc(b.navn)} har ikke nådd låsen på Hybel ${b.hybel}.</strong> Gjesten kommer ikke inn før dette er løst.</p><button class="knapp" data-igjen="${b.id}">Prøv igjen</button></div>`).join("")}
    <h2>De neste to ukene</h2>
    <ul class="liste">${hend.map(([d, v, b]) => `<li><span class="naar">${dag(d)}</span><span class="hva">${esc(b.navn)} ${v} Hybel&nbsp;${b.hybel}${v === "kommer til" && !b.sms ? `<br><span class="obs-tekst">SMS ikke sendt</span>` : ""}</span><button data-booking="${b.id}" aria-label="Vis bookingen til ${esc(b.navn)}">Vis</button></li>`).join("") || `<li><span class="hva">Ingen kommer eller reiser.</span></li>`}</ul></section></div>`;
}

function kalender() {
  const til = pluss(kalFra, 28), t = iDag(), dager = [...Array(28)].map((_, i) => pluss(kalFra, i));
  const uke = d => new Date(utc(d)).getUTCDay();
  const kl = d => (uke(d) % 6 === 0 ? " helg" : "") + (d === t ? " idag" : "");
  let rader = `<div class="kal-rad"><div class="kal-navn"></div><div class="spor">${dager.map(d => `<div class="dag${kl(d)}">${"søn man tir ons tor fre lør".split(" ")[uke(d)]}<br>${+d.slice(8)}.</div>`).join("")}</div></div>`;
  for (let h = 1; h <= D.antall; h++) {
    const st = D.bookinger.filter(b => b.hybel === h && b.fra < til && b.til > kalFra).map(b => {
      const a = Math.max(0, netter(kalFra, b.fra)), s = Math.min(28, netter(kalFra, b.til));
      return `<button class="stolpe" style="left:calc(${a / .28}% + 2px);width:calc(${(s - a) / .28}% - 4px)" data-booking="${b.id}" title="${esc(b.navn)}">${esc(b.navn)}</button>`;
    }).join("");
    rader += `<div class="kal-rad"><div class="kal-navn">Hybel ${h}</div><div class="spor">${dager.map(d => `<div class="dag tom${kl(d)}"></div>`).join("")}${st}</div></div>`;
  }
  return `<div class="side"><div class="rad"><h2 style="margin-right:auto">${kort(kalFra)} til ${kort(pluss(til, -1))}</h2>
    <button class="knapp lett" data-kal="-14">Tidligere</button><button class="knapp lett" data-kal="0">I dag</button><button class="knapp lett" data-kal="14">Senere</button></div>
    <div class="kal" tabindex="0" aria-label="Kalender"><div class="kal-inn">${rader}</div></div></div>`;
}

/* En natt hører til datoen den begynner. Månedspris deles etter antall netter i måneden. */
function linjer(m) {
  const a = m + "-01", neste = pluss(a, 32).slice(0, 7) + "-01", iMnd = netter(a, neste);
  return D.bookinger.filter(b => b.fra < neste && b.til > a).map(b => {
    const f = b.fra > a ? b.fra : a, t = b.til < neste ? b.til : neste, n = netter(f, t);
    return { b, f, t, n, iMnd, sum: Math.round(b.type === "mnd" ? b.pris * n / iMnd : b.pris * n) };
  }).sort((x, y) => x.b.hybel - y.b.hybel || (x.f < y.f ? -1 : 1));
}
function grupper(m) {
  const g = new Map();
  for (const x of linjer(m)) { const f = firma(x.b.firma), k = f ? "f" + f.id : "g" + x.b.id; if (!g.has(k)) g.set(k, { hvem: f || x.b, firma: !!f, l: [] }); g.get(k).l.push(x); }
  return [...g.values()].map(x => ({ ...x, sum: x.l.reduce((s, y) => s + y.sum, 0) })).sort((a, b) => b.firma - a.firma || a.hvem.navn.localeCompare(b.hvem.navn, "nb"));
}
function faktura() {
  const g = grupper(fMnd), l = g.flatMap(x => x.l), valg = [];
  for (let i = -4; i <= 3; i++) { const d = new Date(Date.UTC(+iDag().slice(0,4), +iDag().slice(5,7) - 1 + i, 1)).toISOString().slice(0, 7); valg.push(d); }
  return `<div class="side"><h2>Fakturagrunnlag for ${mndNavn(fMnd).toLowerCase()}</h2>
    <div class="rad ikkeprint" style="margin-top:1rem;align-items:end"><label style="flex:0 1 14rem">Måned<select id="fMnd">${valg.map(v => `<option value="${v}" ${v === fMnd ? "selected" : ""}>${mndNavn(v)}</option>`).join("")}</select></label>
    <button class="knapp" id="csv" ${l.length ? "" : "disabled"}>Last ned til Excel</button><button class="knapp lett" id="pdf" ${l.length ? "" : "disabled"}>Skriv ut eller lagre PDF</button></div>
    ${l.length ? `<div class="tabell"><table><thead><tr><th>Gjest</th><th>Kurs</th><th>Hybel</th><th>Periode</th><th class="tall">Netter</th><th class="tall">Pris</th><th class="tall">Beløp</th></tr></thead>
    ${g.map(f => `<tbody><tr class="betaler"><th colspan="6" scope="rowgroup">${esc(f.hvem.navn)}${f.firma ? "" : ` <span class="dempet">betaler selv</span>`}<br><span class="dempet">${f.firma ? "Org.nr. " + orgnr(f.hvem.orgnr) + ", " : ""}${adr(f.hvem) ? esc(adr(f.hvem)) : `<span class="obs-tekst">Adresse mangler</span>`}${f.hvem.epost ? "<br>" + esc(f.hvem.epost) : ""}</span></th><td class="tall">${kr(f.sum)}</td></tr>${f.l.map(x => `<tr><td>${esc(x.b.navn)}</td><td>${esc(x.b.kurs)}</td><td>${x.b.hybel}</td><td>${kort(x.f)} til ${kort(x.t)}</td><td class="tall">${x.b.type === "mnd" ? `${x.n} av ${x.iMnd}` : x.n}</td><td class="tall">${prisTekst(x.b)}</td><td class="tall">${kr(x.sum)}</td></tr>`).join("")}</tbody>`).join("")}
    <tfoot><tr><td colspan="6">Sum for måneden</td><td class="tall">${kr(l.reduce((s, x) => s + x.sum, 0))}</td></tr></tfoot></table></div>
    <p class="dempet">Tallene gjelder hele måneden, også netter som ikke er brukt ennå. Går et opphold over to måneder, deles det mellom dem.</p>` : `<p style="margin-top:1.5rem">Ingen opphold i ${mndNavn(fMnd).toLowerCase()}.</p>`}</div>`;
}
function lastNed() {
  const trygg = s => { s = String(s); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const r = [["Faktureres","Org.nr.","Adresse","Postnr.","Sted","E-post","Gjest","Kurs","Hybel","Fra","Til","Netter","Pristype","Pris","Beløp"], ...grupper(fMnd).flatMap(g => g.l.map(x => [g.hvem.navn, g.firma ? g.hvem.orgnr : "", g.hvem.adresse, g.hvem.postnr, g.hvem.sted, g.hvem.epost || "", x.b.navn, x.b.kurs, x.b.hybel, lang(x.f), lang(x.t), x.n, x.b.type === "mnd" ? "Per måned" : "Per natt", x.b.pris, x.sum]))];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + r.map(k => k.map(trygg).join(";")).join("\r\n")], { type: "text/csv" }));
  a.download = `fakturagrunnlag-${fMnd}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast("Fakturagrunnlaget er lastet ned");
}

function firmaer() {
  const l = [...D.firmaer].sort((a, b) => a.navn.localeCompare(b.navn, "nb"));
  return `<div class="side"><div class="rad"><h2 style="margin-right:auto">Firmaer</h2><button class="knapp" data-firma="0">Nytt firma</button></div>
    ${l.length ? `<ul class="kort">${l.map(f => { const n = D.bookinger.filter(b => b.firma === f.id).length; return `<li><div><h3>${esc(f.navn)}</h3><p>Org.nr. ${orgnr(f.orgnr)}<br>${esc(adr(f))}${f.epost ? "<br>" + esc(f.epost) : ""}</p><p class="dempet">${n === 1 ? "1 booking" : n + " bookinger"}</p></div><button class="knapp lett" data-firma="${f.id}">Endre</button></li>`; }).join("")}</ul>`
      : `<p style="margin-top:1rem">Ingen firmaer ennå. Legg inn arbeidsgivere som skal ha faktura.</p>`}</div>`;
}

let malNaa = "nb";
const eksempelGjest = () => D.bookinger.find(b => naaBor(b.hybel) === b) || { navn: "Kari Eksempel", hybel: 1, kode: "001234", fra: iDag(), til: pluss(iDag(), 5) };
function oppsett() {
  const o = D.oppsett, f = (navn, tekst, ekstra = "") => `<label>${tekst}<input name="${navn}" value="${esc(o[navn])}" autocomplete="off" ${ekstra}></label>`;
  return `<div class="side"><h2>Oppsett</h2><form id="oppsettForm" class="oppsett">
    <section><h3>Huset</h3>${f("adresse", "Adresse", 'maxlength="100"')}<div class="to">${f("inn", "Innsjekk fra", 'type="time" required')}${f("ut", "Utsjekk innen", 'type="time" required')}</div>${f("kontakt", "Telefon gjestene kan ringe", 'type="tel" maxlength="20"')}</section>
    <section><h3>Ytterdør og WiFi</h3>${f("ytter", "Kode til ytterdøra", 'inputmode="numeric" maxlength="12"')}<p class="dempet">Felles for alle gjester. Endrer du koden, sier appen fra om hvem som må få den nye.</p>${f("wifi", "Navn på WiFi", 'maxlength="32"')}${f("wifipass", "Passord til WiFi", 'maxlength="63"')}</section>
    <section><h3>Standardpriser</h3><div class="to">${f("prisNatt", "Per natt", 'type="number" min="0" step="1" required')}${f("prisMnd", "Per måned", 'type="number" min="0" step="1" required')}</div><p class="dempet">Fylles inn på nye bookinger og kan endres på hver enkelt.</p></section>
    <section class="bred"><h3>SMS</h3>${f("avsender", "Avsendernavn", 'maxlength="11" required')}<p class="dempet">Høyst 11 tegn. Gjestene kan ikke svare på meldingen.</p>
      <label>Melding<select id="malvalg">${Object.entries(MALER).map(([k, n]) => `<option value="${k}" ${k === malNaa ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      ${Object.keys(MALER).map(k => `<label ${k === malNaa ? "" : "hidden"} data-mal="${k}">Tekst<textarea name="mal_${k}" rows="8">${esc(o.maler[k])}</textarea></label>`).join("")}
      <div><p class="dempet">Trykk for å sette inn et felt:</p><div class="felt">${FELT.map(x => `<button type="button" data-felt="${x}">${x}</button>`).join("")}</div></div>
      <div><p class="dempet">Slik ser den ut for gjesten:</p><div class="boble" id="forhand"></div><p class="dempet" id="smsinfo"></p></div></section>
    <p class="feilmld" role="alert"></p><div><button class="knapp">Lagre oppsett</button></div></form></div>`;
}
const lesOppsett = f => { const v = Object.fromEntries(new FormData(f)), o = { maler: {} }; for (const k in v) k.startsWith("mal_") ? o.maler[k.slice(4)] = v[k].replace(/\r\n/g, "\n") : o[k] = v[k].trim(); o.prisNatt = +o.prisNatt; o.prisMnd = +o.prisMnd; return o; };
function forhandsvis() {
  const f = $("#oppsettForm"); if (!f) return;
  const o = lesOppsett(f), t = flett(o.maler[malNaa], eksempelGjest(), o), u = ukjente(o.maler[malNaa]);
  $("#forhand").textContent = t; $("#smsinfo").innerHTML = u.length ? `<span class="obs-tekst">Ukjent felt: ${u.map(x => esc(`{${x}}`)).join(", ")}</span>` : smsDeler(t);
}

/* ---------- Dialoger ---------- */
function aapne(tittel, html) {
  $("#dlgInn").innerHTML = `<div class="dlg-topp"><h2>${tittel}</h2><button class="lukk" data-lukk>Lukk</button></div>${html}`;
  if (!$("#dlg").open) $("#dlg").showModal(); $("#dlg").scrollTop = 0;
}
const loggHtml = h => `<div class="blokk"><h3>Logg for Hybel ${h}</h3><ul class="logg">${D.logg.map((l, i) => [l, i]).filter(([l]) => l.hybel === h && l.t <= naa()).sort(([a, i], [b, j]) => a.t === b.t ? j - i : a.t < b.t ? 1 : -1).slice(0, 25).map(([l]) => `<li><time>${kort(l.t.slice(0,10))} ${l.t.slice(11)}</time><span>${esc(l.tekst)}</span></li>`).join("") || "<li>Ingen hendelser ennå.</li>"}</ul></div>`;

function visHybel(h) {
  if (h > D.antall) return aapne(`Hybel ${h}`, `<p>Hybelen er ikke tatt i bruk ennå. Når låsen er montert, legger du den til her.</p><p style="margin-top:1rem"><button class="knapp" data-aktiver="${h}">Ta i bruk Hybel ${h}</button></p>`);
  const b = naaBor(h), n = neste(h);
  if (b) return visBooking(b.id);
  aapne(`Hybel ${h} er ledig`, `<button class="knapp" data-nyi="${h}">Ny booking</button>
    ${n.length ? `<div class="blokk"><h3>Kommende gjester</h3><ul class="liste">${n.map(x => `<li><span class="hva">${esc(x.navn)}, ${kort(x.fra)} til ${kort(x.til)}</span><button data-booking="${x.id}">Vis booking</button></li>`).join("")}</ul></div>` : ""}${loggHtml(h)}`);
}

function visBooking(id) {
  const b = finn(id); if (!b) return;
  const ferdig = b.til <= iDag(), n = neste(b.hybel).filter(x => x.id !== id);
  const st = ferdig ? `<p class="dempet">Koden er slettet fra låsen.</p>`
    : b.laas === "ok" ? `<p class="ok">Koden er på låsen</p>`
    : b.laas === "sender" ? `<p>Legger koden på låsen …</p>`
    : `<p class="ikkeok">Koden har ikke nådd låsen</p>`;
  aapne(esc(b.navn), `<p>Hybel ${b.hybel}, ${lang(b.fra)} til ${lang(b.til)}${b.kurs ? `<br>${esc(b.kurs)}` : ""}<br>Telefon ${esc(b.tlf)}<br>${adr(b) ? esc(adr(b)) : `<span class="obs-tekst">Adresse mangler</span>`}<br>${prisTekst(b)}, betales av ${firma(b.firma) ? esc(firma(b.firma).navn) : "gjesten"}</p><p style="margin-top:.75rem"><button class="knapp lett" data-gjest="${id}">Endre opplysninger</button></p>
    <div class="blokk"><h3>Dørkode</h3><div class="kode" role="img" aria-label="Kode ${b.kode}">${[...b.kode].map(c => `<i>${c}</i>`).join("")}</div>${st}
    ${ferdig ? "" : `<div class="rad" style="margin-top:.875rem">${b.laas === "feil" ? `<button class="knapp" data-igjen="${id}">Prøv igjen</button>` : `<button class="knapp" data-sms="${id}" ${b.laas === "ok" ? "" : "disabled"}>${b.sms ? "Send SMS på nytt" : "Send SMS"}</button>`}<button class="knapp lett" data-nykode="${id}" ${b.laas === "sender" ? "disabled" : ""}>Lag ny kode</button></div>`}${ferdig || !D.oppsett.ytter ? "" : `<p style="margin-top:.875rem">Ytterdør: <strong>${esc(D.oppsett.ytter)}</strong>${b.sms && b.fikkYtter !== D.oppsett.ytter ? `<br><span class="obs-tekst">Gjesten har ikke fått den nye koden</span>` : ""}</p>`}</div>
    ${ferdig ? "" : `<div class="blokk"><h3>Endre opphold</h3><form data-endre="${id}" style="margin-top:.5rem"><div class="to"><label>Fra<input type="date" name="fra" value="${b.fra}" required></label><label>Til<input type="date" name="til" value="${b.til}" required></label></div><p class="feilmld" role="alert"></p><div class="rad"><button class="knapp lett">Lagre datoer</button><button type="button" class="knapp fare" data-slutt="${id}">${b.fra <= iDag() ? "Avslutt i dag" : "Slett booking"}</button></div></form></div>`}
    ${n.length ? `<div class="blokk"><h3>Neste gjest</h3><p>${esc(n[0].navn)}, fra ${lang(n[0].fra)}</p></div>` : ""}${loggHtml(b.hybel)}`);
}

const adresseFelt = (x, p, krav) => `<label>Adresse${krav ? "" : " (valgfritt)"}<input name="${p}adresse" maxlength="160" value="${esc(x.adresse)}" ${krav ? "required" : ""} autocomplete="off"></label>
    <div class="to smal"><label>Postnr.<input name="${p}postnr" inputmode="numeric" maxlength="10" value="${esc(x.postnr)}" ${krav ? "required" : ""} autocomplete="off"></label><label>Sted<input name="${p}sted" maxlength="40" value="${esc(x.sted)}" ${krav ? "required" : ""} autocomplete="off"></label></div>`;
const firmaFelt = f => `<div class="brreg"><label>Søk i Brønnøysundregistrene<input type="search" data-brreg placeholder="Firmanavn eller org.nr." autocomplete="off"></label><div class="treff" aria-live="polite"></div></div>
    <label>Firmanavn<input name="fnavn" required maxlength="120" value="${esc(f.navn)}" autocomplete="off"></label>
    <label>Org.nr.<input name="forgnr" required inputmode="numeric" maxlength="12" value="${esc(f.orgnr ? orgnr(f.orgnr) : "")}" autocomplete="off"></label>${adresseFelt(f, "f", true)}
    <label>E-post for faktura (valgfritt)<input name="fepost" type="email" maxlength="80" value="${esc(f.epost)}" autocomplete="off"></label>`;
/* Gjest, kurs og betaling: likt i ny booking og når opplysningene endres. */
const gjestFelt = b => `<label>Navn<input name="navn" required maxlength="60" value="${esc(b.navn)}" autocomplete="off"></label>
    <label>Telefon<input name="tlf" type="tel" required maxlength="20" value="${esc(b.tlf)}" autocomplete="off"></label>
    ${adresseFelt(b, "", false)}
    <label>Kurs (valgfritt)<input name="kurs" list="kursliste" maxlength="60" value="${esc(b.kurs)}" autocomplete="off"></label><datalist id="kursliste">${KURS.map(k => `<option value="${k}">`).join("")}</datalist>`;
const betalFelt = b => `<div class="to"><label>Betaling<select name="type"><option value="natt">Per natt</option><option value="mnd" ${b.type === "mnd" ? "selected" : ""}>Per måned</option></select></label><label>Pris i kroner<input name="pris" type="number" min="0" step="1" value="${b.pris ?? D.oppsett.prisNatt}" required></label></div>
    <label>Hvem betaler?<select name="firma"><option value="0">Gjesten selv</option>${D.firmaer.map(f => `<option value="${f.id}" ${f.id === b.firma ? "selected" : ""}>${esc(f.navn)}</option>`).join("")}<option value="ny">Nytt firma …</option></select></label><div class="nyfirma" hidden></div>`;
/* Åpent API, ingen nøkkel. Postadressen brukes når firmaet har en, ellers forretningsadressen. */
const BRREG = "https://data.brreg.no/enhetsregisteret/api/enheter";
let brregNr = 0, brregT, brregTreff = [];
async function brregSok(felt) {
  const q = felt.value.trim(), ut = felt.closest(".brreg").querySelector(".treff"), nr = q.replace(/\s/g, ""), min = ++brregNr;
  const vis = h => { if (min === brregNr) ut.innerHTML = h; };
  if (/^\d+$/.test(nr) ? nr.length !== 9 : q.length < 3) return vis("");
  vis(`<p class="dempet">Søker …</p>`);
  try {
    const erNr = /^\d{9}$/.test(nr);
    const svar = await fetch(erNr ? `${BRREG}/${nr}` : `${BRREG}?size=6&navn=${encodeURIComponent(q)}`, { credentials: "omit", signal: AbortSignal.timeout(8000) });
    if (min !== brregNr) return;
    if (erNr && (svar.status === 404 || svar.status === 410 || svar.status === 400)) return vis(`<p>Fant ikke org.nr. ${orgnr(nr)}. Sjekk at det er hovedenheten, eller fyll inn feltene selv.</p>`);
    if (!svar.ok) throw new Error(svar.status);
    const j = await svar.json(); if (min !== brregNr) return;
    brregTreff = erNr ? [j] : j._embedded?.enheter || [];
    if (!brregTreff.length) return vis(`<p>Ingen firmaer passer med «${esc(q)}». Prøv et annet navn, eller fyll inn feltene selv.</p>`);
    vis(brregTreff.map((e, i) => { const a = brregAdr(e); return `<button type="button" data-treff="${i}"><b>${esc(e.navn)}</b><span>${orgnr(e.organisasjonsnummer)}${a.sted ? ", " + esc(a.sted) : ""}${brregObs(e) ? ` <span class="obs-tekst">${brregObs(e)}</span>` : ""}</span></button>`; }).join(""));
  } catch { vis(`<p>Får ikke kontakt med Brønnøysundregistrene. Prøv igjen, eller fyll inn feltene selv.</p>`); }
}
const brregAdr = e => { const a = e.postadresse || e.forretningsadresse || {}; return { adresse: (a.adresse || []).filter(Boolean).join(", "), postnr: a.postnummer || "", sted: a.poststed || "" }; };
const brregObs = e => e.slettedato ? "Slettet" : e.konkurs ? "Konkurs" : e.underAvvikling || e.underTvangsavviklingEllerTvangsopplosning ? "Under avvikling" : "";
function brregVelg(k) {
  const e = brregTreff[+k.dataset.treff], f = k.closest("form").elements, a = brregAdr(e), obs = brregObs(e), ut = k.closest(".treff");
  if (!e) return;
  brregNr++;
  f.fnavn.value = e.navn; f.forgnr.value = orgnr(e.organisasjonsnummer); f.fadresse.value = a.adresse; f.fpostnr.value = a.postnr; f.fsted.value = a.sted;
  if (e.epostadresse) f.fepost.value = e.epostadresse;
  ut.innerHTML = obs ? `<p class="obs-tekst"><strong>${obs}.</strong> Sjekk firmaet før du sender faktura.</p>` : `<p class="ok">Hentet ${esc(e.navn)}</p>`;
  f.fepost.focus();
}
/* Kartverkets åpne adresseregister. Bare postnummeret sendes, aldri navn eller adresse. */
async function hentSted(felt) {
  const nr = felt.value.trim(), sted = felt.form.elements[felt.name.replace("postnr", "sted")];
  if (!/^\d{4}$/.test(nr)) return;
  try {
    const j = await (await fetch(`https://ws.geonorge.no/adresser/v1/sok?postnummer=${nr}&treffPerSide=1&filtrer=adresser.poststed`, { signal: AbortSignal.timeout(6000) })).json();
    const navn = j.adresser?.[0]?.poststed;
    if (felt.value.trim() !== nr) return;
    if (navn) sted.value = sted.dataset.auto = navn;
    else if (sted.value === sted.dataset.auto) sted.value = "";
  } catch { /* Stedet kan alltid skrives inn for hånd. */ }
}
/* Leser firmafeltene. Gir { feil } eller { id }. */
function lagreFirma(v, id) {
  const nr = v.forgnr.replace(/\s/g, ""), navn = v.fnavn.trim();
  if (!navn) return { feil: "Skriv inn firmanavnet." };
  if (!/^\d{9}$/.test(nr)) return { feil: "Org.nr. må ha 9 sifre." };
  const lik = D.firmaer.find(f => f.orgnr === nr && f.id !== id);
  if (lik) return { feil: `${lik.navn} er allerede registrert med dette org.nr.` };
  const f = { id: id || D.nesteFirma++, navn, orgnr: nr, adresse: v.fadresse.trim(), postnr: v.fpostnr.trim(), sted: v.fsted.trim(), epost: v.fepost.trim() };
  if (id) Object.assign(firma(id), f); else D.firmaer.push(f);
  return { id: f.id };
}
function visFirma(id) { aapne(id ? "Endre firma" : "Nytt firma", `<form data-firmaform="${id}">${firmaFelt(firma(id) || {})}<p class="feilmld" role="alert"></p><button class="knapp">Lagre firma</button></form>`); }
function endreGjest(id) { const b = finn(id); aapne("Endre opplysninger", `<form data-gjestform="${id}">${gjestFelt(b)}${betalFelt(b)}<p class="feilmld" role="alert"></p><div class="rad"><button class="knapp">Lagre opplysninger</button><button type="button" class="knapp lett" data-booking="${id}">Tilbake</button></div></form>`); }

function nyBooking(h) {
  const f = h || [...Array(D.antall)].map((_, i) => i + 1).find(x => !naaBor(x)) || 1;
  aapne("Ny booking", `<form id="nyForm"><label>Hybel<select name="hybel">${[...Array(D.antall)].map((_, i) => `<option value="${i+1}" ${i + 1 === f ? "selected" : ""}>Hybel ${i+1}</option>`).join("")}</select></label>
    <div class="to"><label>Fra<input type="date" name="fra" value="${iDag()}" required></label><label>Til<input type="date" name="til" value="${pluss(iDag(), 1)}" required></label></div>
    ${gjestFelt({})}${betalFelt({})}
    <p class="feilmld" role="alert"></p><button class="knapp">Lagre og lag dørkode</button></form>`);
}

function visSms(id, mal = "nb") {
  const b = finn(id);
  aapne("Send SMS", `<form data-smsform="${id}"><p>Til ${esc(b.navn)}, ${esc(b.tlf)}<br>Fra ${esc(D.oppsett.avsender)}</p>
    <label>Melding<select name="mal">${Object.entries(MALER).map(([k, n]) => `<option value="${k}" ${k === mal ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    <label>Tekst<textarea name="tekst" rows="9" required>${esc(flett(D.oppsett.maler[mal], b))}</textarea></label>
    <p class="dempet" id="smsteller">${smsDeler(flett(D.oppsett.maler[mal], b))}</p>
    <p class="dempet">I demoen blir ikke meldingen sendt på ordentlig.</p><div class="rad"><button class="knapp">Send SMS</button><button type="button" class="knapp lett" data-booking="${id}">Tilbake</button></div></form>`);
}
function visYtter() {
  const l = manglerYtter(); if (!l.length) return;
  aapne("Send ny ytterdørkode", `<p>Disse får SMS med den nye koden:</p><ul class="liste">${l.map(b => `<li><span class="hva">${esc(b.navn)}, Hybel ${b.hybel}</span></li>`).join("")}</ul><p class="dempet" style="margin:.75rem 0">Eksempel:</p><div class="boble">${esc(flett(D.oppsett.maler.kode, l[0]))}</div><p style="margin-top:1.25rem"><button class="knapp" data-ytteralle>Send til ${l.length === 1 ? "1 gjest" : l.length + " gjester"}</button></p>`);
}

/* Etterligner tiden det tar før låsen bekrefter koden. */
function leggPaaLaas(id) {
  const b = finn(id); b.laas = "sender"; const kode = b.kode; lagre();
  tegn(); visBooking(id);
  setTimeout(() => {
    const x = finn(id); if (!x || x.kode !== kode || x.laas !== "sender") return;
    x.laas = "ok"; loggfor(x.hybel, `Kode ${kode} lagt på låsen`); tegn();
    if ($("#dlg").open && $(`#dlgInn [data-sms="${id}"]`)) visBooking(id);
    toast(`Koden er på låsen til Hybel ${x.hybel}`);
  }, 2200);
}

/* ---------- Hendelser ---------- */
document.addEventListener("click", e => {
  const k = e.target.closest("button"); if (!k) return; const d = k.dataset;
  if (d.vis) { if ($("#oppsettForm")?.dataset.endret && !confirm("Endringene i oppsettet er ikke lagret. Vil du forlate siden likevel?")) return; vis = d.vis; tegn(); scrollTo(0, 0); }
  else if (k.id === "ny") nyBooking();
  else if (k.id === "nullstill") { D = startdata(); vis = "oversikt"; malNaa = "nb"; tegn(); toast("Demoen er startet på nytt"); }
  else if (k.id === "csv") lastNed();
  else if (k.id === "pdf") print();
  else if ("lukk" in d) $("#dlg").close();
  else if (d.kal) { kalFra = d.kal === "0" ? pluss(iDag(), -3) : pluss(kalFra, +d.kal); tegn(); }
  else if (d.treff) brregVelg(k);
  else if (d.felt) { const t = $(`[name=mal_${malNaa}]`); if (!t.dataset.brukt) { t.selectionStart = t.value.length; t.dataset.brukt = "1"; } $("#oppsettForm").dataset.endret = "1"; t.setRangeText(`{${d.felt}}`, t.selectionStart, t.selectionEnd, "end"); t.focus(); forhandsvis(); }
  else if ("ytteralle" in d) { const l = manglerYtter(); for (const b of l) { b.fikkYtter = D.oppsett.ytter; loggfor(b.hybel, `SMS med ny ytterdørkode sendt til ${b.navn}`); } $("#dlg").close(); tegn(); toast(`Sendt til ${l.length === 1 ? "1 gjest" : l.length + " gjester"} (bare på liksom i demoen)`); }
  else if ("ytter" in d) visYtter();
  else if (d.firma) visFirma(+d.firma);
  else if (d.gjest) endreGjest(+d.gjest);
  else if (d.hybel) visHybel(+d.hybel);
  else if (d.booking) visBooking(+d.booking);
  else if (d.nyi) nyBooking(+d.nyi);
  else if (d.aktiver) { D.antall = Math.max(D.antall, +d.aktiver); tegn(); visHybel(+d.aktiver); toast(`Hybel ${d.aktiver} er tatt i bruk`); }
  else if (d.igjen) leggPaaLaas(+d.igjen);
  else if (d.nykode) { const b = finn(+d.nykode); b.kode = nyKode(); b.sms = false; loggfor(b.hybel, `Ny kode laget for ${b.navn}`); leggPaaLaas(b.id); }
  else if (d.sms) visSms(+d.sms);
  else if (d.slutt) {
    if (!d.sikker) { d.sikker = "1"; k.textContent = "Trykk igjen for å bekrefte"; return; }
    const b = finn(+d.slutt);
    if (b.fra < iDag()) { b.til = iDag(); loggfor(b.hybel, `Oppholdet til ${b.navn} avsluttet, koden slettet`); toast("Oppholdet er avsluttet"); }
    else { D.bookinger = D.bookinger.filter(x => x !== b); loggfor(b.hybel, `Bookingen til ${b.navn} slettet`); toast("Bookingen er slettet"); }
    $("#dlg").close(); tegn();
  }
});
document.addEventListener("change", e => { if (e.target.id === "fMnd") { fMnd = e.target.value; tegn(); }
  if (e.target.id === "malvalg") { malNaa = e.target.value; document.querySelectorAll("[data-mal]").forEach(x => x.hidden = x.dataset.mal !== malNaa); forhandsvis(); }
  if (e.target.name === "mal") { const f = e.target.form, t = flett(D.oppsett.maler[e.target.value], finn(+f.dataset.smsform)); f.elements.tekst.value = t; $("#smsteller").textContent = smsDeler(t); }
  if (e.target.name === "type" && e.target.form.id === "nyForm") e.target.form.elements.pris.value = e.target.value === "mnd" ? D.oppsett.prisMnd : D.oppsett.prisNatt;
  if (e.target.name === "firma") { const n = e.target.form.querySelector(".nyfirma"), ny = e.target.value === "ny"; n.hidden = !ny; n.innerHTML = ny ? firmaFelt({}) : ""; } });
document.addEventListener("input", e => { if (e.target.form?.id === "oppsettForm") { if (e.target.name) e.target.form.dataset.endret = "1"; forhandsvis(); } if (e.target.name === "tekst") $("#smsteller").textContent = smsDeler(e.target.value); if (/postnr$/.test(e.target.name)) hentSted(e.target); if ("brreg" in e.target.dataset) { clearTimeout(brregT); brregNr++; brregT = setTimeout(brregSok, 350, e.target); } });
document.addEventListener("focusin", e => { if (e.target.name?.startsWith("mal_")) e.target.dataset.brukt = "1"; });
document.addEventListener("keydown", e => { if (e.key === "Enter" && "brreg" in e.target.dataset) { e.preventDefault(); clearTimeout(brregT); brregSok(e.target); } });
document.addEventListener("submit", e => {
  e.preventDefault(); const s = e.target, v = Object.fromEntries(new FormData(s)), feil = t => { s.querySelector(".feilmld").textContent = t; };
  const datofeil = (h, unntatt) => {
    if (v.til <= v.fra) return "Til-datoen må være etter fra-datoen.";
    const x = krasj(h, v.fra, v.til, unntatt);
    return x ? `Hybel ${h} er opptatt av ${x.navn} fra ${lang(x.fra)} til ${lang(x.til)}. Velg andre datoer eller en annen hybel.` : "";
  };
  const gjestfeil = () => !v.navn.trim() ? "Skriv inn navnet på gjesten." : v.tlf.replace(/\D/g, "").length < 8 ? "Telefonnummeret må ha minst 8 sifre." : "";
  const gjest = () => ({ navn: v.navn.trim(), tlf: v.tlf.trim(), adresse: v.adresse.trim(), postnr: v.postnr.trim(), sted: v.sted.trim(), kurs: v.kurs.trim(), type: v.type, pris: +v.pris });
  const velgFirma = () => v.firma === "ny" ? lagreFirma(v) : { id: +v.firma };
  if (s.id === "oppsettForm") {
    const o = lesOppsett(s), u = Object.keys(MALER).find(k => ukjente(o.maler[k]).length);
    if (u) return feil(`«${MALER[u]}» har et ukjent felt: {${ukjente(o.maler[u])[0]}}. Bruk feltene i lista.`);
    if (!/^[A-Za-z0-9 ]+$/.test(o.avsender)) return feil("Avsendernavnet kan bare ha bokstavene A til Z, tall og mellomrom.");
    feil(""); D.oppsett = o; delete s.dataset.endret; lagre();
    const n = manglerYtter().length; toast(n ? `Lagret. ${n === 1 ? "1 gjest" : n + " gjester"} må få ny ytterdørkode` : "Oppsettet er lagret");
  } else if (s.dataset.firmaform) {
    const x = lagreFirma(v, +s.dataset.firmaform); if (x.feil) return feil(x.feil);
    $("#dlg").close(); tegn(); toast("Firmaet er lagret");
  } else if (s.dataset.gjestform) {
    const f = gjestfeil(); if (f) return feil(f);
    const x = velgFirma(); if (x.feil) return feil(x.feil);
    const b = finn(+s.dataset.gjestform); Object.assign(b, gjest(), { firma: x.id }); loggfor(b.hybel, `Opplysningene til ${b.navn} endret`); tegn(); visBooking(b.id); toast("Opplysningene er lagret");
  } else if (s.id === "nyForm") {
    const h = +v.hybel, f = gjestfeil() || datofeil(h);
    if (f) return feil(f);
    const x = velgFirma(); if (x.feil) return feil(x.feil);
    const b = { id: D.nesteId++, hybel: h, ...gjest(), fra: v.fra, til: v.til, firma: x.id, kode: nyKode(), laas: "sender", sms: false };
    D.bookinger.push(b); loggfor(h, `Booking opprettet for ${b.navn}`); leggPaaLaas(b.id);
  } else if (s.dataset.endre) {
    const b = finn(+s.dataset.endre), f = datofeil(b.hybel, b.id); if (f) return feil(f);
    b.fra = v.fra; b.til = v.til; loggfor(b.hybel, `Oppholdet til ${b.navn} endret til ${kort(b.fra)}–${kort(b.til)}`); tegn(); visBooking(b.id); toast("Datoene er lagret, og koden følger med");
  } else if (s.dataset.smsform) {
    const b = finn(+s.dataset.smsform); if (v.mal === "nb" || v.mal === "en") b.sms = true;
    if (D.oppsett.ytter && v.tekst.includes(D.oppsett.ytter)) b.fikkYtter = D.oppsett.ytter;
    loggfor(b.hybel, `SMS sendt til ${b.navn}: ${MALER[v.mal].toLowerCase()}`); tegn(); visBooking(b.id); toast("SMS sendt (bare på liksom i demoen)");
  }
});
$("#dlg").addEventListener("click", e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
$("#dlg").addEventListener("close", () => document.body.append($("#toast")));
tegn();
