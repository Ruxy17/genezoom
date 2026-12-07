/* GeneZoom · Percurso "Do ADN à proteína" em 3D (three.js r128).
   Zoom contínuo entre escalas: cada nível é inserido no ponto de foco do anterior
   e cresce até ocupar o ecrã, enquanto o anterior se desvanece. */
window.GZTrip = (function () {
'use strict';
const T = window.THREE, GZ = window.GZ;
const COL = { A: 0xffc75a, T: 0xff5c9f, C: 0x3be3d0, G: 0x7aa2ff, U: 0xff5c9f };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let host, labelsEl, card, rail, scroller, renderer, scene, camera, world, stages = [], sCur = 0, built = false, last = -1;

/* ---------- utilidades ---------- */
function mat(color, o = {}) {
  const m = new T.MeshPhysicalMaterial(Object.assign({ color, roughness: .42, metalness: 0, clearcoat: .45, clearcoatRoughness: .35, envMapIntensity: .6, transparent: true }, o));
  m.userData.base = o.opacity ?? 1; if (m.userData.base < 1) m.depthWrite = false; return m;
}
const V = (x, y, z) => new T.Vector3(x, y, z);
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function tubeAlong(pts, r, m, seg) {
  const c = new T.CatmullRomCurve3(pts); return new T.Mesh(new T.TubeGeometry(c, seg || pts.length * 4, r, 10, false), m);
}
function stick(a, b, r, m) {
  const d = new T.Vector3().subVectors(b, a), l = d.length(), g = new T.CylinderGeometry(r, r, l, 10);
  const o = new T.Mesh(g, m); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o;
}
/* Textura de bandas G a partir dos dados reais (GRCh38) */
const texCache = {};
function bandTex(ci) {
  if (texCache[ci]) return texCache[ci];
  const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d'), L = GZ.LEN[ci];
  for (const b of GZ.M.bands[GZ.CH[ci]]) { x.fillStyle = GZ.STAIN[b[3]] || '#888'; const y0 = b[1] / L * 512, y1 = b[2] / L * 512; x.fillRect(0, 512 - y1, 4, Math.max(1, y1 - y0)); }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return (texCache[ci] = t);
}
/* Cromatídeo: perfil de revolução com pontas arredondadas e constrição no centrómero */
function chromatid(ci, L, R, tint) {
  const n = 64, pts = [], yc = L / 2 - GZ.CEN[ci] / GZ.LEN[ci] * L;
  for (let i = 0; i <= n; i++) {
    const y = -L / 2 + i / n * L, tip = Math.max(0, Math.abs(y) - (L / 2 - R)) / R;
    let r = R * Math.sqrt(Math.max(0, 1 - tip * tip)) * (1 - .5 * Math.exp(-Math.pow((y - yc) / (.05 * L + R * .4), 2)));
    pts.push(new T.Vector2(Math.max(r, i === 0 || i === n ? 0 : R * .05), y));
  }
  const g = new T.LatheGeometry(pts, 24);
  return new T.Mesh(g, mat(tint ?? 0xffffff, { map: bandTex(ci), roughness: .6 }));
}
function chromosomeX(ci, L, R, tint) {
  const g = new T.Group(), yc = L / 2 - GZ.CEN[ci] / GZ.LEN[ci] * L;
  for (const sd of [-1, 1]) {
    const piv = new T.Group(); piv.position.set(sd * R * .92, yc, 0);
    const c = chromatid(ci, L, R, tint); c.position.y = -yc; piv.add(c); piv.rotation.z = -sd * .06; g.add(piv);
  }
  return g;
}
/* ADN em dupla hélice ao longo de uma curva */
function dnaOnCurve(curve, N, off, r, turns, m1, m2, rungM) {
  const fr = curve.computeFrenetFrames(N, false), s1 = [], s2 = [], g = new T.Group();
  for (let i = 0; i <= N; i++) {
    const p = curve.getPointAt(i / N), a = i / N * turns * Math.PI * 2, n = fr.normals[i], b = fr.binormals[i];
    const o1 = n.clone().multiplyScalar(Math.cos(a) * off).addScaledVector(b, Math.sin(a) * off);
    const o2 = n.clone().multiplyScalar(Math.cos(a + 2.4) * off).addScaledVector(b, Math.sin(a + 2.4) * off);
    s1.push(p.clone().add(o1)); s2.push(p.clone().add(o2));
    if (rungM && i % 3 === 0) g.add(stick(s1[i], s2[i], r * .35, rungM));
  }
  g.add(tubeAlong(s1, r, m1, N * 2), tubeAlong(s2, r, m2, N * 2)); return g;
}

/* ---------- níveis ---------- */
/* Modelos feitos no Blender (blender/*.py), comprimidos com gltfpack. Coordenadas do Blender (x,y,z) → glTF (x,z,-y). */
const GLB = {};
const B2G = (x, y, z) => V(x, z, -y);
function model(name, k, rot) {
  const m = new T.Group(), sc = GLB[name].scene.clone(true); m.add(sc); m.scale.setScalar(k); if (rot) m.quaternion.copy(rot); m.updateMatrix();
  sc.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); const mm = o.material; mm.transparent = true; mm.userData.base = mm.opacity; mm.envMapIntensity = .55; if (mm.clearcoat !== undefined && !mm.clearcoat) { mm.clearcoat = .3; mm.clearcoatRoughness = .35; } } });
  return { m, at: (x, y, z) => B2G(x, y, z).applyMatrix4(m.matrix) };
}
function stageCell() {
  const g = new T.Group(), L = [];
  // virar o corte (octante +x,−y,+z no Blender) para a câmara, como no render
  const q = new T.Quaternion().setFromUnitVectors(B2G(33, -38, 29).normalize(), V(0, 0, 1));
  const { m, at } = model('cell', .14, q); g.add(m);
  const F = at(-.6, .6, -.4);
  L.push(['Membrana celular', at(-3.1, -7.7, 6.2)], ['Núcleo', at(-2.9, -1.7, 2.3)], ['Nucléolo', at(.1, -.2, 1.35)], ['Retículo endoplasmático', at(-5.5, 4.7, 0)],
    ['Ribossomas', at(-3.85, 6.2, .6)], ['Complexo de Golgi', at(-5.2, -3.6, 3.0)], ['Mitocôndria', at(-1.63, 1.02, 6.1)], ['Lisossoma', at(2.83, 1.37, 5.37)]);
  return { g, F, c: 4.2 * .14 / 1.15, L, sway: true };
}

function stageNucleus() {
  const g = new T.Group(), R = rnd(11), L = [];
  g.add(new T.Mesh(new T.SphereGeometry(1.15, 64, 48), mat(0x6f86e8, { opacity: .12, side: T.DoubleSide, roughness: .2 })));
  g.add(new T.Mesh(new T.SphereGeometry(1.19, 64, 48), mat(0x9fb8ff, { opacity: .05, side: T.BackSide })));
  const pg = new T.TorusGeometry(.02, .007, 6, 14), pm = mat(0xb9c8ff, { opacity: .7 }), N = 160, pores = new T.InstancedMesh(pg, pm, N), m4 = new T.Matrix4(), q = new T.Quaternion();
  for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996, n = V(Math.cos(a) * r, y, Math.sin(a) * r); q.setFromUnitVectors(V(0, 0, 1), n); m4.compose(n.clone().multiplyScalar(1.17), q, V(1, 1, 1)); pores.setMatrixAt(i, m4); }
  g.add(pores);
  const nl = new T.Mesh(new T.SphereGeometry(.3, 32, 24), mat(0x3a4aa0, { roughness: .8, opacity: .85 })); nl.position.set(-.45, .4, -.35); g.add(nl);
  // 46,XY: 22 pares de autossomas + X + Y, tamanhos proporcionais (GRCh38)
  const F = V(.22, -.18, .5), items = [], tints = [0xffffff, 0xd9f7ff, 0xffe2ef, 0xfff1d6, 0xe6e0ff, 0xdfffe9];
  for (let ci = 0; ci < 24; ci++) for (let k = 0; k < (ci < 22 ? 2 : 1); k++) items.push(ci);
  const pos = [];
  items.forEach((ci, i) => {
    const Lc = GZ.LEN[ci] / GZ.LEN[0] * .42, ch = chromosomeX(ci, Lc, .027, i === 0 ? 0xffffff : tints[ci % tints.length]);
    if (i === 0) { ch.position.copy(F); }
    else {
      let p, tries = 0;
      do { p = V((R() - .5) * 2, (R() - .5) * 2, (R() - .5) * 2); tries++; } while ((p.length() > .9 || p.distanceTo(F) < .3 || p.distanceTo(nl.position) < .38 || pos.some(o => o.distanceTo(p) < .17)) && tries < 400);
      ch.position.copy(p); ch.rotation.set(R() * 6, R() * 6, R() * 6);
    }
    pos.push(ch.position); g.add(ch);
  });
  L.push(['Cromossoma 1', F.clone().add(V(.06, .22, 0))], ['Nucléolo', nl.position.clone()], ['Invólucro nuclear', V(-.81, -.81, .1)], ['Poros nucleares', V(.95, .55, .45)]);
  return { g, F, c: .42 / 2.4, L };
}

function stageChromosome() {
  const g = new T.Group(), L = [], Lc = 2.4, Rc = .17;
  const ch = chromosomeX(0, Lc, Rc); g.add(ch);
  const yc = Lc / 2 - GZ.CEN[0] / GZ.LEN[0] * Lc;
  // fibra de cromatina que se desenrola a partir da ponta do braço longo
  const base = new T.CatmullRomCurve3([V(Rc * .95 + .05, -1.12, 0), V(.55, -1.2, .15), V(1.1, -.9, .25), V(1.35, -.35, .2), V(1.45, .1, .2), V(1.6, .55, .1), V(1.9, .9, 0), V(2.4, 1.1, -.1)]);
  const N = 2200, pts = [], fr = base.computeFrenetFrames(N, false);
  for (let i = 0; i <= N; i++) { const t = i / N, p = base.getPointAt(t), a = t * 160, rr = .05 * (1 - .5 * t); pts.push(p.add(fr.normals[i].clone().multiplyScalar(Math.cos(a) * rr)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(a) * rr))); }
  const fiber = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), N * 2, .02, 8, false), mat(0xd3dcff, { roughness: .4 }));
  fiber.geometry.setDrawRange(0, 0); g.add(fiber);
  const idx = fiber.geometry.index.count;
  const F = base.getPointAt(.52);
  L.push(['Centrómero', V(0, yc, .2)], ['Cromatídeos irmãos', V(-.35, yc + .6, .1)], ['Braço curto (p)', V(-.2, yc + .9, .2)], ['Braço longo (q)', V(-.2, yc - .9, .2)], ['Fibra de cromatina', base.getPointAt(.35)]);
  return { g, F, c: .23, L, update: (t, d) => { fiber.geometry.setDrawRange(0, Math.floor(idx * Math.min(1, d) / 6) * 6); } };
}

function stageChromatin() {
  const g = new T.Group(), L = [], cen = [], axes = [];
  // zona compacta: nucleossomas empilhados numa fibra helicoidal; depois "contas num fio"
  for (let i = 0; i < 70; i++) { const a = i / 6 * Math.PI * 2, x = -3.2 + i * .05; cen.push(V(x, Math.cos(a) * .27, Math.sin(a) * .27)); axes.push(V(.45, -Math.sin(a), Math.cos(a)).normalize()); }
  const lx = cen[cen.length - 1].x;
  for (let i = 1; i <= 9; i++) { const x = lx + i * .36; cen.push(V(x, Math.sin(i * 1.3) * .22, Math.cos(i * 1.1) * .18)); axes.push(V(Math.sin(i), 1, Math.cos(i * .7)).normalize()); }
  const n = cen.length, dg = new T.CylinderGeometry(.1, .1, .075, 28), dm = mat(0xb6c4ee, { roughness: .55 }), wg = new T.TorusGeometry(.104, .017, 8, 28), wm = mat(0xf1f4ff, { roughness: .3 });
  const D = new T.InstancedMesh(dg, dm, n), W = new T.InstancedMesh(wg, wm, n * 2), m4 = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion();
  for (let i = 0; i < n; i++) {
    q.setFromUnitVectors(V(0, 1, 0), axes[i]); D.setMatrixAt(i, m4.compose(cen[i], q, V(1, 1, 1)));
    q2.setFromUnitVectors(V(0, 0, 1), axes[i]);
    for (const s of [-1, 1]) W.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), m4.compose(cen[i].clone().addScaledVector(axes[i], s * .022), q2, V(1, 1, 1)));
  }
  g.add(D, W, tubeAlong(cen, .013, wm, n * 6));
  g.position.x = -lx + .1; // a transição para os nucleossomas abre numa conta solta
  const F = cen[n - 6].clone().add(g.position);
  L.push(['Fibra compacta', V(-1.6 - lx + .1, .45, 0)], ['Nucleossomas soltos', F.clone().add(V(.05, .2, 0))], ['ADN de ligação', cen[n - 4].clone().lerp(cen[n - 3], .5).add(g.position)]);
  const wrap = new T.Group(); wrap.add(g); return { g: wrap, F, c: .1 / .9, L };
}

function stageNucleosome() {
  const g = new T.Group(), L = [], k = .17;
  const { m, at } = model('nucleosome', k, new T.Quaternion().setFromEuler(new T.Euler(.55, .3, 0))); g.add(m);
  // super-hélice esquerda de 1,65 voltas (r = 4,2 nm), igual ao script do Blender
  const sh = t => { const a = -2 * Math.PI * 1.65 * t + Math.PI * .82; return [4.2 * Math.cos(a), 4.2 * Math.sin(a), -2.5 * 1.65 / 2 + 2.5 * 1.65 * t]; };
  const e = sh(1), e2 = sh(.995), d = V(e[0] - e2[0], e[1] - e2[1], e[2] - e2[2]).normalize();
  const F = at(e[0] + d.x * 6, e[1] + d.y * 6, e[2] + d.z * 6), w = sh(.42);
  L.push(['Histonas (8)', at(0, 0, 2.4)], ['ADN enrolado (147 pb)', at(w[0] * 1.25, w[1] * 1.25, w[2])], ['ADN de ligação', F.clone()]);
  return { g, F, c: k / .55, L };
}

const SEQ = 'ATGGTGCACCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGG';
const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
function stageHelix() {
  const g = new T.Group(), L = [], kh = .55, TW = 34.3 * Math.PI / 180, OFF = 150 * Math.PI / 180, N = 48;
  const { m, at } = model('dna_helix', kh, new T.Quaternion().setFromEuler(new T.Euler(0, 0, -Math.PI / 2))); g.add(m);
  const P = (i, st, r) => { const a = i * TW + (st ? OFF : 0); return [r * Math.cos(a), r * Math.sin(a), -N * .34 / 2 + i * .34]; };
  const mid = i => { const p = P(i, 0, .92), q = P(i, 1, .92); return at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2]); };
  const F = mid(24), x = i => at(0, 0, -N * .34 / 2 + i * .34).x;
  // o gene: troço destacado da sequência
  const gx0 = x(8), gx1 = x(40);
  const glow = new T.Mesh(new T.CylinderGeometry(.8, .8, gx1 - gx0, 48, 1, true), mat(0x3be3d0, { opacity: .08, side: T.DoubleSide, clearcoat: 0 })); glow.rotation.z = Math.PI / 2; glow.position.x = (gx0 + gx1) / 2; g.add(glow);
  const brM = mat(0x3be3d0, { emissive: 0x1a6f66 });
  g.add(stick(V(gx0, .98, 0), V(gx1, .98, 0), .012, brM), stick(V(gx0, .98, 0), V(gx0, .83, 0), .012, brM), stick(V(gx1, .98, 0), V(gx1, .83, 0), .012, brM));
  const ang = (i, extra, r) => { const a = i * TW + extra; return at(r * Math.cos(a), r * Math.sin(a), -N * .34 / 2 + i * .34); };
  L.push(['Gene', V((gx0 + gx1) / 2, 1.1, 0)], ['Esqueleto de açúcar e fosfato', ang(8, 0, 1.1)], ['Pares de bases', F.clone()], ['Fosfato', ang(14, OFF, 1.05)],
    ['Sulco maior', ang(32, OFF + 105 * Math.PI / 180, 1.0)], ['Sulco menor', ang(5, 75 * Math.PI / 180, 1.0)]);
  return { g, F, c: .42, L };
}

function stageNucleotides() {
  const g = new T.Group(), L = [], bases = ['G', 'A', 'C', 'T'], sugM = mat(0xc9d4ff, { roughness: .4 }), phM = mat(0xffe3a3, { roughness: .35 }), hbM = mat(0xffffff, { opacity: .55 }), bbM = mat(0x8d97b8, { roughness: .4 });
  const hex = (col) => new T.Mesh(new T.CylinderGeometry(.2, .2, .07, 6), mat(col, { roughness: .35 }));
  const pent = (col) => new T.Mesh(new T.CylinderGeometry(.15, .15, .07, 5), mat(col, { roughness: .35 }));
  const sL = [], sR = [];
  bases.forEach((b, i) => {
    const y = (i - 1.5) * .95, row = new T.Group(); row.position.y = y; row.rotation.y = (i - 1.5) * .32;
    const pair = [b, PAIR[b]];
    [-1, 1].forEach((sd, k) => {
      const base = pair[k], col = COL[base], purine = base === 'A' || base === 'G';
      const sug = new T.Mesh(new T.CylinderGeometry(.17, .17, .09, 5), sugM); sug.position.set(sd * 1.45, 0, 0); sug.rotation.x = Math.PI / 2; row.add(sug);
      const phs = new T.Mesh(new T.SphereGeometry(.12, 20, 16), phM); phs.position.set(sd * 1.75, .42, 0); row.add(phs);
      row.add(stick(sug.position, phs.position, .03, bbM));
      const bg = new T.Group(); const h = hex(col); h.rotation.x = Math.PI / 2; bg.add(h);
      let reach = .2;
      if (purine) { const p = pent(col); p.rotation.x = Math.PI / 2; p.position.x = sd * .3; bg.add(p); bg.position.x = sd * .62; reach = .55; } else bg.position.x = sd * .42;
      bg.position.x = sd * (purine ? .62 : .82); row.add(bg);
      row.add(stick(V(sd * 1.28, 0, 0), V(sd * (purine ? 1.02 : 1.02), 0, 0), .03, bbM));
      (sd < 0 ? sL : sR).push([sug, phs, row]);
      if (sd < 0) L.push([base, null, bg]); else L.push([base, null, bg]);
    });
    const nH = (b === 'C' || b === 'G') ? 3 : 2;
    for (let j = 0; j < nH; j++) { const z = (j - (nH - 1) / 2) * .11; for (let s = 0; s < 3; s++) row.add(stick(V(-.3 + s * .22, 0, z), V(-.3 + s * .22 + .12, 0, z), .012, hbM)); }
    g.add(row);
  });
  g.updateMatrixWorld(true);
  for (const side of [sL, sR]) for (let i = 0; i < side.length - 1; i++) { const a = side[i][1].getWorldPosition(V()), b = side[i + 1][0].getWorldPosition(V()); g.add(stick(a, b, .03, bbM)); }
  const lab = (t, o, d) => L.push([t, null, o, d]);
  lab('Fosfato', sL[3][1]); lab('Açúcar (desoxirribose)', sL[2][0]); L.push(['Pontes de hidrogénio', V(0, -.475, .25)]); lab('Nucleótido', sR[0][0]);
  return { g, F: V(0, 0, 0), c: 1, L, letters: true };
}

function stageProtein() {
  const g = new T.Group(), L = [], cod = 'AUGGCUUCAGGAAAGCUUCCGUGGUAA', step = .11, x0 = -cod.length * step / 2 - .6;
  const mrna = [];
  for (let i = 0; i <= cod.length + 12; i++) mrna.push(V(x0 + i * step, -.75 + Math.sin(i * .35) * .05, 0));
  g.add(tubeAlong(mrna, .025, mat(0xff5c9f, { roughness: .4 }), 200));
  for (let i = 0; i < cod.length; i++) { const b = cod[i], p = mrna[i]; g.add(stick(p, p.clone().add(V(0, .13, 0)), .018, mat(COL[b]))); }
  const rib = new T.Group(), big = new T.Mesh(new T.SphereGeometry(1, 40, 30), mat(0x8296d8, { roughness: .6, opacity: .92 })); big.scale.set(.5, .38, .42); big.position.y = -.33;
  const small = new T.Mesh(new T.SphereGeometry(1, 40, 30), mat(0xb6c4ee, { roughness: .6, opacity: .92 })); small.scale.set(.42, .2, .38); small.position.y = -.98;
  rib.add(big, small); g.add(rib);
  const aaC = [0x3be3d0, 0xff5c9f, 0xffc75a, 0x7aa2ff, 0xb78cff, 0x6be38a, 0xff8a5c], aa = [];
  for (let i = 0; i < 26; i++) { const s = new T.Mesh(new T.SphereGeometry(.07, 18, 14), mat(aaC[i % 7], { roughness: .4 })); g.add(s); aa.push(s); }
  L.push(['ARN mensageiro', mrna[cod.length + 8].clone().add(V(0, -.05, 0))], ['Ribossoma', null, big], ['Cadeia de aminoácidos', null, aa[14]], ['Codão (3 letras)', mrna[3].clone().add(V(0, .2, 0))]);
  return {
    g, F: V(0, 0, 0), c: 1, L, update: (t) => {
      const k = reduce ? .6 : (t * .08) % 1, rx = x0 + 3 * step + k * cod.length * step * .75; rib.position.x = rx;
      const shown = Math.max(3, Math.floor(k * 26));
      aa.forEach((s, i) => {
        s.visible = i < shown; const j = shown - 1 - i; // j=0 junto ao ribossoma
        const q = j * .48, r = .12 + j * .012; s.position.set(rx - .05 - j * .035 + Math.cos(q) * r, .1 + j * .06 + Math.sin(q) * r * .5, Math.sin(q) * r);
      });
    }
  };
}

const TXT = [
  ['Célula', 'Uma célula humana tem um núcleo, onde está o ADN, rodeado de citoplasma cheio de organelos. As mitocôndrias produzem energia; o retículo endoplasmático e o complexo de Golgi fabricam, embalam e enviam proteínas; os ribossomas montam-nas; os lisossomas digerem. Os glóbulos vermelhos maduros são uma exceção: não têm núcleo.'],
  ['Núcleo', 'Com <span class="num">cerca de 6 µm</span> de diâmetro, guarda perto de <span class="num">2 metros de ADN</span>, repartido por <span class="num">46 cromossomas</span>: 23 da mãe e 23 do pai. Aqui estão condensados, como no início da divisão celular; no resto do tempo o ADN está mais solto e cada cromossoma ocupa o seu território. No nucléolo fabricam-se as peças dos ribossomas.'],
  ['Cromossoma', 'O cromossoma 1 é o maior: <span class="num">~249 milhões</span> de pares de bases. Tem forma de X porque o ADN já foi copiado: são dois cromatídeos irmãos unidos pelo centrómero. As bandas claras e escuras (bandas G) são as reais, do genoma de referência. Desenrolado, revela a fibra de cromatina.'],
  ['Cromatina', 'O ADN não anda solto: enrola-se em proteínas. Nas zonas compactas, os nucleossomas empilham-se numa fibra; nas zonas abertas, ficam como contas num fio, e é aí que os genes são lidos com mais facilidade.'],
  ['Nucleossoma', 'Cada nucleossoma tem <span class="num">147 pares de bases</span> de ADN enrolados <span class="num">1,65 voltas</span> à volta de oito histonas: duas de cada tipo, H2A, H2B, H3 e H4. Entre nucleossomas fica um troço de ADN de ligação.'],
  ['Dupla hélice', 'Duas cadeias enroladas uma na outra, com uma volta completa a cada <span class="num">~10,5 pares de bases</span> (cerca de 3,4 nm). Um <b>gene</b> é um troço desta sequência com instruções para fazer um produto, muitas vezes uma proteína. Esta sequência é o início do gene HBB, da hemoglobina.'],
  ['Nucleótidos', 'Cada nucleótido tem um fosfato, um açúcar (desoxirribose) e uma base. As bases emparelham sempre da mesma forma: <b style="color:#ffc75a">A</b> com <b style="color:#ff5c9f">T</b>, por duas pontes de hidrogénio, e <b style="color:#3be3d0">C</b> com <b style="color:#7aa2ff">G</b>, por três.'],
  ['Do gene à proteína', 'No núcleo, o gene é copiado para ARN mensageiro (transcrição), onde a T é substituída por U. No citoplasma, o ribossoma lê o ARN de três em três letras, os codões, e junta os aminoácidos certos (tradução). A cadeia dobra-se e torna-se uma proteína.<br><a class="btn" style="margin-top:12px;display:inline-flex;align-items:center;text-decoration:none" href="#">Explorar o mapa dos cromossomas →</a><p class="note" style="margin-top:10px">Próximos percursos: Mutações e Hereditariedade (em preparação).</p>']];

/* ---------- montagem ---------- */
function build() {
  renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .85; renderer.physicallyCorrectLights = false;
  host.appendChild(renderer.domElement); renderer.domElement.className = 'full';
  scene = new T.Scene(); camera = new T.PerspectiveCamera(35, 1, .01, 100); camera.position.set(0, 0, 6);
  // luz de estúdio como nos renders do Blender: ambiente suave + chave quente, enchimento frio, contraluz violeta
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture;
  scene.add(new T.HemisphereLight(0xcfe0ff, 0x1a1030, .35));
  const key = new T.DirectionalLight(0xfff2e6, 1.25); key.position.set(4, 5, 6); scene.add(key);
  const fill = new T.DirectionalLight(0x9fbfff, .45); fill.position.set(-6, 1, 3); scene.add(fill);
  const rim = new T.DirectionalLight(0xb48cff, .9); rim.position.set(-1, 4, -6); scene.add(rim);
  world = new T.Group(); scene.add(world);
  [stageCell, stageNucleus, stageChromosome, stageChromatin, stageNucleosome, stageHelix, stageNucleotides, stageProtein].forEach((f, i) => {
    const s = f(), root = new T.Group(); root.add(s.g); world.add(root); s.root = root; s.mats = [];
    s.g.traverse(o => { if (o.material) s.mats.push(o.material); });
    s.labels = s.L.map(l => { const d = document.createElement('div'); d.className = 'lab3' + (l[0].length === 1 ? ' letter' : ''); d.textContent = l[0]; labelsEl.appendChild(d); return { el: d, pos: l[1], obj: l[2], off: l[3] }; });
    stages.push(s);
  });
  rail.innerHTML = TXT.map((s, i) => `<button data-i="${i}">${s[0]}</button>`).join('');
  rail.querySelectorAll('button').forEach(b => b.onclick = () => scroller.scrollTo({ top: (+b.dataset.i) * scroller.clientHeight, behavior: reduce ? 'auto' : 'smooth' }));
  document.getElementById('track').style.height = ((TXT.length - 1) * 100 + 100) + 'vh';
  // rodar a cena com o rato ou o dedo
  let drag = null; host.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ry: rot.y, rx: rot.x }; });
  addEventListener('pointerup', () => drag = null);
  addEventListener('pointermove', e => { if (!drag) return; rot.ty = drag.ry + (e.clientX - drag.x) * .006; rot.tx = Math.max(-.6, Math.min(.6, drag.rx + (e.clientY - drag.y) * .004)); });
  built = true;
}
const rot = { x: 0, y: 0, tx: 0, ty: 0 }; let KS = .12;
/* Etiquetas: cada uma ocupa um retângulo; se tocar noutra já colocada, no cartão de texto ou no índice, tenta o outro lado e senão esconde-se. */
const rel = (el, hb) => { const r = el.getBoundingClientRect(); return { x0: r.left - hb.left - 8, y0: r.top - hb.top - 8, x1: r.right - hb.left + 8, y1: r.bottom - hb.top + 8 }; };
const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
function placeLabels(W, H, list) {
  const hb = host.getBoundingClientRect(), busy = [rel(card, hb)]; if (rail.offsetParent) busy.push(rel(rail, hb));
  for (const l of list) {
    if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
    let ok = false, X = 0;
    if (l.on && l.a > .03) for (const side of l.el.classList.contains('letter') ? [0] : [0, 1]) {
      const x0 = side ? l.x - 10 - l.w : l.x + 10, r = l.el.classList.contains('letter') ? { x0: l.x - 8, x1: l.x + 10, y0: l.y - 12, y1: l.y + 10 } : { x0: x0 - 14, x1: x0 + l.w + 4, y0: l.y - 13, y1: l.y + l.h - 9 };
      if (r.x0 < 4 || r.x1 > W - 4 || r.y0 < 4 || r.y1 > H - 4 || busy.some(b => hit(r, b))) continue;
      busy.push(r); ok = true; X = side; break;
    }
    // aparecer e desaparecer com suavidade; manter o lado escolhido enquanto se desvanece
    l.v = (l.v || 0) + ((ok ? l.a : 0) - (l.v || 0)) * (reduce ? 1 : Math.min(1, KS * 1.6));
    if (ok) { l.side = X; l.el.classList.toggle('left', X === 1); l.px = l.x; l.py = l.y; }
    l.el.style.opacity = l.v < .02 ? 0 : l.v;
    if (l.px !== undefined) l.el.style.transform = `translate(${l.side ? l.px - l.w - 20 : l.px}px,${l.py}px)`;
  }
}

const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const tmp = new T.Vector3();

function frame() {
  if (!built || !host.offsetParent) return;
  const W = host.clientWidth, H = host.clientHeight, narrow = W < 760;
  if (renderer.domElement.width !== Math.round(W * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(H * renderer.getPixelRatio())) renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.position.z = 6 * Math.max(1, (narrow ? 1.05 : 1.25) / camera.aspect);
  if (narrow) camera.setViewOffset(W, H, 0, H * .21, W, H); else camera.setViewOffset(W, H, -W * .09, 0, W, H);
  camera.updateProjectionMatrix();
  const target = Math.min(TXT.length - 1, scroller.scrollTop / scroller.clientHeight);
  // suavização dependente do tempo (igual a 60 ou a 20 imagens por segundo)
  const now = performance.now(), dt = Math.min(.1, (now - (frame.t0 || now)) / 1000); frame.t0 = now; KS = 1 - Math.exp(-dt * 7.5);
  sCur += (target - sCur) * (reduce ? 1 : KS); if (Math.abs(target - sCur) < 1e-4) sCur = target;
  const i = Math.min(TXT.length - 1, Math.floor(sCur)), loc = sCur - i, DW = .3, d = Math.min(1, loc / DW), u = i < TXT.length - 1 ? Math.max(0, (loc - DW) / (1 - DW)) : 0, t = reduce ? 0 : performance.now() / 1000;
  rot.x += (rot.tx - rot.x) * KS * .7; rot.y += (rot.ty - rot.y) * KS * .7; world.rotation.set(rot.x + Math.sin(t * .23) * .06, rot.y + Math.sin(t * .17) * .32, 0);
  const LAB = [];
  stages.forEach((s, k) => {
    let alpha = 0, sc = 1, pos = V(0, 0, 0);
    const S = stages[i], c = S.c, gz = Math.pow(1 / c, u), e = sm(0, 1, u);
    if (k === i) { alpha = c === 1 ? 1 - sm(.2, .8, u) : 1 - sm(.45, .85, u); sc = gz; pos = S.F.clone().multiplyScalar(-e * gz); }
    else if (k === i + 1 && u > 0) { alpha = c === 1 ? sm(.2, .8, u) : sm(.3, .7, u); sc = c * gz; pos = S.F.clone().multiplyScalar((1 - e) * gz); }
    s.root.visible = alpha > .005; s.root.scale.setScalar(sc); s.root.position.copy(pos);
    if (s.root.visible) { for (const m of s.mats) m.opacity = m.userData.base * alpha; if (s.update) s.update(t, k === i ? Math.min(1, d * 1.15 + u) : k < i ? 1 : 0); }
    const la = k === i ? alpha * (1 - sm(0, .15, u)) : sm(.85, 1, u) * alpha;
    s.labels.forEach(l => {
      l.on = false; if (la < .03) { l.el.style.opacity = 0; return; }
      if (l.obj) l.obj.getWorldPosition(tmp); else tmp.copy(l.pos).applyMatrix4(s.g.matrixWorld);
      if (l.off) tmp.add(l.off);
      tmp.project(camera); l.x = (tmp.x * .5 + .5) * W; l.y = (-tmp.y * .5 + .5) * H; l.a = la; l.on = tmp.z < 1;
      LAB.push(l);
    });
  });
  placeLabels(W, H, LAB);
  renderer.render(scene, camera);
  const si = Math.min(TXT.length - 1, u > .5 ? i + 1 : i);
  if (si !== last) {
    last = si; card.innerHTML = `<div class="k">Percurso: do ADN à proteína · ${si + 1} de ${TXT.length}${si === 0 ? ' · desce para aproximar' : ''}</div><h2>${TXT[si][0]}</h2><p>${TXT[si][1]}</p>`;
    rail.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === si));
  }
}
return {
  async init(el) {
    host = el.querySelector('.stage3'); labelsEl = el.querySelector('.labels3'); card = el.querySelector('#tcard'); rail = el.querySelector('#rail'); scroller = el;
    if (built) return;
    // modelos do Blender: ~0,7 MB no total, com progresso real
    const names = ['cell', 'nucleosome', 'dna_helix'], got = {}, tot = {}, bar = () => { const g = names.reduce((s, n) => s + (got[n] || 0), 0), t = names.reduce((s, n) => s + (tot[n] || 250e3), 0); const i = card.querySelector('.prog i'); if (i) i.style.width = Math.max(4, g / t * 100) + '%'; };
    const ld = new T.GLTFLoader(); ld.setMeshoptDecoder(window.MeshoptDecoder);
    await Promise.all(names.map(n => new Promise((ok, ko) => (window.GZ_GLB && GZ_GLB[n]) ? ld.parse(Uint8Array.from(atob(GZ_GLB[n]), c => c.charCodeAt(0)).buffer, '', r => { GLB[n] = r; ok(); }, ko) : ld.load('assets/3d/' + n + '.glb', r => { GLB[n] = r; ok(); }, e => { got[n] = e.loaded; if (e.total) tot[n] = e.total; bar(); }, ko))));
    build();
  },
  frame
};
})();
