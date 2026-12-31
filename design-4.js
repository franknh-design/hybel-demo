"use strict";
/* Design 4: hver hybel er et kjørefelt, hver booking et vogntog på vei mot «i dag». Data og dialoger ligger i app.js. */
const DB = 64, SKILT = innerWidth < 704 ? 76 : 116, VFRA = -21, VANT = 125;
let veiX = null, forste = true, dratt = false;
const LAKK = [["#dc1a1f", "#fff"], ["#1a5c9e", "#fff"], ["#1f6f4a", "#fff"], ["#b45309", "#fff"], ["#6a3f91", "#fff"], ["#0f6b78", "#fff"]];
const lakk = b => { const i = D.firmaer.findIndex(f => f.id === b.firma); return i < 0 ? ["#fafafa", "#1b1c1e"] : LAKK[i % LAKK.length]; };
const naarDag = d => d === iDag() ? "i dag" : d === pluss(iDag(), 1) ? "i morgen" : kort(d);

const HYTTE = `<svg class="hytte" viewBox="0 0 46 60" aria-hidden="true"><path fill="var(--lakk)" stroke="rgba(0,0,0,.3)" d="M44 4H17q-5 0-6.500 5L4.500 30Q2 33 2 37v13h42z"/><path fill="#22303f" d="M18 11h13v17H11.500l4-14q.7-3 2.500-3z"/><path fill="#9fc3dd" d="M19 13h4l-5 13h-4.200l3.600-11.700q.4-1.300 1.600-1.300z"/><path fill="rgba(0,0,0,.35)" d="M34 11h1.500v38H34zM29 33h4v2h-4z"/><path fill="#ffe9a8" d="M2 39h4.500v5H2z"/><path fill="#1b1c1e" d="M1 47h43v6H1z"/><path fill="#ff9d1f" class="blink" d="M7.500 39h3v5h-3z"/></svg>`;
const hjul = x => `<i class="hjul" style="${x}"></i>`;

/* ---------- Landskapet: Tromsøbrua, Ishavskatedralen og fjellene ---------- */
function fjell(b, h, hoy, fro, farge, sno) {
  let p = [], x = 0, r = fro; const t = () => (r = (r * 16807) % 2147483647) / 2147483647;
  while (x < b) { p.push([x, h - hoy * (.35 + t() * .65)]); x += 55 + t() * 90; p.push([x, h - hoy * (.12 + t() * .3)]); x += 45 + t() * 70; }
  const topper = p.filter((_, i) => i % 2 === 0 && i > 0).map(([a, y]) => { const s = hoy * .2; return `M${a - s * .75} ${y + s}L${a} ${y}L${a + s * .8} ${y + s * .9}l${-s * .4} ${s * .1}l${-s * .35} ${-s * .3}l${-s * .35} ${s * .5}z`; }).join("");
  return `<path fill="${farge}" d="M0 ${h}L${p.map(q => q.map(n => n.toFixed(1)).join(" ")).join("L")}L${b} ${h}z"/>${sno ? `<path fill="${sno}" d="${topper}"/>` : ""}`;
}
const landskap = (() => {
  const B = 3400, bru = (() => {
    let s = "", y = x => 168 - 62 * Math.exp(-(((x - 900) / 330) ** 2)); const a = 330, e = 1470; let topp = [];
    for (let x = a; x <= e; x += 10) topp.push(`${x} ${y(x).toFixed(1)}`);
    for (let x = a; x <= e; x += 38) if (Math.abs(x - 900) > 70) s += `M${x} ${y(x).toFixed(1)}V190`;
    return `<path fill="none" stroke="#dfe8f0" stroke-width="2.500" d="${s}"/><path fill="none" stroke="#f7fafc" stroke-width="6" d="M${topp.join("L")}"/><path fill="none" stroke="#c4d2de" stroke-width="1.500" d="M${topp.join("L")}" transform="translate(0 -6)"/>`;
  })();
  const kirke = [0, 1, 2, 3, 4, 5].map(i => `<path fill="${i % 2 ? "#e3ebf2" : "#fbfdff"}" d="M${1560 + i * 17} 190l${34 - i * 1.500} ${-78 + i * 6}l${34 - i * 1.500} ${78 - i * 6}z"/>`).join("") + `<path fill="#ffd98a" d="M1583 190l11-52 11 52z"/><path stroke="#8d7a5a" stroke-width="1.500" d="M1594 138v52M1587 170h14"/>`;
  let r = 11; const t = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const by = [...Array(70)].map(() => { const x = 1760 + t() * 1600, h = 10 + t() * 20, b = 14 + t() * 16; return `<path fill="${["#b8483f", "#d9a441", "#e9edf0", "#5d7f96", "#8c4a3b"][Math.floor(t() * 5)]}" d="M${x.toFixed(0)} 190v${-h.toFixed(0)}l${(b / 2).toFixed(0)} -7l${(b / 2).toFixed(0)} 7v${h.toFixed(0)}z"/><path fill="#ffe3a1" d="M${(x + b * .3).toFixed(0)} ${(190 - h * .7).toFixed(0)}h3v4h-3z"/>`; }).join("");
  const lag = (f, inn) => `<svg class="lag" data-par="${f}" width="${B}" height="190" viewBox="0 0 ${B} 190" aria-hidden="true">${inn}</svg>`;
  return lag(.04, fjell(B, 190, 165, 21, "#8fa5c9", "#f6e6e4")) + lag(.09, fjell(B, 190, 105, 77, "#5f7ba6", "#e6edf7")) + lag(.17, `<path fill="#49719a" d="M0 176h${B}v14H0z"/>` + bru + kirke + by);
})();

SIDER.oversikt = () => {
  const t = iDag(), ledige = [], fra0 = pluss(t, VFRA), slutt = pluss(fra0, VANT);
  for (let h = 1; h <= D.antall; h++) if (!naaBor(h)) ledige.push(h);
  const inn = D.bookinger.filter(b => b.fra >= t).sort((a, b) => a.fra < b.fra ? -1 : 1)[0], ut = D.bookinger.filter(b => b.til >= t && b.fra < t).sort((a, b) => a.til < b.til ? -1 : 1)[0];
  const yt = manglerYtter(), feil = D.bookinger.filter(b => b.laas === "feil" && b.til > t), uke = d => new Date(utc(d)).getUTCDay();
  const dager = [...Array(VANT)].map((_, i) => { const d = pluss(fra0, i), f = +d.slice(8) === 1 || i === 0; return `<div class="post${d === t ? " idag" : ""}${uke(d) % 6 === 0 ? " helg" : ""}"><small>${f ? MND[+d.slice(5, 7) - 1] : "sø ma ti on to fr lø".split(" ")[uke(d)]}</small><b>${+d.slice(8)}</b></div>`; }).join("");
  let filer = "", nr = 0;
  for (let h = 1; h <= 8; h++) {
    const skilt = (s, k) => `<button class="filskilt ${k}" data-hybel="${h}"><b>${h}</b><span>${s}</span></button>`;
    if (h > D.antall) { filer += `<div class="fil stengt">${skilt("Kommer", "arbeid")}<div class="bane"><div class="sperre"><i></i><span>Hybel ${h} åpner snart</span><i></i></div></div></div>`; continue; }
    const biler = D.bookinger.filter(b => b.hybel === h && b.fra < slutt && b.til > fra0).sort((a, b) => a.fra < b.fra ? -1 : 1).map(b => {
      const a = Math.max(0, netter(fra0, b.fra)), e = Math.min(VANT, netter(fra0, b.til)), w = (e - a) * DB - 8, [f, tx] = lakk(b), hel = b.fra >= fra0;
      return `<button class="bil${b.laas === "feil" && b.til > t ? " nod" : ""}${b.til <= t ? " kjort" : ""}" data-booking="${b.id}" style="left:${a * DB + 4}px;width:${w}px;--lakk:${f};--tekst:${tx};--nr:${nr++}" aria-label="${esc(b.navn)}, Hybel ${h}, ${kort(b.fra)} til ${kort(b.til)}">${hel ? HYTTE : ""}<span class="henger"><span class="navn"><b>${esc(b.navn)}</b>${w > 170 ? `<small>${b.laas === "feil" ? "Koden mangler på låsen" : !b.sms && b.til > t ? "SMS ikke sendt" : esc(b.kurs)}</small>` : ""}</span></span>${hel ? hjul("left:9px") + (w > 110 ? hjul("left:50px") : "") : ""}${hjul("right:10px")}${w > 150 ? hjul("right:33px") : ""}${w > 320 ? hjul("right:56px") : ""}</button>`;
    }).join("");
    const b = naaBor(h);
    filer += `<div class="fil">${skilt(b ? "til " + kort(b.til) : "Ledig", b ? "" : "ledig")}<div class="bane" data-bane="${h}">${biler}</div></div>`;
  }
  return `<section class="tavle"><div class="landskap">${landskap}</div>
    <div class="portal"><div class="skilt bla"><span class="p">P</span><div><b>${ledige.length ? ledige.length === 1 ? "1 ledig hybel" : `${ledige.length} ledige hybler` : "Fullt i dag"}</b><span>${ledige.length ? "Hybel " + ledige.join(", ") : "Alle hyblene er utleid"}</span></div></div>
      ${inn ? `<button class="skilt gul" data-booking="${inn.id}"><span class="pil">${pil(0)}</span><div><b>${esc(inn.navn)}</b><span>kommer ${naarDag(inn.fra)}, Hybel ${inn.hybel}</span></div></button>` : ""}
      ${ut ? `<button class="skilt gul" data-booking="${ut.id}"><span class="pil">${pil(1)}</span><div><b>${esc(ut.navn)}</b><span>reiser ${naarDag(ut.til)}, Hybel ${ut.hybel}</span></div></button>` : ""}</div></section>
  ${yt.length || feil.length ? `<div class="fare">${yt.length ? `<div class="farevarsel"><span class="trekant" aria-hidden="true"></span><p><strong>Ytterdøra har fått ny kode.</strong> ${yt.length === 1 ? "1 gjest" : yt.length + " gjester"} har bare fått den gamle.</p><button class="knapp" data-ytter>Send ny kode</button></div>` : ""}${feil.map(b => `<div class="farevarsel"><span class="trekant" aria-hidden="true"></span><p><strong>Hybel ${b.hybel}:</strong> koden til ${esc(b.navn)} har ikke nådd låsen.</p><button class="knapp" data-igjen="${b.id}">Prøv igjen</button></div>`).join("")}</div>` : ""}
  <div class="vei${forste ? " start" : ""}" id="vei" tabindex="0" aria-label="Bookinger på tidslinje"><div class="vei-inn" style="width:${SKILT + VANT * DB}px"><div class="stolper"><div class="hjorne"></div>${dager}</div>${filer}<div class="idaglinje" style="left:${SKILT - VFRA * DB}px"></div></div></div>
  <div class="veikant"><p>Dra veien sideveis for å se fram og tilbake i tid. Trykk på et vogntog for å åpne bookingen, eller på ledig vei for å lage en ny.</p><div class="rad"><button class="knapp lett" data-kjor="-1">Tidligere</button><button class="knapp lett" data-kjor="0">I dag</button><button class="knapp lett" data-kjor="1">Senere</button></div>
    <p class="farger"><span><i style="background:#fafafa"></i>Betaler selv</span>${D.firmaer.map((f, i) => `<span><i style="background:${LAKK[i % LAKK.length][0]}"></i>${esc(f.navn)}</span>`).join("")}</p></div>`;
};
const pil = ut => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ut ? "M4 12h13M12 6l6 6-6 6" : "M12 4v13M6 12l6 6 6-6"}"/></svg>`;

const idagX = () => -VFRA * DB - Math.min(150, innerWidth * .12);
function parallaks() { const x = $("#vei")?.scrollLeft || 0; document.querySelectorAll(".lag").forEach(l => l.style.transform = `translateX(${-x * l.dataset.par}px)`); }
window.etterTegn = () => {
  const v = $("#vei"); if (!v) return;
  v.scrollLeft = veiX ?? idagX(); parallaks();
  v.addEventListener("scroll", () => { veiX = v.scrollLeft; requestAnimationFrame(parallaks); }, { passive: true });
  if (forste) setTimeout(() => { forste = false; $("#vei")?.classList.remove("start"); }, 2600);
  /* Dra med mus. Touch ruller av seg selv. */
  let fra = null;
  v.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && e.button === 0) { fra = [e.clientX, v.scrollLeft]; dratt = false; } });
  v.addEventListener("pointermove", e => { if (!fra) return; if (!(e.buttons & 1)) { fra = null; return; } const d = e.clientX - fra[0]; if (Math.abs(d) > 5) { dratt = true; v.classList.add("drar"); } if (dratt) v.scrollLeft = fra[1] - d; });
  const slipp = () => { fra = null; v.classList.remove("drar"); setTimeout(() => dratt = false, 0); };
  v.addEventListener("pointerup", slipp); v.addEventListener("pointerleave", slipp);
};
document.addEventListener("click", e => { if (dratt) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener("click", e => {
  const k = e.target.closest("button");
  if (k?.dataset.kjor) { const v = $("#vei"), n = +k.dataset.kjor; v.scrollTo({ left: n ? v.scrollLeft + n * v.clientWidth * .7 : idagX(), behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }
  if (k?.id === "nullstill") { veiX = null; const v = $("#vei"); if (v) v.scrollLeft = idagX(); }
  const bane = e.target.closest("[data-bane]"); if (k || !bane) return;
  const h = +bane.dataset.bane, d = pluss(iDag(), VFRA + Math.floor((e.clientX - bane.getBoundingClientRect().left) / DB));
  if (d < iDag()) return toast("Dagen er passert. Velg i dag eller senere.");
  nyBooking(h); $("#nyForm [name=fra]").value = d; $("#nyForm [name=til]").value = pluss(d, 1);
});
tegn();
