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
  const m = new T.MeshStandardMaterial(Object.assign({ color, roughness: .45, metalness: .05, transparent: true }, o));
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
function stageCell() {
  const g = new T.Group(), R = rnd(7), L = [];
  const body = new T.Mesh(new T.SphereGeometry(1, 64, 48), mat(0x9fb8ff, { opacity: .16, side: T.DoubleSide, roughness: .2 }));
  body.scale.set(1.75, 1.2, 1.4); body.position.set(.35, -.1, 0); g.add(body);
  const edge = new T.Mesh(new T.SphereGeometry(1.015, 64, 48), mat(0xc9d6ff, { opacity: .07, side: T.BackSide }));
  edge.scale.copy(body.scale); edge.position.copy(body.position); g.add(edge);
  const inCell = p => { const q = p.clone().sub(body.position); return (q.x / 1.6) ** 2 + (q.y / 1.08) ** 2 + (q.z / 1.28) ** 2 < 1; };
  const nuc = new T.Mesh(new T.SphereGeometry(.45, 48, 32), mat(0x5b6fd6, { opacity: .6, roughness: .3 })); g.add(nuc);
  const nl = new T.Mesh(new T.SphereGeometry(.16, 32, 24), mat(0x2c3b8c, { roughness: .7 })); nl.position.set(.1, .08, .12); g.add(nl);
  // retículo endoplasmático rugoso: cisternas concêntricas com ribossomas
  const erM = mat(0xff9ec4, { roughness: .5 }), ribM = mat(0xffe3a3, { roughness: .4 });
  const ribG = new T.SphereGeometry(.013, 6, 6), ribs = [];
  for (let k = 0; k < 5; k++) {
    const r = .55 + k * .075, arc = 2.2 - k * .15, tor = new T.Mesh(new T.TorusGeometry(r, .022, 8, 64, arc), erM);
    tor.rotation.set(.3 + k * .12, -.4, 2.2 + k * .1); tor.scale.z = 2.2; g.add(tor);
    for (let j = 0; j < 26; j++) { const a = j / 26 * arc, p = V(Math.cos(a) * (r + .03), Math.sin(a) * (r + .03), 0).applyEuler(tor.rotation); ribs.push(p); }
  }
  // complexo de Golgi: cisternas curvas empilhadas
  const gol = new T.Group(); gol.position.set(.95, .38, .25); gol.rotation.set(.2, .3, -.6);
  for (let k = 0; k < 5; k++) { const t = new T.Mesh(new T.TorusGeometry(.28 - k * .02, .028, 8, 40, 1.7), mat(0xffc75a, { roughness: .45 })); t.position.y = k * .075; t.rotation.x = Math.PI / 2; t.scale.z = .5; gol.add(t); }
  for (let k = 0; k < 7; k++) { const v = new T.Mesh(new T.SphereGeometry(.03, 12, 10), mat(0xffd98a)); v.position.set((R() - .5) * .6, .4 + R() * .2, (R() - .5) * .4); gol.add(v); }
  g.add(gol);
  // mitocôndrias com cristas
  const miM = mat(0xff8a5c, { roughness: .5 }), crM = mat(0xb4472a, { roughness: .7 });
  let placed = 0, mito0;
  while (placed < 8) {
    const p = V(.35 + (R() - .5) * 3, -.1 + (R() - .5) * 2.1, (R() - .5) * 2.4);
    if (!inCell(p) || p.length() < .75 || p.distanceTo(gol.position) < .45) continue;
    const m = new T.Group(); const s = new T.Mesh(new T.SphereGeometry(1, 24, 16), miM); s.scale.set(.2, .075, .075); m.add(s);
    for (let i = -3; i <= 3; i++) { const c = new T.Mesh(new T.TorusGeometry(.055, .008, 6, 16), crM); c.position.x = i * .045; c.rotation.y = Math.PI / 2; m.add(c); }
    m.position.copy(p); m.rotation.set(R() * 3, R() * 3, R() * 3); g.add(m); if (!placed) mito0 = m; placed++;
  }
  // lisossomas
  const lyM = mat(0xb78cff); let lys0;
  for (let i = 0; i < 5;) { const p = V(.35 + (R() - .5) * 3, -.1 + (R() - .5) * 2, (R() - .5) * 2.4); if (!inCell(p) || p.length() < .7) continue; const s = new T.Mesh(new T.SphereGeometry(.055, 16, 12), lyM); s.position.copy(p); g.add(s); if (!i) lys0 = s; i++; }
  // ribossomas livres
  for (let i = 0; i < 220;) { const p = V(.35 + (R() - .5) * 3.3, -.1 + (R() - .5) * 2.3, (R() - .5) * 2.7); if (!inCell(p) || p.length() < .6) continue; ribs.push(p); i++; }
  const im = new T.InstancedMesh(ribG, ribM, ribs.length), m4 = new T.Matrix4();
  ribs.forEach((p, i) => im.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z))); g.add(im);
  L.push(['Membrana celular', V(.35 + 1.7 * .72, -.1 + 1.18 * .69, 0)], ['Núcleo', V(-.3, -.3, .25)], ['Nucléolo', nl.position.clone().add(V(0, 0, .1))],
    ['Retículo endoplasmático', V(-.55, .45, .2)], ['Complexo de Golgi', gol.position.clone()], ['Mitocôndria', mito0.position.clone()], ['Lisossoma', lys0.position.clone()], ['Ribossomas', ribs[ribs.length - 1].clone()]);
  return { g, F: V(0, 0, 0), c: .45 / 1.15, L };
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
  const wrap = new T.Group(); wrap.add(g); return { g: wrap, F, c: .1 / .62, L };
}

function stageNucleosome() {
  const g = new T.Group(), L = [];
  const hc = [0x7aa2ff, 0x6be38a, 0xffc75a, 0xff8a5c]; // H3, H4, H2A, H2B
  const centers = [V(0, 0, 0), V(-1.9, .55, -.5), V(1.9, -.5, -.4)];
  const dnaM = mat(0xf1f4ff, { roughness: .3 }), dnaM2 = mat(0xc9d4ff, { roughness: .3 }), rungM = mat(0x8d97b8);
  let pathPts = [];
  centers.forEach((c, k) => {
    const oct = new T.Group(); oct.position.copy(c); oct.rotation.set(.4 + k * .3, k * .8, .2);
    for (let i = 0; i < 8; i++) { const a = (i % 4) / 4 * Math.PI * 2 + (i > 3 ? .6 : 0), s = new T.Mesh(new T.SphereGeometry(.22, 28, 20), mat(hc[i % 4], { roughness: .55 })); s.position.set(Math.cos(a) * .19, Math.sin(a) * .19, i > 3 ? .11 : -.11); oct.add(s); }
    g.add(oct); oct.updateMatrix();
    const wrapPts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * 1.65 * Math.PI * 2 - Math.PI * .9, z = -.2 + i / 60 * .4; wrapPts.push(V(Math.cos(a) * .47, Math.sin(a) * .47, z).applyMatrix4(oct.matrix)); }
    pathPts.push(wrapPts);
  });
  // ordem: esquerda → centro → direita, com ADN de ligação entre eles
  const order = [1, 0, 2], all = [];
  order.forEach((k, j) => { const w = pathPts[k]; if (j) { const a = all[all.length - 1], b = w[0]; for (let i = 1; i < 8; i++) all.push(a.clone().lerp(b, i / 8).add(V(0, Math.sin(i / 8 * Math.PI) * .25, .1))); } all.push(...w); });
  const lead = [all[0].clone().add(V(-.9, .2, 0)), all[0]], tail = [all[all.length - 1], all[all.length - 1].clone().add(V(.9, -.3, .1))];
  const curve = new T.CatmullRomCurve3([...lead.slice(0, 1), ...all, ...tail.slice(1)]);
  g.add(dnaOnCurve(curve, 900, .045, .022, 105, dnaM, dnaM2, rungM));
  const F = all[60 + 8 + 61 + 3].clone(); // ADN de ligação entre o nucleossoma do centro e o da direita
  L.push(['Histonas (8)', V(0, 0, .45)], ['ADN enrolado (147 pb)', pathPts[0][30].clone()], ['ADN de ligação', F.clone()], ['Nucleossoma', centers[1].clone().add(V(0, .5, 0))]);
  return { g, F, c: .135 / 1.1, L };
}

const SEQ = 'ATGGTGCACCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGG';
const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
function stageHelix() {
  const g = new T.Group(), L = [], R = .55, pitch = 1.75, n = 56, step = pitch / 10.5, x0 = -n / 2 * step;
  const bb = mat(0xe8ecf8, { roughness: .3 }), ph = mat(0xb6c4ee, { roughness: .35 }), s1 = [], s2 = [];
  let F = null;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * step, a = x / pitch * Math.PI * 2, p1 = V(x, Math.cos(a) * R, Math.sin(a) * R), p2 = V(x, Math.cos(a + 2.4) * R, Math.sin(a + 2.4) * R);
    s1.push(p1); s2.push(p2); const b = SEQ[i % SEQ.length], m = p1.clone().lerp(p2, .5);
    g.add(stick(p1, m, .045, mat(COL[b])), stick(m, p2, .045, mat(COL[PAIR[b]])));
    for (const p of [p1, p2]) { const s = new T.Mesh(new T.SphereGeometry(.07, 14, 10), ph); s.position.copy(p); g.add(s); }
    if (i === Math.floor(n / 2)) F = m.clone();
  }
  g.add(tubeAlong(s1, .05, bb, n * 8), tubeAlong(s2, .05, bb, n * 8));
  const gx0 = x0 + 12 * step, gx1 = x0 + 44 * step;
  const glow = new T.Mesh(new T.CylinderGeometry(.78, .78, gx1 - gx0, 48, 1, true), mat(0x3be3d0, { opacity: .09, side: T.DoubleSide })); glow.rotation.z = Math.PI / 2; glow.position.x = (gx0 + gx1) / 2; g.add(glow);
  const brM = mat(0x3be3d0, { emissive: 0x1a6f66 });
  g.add(stick(V(gx0, .95, 0), V(gx1, .95, 0), .012, brM), stick(V(gx0, .95, 0), V(gx0, .8, 0), .012, brM), stick(V(gx1, .95, 0), V(gx1, .8, 0), .012, brM));
  L.push(['Gene', V((gx0 + gx1) / 2, 1.08, 0)], ['Esqueleto de açúcar e fosfato', s1[6].clone()], ['Pares de bases', F.clone().add(V(0, -.05, .1))], ['Sulco maior', V(x0 + 46 * step, 0, .62)]);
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
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement); renderer.domElement.className = 'full';
  scene = new T.Scene(); camera = new T.PerspectiveCamera(35, 1, .01, 100); camera.position.set(0, 0, 6);
  scene.add(new T.HemisphereLight(0xcfe0ff, 0x1a1030, .75));
  const key = new T.DirectionalLight(0xffffff, 1.1); key.position.set(3, 4, 5); scene.add(key);
  const rim = new T.DirectionalLight(0x6fd6ff, .55); rim.position.set(-4, -2, -3); scene.add(rim);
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
const rot = { x: 0, y: 0, tx: 0, ty: 0 };
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const tmp = new T.Vector3();

function frame() {
  if (!built || !host.offsetParent) return;
  const W = host.clientWidth, H = host.clientHeight, narrow = W < 760;
  if (renderer.domElement.width !== Math.round(W * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(H * renderer.getPixelRatio())) renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.position.z = 6 * Math.max(1, (narrow ? 1.05 : 1.25) / camera.aspect);
  if (narrow) camera.setViewOffset(W, H, 0, H * .16, W, H); else camera.setViewOffset(W, H, -W * .09, 0, W, H);
  camera.updateProjectionMatrix();
  const target = Math.min(TXT.length - 1, scroller.scrollTop / scroller.clientHeight);
  sCur += (target - sCur) * (reduce ? 1 : .12); if (Math.abs(target - sCur) < 1e-4) sCur = target;
  const i = Math.min(TXT.length - 1, Math.floor(sCur)), loc = sCur - i, DW = .3, d = Math.min(1, loc / DW), u = i < TXT.length - 1 ? Math.max(0, (loc - DW) / (1 - DW)) : 0, t = reduce ? 0 : performance.now() / 1000;
  if (!reduce) rot.ty += .0009;
  rot.x += (rot.tx - rot.x) * .08; rot.y += (rot.ty - rot.y) * .08; world.rotation.set(rot.x, rot.y, 0);
  stages.forEach((s, k) => {
    let alpha = 0, sc = 1, pos = V(0, 0, 0);
    const S = stages[i], c = S.c, gz = Math.pow(1 / c, u), e = sm(0, 1, u);
    if (k === i) { alpha = c === 1 ? 1 - sm(.2, .8, u) : 1 - sm(.45, .85, u); sc = gz; pos = S.F.clone().multiplyScalar(-e * gz); }
    else if (k === i + 1 && u > 0) { alpha = c === 1 ? sm(.2, .8, u) : sm(.3, .7, u); sc = c * gz; pos = S.F.clone().multiplyScalar((1 - e) * gz); }
    s.root.visible = alpha > .005; s.root.scale.setScalar(sc); s.root.position.copy(pos);
    if (s.root.visible) { for (const m of s.mats) m.opacity = m.userData.base * alpha; if (s.update) s.update(t, k === i ? Math.min(1, d * 1.15 + u) : k < i ? 1 : 0); }
    const la = k === i ? alpha * (1 - sm(0, .15, u)) : sm(.85, 1, u) * alpha;
    s.labels.forEach(l => {
      if (la < .03) { l.el.style.opacity = 0; return; }
      if (l.obj) l.obj.getWorldPosition(tmp); else tmp.copy(l.pos).applyMatrix4(s.g.matrixWorld);
      if (l.off) tmp.add(l.off);
      tmp.project(camera); const x = (tmp.x * .5 + .5) * W, y = (-tmp.y * .5 + .5) * H;
      l.el.style.opacity = tmp.z < 1 ? la : 0; l.el.style.transform = `translate(${x}px,${y}px)`;
    });
  });
  renderer.render(scene, camera);
  const si = Math.min(TXT.length - 1, u > .5 ? i + 1 : i);
  if (si !== last) {
    last = si; card.innerHTML = `<div class="k">Percurso: do ADN à proteína · ${si + 1} de ${TXT.length}${si === 0 ? ' · desce para aproximar' : ''}</div><h2>${TXT[si][0]}</h2><p>${TXT[si][1]}</p>`;
    rail.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === si));
  }
}
return {
  init(el) { host = el.querySelector('.stage3'); labelsEl = el.querySelector('.labels3'); card = el.querySelector('#tcard'); rail = el.querySelector('#rail'); scroller = el; if (!built) build(); },
  frame
};
})();
