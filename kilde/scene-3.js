/* 3D-scenen i design 3. Pakkes med three.js (MIT) til scene-3.js, se README. */
import * as T from "three";

const W = 3, H = 2.35, DY = 2.9;
const rolig = matchMedia("(prefers-reduced-motion:reduce)").matches;
const VEGG = ["#c9b299", "#93aeb8", "#a9b089", "#c79f97", "#9da3c4", "#c8ab7d", "#97b5a4", "#b597aa"];
const TEPPE = ["#c22a2e", "#2c6480", "#76874a", "#8c3a4f", "#4d5394", "#c07a2c", "#357560", "#774b6e"];

export function lag({ velg }) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(); scene.fog = new T.Fog("#16244a", 26, 75);
  const kam = new T.PerspectiveCamera(28, 1, .1, 200);
  scene.add(new T.HemisphereLight("#7fa0e8", "#2c3a5e", 1.25));
  const maane = new T.DirectionalLight("#bcd0ff", 1.7); maane.position.set(-9, 14, 12); maane.castShadow = true;
  maane.shadow.mapSize.set(2048, 2048); maane.shadow.bias = -.0006; maane.shadow.normalBias = .03;
  Object.assign(maane.shadow.camera, { left: -14, right: 14, top: 14, bottom: -6, near: 1, far: 45 }); scene.add(maane);
  const nord = new T.DirectionalLight("#4dffb5", .55); nord.position.set(4, 8, -12); scene.add(nord);

  /* ---------- Himmel med nordlys ---------- */
  const himmel = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    depthWrite: false, depthTest: false, fog: false, uniforms: { t: { value: 0 }, asp: { value: 1 }, az: { value: 0 } },
    vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}",
    fragmentShader: `varying vec2 u;uniform float t,asp,az;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float f(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
      void main(){
        vec3 c=mix(vec3(.105,.17,.35),vec3(.012,.02,.07),smoothstep(.25,1.,u.y));
        float x0=u.x*asp+az*.7;
        vec2 g=vec2(x0,u.y)*70.;float s=h(floor(g));vec2 q=fract(g)-.5;
        c+=step(.975,s)*smoothstep(.16,.0,length(q))*(.45+.55*sin(t*1.5+s*400.))*smoothstep(.35,.7,u.y);
        for(int i=0;i<3;i++){float k=float(i);
          float x=x0*(1.15+k*.35)+k*4.3;
          float b=.52+k*.1+.09*sin(x*1.7+t*.13+k)+.2*(f(vec2(x*1.1-t*.03,t*.045+k*9.))-.5);
          float d=u.y-b;
          float gard=smoothstep(-.012,.03,d)*exp(-max(d,0.)*(5.2-k));
          float str=.35+.9*f(vec2(x*11.+f(vec2(x*2.,t*.1))*3.,t*.22+k));
          float liv=.55+.45*f(vec2(x*.8+t*.06,k*3.+t*.05));
          vec3 farge=mix(vec3(.12,1.,.55),mix(vec3(.2,.65,1.),vec3(.95,.2,.75),clamp(d*3.2,0.,1.)),clamp(d*4.5-.15,0.,1.));
          c+=farge*gard*str*liv*(.78-k*.17);}
        gl_FragColor=vec4(c,1.);}` }));
  himmel.frustumCulled = false; himmel.renderOrder = -10; scene.add(himmel);

  /* ---------- Hjelpere ---------- */
  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .85, ...o });
  const boks = (p, m, b, h, d, x, y, z, skygge = true) => { const e = new T.Mesh(new T.BoxGeometry(b, h, d), m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = skygge; p.add(e); return e; };
  const tekstur = tegn => { const c = document.createElement("canvas"); c.width = c.height = 256; tegn(c.getContext("2d")); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; return x; };
  const glod = tekstur(g => { const a = g.createRadialGradient(128, 128, 0, 128, 128, 128); a.addColorStop(0, "rgba(255,255,255,1)"); a.addColorStop(.25, "rgba(255,255,255,.42)"); a.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = a; g.fillRect(0, 0, 256, 256); });
  const lyskart = tekstur(g => { g.fillStyle = "#5a3a1c"; g.fillRect(0, 0, 256, 256); const a = g.createRadialGradient(140, 60, 6, 140, 60, 210); a.addColorStop(0, "#fff3d0"); a.addColorStop(.35, "#eab46c"); a.addColorStop(1, "#5a3414"); g.fillStyle = a; g.fillRect(0, 0, 256, 256); });
  const gulvkart = tekstur(g => { const a = g.createRadialGradient(140, 130, 4, 140, 130, 180); a.addColorStop(0, "#ffe2ab"); a.addColorStop(.5, "#c98a45"); a.addColorStop(1, "#4a2a10"); g.fillStyle = a; g.fillRect(0, 0, 256, 256); });
  const skinn = (farge, st, x, y, z, p) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glod, color: farge, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.scale.setScalar(st); s.position.set(x, y, z); p.add(s); return s; };

  /* ---------- Landskap ---------- */
  const sno = mat("#dbe6fa", { roughness: 1 });
  const bakke = new T.Mesh(new T.CircleGeometry(80, 48), sno); bakke.rotation.x = -Math.PI / 2; bakke.position.y = -.12; bakke.receiveShadow = true; scene.add(bakke);
  let fro = 7; const tilf = () => (fro = (fro * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 15; i++) {
    const h = 5 + tilf() * 7, g = new T.ConeGeometry(6 + tilf() * 5, h, 7, 5).toNonIndexed(), p = g.attributes.position, f = [];
    for (let j = 0; j < p.count; j++) { const y = p.getY(j); if (y < h / 2 - .1) { p.setX(j, p.getX(j) + Math.sin(j * 0 + y * 3 + i) * .5); p.setZ(j, p.getZ(j) + Math.cos(y * 2 + i) * .5); } }
    for (let j = 0; j < p.count; j += 3) { const y = (p.getY(j) + p.getY(j + 1) + p.getY(j + 2)) / 3 / h + .5, c = new T.Color(y > .52 ? "#a9bfe8" : y > .3 ? "#5b73a8" : "#2b3d6b"); for (let k = 0; k < 3; k++) f.push(c.r, c.g, c.b); }
    g.setAttribute("color", new T.Float32BufferAttribute(f, 3)); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })); m.position.set(-52 + i * 7.4 + tilf() * 3, h / 2 - .6, -30 - tilf() * 14); m.rotation.y = tilf() * 6; scene.add(m);
  }
  const gran = mat("#1f4a40", { flatShading: true }), stamme = mat("#4a3324");
  const tre = (x, z, s) => { const g = new T.Group(); [[.95, 1.3, .95], [.75, 1.15, 1.6], [.5, 1, 2.2]].forEach(([a, h, y]) => { const k = new T.Mesh(new T.ConeGeometry(a, h, 8), gran), t = new T.Mesh(new T.ConeGeometry(a * .72, h * .55, 8), sno); k.position.y = y; t.position.y = y + h * .26; k.castShadow = true; g.add(k, t); }); boks(g, stamme, .2, .5, .2, 0, .2, 0); g.position.set(x, -.1, z); g.scale.setScalar(s); scene.add(g); };
  [[-9.4, -2, 1.25], [-10.8, .8, 1], [-8.6, -5, 1.5], [9, -4.5, 1.45], [11.2, -2.4, 1.15], [13, -6, 1.7], [-13, -6, 1.8], [4.5, -6.5, 1.5], [-4, -7, 1.4], [15, 0, 1.2]].forEach(a => tre(...a));

  /* Skolebilen: trekkvogn med henger, i rødt og sort. */
  const bil = new T.Group(); { const rod = mat("#d8181d", { roughness: .35, metalness: .15 }), sort = mat("#15161a", { roughness: .5 }), glass = mat("#9cc4e8", { roughness: .1, metalness: .4 });
    boks(bil, sort, 3.1, 1.35, 1.1, -.75, 1.12, 0); boks(bil, rod, 3.12, .18, 1.12, -.75, .78, 0); boks(bil, rod, .95, 1.3, 1.08, 1.45, .98, 0); boks(bil, glass, .06, .48, .92, 1.93, 1.25, 0); boks(bil, sort, 4.2, .16, .8, -.1, .36, 0);
    [-1.9, -1.45, .55, 1.55].forEach(x => [-.45, .45].forEach(z => { const h = new T.Mesh(new T.CylinderGeometry(.27, .27, .2, 18), sort); h.rotation.x = Math.PI / 2; h.position.set(x, .2, z); h.castShadow = true; bil.add(h); }));
    [-.35, .35].forEach(z => skinn("#fff0c4", 1.1, 2.02, .6, z, bil)); boks(bil, sno, 3.1, .08, 1.1, -.75, 1.84, 0); scene.add(bil); }

  /* ---------- Huset ---------- */
  let hus = null, rom = [], kol = 0, rader = 0, mal = [];
  function bygg(k) {
    if (hus) { scene.remove(hus); hus.traverse(o => { o.geometry?.dispose(); if (o.material && !o.isSprite) o.material.dispose?.(); }); }
    kol = k; rader = 8 / k; rom = []; hus = new T.Group(); scene.add(hus);
    const B = kol * W, HT = rader * H, tre1 = mat("#9c1f22"), hvit = mat("#eef1f6"), mork = mat("#232a3b");
    for (let i = 0; i <= kol; i++) boks(hus, i % kol ? hvit : tre1, i % kol ? .1 : .2, HT + .1, DY, -B / 2 + i * W, HT / 2, 0);
    for (let j = 0; j <= rader; j++) boks(hus, hvit, B + .3, .14, DY + .1, 0, j * H, 0);
    boks(hus, tre1, B + .2, HT, .12, 0, HT / 2, -DY / 2 - .08); boks(hus, mork, B + .5, .25, DY + .4, 0, -.12, 0);
    const v = .56, l = (DY / 2 + .55) / Math.cos(v);
    [1, -1].forEach(s => { const g = new T.Group(); g.rotation.x = s * v; g.position.set(0, HT + .05 + Math.tan(v) * (DY / 2 + .2), 0); boks(g, mork, B + .9, .12, l, 0, 0, s * l / 2); boks(g, sno, B + 1, .2, l + .06, 0, .15, s * l / 2); hus.add(g); });
    const form = new T.Shape([new T.Vector2(-DY / 2, 0), new T.Vector2(DY / 2, 0), new T.Vector2(0, Math.tan(v) * DY / 2)]);
    const gavl = new T.Mesh(new T.ExtrudeGeometry(form, { depth: B, bevelEnabled: false }), tre1); gavl.rotation.y = Math.PI / 2; gavl.position.set(-B / 2, HT + .07, 0); gavl.castShadow = true; hus.add(gavl);
    boks(hus, mork, .55, 1.3, .55, B / 2 - 1.4, HT + 1.35, -.5); boks(hus, sno, .65, .14, .65, B / 2 - 1.4, HT + 2.05, -.5);
    for (let h = 1; h <= 8; h++) rom.push(byggRom(h, -B / 2 + W * ((h - 1) % kol + .5), H * Math.floor((h - 1) / kol) + .07));
    bil.position.set(kol === 4 ? B / 2 + 3.3 : 3.2, -.1, kol === 4 ? .6 : 4); bil.rotation.y = kol === 4 ? -.35 : -.15; bil.visible = kol === 4;
    sett(mal, true);
  }
  function byggRom(h, x, y) {
    const g = new T.Group(); g.position.set(x, y, 0); hus.add(g); const lys = [], mb = (c, o) => { const m = mat(c, { emissive: c, emissiveIntensity: 0, ...o }); lys.push(m); return m; };
    const bv = W - .1, bh = H - .14, veggM = mb(VEGG[h - 1], { emissive: "#ffffff", emissiveMap: lyskart }), gulvM = mb("#8a6748", { emissive: "#ffffff", emissiveMap: gulvkart }), sideM = mb(VEGG[h - 1], { emissive: "#d48a45" });
    boks(g, veggM, bv, bh, .04, 0, bh / 2, -DY / 2 + .06, false); boks(g, gulvM, bv, .03, DY - .1, 0, .02, 0, false).receiveShadow = true;
    [-1, 1].forEach(s => boks(g, sideM, .02, bh, DY - .1, s * (bv / 2 - .005), bh / 2, 0, false));
    const inn = new T.Group(); g.add(inn);
    boks(inn, mat("#f3f5fa"), 1.02, .92, .05, .55, 1.32, -DY / 2 + .11); boks(inn, new T.MeshBasicMaterial({ color: "#14306b" }), .88, .78, .05, .55, 1.32, -DY / 2 + .13, false); boks(inn, mat("#f3f5fa"), .05, .8, .06, .55, 1.32, -DY / 2 + .14, false);
    const seng = mb("#6b4a32"), hv = mb("#e8e4dc"), tp = mb(TEPPE[h - 1]);
    boks(inn, seng, 1.05, .3, 2.05, -.86, .2, -.32); boks(inn, seng, 1.05, .75, .08, -.86, .4, -1.33); boks(inn, hv, .97, .17, 1.95, -.86, .42, -.32); boks(inn, tp, 1.01, .19, 1.2, -.86, .435, .08); boks(inn, hv, .7, .14, .36, -.86, .56, -1.05);
    boks(inn, seng, .5, .06, 1.1, 1.14, .78, -.45); [-.95, .05].forEach(z => boks(inn, seng, .44, .75, .05, 1.14, .39, z));
    const skjerm = new T.MeshBasicMaterial({ color: "#0b1222" }); boks(inn, skjerm, .03, .28, .42, 1.2, .97, -.45, false).rotation.z = -.2;
    const matte = new T.Mesh(new T.CylinderGeometry(.55, .55, .02, 28), tp); matte.position.set(.3, .05, .5); matte.receiveShadow = true; inn.add(matte);
    boks(inn, mat("#222"), .02, .5, .02, .15, bh - .25, .1, false); const skj = new T.MeshStandardMaterial({ color: "#ffe3a8", emissive: "#ffb84d", emissiveIntensity: 0, side: T.DoubleSide }); const kj = new T.Mesh(new T.ConeGeometry(.26, .24, 20, 1, true), skj); kj.position.set(.15, bh - .56, .1); inn.add(kj);
    const gl = skinn("#ffb25a", 2.3, .15, bh - .66, .25, inn);
    /* Gjesten */
    const gj = new T.Group(), klar = mb("#fff"), hud = mb("#e0a985"); const kropp = new T.Mesh(new T.CapsuleGeometry(.17, .5, 6, 14), klar), hode = new T.Mesh(new T.SphereGeometry(.145, 18, 14), hud), haar = new T.Mesh(new T.SphereGeometry(.153, 18, 10, 0, 6.3, 0, 1.45), mb("#3a2418")); kropp.position.y = .47; hode.position.y = 1.03; haar.position.y = 1.05; [kropp, hode, haar].forEach(m => m.castShadow = true); gj.add(kropp, hode, haar); gj.position.set(.4, .05, .62); inn.add(gj);
    const alarm = skinn("#ff5a1f", 1.5, 1.2, bh - .3, DY / 2 - .1, g); alarm.visible = false;
    /* Bygges fortsatt: stige og bukker i stedet for møbler. */
    const byg = new T.Group(), gul = mat("#e2a22a"), rs = mat("#d8181d"); [-.2, .2].forEach(a => boks(byg, gul, .06, 1.9, .06, .55 + a, .98, -.6).rotation.x = -.25); for (let i = 0; i < 6; i++) boks(byg, gul, .4, .05, .05, .55, .3 + i * .28, -.41 - i * .068); boks(byg, hv, 1.5, .2, .07, -.45, .72, .5); for (let i = 0; i < 4; i++) boks(byg, rs, .18, .205, .075, -1 + i * .37, .72, .5); [-1.05, .15].forEach(a => boks(byg, gul, .07, .8, .3, a, .4, .5)); g.add(byg);
    const flate = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ visible: false })); flate.position.set(0, H / 2, DY / 2); flate.userData.h = h; g.add(flate);
    /* Varmt lys ut på snøen foran første etasje. */
    let ute = null; if (y < 1) { ute = new T.Mesh(new T.PlaneGeometry(W * 1.35, 3.6), new T.MeshBasicMaterial({ map: glod, color: "#ff9d45", transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 })); ute.rotation.x = -Math.PI / 2; ute.position.set(0, -.15, DY / 2 + 1); g.add(ute); }
    return { h, x, y, lys, skj, gl, gj, klar, skjerm, inn, byg, alarm, flate, ute, na: 0, ga: 0, til: 0, feil: false };
  }
  const HYLLE = ["#d8181d", "#2f6ea8", "#e7e2d6", "#3f8a5f", "#e0a02d", "#7d5bb0"];
  function sett(liste, straks) {
    mal = liste;
    rom.forEach((o, i) => { const s = liste[i]; if (!s) return; o.til = s.status === "opptatt" || s.status === "feil" ? 1 : 0; o.feil = s.status === "feil"; o.inn.visible = s.status !== "kommer"; o.byg.visible = !o.inn.visible; if (s.id) { const c = HYLLE[s.id % HYLLE.length]; o.klar.color.set(c); o.klar.emissive.set(c); } if (straks || rolig) o.na = o.ga = o.til; });
  }

  /* ---------- Snøfall ---------- */
  const N = 420, sp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { sp[i * 3] = (Math.random() - .5) * 34; sp[i * 3 + 1] = Math.random() * 15; sp[i * 3 + 2] = -9 + Math.random() * 20; }
  const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(sp, 3)); const fnugg = new T.Points(sg, new T.PointsMaterial({ size: .1, map: glod, transparent: true, depthWrite: false, color: "#fff", opacity: .85 })); fnugg.frustumCulled = false; scene.add(fnugg);

  /* ---------- Kamera, dreiing og trykk ---------- */
  let az = .5, el = .2, azM = .3, elM = .15, boksEl = null, gaar = false, sist = 0, tid = 0, bredde = 0, hoyde = 0, avst = 20, skiltEl = [], dreiMaks = .65, luft = () => [0, 0];
  function maal() {
    if (!boksEl) return; const b = boksEl.clientWidth, h = boksEl.clientHeight; if (!b || !h) return;
    const k = b < 704 ? 2 : 4; if (k !== kol) { bygg(k); dreiMaks = k === 4 ? .65 : .42; azM = k === 4 ? .3 : .2; }
    if (b !== bredde || h !== hoyde) { bredde = b; hoyde = h; r.setSize(b, h); kam.aspect = b / h; himmel.material.uniforms.asp.value = b / h; }
    const vf = Math.tan(kam.fov * Math.PI / 360), hb = kol * W, hh = rader * H + 1.6;
    const [topp, bunn] = luft(), fri = Math.max(.35, (h - topp - bunn) / h);
    /* Huset fyller feltet mellom teksten øverst og dagvelgeren nederst. */
    avst = Math.max((hb * (kol === 4 ? 1.32 : 1.2)) / 2 / (vf * kam.aspect), hh * 1.14 / 2 / (vf * fri)) + DY / 2; kam.setViewOffset(b, h, 0, (bunn - topp) / 2, b, h);
  }
  const lerret = r.domElement; lerret.style.cssText = "display:block;touch-action:pan-y;cursor:grab"; let ned = null, flyttet = 0;
  lerret.addEventListener("pointerdown", e => { ned = [e.clientX, e.clientY, azM, elM]; flyttet = 0; });
  addEventListener("pointermove", e => { if (!ned) return; const dx = e.clientX - ned[0], dy = e.clientY - ned[1]; flyttet = Math.max(flyttet, Math.abs(dx) + Math.abs(dy)); azM = Math.max(-dreiMaks, Math.min(dreiMaks, ned[2] - dx * .005)); if (e.pointerType === "mouse") elM = Math.max(.04, Math.min(.6, ned[3] + dy * .004)); });
  addEventListener("pointercancel", () => ned = null);
  const st = new T.Raycaster(), pk = new T.Vector2(), v3 = new T.Vector3();
  addEventListener("pointerup", e => { const v = ned; ned = null; if (!v || flyttet > 6 || e.target !== lerret) return; const b = lerret.getBoundingClientRect(); pk.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); st.setFromCamera(pk, kam); const t = st.intersectObjects(rom.map(o => o.flate))[0]; if (t) velg(t.object.userData.h); });
  new ResizeObserver(() => maal()).observe(document.documentElement);

  function bilde(ms) {
    if (!gaar) return; requestAnimationFrame(bilde);
    const dt = Math.min(.05, (ms - sist) / 1000 || 0); sist = ms; if (!rolig) tid += dt;
    const g = 1 - Math.exp(-dt * 5); az += (azM + (ned || rolig ? 0 : Math.sin(tid * .22) * .045) - az) * (rolig ? 1 : g); el += (elM - el) * (rolig ? 1 : g);
    const my = (rader * H + 1.6) / 2; kam.position.set(Math.sin(az) * Math.cos(el) * avst, my + Math.sin(el) * avst, Math.cos(az) * Math.cos(el) * avst); kam.lookAt(0, my, 0); kam.updateMatrixWorld();
    himmel.material.uniforms.t.value = tid + 20; himmel.material.uniforms.az.value = -az;
    for (const o of rom) {
      o.na += (o.til - o.na) * g; o.ga += (o.til - o.ga) * (1 - Math.exp(-dt * 7));
      const L = o.na * (1 + (rolig ? 0 : Math.sin(tid * 7 + o.h) * .012));
      o.lys.forEach(m => m.emissiveIntensity = L * (m.emissiveMap ? .8 : .42)); o.skj.emissiveIntensity = L * 2.6; o.gl.material.opacity = L * .85; if (o.ute) o.ute.material.opacity = L * .42;
      o.skjerm.color.setRGB(.03 + L * .25, .05 + L * .55, .1 + L * .9); o.gj.scale.setScalar(Math.max(.001, o.ga)); o.gj.rotation.y = Math.sin(tid * .5 + o.h * 2) * .7; o.gj.position.y = .05 + Math.abs(Math.sin(tid * 1.4 + o.h)) * .015;
      o.alarm.visible = o.feil; if (o.feil) o.alarm.material.opacity = rolig ? .9 : .35 + .65 * Math.abs(Math.sin(tid * 3));
    }
    if (!rolig) { for (let i = 0; i < N; i++) { sp[i * 3 + 1] -= dt * (.5 + (i % 7) * .09); sp[i * 3] += Math.sin(tid * .6 + i) * dt * .22; if (sp[i * 3 + 1] < -.1) sp[i * 3 + 1] = 15; } sg.attributes.position.needsUpdate = true; }
    r.render(scene, kam);
    skiltEl.forEach((e, i) => { const o = rom[i]; if (!o || !e) return; const pos = d => { v3.set(o.x + d, o.y + .02, DY / 2 + .05).project(kam); return (v3.x + 1) / 2 * bredde; }; const a = pos(-W / 2), b = pos(W / 2); pos(0); e.style.transform = `translate(${((v3.x + 1) / 2 * bredde).toFixed(1)}px,${((1 - v3.y) / 2 * hoyde).toFixed(1)}px) translate(-50%,-100%)`; e.style.maxWidth = `${Math.max(60, b - a - 8).toFixed(0)}px`; });
  }
  return {
    fest(el, skilt, felt) { boksEl = el; skiltEl = skilt; luft = felt; if (lerret.parentNode !== el) el.append(lerret); bredde = 0; maal(); if (!gaar) { gaar = true; sist = performance.now(); requestAnimationFrame(bilde); } },
    stopp() { gaar = false; }, sett,
  };
}
