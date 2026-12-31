"use strict";
/* Design 3: huset i 3D under nordlyset. Selve scenen ligger i scene-3.js, data og dialoger i app.js. */
let dagNr = 0, hus3d = null, spiller = 0;
const DAG_FRA = -14, DAG_TIL = 90;
const dagValgt = () => pluss(iDag(), dagNr);
const paaDag = (h, d) => D.bookinger.find(b => b.hybel === h && b.fra <= d && b.til > d);

SIDER.oversikt = () => {
  const yt = manglerYtter(), feil = D.bookinger.filter(b => b.laas === "feil" && b.til > iDag());
  return `<section class="scene"><div id="lerret"></div>
    <div class="topptekst"><p class="stor" id="antall"></p><p id="undertekst"></p></div>
    <div class="varsler">${yt.length ? `<div class="varsel"><p><strong>Ytterdøra har fått ny kode.</strong> ${yt.length === 1 ? "1 gjest" : yt.length + " gjester"} har bare fått den gamle.</p><button class="knapp" data-ytter>Send ny kode</button></div>` : ""}${feil.map(b => `<div class="varsel"><p><strong>Hybel ${b.hybel}:</strong> koden til ${esc(b.navn)} har ikke nådd låsen.</p><button class="knapp" data-igjen="${b.id}">Prøv igjen</button></div>`).join("")}</div>
    <div class="skilter">${[...Array(8)].map((_, i) => `<button class="romskilt" data-rom="${i + 1}"></button>`).join("")}</div>
    <div class="spole"><button class="spill" data-spill aria-label="Spill av framover">${spillIkon()}</button><label><span id="dagtekst"></span><input type="range" id="dagvalg" min="${DAG_FRA}" max="${DAG_TIL}" value="${dagNr}"></label><button class="knapp lett" data-tilidag>I dag</button></div></section>`;
};
const spillIkon = () => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${spiller ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5l11 7-11 7z"}"/></svg>`;

function visDag() {
  if (!$("#dagvalg")) return;
  const d = dagValgt(), idag = dagNr === 0, status = [];
  let ute = 0;
  for (let h = 1; h <= 8; h++) {
    const b = h <= D.antall && paaDag(h, d), s = h > D.antall ? "kommer" : b ? (b.laas === "feil" && d >= iDag() ? "feil" : "opptatt") : "ledig"; if (b) ute++;
    status.push({ status: s, id: b ? b.id : 0 });
    const e = $(`[data-rom="${h}"]`); e.className = `romskilt ${s}`;
    e.innerHTML = `<b>${h}</b><span>${b ? esc(b.navn.split(" ")[0]) : s === "kommer" ? "Kommer" : "Ledig"}</span>`;
    e.setAttribute("aria-label", `Hybel ${h}, ${b ? esc(b.navn) : s === "kommer" ? "kommer snart" : "ledig"}`);
  }
  $("#antall").textContent = ute === D.antall ? "Fullt hus" : `${ute} av ${D.antall} utleid`;
  const inn = D.bookinger.filter(b => b.fra === d), ut = D.bookinger.filter(b => b.til === d), navn = l => l.map(b => b.navn.split(" ")[0]).join(" og ");
  $("#undertekst").textContent = [inn.length ? `${navn(inn)} kommer` : "", ut.length ? `${navn(ut)} reiser` : ""].filter(Boolean).join(", ") || "Ingen kommer eller reiser";
  const dagnavn = "søndag mandag tirsdag onsdag torsdag fredag lørdag".split(" ")[new Date(utc(d)).getUTCDay()];
  $("#dagtekst").textContent = (idag ? "I dag, " : "") + (innerWidth < 704 ? `${dagnavn.slice(0, 3)}. ${kort(d)}` : `${dagnavn} ${+d.slice(8)}. ${MND[+d.slice(5, 7) - 1]}`);
  $("#dagvalg").value = dagNr; $("#dagvalg").setAttribute("aria-valuetext", $("#dagtekst").textContent); $("#dagvalg").style.setProperty("--p", `${(dagNr - DAG_FRA) / (DAG_TIL - DAG_FRA) * 100}%`);
  $("[data-tilidag]").disabled = idag; $("[data-spill]").innerHTML = spillIkon();
  hus3d?.sett(status);
}
function stoppSpill() { clearInterval(spiller); spiller = 0; }
function trykkRom(h) {
  stoppSpill(); visDag(); const d = dagValgt(), b = h <= D.antall && paaDag(h, d);
  if (b) return visBooking(b.id);
  if (h > D.antall || dagNr <= 0) return visHybel(h);
  nyBooking(h); $("#nyForm [name=fra]").value = d; $("#nyForm [name=til]").value = pluss(d, 1);
}
/* Hvor mye teksten øverst og dagvelgeren nederst dekker av scenen. */
const ledigFelt = () => { const s = $("#lerret").getBoundingClientRect(), v = innerWidth < 704 && $(".varsler").children.length ? $(".varsler") : $(".topptekst"); return [v.getBoundingClientRect().bottom - s.top + 8, s.bottom - $(".spole").getBoundingClientRect().top + 8]; };
window.etterTegn = () => {
  document.body.classList.toggle("i-scene", vis === "oversikt");
  if (vis !== "oversikt") { stoppSpill(); hus3d?.stopp(); return; }
  visDag(); hus3d?.fest($("#lerret"), [...document.querySelectorAll(".romskilt")], ledigFelt);
};
document.addEventListener("input", e => { if (e.target.id === "dagvalg") { stoppSpill(); dagNr = +e.target.value; visDag(); } });
document.addEventListener("click", e => {
  const k = e.target.closest("button"); if (!k) return;
  if (k.dataset.rom) trykkRom(+k.dataset.rom);
  else if ("tilidag" in k.dataset) { stoppSpill(); dagNr = 0; visDag(); }
  else if ("spill" in k.dataset) {
    if (spiller) stoppSpill();
    else { if (dagNr >= DAG_TIL) dagNr = 0; spiller = setInterval(() => { if (++dagNr >= DAG_TIL) stoppSpill(); visDag(); }, 420); }
    visDag();
  }
  else if (k.id === "nullstill") { stoppSpill(); dagNr = 0; visDag(); }
});
tegn();
/* Uten 3D-støtte vises hyblene som et enkelt rutenett. */
import("./scene-3.js?v=1").then(m => { hus3d = m.lag({ velg: trykkRom }); document.body.classList.add("med3d"); window.etterTegn(); }).catch(e => { console.warn("3D er ikke tilgjengelig", e); document.body.classList.add("uten3d"); });
