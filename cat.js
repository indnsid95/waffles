/* Waffles: an original 3D cat. Body parts are sculpted from blended blobs, then covered in layered fur. */
const V3 = THREE.Vector3, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), mix3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const wob = (x, y, z) => Math.sin(x * 5.1 + Math.sin(z * 4.3) * 1.2) * .5 + Math.sin(y * 6.7 + x * 3.1 + 1.3) * .3 + Math.sin(z * 7.3 - y * 4.1) * .2;
const SHELLS = 18;

/* ---------- coats: (part, x, y, z) -> colour ---------- */
const COATS = {
  calico: { name: 'Calico', price: 0, lid: '#f0994a', lid2: '#4a3b46', dot: ['#fff3e2', '#ee8a34', '#46364a'], f(p, x, y, z) {
    const w = '#fff4e6', o = '#ef8c36', k = '#493a4c', n = wob(x * .8, y * .8, z * .8) * .12;
    if (p == 'head') { const a = Math.hypot(x - .62, (y - .42) * .8, z - .25) + n, b = Math.hypot(x + .7, (y - .5) * .85, z - .1) + n; return a < .62 ? o : b < .56 ? k : z < -.3 ? (x > 0 ? o : k) : w; }
    if (p == 'earR') return o; if (p == 'earL') return k;
    if (p == 'body') return z < .05 + n ? (x + n * 3 > 0 ? k : o) : w;
    if (p == 'tail') return y > .78 ? k : Math.sin(y * 22) > .55 ? '#cf6c1e' : o;
    if (p == 'armR') return y < .62 + n ? k : w; if (p == 'armL') return y < .45 + n ? o : w; return w; } },
  tux: { name: 'Tuxedo', price: 250, lid: '#35313f', dot: ['#35313f', '#fff', '#35313f'], f(p, x, y, z) {
    const w = '#fbf8f4', k = '#35313f', n = wob(x, y, z) * .07;
    if (p == 'head') return z > .3 && y < .02 - Math.abs(x) * .5 + n || (Math.abs(x) < .1 + n * .5 - (y - .1) * .1 && z > .4 && y < .5) ? w : k;
    if (p == 'body') return z > .2 && Math.abs(x) < .44 + n ? w : k;
    if (p[0] == 'a') return y > .74 + n ? w : k; if (p == 'foot') return w; if (p == 'tail') return y > .86 ? w : k; return k; } },
  tiger: { name: 'Honey tiger', price: 300, lid: '#e7a93c', dot: ['#f2b84b', '#8a4a1f', '#fff3d6'], f(p, x, y, z) {
    const a = '#f0b548', s = '#8f4c20', w = '#fff1d4', n = wob(x, y, z) * .1;
    if (p == 'head') { if (z > .35 && y < -.12 + n) return w; if (y > .36 && z > -.2 && Math.sin(x * 19) > .55) return s; if (Math.abs(x) > .6 && Math.sin(y * 17 + Math.abs(x) * 3) > .6) return s; return a; }
    if (p == 'body') return z > .25 && Math.abs(x) < .42 + n ? w : Math.sin(y * 15 + Math.abs(x) * 3) > .5 ? s : a;
    if (p == 'foot') return w; if (p == 'tail' || p[0] == 'a' || p == 'leg') return y > .86 ? (p == 'tail' ? s : w) : Math.sin(y * 26) > .45 ? s : a; return a; } },
  siam: { name: 'Siamese', price: 350, lid: '#6b4a42', dot: ['#f6e6cd', '#6b4a42', '#f6e6cd'], f(p, x, y, z) {
    const c = '#f7e8d0', d = '#62443e', n = wob(x, y, z) * .1;
    if (p == 'head') { const r = Math.hypot(x * .8, y + .12) + n * .5; return z > .1 ? '#' + mix3(hex(d), hex(c), smooth(.42, .74, r)).map(v => Math.round(v * 255).toString(16).padStart(2, 0)).join('') : c; }
    if (p == 'body') return c; if (p[0] == 'e' || p == 'foot') return d; if (p == 'tail') return y > .3 ? d : '#b8937c'; return y > .6 ? d : c; } },
  candy: { name: 'Bubblegum', price: 500, lid: '#ff8fb8', dot: ['#ffa3c6', '#fff', '#8fdcf0'], f(p, x, y, z) {
    const a = '#ff9fc4', b = '#8edcf2', w = '#fff6fb', n = wob(x, y, z) * .1;
    if (p == 'head') return z > .3 && y < -.1 + n ? w : y > .55 + n ? b : a; if (p == 'body') return z > .22 && Math.abs(x) < .42 + n ? w : a;
    if (p == 'tail') return Math.sin(y * 20) > 0 ? b : a; if (p == 'foot') return b; if (p[0] == 'a') return y > .7 ? b : a; return p[0] == 'e' ? b : a; } },
  space: { name: 'Galaxy', price: 700, lid: '#4b3a9c', dot: ['#4b3a9c', '#2bc4d8', '#ffe9a8'], f(p, x, y, z) {
    const s = Math.sin(x * 91 + y * 57) * Math.sin(y * 83 - z * 71) * Math.sin(z * 67 + x * 39); if (s > .62) return '#fff0b8';
    const t = clamp(.5 + wob(x, y, z) * .7); return '#' + mix3(hex('#4a37a6'), t > .5 ? hex('#d254b4') : hex('#1fb0cf'), Math.abs(t - .5) * 1.7).map(v => Math.round(clamp(v) * 255).toString(16).padStart(2, 0)).join(''); } },
};
const EYES = { odd: { name: 'Amber and blue', price: 0, c: ['#ffb01f', '#36b6ee'] }, gold: { name: 'Gold', price: 80, c: ['#ffc22e', '#ffc22e'] }, sea: { name: 'Sea blue', price: 80, c: ['#2fb5e8', '#2fb5e8'] }, violet: { name: 'Violet', price: 120, c: ['#a86bf0', '#a86bf0'] }, rose: { name: 'Rose', price: 120, c: ['#f2618e', '#f2618e'] } };

/* ---------- sculpting ---------- */
const ell = (x, y, z, cx, cy, cz, a, b, c) => { const k0 = Math.hypot((x - cx) / a, (y - cy) / b, (z - cz) / c), k1 = Math.hypot((x - cx) / a / a, (y - cy) / b / b, (z - cz) / c / c) || 1e-6; return k0 * (k0 - 1) / k1; };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const headSolid = (x, y, z) => { const X = Math.abs(x); let d = ell(x, y, z, 0, .04, 0, .98, .8, .76); d = smin(d, ell(X, y, z, .52, -.26, .14, .46, .38, .44), .3); d = smin(d, ell(X, y, z, .17, -.24, .68, .235, .185, .22), .13); return smin(d, ell(x, y, z, 0, -.08, .74, .13, .12, .14), .14); };
const mouthCut = (x, y, z) => ell(x, y, z, 0, -.44, .7, .235, .13, .32);
const headSDF = (x, y, z) => { const a = headSolid(x, y, z), b = -mouthCut(x, y, z); return -smin(-a, -b, .05); };
const bodySDF = (x, y, z) => smin(ell(x, y, z, 0, -.18, .05, .72, .66, .62), ell(x, y, z, 0, .48, 0, .46, .5, .4), .45);
const grad = (f, x, y, z, e = .004) => { const n = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = Math.hypot(...n) || 1; return n.map(v => v / l); };
const shoot = (f, dx, dy, dz) => { let r = 1.6; for (let i = 0; i < 60; i++) { const d = f(dx * r, dy * r, dz * r); if (d < .0008) break; r -= d * .75; if (r < .05) break; } return [dx * r, dy * r, dz * r]; };
function sculpt(f, w, h, face) { // sphere directions pushed onto the surface; face=true packs more detail to the front
  const g = new THREE.SphereGeometry(1, w, h), p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (face) { [y, z] = [-z, y]; const a = Math.acos(clamp(z, -1, 1)), b = a * (1 - .42 * Math.sin(a)) , s = Math.sin(b) / (Math.sin(a) || 1); x *= s; y *= s; z = Math.cos(b); }
    const q = shoot(f, x, y, z); p.setXYZ(i, ...q); n.setXYZ(i, ...grad(f, ...q)); }
  return g; }

/* ---------- fur ---------- */
const furTex = (() => { const S = 256, d = new Uint8Array(S * S * 4), put = (cx, cy, r, v) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const k = 1 - Math.hypot(x, y) / (r + .3); if (k <= 0) continue; const i = (((cy + y + S) % S) * S + (cx + x + S) % S) * 4; d[i] = Math.max(d[i], 255 * v * Math.min(1, k * 1.5)); } };
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5200; i++) put(R() * S | 0, R() * S | 0, 2, .45 + R() * .55);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = x / S * Math.PI * 2, b = y / S * Math.PI * 2, i = (y * S + x) * 4; d[i + 1] = 127 + 60 * Math.sin(a * 3 + 2 * Math.sin(b * 2)) + 60 * Math.sin(b * 4 + 2 * Math.cos(a * 3)); d[i + 2] = 127 + 64 * Math.sin(a + 1.5 * Math.sin(b)) + 62 * Math.sin(b * 2 + Math.sin(a * 2)); d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
const furU = { uTex: { value: furTex }, uN: { value: SHELLS }, uKey: { value: new V3(-.5, .75, .65).normalize() }, uKeyC: { value: new THREE.Color(1, .95, .86) }, uSky: { value: new THREE.Color(.74, .74, .8) }, uGround: { value: new THREE.Color(.72, .56, .52) }, uRim: { value: new THREE.Color(.5, .45, .4) }, uWet: { value: 0 }, uDirt: { value: 0 }, uRain: { value: 0 }, uTime: { value: 0 } };
const furMat = new THREE.ShaderMaterial({ uniforms: furU, alphaToCoverage: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, vertexShader: `
attribute float aShell; attribute vec3 aRest; attribute vec3 aRestN; attribute vec3 aComb; attribute vec3 aCol; attribute float aLen; uniform float uN,uWet,uTime;
varying float vH,vLen; varying vec3 vN,vV,vC,vR,vRN;
void main(){ float h=aShell/uN; vH=h; vLen=aLen; vC=aCol; vR=aRest; vRN=aRestN; float L=aLen*(1.-uWet*.55);
 vec3 p=position+normal*L*h*.9+aComb*L*h*h*.95; p.x+=sin(uTime*1.7+p.y*3.)*.006*h*h;
 vec4 w=modelMatrix*vec4(p,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`, fragmentShader: `
uniform sampler2D uTex; uniform vec3 uKey,uKeyC,uSky,uGround,uRim; uniform float uWet,uDirt,uRain,uTime; varying float vH,vLen; varying vec3 vN,vV,vC,vR,vRN;
void main(){ vec3 a=abs(vRN); vec2 q=a.z>a.x&&a.z>a.y?vR.xy:a.x>a.y?vR.zy:vR.xz; vec4 t=texture2D(uTex,q*1.75); float al=1.;
 if(vH>.001){ if(vLen<.004) discard; float s=t.r*(.78+.3*t.g); al=(s-vH)/max(fwidth(s),.06)+.5; if(al<.25) discard; }
 vec3 n=normalize(vN); float k=dot(n,uKey), wrap=clamp((k+.45)/1.45,0.,1.); float rim=pow(1.-clamp(dot(n,normalize(vV)),0.,1.),2.6);
 vec3 c=vC*(.94+.12*t.g); float d=texture2D(uTex,q*.5).b; c=mix(c,vec3(.42,.3,.2),smoothstep(1.-uDirt*.62,1.1-uDirt*.5,d)*.75*step(.01,uDirt)); c=mix(c,(.55+.45*cos(6.283*(vR.y*.55+vR.x*.25-uTime*.35+vec3(0.,.33,.67))))*(.45+.6*max(c.r,max(c.g,c.b))),uRain); c*=1.-uWet*.22;
 float root=vLen<.004?1.:mix(mix(.9,.7,smoothstep(.02,.08,vLen)),1.07,smoothstep(0.,.75,vH));
 vec3 L=mix(uGround,uSky,n.y*.5+.5)*.86+uKeyC*wrap*wrap*.62; c*=L*root; c+=uRim*rim*(.25+.5*vH)*(.4+vC*.6); gl_FragColor=vec4(c,clamp(al,0.,1.)); }` });
function furPart(g, part, len, comb, colourPos) {
  const p = g.attributes.position, n = g.attributes.normal, N = p.count, A = (k, s) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(N * s), s)).attributes[k];
  g.setAttribute('aRest', p.clone()); g.setAttribute('aRestN', n.clone()); const C = A('aComb', 3), L = A('aLen', 1); A('aCol', 3);
  for (let i = 0; i < N; i++) { const P = [p.getX(i), p.getY(i), p.getZ(i)], Q = [n.getX(i), n.getY(i), n.getZ(i)]; L.setX(i, len(...P, ...Q)); let c = comb(...P); const d = c[0] * Q[0] + c[1] * Q[1] + c[2] * Q[2]; c = c.map((v, j) => v - Q[j] * d); const l = Math.hypot(...c) || 1; C.setXYZ(i, c[0] / l, c[1] / l, c[2] / l); }
  const ig = new THREE.InstancedBufferGeometry(); ig.index = g.index; for (const k in g.attributes) ig.setAttribute(k, g.attributes[k]); ig.setAttribute('aShell', new THREE.InstancedBufferAttribute(Float32Array.from({ length: SHELLS }, (_, i) => i + 1), 1)); ig.instanceCount = SHELLS;
  const o = new THREE.Group(), skin = new THREE.Mesh(g, furMat), fur = new THREE.Mesh(ig, furMat); skin.castShadow = true; skin.frustumCulled = fur.frustumCulled = false; o.add(skin, fur); o.userData = { part, g, ig, skin, colourPos }; return o; }

/* limbs are tubes re-laid along a curve every frame */
function limb(part, rad, rings, segs, len, colourPart) {
  const g = new THREE.CylinderGeometry(1, 1, 1, segs, rings, true), p = g.attributes.position, W = segs + 1, rest = [];
  for (let i = 0; i < p.count; i++) { const r = Math.floor(i / W), t = r / rings, a = (i % W) / segs * Math.PI * 2; rest.push([t, a]); p.setXYZ(i, Math.cos(a) * .3, t * 1.4, Math.sin(a) * .3); g.attributes.normal.setXYZ(i, Math.cos(a), 0, Math.sin(a)); }
  const o = furPart(g, colourPart || part, (x, y) => len * (y > 1.3 ? .5 : 1), () => [0, 1, 0], i => [0, rest[i][0], 0]); o.userData.lay = pts => {
    const P = g.attributes.position, N = g.attributes.normal, C = g.attributes.aComb, c = new THREE.CatmullRomCurve3(pts), T = new V3, B = new V3, M = new V3(0, 0, 1), q = new V3; 
    for (let r = 0; r <= rings; r++) { const t = r / rings, e = rad(t), e2 = (rad(Math.min(1, t + .02)) - rad(Math.max(0, t - .02))); c.getPoint(t, q); c.getTangent(t, T); M.addScaledVector(T, -M.dot(T)).normalize(); B.crossVectors(M, T);
      for (let s = 0; s < W; s++) { const i = r * W + s, a = s / segs * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), nx = M.x * x + B.x * y, ny = M.y * x + B.y * y, nz = M.z * x + B.z * y, k = clamp(-e2 * 14, -2, 6), l = Math.hypot(1, k);
        P.setXYZ(i, q.x + nx * e, q.y + ny * e, q.z + nz * e); N.setXYZ(i, (nx + T.x * k) / l, (ny + T.y * k) / l, (nz + T.z * k) / l); C.setXYZ(i, T.x, T.y, T.z); } }
    P.needsUpdate = N.needsUpdate = C.needsUpdate = true; }; return o; }

/* ---------- the cat ---------- */
function makeCat() {
  const cat = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), parts = []; cat.add(body); body.add(head); head.position.set(0, 2.34, .06);
  const add = (o, to) => { to.add(o); parts.push(o); return o; }, M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, ...o }), mesh = (g, m, to, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; };
  const EX = .375, EY = .1, EZ = .6, eyeD = (x, y, z) => Math.hypot((Math.abs(x) - EX) / .36, (y - EY) / .4, (z - EZ) / .5);
  const H = add(furPart(sculpt(headSDF, 116, 84, true), 'head', (x, y, z) => { if (mouthCut(x, y, z) < .02) return 0; let l = .09 + .1 * smooth(.45, .95, Math.abs(x)) * smooth(.3, -.3, y); const mz = smooth(.5, .25, Math.hypot(x * .85, y + .2, (z - .8) * .8)); l = lerp(l, .03, mz); return l * smooth(.92, 1.35, eyeD(x, y, z)) * (Math.hypot(x, y + .08, z - .9) < .12 ? .2 : 1) + .006; }, (x, y, z) => [x * 1.1, y + .05, z - 1.1]), head);
  const earGeo = s => { const g = new THREE.SphereGeometry(1, 34, 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = (p.getY(i) + 1) / 2, z = p.getZ(i), t = 1 - Math.pow(y, 1.5) * .86; let pz = z * .2 * (1 - .55 * y); if (z > 0) pz -= .2 * (1 - smooth(.35, .95, Math.abs(x) / (Math.sqrt(Math.max(0, 1 - (2 * y - 1) ** 2)) + .01))) * Math.sin(Math.PI * Math.min(1, y * 1.12)) ; p.setXYZ(i, x * .5 * t + s * y * .09, y * .86, pz); } g.computeVertexNormals(); return g; };
  const inner = (x, y, z, s) => { const w = .44 * Math.sqrt(Math.max(0, 1 - (2 * y / .86 - 1) ** 2)) * (1 - (y / .86) ** 1.5 * .86); return Math.abs(x - s * y * .105) < w * .68 && y > .1 && y < .7; };
  const ears = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .55, .5, -.04); head.add(g); const o = furPart(earGeo(s), s < 0 ? 'earL' : 'earR', (x, y, z, nx, ny, nz) => nz > .1 && inner(x, y, z, s) ? .012 : .06, () => [0, 1, 0]); o.userData.inner = (x, y, z, nz) => nz > .1 && inner(x, y, z, s); add(o, g); return g; });
  const B = add(furPart(sculpt(bodySDF, 64, 48), 'body', () => .1, (x, y, z) => [x * .2, -1, 0]), body); B.position.y = 1.02;
  const jaw = new THREE.Group(); jaw.position.set(0, -.34, .3); head.add(jaw); const jg = sculpt((x, y, z) => ell(x, y, z, 0, 0, 0, .262, .155, .325), 34, 24); add(furPart(jg, 'jaw', (x, y, z, nx, ny) => ny > .55 ? 0 : .05, () => [0, -1, .2]), jaw).position.set(0, -.13, .37);
  const tongue = mesh(new THREE.SphereGeometry(1, 20, 14), M('#ff7f93', { roughness: .35 }), jaw, 0, -.01, .39); tongue.scale.set(.16, .045, .23);
  const fang = [-1, 1].map(s => { const f = mesh(new THREE.ConeGeometry(.026, .075, 10), M('#fffdf4', { roughness: .25 }), head, s * .125, -.385, .8); f.rotation.x = Math.PI; return f; });
  const limbs = {}; for (const s of ['L', 'R']) limbs['arm' + s] = add(limb('arm' + s, t => .165 + .02 * smooth(.5, .9, t), 20, 20, .075), body);
  const paws = [-1, 1].map(s => add(furPart(sculpt((x, y, z) => { let d = ell(x, y, z, 0, 0, 0, .2, .2, .2); for (const k of [-1, 0, 1]) d = smin(d, ell(x, y, z, k * .105, -.1, .1 - Math.abs(k) * .025, .085, .1, .1), .05); return d; }, 34, 26), s < 0 ? 'pawL' : 'pawR', () => .06, (x, y, z) => [0, -1, .4]), body));
  const legs = [-1, 1].map(s => { const l = add(limb('leg', t => .24, 6, 20, .08), cat); l.userData.s = s; return l; });
  const feet = [-1, 1].map(s => { const f = add(furPart(sculpt((x, y, z) => { let d = ell(x, y, z, 0, 0, 0, .27, .19, .36); for (const k of [-1, 0, 1]) d = smin(d, ell(x, y, z, k * .14, -.03, .27 - Math.abs(k) * .04, .11, .12, .14), .06); return d; }, 36, 26), 'foot', (x, y) => y < -.12 ? .02 : .055, (x, y, z) => [0, -.3, 1]), cat); f.position.set(s * .36, .17, .2); f.rotation.y = s * .22; return f; });
  const tail = add(limb('tail', t => t > .93 ? .135 * Math.sqrt(Math.max(0, 1 - ((t - .9) / .1) ** 2)) + .001 : .11 + .03 * t, 30, 16, .13), cat);

  /* eyes: painted in a shader, eyelids included, so blinking never clips */
  const eyeMat = c => new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(c) }, uLid: { value: new THREE.Color('#f0994a') }, uG: { value: new THREE.Vector2 }, uTop: { value: 1.2 }, uBot: { value: -1.2 }, uTilt: { value: 0 }, uPup: { value: .5 }, uDim: { value: 1 } }, vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 uC,uLid;uniform vec2 uG;uniform float uTop,uBot,uTilt,uPup,uDim;varying vec3 vP;
    void main(){ vec2 p=vP.xy; float e=fwidth(p.x)*1.5; vec2 q=p-uG; float r=length(q); vec3 c=mix(vec3(1.,.99,.96),vec3(.78,.78,.86),smoothstep(.2,1.,p.y*.7+.25)); float ang=atan(q.y,q.x);
    vec3 ir=mix(uC*1.25,uC*.5,smoothstep(.15,.72,r+q.y*.35)); ir+=uC*.18*sin(ang*26.)*smoothstep(.2,.5,r); ir=mix(ir,uC*.28,smoothstep(.6,.7,r)); c=mix(ir,c,smoothstep(.7-e,.7+e,r));
    float pu=length(q/vec2(mix(.14,.5,uPup),mix(.46,.52,uPup))); c=mix(vec3(.07,.04,.09),c,smoothstep(1.-e*2.5,1.+e*2.5,pu));
    c=mix(vec3(1.),c,smoothstep(.15-e,.15+e,length(p-uG*.6-vec2(-.24,.3)))); c=mix(vec3(1.),c,.35+.65*smoothstep(.07-e,.07+e,length(p-uG*.6-vec2(.22,-.2))));
    float top=uTop+uTilt*p.x-.16*p.x*p.x, bot=uBot-.3*p.x*p.x; float lid=max(smoothstep(top-e,top+e,p.y),1.-smoothstep(bot-e,bot+e,p.y)); c*=1.-.35*smoothstep(top-.28,top,p.y);
    float lash=max(1.-smoothstep(.03,.03+e*2.,abs(p.y-top)),1.-smoothstep(.03,.03+e*2.,abs(p.y-bot))); c=mix(c,uLid*(.72+.3*(vP.y*.5+.5)),lid); c=mix(c,vec3(.13,.07,.12),lash*step(-1.1,bot+top*0.)*step(length(p),1.1)*max(step(top,1.05),0.)); gl_FragColor=vec4(c*uDim,1.); }` });
  const eyes = [-1, 1].map((s, i) => { const m = eyeMat(EYES.odd.c[i]), o = mesh(new THREE.SphereGeometry(1, 40, 28), m, head, s * EX, EY, .47); o.scale.set(.32, .365, .31); o.rotation.y = s * .2; o.rotation.x = -.04; return o; });
  const ng = new THREE.SphereGeometry(1, 24, 18), np = ng.attributes.position; for (let i = 0; i < np.count; i++) { const y = np.getY(i); np.setX(i, np.getX(i) * (.62 + .45 * y)); } ng.computeVertexNormals(); const nose = mesh(ng, M('#f4768a', { roughness: .22 }), head, 0, -.085, .9); nose.scale.set(.115, .07, .06);
  const line = (pts, r) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => { const l = Math.hypot(x, y, .84), q = shoot(headSolid, x / l, y / l, .84 / l), n = grad(headSolid, ...q); return new V3(q[0] + n[0] * .03, q[1] + n[1] * .03, q[2] + n[2] * .03); })), 24, r, 8), M('#5d2f3c', { roughness: .8 }), head);
  line([[0, -.14], [0, -.2], [0, -.265]], .011); for (const s of [-1, 1]) line([[0, -.265], [s * .07, -.33], [s * .17, -.345], [s * .27, -.3], [s * .32, -.235]], .0125);
  const whisk = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(s * .29, -.2 - i * .05, .82); head.add(g); const c = new THREE.CatmullRomCurve3([new V3, new V3(s * .33, .05 - i * .06, -.02), new V3(s * .72, .02 - i * .14, -.16)]); const geo = new THREE.TubeGeometry(c, 14, .009, 5); mesh(geo, new THREE.MeshBasicMaterial({ color: '#fffaf2' }), g); g.userData.s = s; whisk.push(g); }
  const wear = { hat: new THREE.Group(), face: new THREE.Group(), neck: new THREE.Group() }; head.add(wear.hat, wear.face); body.add(wear.neck);

  /* ---------- pose, eased every frame ---------- */
  const rest = { y: 0, sq: 1, lean: 0, twist: 0, hx: 0, hy: 0, hz: 0, top: .78, bot: -1.25, tilt: 0, pup: .55, gx: 0, gy: 0, mouth: 0, ear: 0, lx: -.72, ly: .88, lz: .62, rx: .72, ry: .88, rz: .62, fl: 0, fr: 0, tail: 1 };
  const P = { ...rest }, T = { ...rest }, vel = {}, sh = [new V3, new V3, new V3, new V3], A = (x, y, z) => new V3(x, y, z);
  let blink = 2, time = 0;
  const api = { group: cat, head, body, wear, parts, H, B, feet, P, T, rest, ears, tailTip: new V3, headScale: 1, still: false,
    coat(id) { const c = COATS[id] || COATS.calico; for (const o of parts) { const u = o.userData, r = u.g.attributes.aRest, n = u.g.attributes.aRestN, C = u.g.attributes.aCol; for (let i = 0; i < r.count; i++) { const q = u.colourPos ? u.colourPos(i) : [r.getX(i), r.getY(i), r.getZ(i)]; let k; const fp = u.part.startsWith('paw') ? 'arm' + u.part[3] : u.part; if (fp != u.part) { q[1] = 1; }
        if (u.part == 'head' && mouthCut(...q) < .012) k = [.36, .08, .13]; else if (u.part == 'jaw') k = n.getY(i) > .55 ? [.5, .14, .2] : hex(c.f('head', q[0], -.5, .6)); else if (u.inner && u.inner(...q, n.getZ(i))) k = [1, .66, .68]; else k = hex(c.f(fp, ...q));
        if (u.part == 'body') { const s = 1 - .3 * smooth(.42, .8, q[1]); k = k.map(v => v * s); } C.setXYZ(i, ...k); } C.needsUpdate = true; }
      eyes[0].material.uniforms.uLid.value.setRGB(...hex(c.lid2 || c.lid)); eyes[1].material.uniforms.uLid.value.setRGB(...hex(c.lid)); },
    eyes(id) { (EYES[id] || EYES.odd).c.forEach((c, i) => eyes[i].material.uniforms.uC.value.setRGB(...hex(c))); },
    dim(v) { eyes.forEach(e => e.material.uniforms.uDim.value = v); },
    shells(n) { furU.uN.value = n; parts.forEach(o => o.userData.ig.instanceCount = n); },
    snap() { Object.assign(P, T); for (const k in vel) vel[k] = 0; },
    update(dt) { time += dt; furU.uTime.value = time; let left = Math.min(dt, .1); while (left > 0) { const f = Math.min(left, 1 / 120); left -= f; for (const k in T) { const fast = k == 'mouth' ? 1 : k == 'top' || k == 'bot' ? 2 : 0, st = [135, 900, 520][fast], da = [17, 52, 42][fast]; vel[k] = (vel[k] || 0) + ((T[k] - P[k]) * st - (vel[k] || 0) * da) * f; P[k] += vel[k] * f; } }
      blink -= dt; if (blink < -.17) blink = 1.6 + Math.random() * 3.4; const bl = blink < 0 && !api.still ? Math.sin(-blink / .17 * Math.PI) : 0, br = Math.sin(time * 2.1);
      cat.position.y = P.y; const sq = P.sq + br * .008; body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); body.rotation.set(0, P.twist, P.lean); head.rotation.set(P.hx + br * .012, P.hy, P.hz); head.scale.setScalar(api.headScale);
      eyes.forEach((e, i) => { const u = e.material.uniforms, s = i ? 1 : -1; u.uTop.value = lerp(P.top, Math.min(-1.02, P.top), Math.min(1, bl * 1.25)); u.uBot.value = P.bot; u.uTilt.value = P.tilt * s; u.uG.value.set(P.gx + s * -.05, P.gy); u.uPup.value = P.pup; });
      const m = clamp(P.mouth, 0, 1.1); jaw.rotation.x = -.1 + m * .52; jaw.position.y = -.285 - m * .12; tongue.visible = m > .1; fang.forEach(x => x.visible = m > .12);
      ears.forEach((e, i) => { const s = i ? 1 : -1, tw = Math.max(0, Math.sin(time * .9 + i * 2) - .96) * 8 * Math.sin(time * 40); e.rotation.set(-P.ear * .35, s * .12, -s * (.2 + P.ear * .55) + tw * .25); });
      whisk.forEach(w => { w.rotation.z = Math.sin(time * 1.3) * .03 + w.userData.s * m * .1; });
      for (const [k, s, x, y, z] of [['armL', -1, P.lx, P.ly, P.lz], ['armR', 1, P.rx, P.ry, P.rz]]) { const S = A(s * .36, 1.47, .06), E = A(x, y, z), d = S.distanceTo(E), mid = S.clone().lerp(E, .5); mid.x += s * clamp(1.1 - d, .05, .5) * .55; mid.y -= clamp(1 - d, 0, .5) * .25; limbs[k].userData.lay([S, mid, E]); const w = paws[s < 0 ? 0 : 1], d2 = E.clone().sub(mid).normalize(); w.position.copy(E); w.rotation.set(-Math.asin(clamp(d2.z, -1, 1)) * .8, 0, Math.atan2(d2.x, -d2.y) * .9); }
      legs.forEach((l, i) => { const s = i ? 1 : -1, lift = i ? P.fr : P.fl; feet[i].position.set(s * .36, .17 + lift, .2 + lift * .25); feet[i].rotation.x = -lift * .6; l.userData.lay([A(s * .32, .78, .04), A(s * .35, .48 + lift * .4, .08), A(s * .36, .16 + lift, .1)]); });
      const w = time * 1.6 * (P.tail > 1.5 ? 2.6 : 1), q = Math.sin(w) * .16 * P.tail; api.tailTip.set(1.28 + q, 1.95 + Math.cos(w * .7) * .07, -.35); tail.userData.lay([A(.1, .5, -.45), A(.68, .42, -.66), A(1.13 + q * .3, .85, -.6), A(1.16 + q * .7, 1.42, -.46), api.tailTip.clone()]); } };
  api.coat('calico'); return api; }
