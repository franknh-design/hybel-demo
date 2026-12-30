"use strict";
/* Design 2: egne visninger for I dag, Kalender og Hybler. Data, dialoger og resten ligger i app.js. */
let filter = "inn", kalHybel = 1, kalMnd = 0, valgtFra = null;
const omDager = d => { const n = netter(iDag(), d); return n === 0 ? "i dag" : n === 1 ? "i morgen" : `om ${n} dager`; };
const initialer = n => n.split(/\s+/).map(x => x[0]).slice(0, 2).join("").toUpperCase();
const periode = b => `${kort(b.fra)} til ${kort(b.til)}`;
const FILTRE = {
  inn: ["Kommer snart", b => b.fra >= iDag() && b.fra <= pluss(iDag(), 7)],
  naa: ["Bor her nå", b => b.fra <= iDag() && b.til > iDag()],
  ut: ["Reiser snart", b => b.til >= iDag() && b.til <= pluss(iDag(), 8) && b.fra < iDag()],
  alle: ["Alle kommende", b => b.fra >= iDag()],
};

SIDER.oversikt = () => {
  const l = D.bookinger.filter(FILTRE[filter][1]).sort((a, b) => filter === "ut" || filter === "naa" ? (a.til < b.til ? -1 : 1) : (a.fra < b.fra ? -1 : 1));
  const yt = manglerYtter(), feil = D.bookinger.filter(b => b.laas === "feil" && b.til > iDag());
  const kort1 = b => {
    const inn = filter === "inn" || filter === "alle", st = inn ? `Sjekker inn ${omDager(b.fra)}` : `Sjekker ut ${omDager(b.til)}`;
    const gjor = b.laas === "feil" ? `<button class="gjor" data-igjen="${b.id}">Koden mangler på låsen, prøv igjen</button>` : b.sms ? `<button class="gjor" data-booking="${b.id}">Vis booking</button>` : `<button class="gjor" data-sms="${b.id}">Send SMS med dørkode</button>`;
    return `<article class="reskort"><button class="om" data-booking="${b.id}"><span class="status ${/i dag|i morgen/.test(st) ? "" : "gra"}">${st}</span><b>${esc(b.navn)}</b><span>${periode(b)}</span><span>Hybel ${b.hybel}${b.kurs ? ", " + esc(b.kurs.toLowerCase()) : ""}</span><span class="avatar" aria-hidden="true">${esc(initialer(b.navn))}</span></button>${gjor}</article>`;
  };
  return `<div class="side">${yt.length ? `<div class="varsel"><p><strong>Ytterdøra har fått ny kode.</strong> ${yt.length === 1 ? "1 gjest" : yt.length + " gjester"} har bare fått den gamle.</p><button class="knapp" data-ytter>Send ny kode</button></div>` : ""}${feil.map(b => `<div class="varsel"><p><strong>${esc(b.navn)} kommer ikke inn i Hybel ${b.hybel}.</strong> Koden har ikke nådd låsen.</p><button class="knapp" data-igjen="${b.id}">Prøv igjen</button></div>`).join("")}
    <h2 style="${yt.length || feil.length ? "margin-top:2rem" : ""}">Reservasjoner</h2>
    <div class="valg" role="group" aria-label="Velg reservasjoner">${Object.entries(FILTRE).map(([k, [n, f]]) => `<button data-filter="${k}" aria-pressed="${k === filter}">${n} (${D.bookinger.filter(f).length})</button>`).join("")}</div>
    ${l.length ? `<div class="res">${l.map(kort1).join("")}</div>` : `<div class="tomt"><p>Ingen reservasjoner her akkurat nå.</p></div>`}</div>`;
};

SIDER.kalender = () => {
  if (kalHybel > D.antall) kalHybel = 1;
  const t = iDag(), start = new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1 + kalMnd, 1)).toISOString().slice(0, 10), m1 = start.slice(0, 7), m2 = pluss(start, 32).slice(0, 7);
  return `<div class="side"><div class="rad"><h2 style="margin-right:auto">Kalender</h2><button class="knapp lett" data-mnd="-1">Forrige</button><button class="knapp lett" data-mnd="1">Neste</button></div>
    <div class="valg" role="group" aria-label="Velg hybel">${[...Array(D.antall)].map((_, i) => `<button data-kalhybel="${i + 1}" aria-pressed="${i + 1 === kalHybel}">Hybel ${i + 1}</button>`).join("")}</div>
    <p class="dempet" aria-live="polite">${valgtFra ? `Innsjekk ${kort(valgtFra)}. Trykk på dagen gjesten reiser.` : "Trykk på dagen gjesten kommer, og så dagen gjesten reiser."}</p>
    <div class="mnder">${maaned(m1)}${maaned(m2)}</div></div>`;
};
function maaned(m) {
  const forste = m + "-01", sluttM = pluss(forste, 32).slice(0, 7) + "-01", t = iDag(), ukedag = (new Date(utc(forste)).getUTCDay() + 6) % 7;
  let uker = "";
  for (let u = pluss(forste, -ukedag); u < sluttM; u = pluss(u, 7)) {
    let dager = "";
    for (let i = 0; i < 7; i++) {
      const d = pluss(u, i);
      if (d < forste || d >= sluttM) { dager += "<span></span>"; continue; }
      const opptatt = D.bookinger.some(b => b.hybel === kalHybel && b.fra <= d && b.til > d);
      dager += `<button class="d${d === t ? " idag" : ""}${d === valgtFra ? " valgt" : ""}" data-dag="${d}" ${d < t ? "disabled" : ""} aria-label="${lang(d)}, ${opptatt ? "opptatt" : "ledig"}"><u>${+d.slice(8)}</u>${!opptatt && d >= t && !D.bookinger.some(b => b.hybel === kalHybel && b.til === d) ? `<small>${D.oppsett.prisNatt} kr</small>` : ""}</button>`;
    }
    /* Bjelken går fra midt på innsjekksdagen til midt på utsjekksdagen, og klippes ved månedsskiftet. */
    const fra = u < forste ? forste : u, til = pluss(u, 7) > sluttM ? sluttM : pluss(u, 7);
    const bj = D.bookinger.filter(b => b.hybel === kalHybel && b.fra < til && b.til >= fra).map(b => {
      const a = b.fra >= fra ? netter(u, b.fra) + .5 : netter(u, fra), e = b.til < til ? netter(u, b.til) + .5 : netter(u, til);
      return `<button class="bjelke${b.fra >= fra ? " fraher" : ""}${b.til < til ? " tilher" : ""}${b.til <= t ? " forbi" : ""}" style="left:calc(${a / .07}% + 1px);width:calc(${(e - a) / .07}% - 2px)" data-booking="${b.id}" aria-label="${esc(b.navn)}, ${periode(b)}">${e - a >= 1 ? esc(b.navn) : ""}</button>`;
    }).join("");
    uker += `<div class="uke">${dager}${bj}</div>`;
  }
  return `<section class="mnd"><h3>${mndNavn(m)}</h3><div class="ukedager">${"ma ti on to fr lø sø".split(" ").map(x => `<span>${x}</span>`).join("")}</div><div class="mndrute">${uker}</div></section>`;
}

/* Tegnet rom i stedet for bilde. I den ekte appen legges bilder av hyblene inn her. */
const FARGER = [["#e9ddd0", "#b5483f"], ["#d5dfe3", "#35596b"], ["#e4e0d3", "#6d7a4c"], ["#ead9d6", "#7c3a4b"], ["#dcdde6", "#4b4f7c"], ["#e6dfcf", "#a56a2a"], ["#d8e3dc", "#3d6b57"], ["#e5dbe0", "#6b4a63"]];
const romBilde = h => { const [vegg, stoff] = FARGER[(h - 1) % 8]; return `<svg viewBox="0 0 200 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="${vegg}" d="M0 0h200v170H0z"/><path fill="#b99a7a" d="M0 132h200v38H0z"/><path fill="#fff" d="M26 24h66v60H26z"/><path fill="#26375c" d="M30 28h58v52H30z"/><path fill="#8f93b8" d="M30 64l14-16 10 9 14-20 20 26v17H30z"/><path fill="#fff" d="M57 28h4v52h-4zM68 37l-7 10 6-2 5 4 4-3z"/><path fill="#7d5f45" d="M84 88h104v52H84zM88 140h6v10h-6zM178 140h6v10h-6z"/><path fill="#fff" d="M90 104h96v16H90z"/><path fill="#f4f1ec" d="M150 92h32a5 5 0 0 1 5 5v11h-42V97a5 5 0 0 1 5-5z"/><path fill="${stoff}" d="M84 108h58v26H84z"/><path fill="#4a3b2f" d="M160 40h2v24h-2z"/><path fill="#f3cf7a" d="M150 62h22l5 16h-32z"/></svg>`; };
SIDER.hybler = () => `<div class="side"><h2>Hyblene dine</h2><div class="rom">${[...Array(8)].map((_, i) => {
  const h = i + 1, b = h <= D.antall && naaBor(h), n = h <= D.antall && neste(h)[0];
  return `<button class="romkort ${h > D.antall ? "kommer" : ""}" data-hybel="${h}"><span class="bilde">${romBilde(h)}<span class="lapp">${h > D.antall ? "Kommer snart" : b ? "Utleid" : "Ledig"}</span></span><b>Hybel ${h}</b>${h > D.antall ? "<span>Ikke tatt i bruk ennå</span>" : b ? `<span>${esc(b.navn)}</span><span>${periode(b)}</span>` : `<span>${n ? "Ledig til " + kort(n.fra) : "Ingen bookinger framover"}</span><span>${kr(D.oppsett.prisNatt)} per natt</span>`}</button>`;
}).join("")}</div></div>`;
SIDER.meny = () => `<div class="side"><h2>Meny</h2><ul class="menyliste"><li><button data-vis="faktura">Fakturagrunnlag</button></li><li><button data-vis="firmaer">Firmaer <span>${D.firmaer.length}</span></button></li><li><button data-vis="oppsett">SMS, koder og WiFi</button></li></ul></div>`;

/* På mobil ligger faktura, firmaer og oppsett under Meny. */
window.etterTegn = () => { if (["faktura", "firmaer", "oppsett"].includes(vis)) $(".meny .liten").setAttribute("aria-current", "page"); };

document.addEventListener("click", e => {
  const k = e.target.closest("button"); if (!k) return; const d = k.dataset;
  if (d.filter) { filter = d.filter; tegn(); }
  else if (d.kalhybel) { kalHybel = +d.kalhybel; valgtFra = null; tegn(); }
  else if (d.mnd) { kalMnd += +d.mnd; tegn(); }
  else if (d.dag) {
    const opptatt = D.bookinger.find(b => b.hybel === kalHybel && b.fra <= d.dag && b.til > d.dag);
    if (!valgtFra || d.dag <= valgtFra) {
      if (opptatt) { valgtFra = null; tegn(); toast(`Opptatt av ${opptatt.navn} til ${kort(opptatt.til)}`); return; }
      valgtFra = d.dag; tegn(); return;
    }
    const x = krasj(kalHybel, valgtFra, d.dag);
    if (x) { toast(`${x.navn} bor her fra ${kort(x.fra)}. Velg en tidligere dag.`); return; }
    const fra = valgtFra; valgtFra = null; tegn(); nyBooking(kalHybel);
    $("#nyForm [name=fra]").value = fra; $("#nyForm [name=til]").value = d.dag;
  }
});
tegn();
