// 3Dの人体。臓器の表示・回転・拡大・選択をまとめた部品
import * as T from './three.module.min.js?v=390f267e';
import { RoomEnvironment } from './RoomEnvironment.js?v=390f267e';

/* ---------- 選べる部位（parts: 光らせる部品、at: 線を引く場所） ---------- */
export const ORGAN = {
  brain:   { parts: ['brain', 'cereb', 'stem'], at: [-.035, 1.592, .05], view: [.42, .12], fit: 1.35 },
  thyroid: { parts: ['thyroid', 'airway', 'hyoid'], main: ['thyroid'], at: [.012, 1.396, .02], view: [.28, .06], fit: 2.1 },
  lungs:   { parts: ['lungs', 'airway', 'hyoid'], main: ['lungs'], at: [-.085, 1.24, .05], view: [.3, .02], fit: 1.25 },
  heart:   { parts: ['heart', 'coronary', 'cveins', 'pulart', 'pulvein', 'artery', 'vein'], main: ['heart'], at: [.045, 1.205, .07], view: [.22, .05], fit: 1.7 },
  vessel:  { parts: ['artery', 'vein', 'wart', 'wvein', 'heart', 'coronary', 'pulart'], main: ['artery'], at: [.046, .741, .052], view: [.0, .0], box: [[-.3, .02, -.1], [.3, 1.6, .1]], fit: 1.02 },
  liver:   { parts: ['liver', 'gall'], main: ['liver'], at: [-.07, 1.13, .08], view: [.25, .08], fit: 1.35 },
  stomach: { parts: ['stomach', 'esoph', 'duoden'], main: ['stomach'], at: [.07, 1.105, .06], view: [-.2, .05], fit: 1.6 },
  pancreas:{ parts: ['pancreas', 'duoden', 'gall', 'spleen'], main: ['pancreas'], at: [.05, 1.075, .03], view: [-.1, .12], fit: 1.5 },
  kidney:  { parts: ['kidneys', 'adrenal', 'ureter', 'bladder'], main: ['kidneys'], at: [-.055, 1.055, -.01], view: [2.75, .06], fit: 1.7 },
  bowel:   { parts: ['colon', 'smallint'], main: ['colon', 'smallint'], at: [.085, .985, .05], view: [.15, .05], fit: 1.2 },
  bladder: { parts: ['bladder', 'ureter', 'kidneys'], main: ['bladder'], at: [0, .83, .03], view: [.35, .18], fit: 2.6 },
  bone:    { parts: ['femur', 'pelvis'], main: ['femur'], at: [-.095, .66, .01], view: [-.35, .02], fit: 1.12 },
  leg:     { parts: ['limb', 'artery', 'vein'], main: [], leg: 1, at: [.075, .22, .015], view: [-.45, .1], box: [[-.13, -.01, -.1], [.13, .44, .1]], fit: 1.12 },
};
const KIND = {
  skull: 'bone', teeth: 'tooth', spine: 'bone', disc: 'cart', ribs: 'bone', cartil: 'cart', femur: 'bone', pelvis: 'bone', limb: 'bone', hyoid: 'cart',
  brain: ['#d99a90', '#b9665f', 260, .5], cereb: ['#cf8d80', '#a85a50', 420, .4], stem: ['#e2b8a4', '#c58f7c', 200, .3], eye: ['#efe9e2', '#d9c2b6', 160, .1],
  lungs: ['#dc8f8b', '#a8545a', 150, .7], airway: ['#e9d6c6', '#cf9f90', 300, .4], heart: ['#b3322c', '#7a1a1c', 190, .55], coronary: ['#d8453a', '#b22a26', 300, .2], cveins: ['#4a5f9e', '#38477e', 300, .2],
  pulart: ['#4c68ad', '#364d8c', 200, .3], pulvein: ['#c23a35', '#962624', 200, .3], thyroid: ['#b8463c', '#8c2b28', 500, .9],
  liver: ['#7d2f24', '#5a1d18', 170, .35], gall: ['#5c8a3e', '#3e6a2c', 220, .2], stomach: ['#dc9484', '#bb665c', 140, .6], esoph: ['#d59282', '#b9685e', 260, .5], duoden: ['#dc9a80', '#bd6c5a', 260, .5], pancreas: ['#e2b06c', '#c48445', 420, .9], spleen: ['#74273a', '#521a2a', 200, .35],
  kidneys: ['#8f3028', '#66201c', 180, .3], adrenal: ['#dfae5a', '#c08a3e', 420, .6], ureter: ['#e3c08c', '#cfa26c', 300, .2], bladder: ['#dca38c', '#c07864', 200, .4], colon: ['#d38a76', '#aa5a50', 180, .55], smallint: ['#e0a08c', '#c47264', 220, .5],
  artery: ['#c8211f', '#9d1416', 160, .15], vein: ['#33589f', '#243f7a', 160, .15], wart: ['#c8211f', '#9d1416', 160, .15], wvein: ['#33589f', '#243f7a', 160, .15], muscle: 'muscle', skin: 'skin',
  caud: ['#d8a24a', '#b07a2c', 260, .3], puta: ['#c9743f', '#9e5227', 260, .3], thal: ['#b98a9a', '#93677a', 260, .3], midb: ['#d9a06a', '#b5794a', 260, .3], pons: ['#e2b8a4', '#c58f7c', 200, .3], medu: ['#d98f72', '#b56a50', 260, .3], pitu: ['#d0584e', '#a23a36', 400, .3], vent: ['#4f9fdc', '#2f78b8', 200, .1],
  hypo: ['#e8743c', '#c2521f', 400, .3], hippo: ['#e8743c', '#c2521f', 300, .4], mitral: ['#f0c04a', '#d29a28', 300, .2], tricus: ['#5a8fd8', '#3a68b0', 300, .2], pulval: ['#4fb39a', '#2f8a74', 300, .2], prost: ['#c9685e', '#9c4540', 300, .4], rectum: ['#d38a76', '#aa5a50', 180, .5], diaph: ['#a8453a', '#7a2a26', 200, .4],
  hcut: ['#a52a27', '#741719', 210, .5, { c: '#c9675a' }], hcutF: ['#a52a27', '#741719', 210, .5, { c: '#c9675a' }],
  nerve: ['#f7c53a', '#cf8f1c', 240, .22, { sss: '#8a5a14' }],
  gmed: 'muscle', gmax: 'muscle', delt: 'muscle', tric: 'muscle', bice: 'muscle', tiba: 'muscle', quad: 'muscle', ster: 'muscle',
};
// 皮膚の場所のしるし。ふちは、うすくなる。しびれる場所（s_n…）は紫
export const spotMat = (g, name, c0) => { if (!g.attributes.color) { const a = g.attributes.aux, n = a.count, c = new Float32Array(n * 4); for (let i = 0; i < n; i++) { c[i * 4] = c[i * 4 + 1] = c[i * 4 + 2] = 1; c[i * 4 + 3] = a.getY(i); } g.setAttribute('color', new T.BufferAttribute(c, 4)); } const sen = name?.startsWith('s_n') && name !== 's_nai', c = c0 || (sen ? '#8d52e0' : '#0f9c8a'); return new T.MeshStandardMaterial({ color: c, emissive: c0 || sen ? new T.Color(c).multiplyScalar(.8) : '#0b7d70', emissiveIntensity: .35, roughness: .6, vertexColors: true, transparent: true, depthWrite: false }); };
export const GLSL = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec4 vd(vec3 x){vec3 i=floor(x),w=fract(x),u=w*w*w*(w*(w*6.-15.)+10.),du=30.*w*w*(w*(w-2.)+1.);float a=h31(i),b=h31(i+vec3(1,0,0)),c=h31(i+vec3(0,1,0)),d=h31(i+vec3(1,1,0)),e=h31(i+vec3(0,0,1)),f=h31(i+vec3(1,0,1)),g=h31(i+vec3(0,1,1)),h=h31(i+vec3(1,1,1));float k0=a,k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+g,k6=a-b-e+f,k7=-a+b+c-d+e-f-g+h;return vec4(k0+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}
`;

const kindOf = name => KIND[name] || (name[1] === '_' ? { m: 'muscle', a: KIND.artery, v: KIND.vein, n: KIND.nerve }[name[0]] || 'bone' : 'bone');
export const material = (name, dk) => tissue(kindOf(name), dk);   // m_ は筋肉、b_ は骨、a_ は動脈、v_ は静脈、n_ は神経
// 組織の質感。文字（bone/tooth/cart/muscle）か、[色, 濃い色, 模様の細かさ, でこぼこ, {c: 先の色, rough, coat, sss, m: 筋の細かさ}]
// dk: 体の「着せかえ」の強さ（0〜1）。体の3Dだけが使う。dC 色、dP [金属らしさ, ざらつき, 透け, でこぼこ]
export function tissue(k, dk) {
  const x = Array.isArray(k) && k[4] || {}; if (x.m) { const q = tissue('muscle'), u = q.userData.u; u.cA.value.set(k[0]); u.cB.value.set(k[1]); u.ms.value = x.m; if (x.c) u.cT.value.set(x.c); if (x.sss) u.sss.value.set(x.sss); q.roughness = x.rough ?? .46; q.clearcoat = x.coat ?? .25; return q; }
  const bone = k === 'bone' || k === 'tooth', cart = k === 'cart', mus = k === 'muscle';
  const [a, b, f, bump] = bone ? (k === 'tooth' ? ['#f1ead9', '#e0d2b4', 300, .05] : ['#e4d8bd', '#c6b08a', 420, .45]) : cart ? ['#cfd3cb', '#a9b3ad', 300, .2] : mus ? ['#a13a2f', '#6f1f1d', 900, .8] : k;
  const m = new T.MeshPhysicalMaterial({ color: '#fff', roughness: bone ? .58 : mus ? .46 : .4, clearcoat: bone ? (k === 'tooth' ? .8 : .06) : mus ? .25 : .55, clearcoatRoughness: bone ? .5 : .28 }); if (x.rough !== undefined) m.roughness = x.rough; if (x.coat !== undefined) m.clearcoat = x.coat;
  const u = m.userData.u = { cA: { value: new T.Color(a) }, cB: { value: new T.Color(b) }, fq: { value: f }, bp: { value: bump }, glow: { value: 0 }, ms: { value: 1 }, cT: { value: new T.Color(mus ? '#ccb899' : x.c || b) }, sss: { value: new T.Color(x.sss || (bone ? '#5a3a1c' : cart ? '#30443c' : '#7a1410')) } };
  if (dk) Object.assign(u, { dK: dk, dC: { value: new T.Color('#fff') }, dP: { value: new T.Vector4(0, .4, 0, 1) }, dI: { value: 0 } });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aux;attribute float ex;varying vec2 vAux;varying float vEx;varying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAux=aux;vEx=ex;vO=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL + 'uniform vec3 cA,cB,cT,sss;uniform float fq,bp,glow,ms;' + (dk ? 'uniform float dK,dI;uniform vec3 dC;uniform vec4 dP;' : '') + 'varying vec2 vAux;varying float vEx;varying vec3 vO;uniform mat3 normalMatrix;float hgt;vec3 grd;')
      .replace('#include <color_fragment>', `
float lod=clamp(1.6-length(fwidth(vO))*fq*1.1,0.,1.);
float n1=vn(vO*fq*.16);
${mus ? `float st=vn(vec3(vEx*520.*ms,vO.y*9.,vO.x*9.)),sf=vn(vec3(vEx*1500.*ms,vO.y*16.,3.));
vec3 cc=mix(cB,cA,.25+.55*n1+.5*(st-.35));cc=mix(cc,cT*(.82+.3*st),vAux.y);hgt=(st*.7+sf*.5*lod)*.0011;` : `
vec4 d2=vd(vO*fq),d3=vd(vO*fq*2.7);float n2=d2.x;grd=(d2.yzw*.6+d3.yzw*1.08)*bp*lod*.30;
vec3 cc=mix(cB,cA,smoothstep(.15,.8,n1*.62+n2*.38*lod+.12));cc=mix(cc,cT*(.85+.3*n1),${k === 'bone' || !Array.isArray(k) || !k[4]?.c ? '0.' : 'vAux.y'});`}
diffuseColor.rgb=cc*mix(sss*1.1+.10,vec3(1.),pow(vAux.x,.8));${dk ? `
vec3 dc=dC;if(dI>0.){float nd=abs(dot(normalize(vNormal),normalize(vViewPosition)));vec3 ir=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+(1.-nd)*.85+vO.y*1.5+vO.x*1.1));dc=mix(dC,dC*(.42+.72*ir),dI);}
diffuseColor.rgb=mix(diffuseColor.rgb,dc*(.86+.26*n1)*mix(.30,1.,pow(vAux.x,1.3)),dK);${mus ? 'hgt' : 'grd'}*=mix(1.,dP.w,dK);` : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
${mus ? '' : 'vec3 gv=normalMatrix*grd;normal=normalize(normal-(gv-dot(gv,normal)*normal));'}
${mus ? '' : '//'}{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 r1=cross(py,normal),r2=cross(normal,px);float d=dot(px,r1);vec3 g=sign(d)*(dFdx(hgt)*r1+dFdy(hgt)*r2);normal=normalize(abs(d)*normal-g);}`)
      .replace('#include <aomap_fragment>', `
float ao=vAux.x;reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directDiffuse*=mix(.35,1.,ao);reflectedLight.directSpecular*=ao;
float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);reflectedLight.indirectDiffuse+=${bone || cart ? '.10' : '.55'}*sss*cA*pow(1.-nv,2.)*ao${dk ? '*(1.-dK)' : ''};reflectedLight.indirectDiffuse+=glow*cA*(.10+.9*pow(1.-nv,2.));`);
    if (dk) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,dP.y,dK);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,dP.x,dK);')
      .replace('#include <opaque_fragment>', 'if(dP.z>0.){float lu=dot(totalSpecular,vec3(.33));float eg=pow(1.-nv,1.4);diffuseColor.a*=mix(1.,clamp(dP.z*(.42+1.5*eg)+lu*1.2,0.,1.),dK);outgoingLight=mix(outgoingLight,outgoingLight*mix(vec3(1.),dC*.9,eg)+lu*.6,dK);}\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => (mus ? 'mus' : bone || cart ? 'bone' : x.c ? 'orgc' : 'org') + (dk ? 'D' : '');
  return m;
}
export function skin() {
  const skinU = { op: { value: 1 }, leg: { value: 0 }, tint: { value: new T.Color('#ecbb9c') }, deep: { value: new T.Color('#b9755a') }, solid: { value: 0 }, dK: { value: 0 }, dT: { value: new T.Color('#fff') }, dD: { value: new T.Color('#888') }, dP: { value: new T.Vector4(0, .4, 0, 1) }, dI: { value: 0 } };
  return new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: skinU,
    vertexShader: 'attribute vec2 aux;varying vec3 N,V;varying float ao,y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);V=normalize(-p.xyz);ao=aux.x;y=position.y;gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec3 N,V;varying float ao,y;uniform float op,leg,solid;uniform vec3 tint,deep,dT,dD;uniform float dK,dI;uniform vec4 dP;
void main(){vec3 n=normalize(N),v=normalize(V);float f=1.-clamp(dot(n,v),0.,1.);float l=.5+.5*dot(n,normalize(vec3(-.45,.72,.62)));float r=pow(clamp(dot(n,normalize(vec3(.75,.35,-.35))),0.,1.),2.);
vec3 h=normalize(v+normalize(vec3(-.45,.72,.62)));float sp=pow(max(dot(n,h),0.),38.);
vec3 c=mix(deep*.62,tint*1.12,l*l)*mix(.55,1.,ao)+vec3(1.,.86,.74)*r*.28+sp*.32;
  if(dK>0.){vec3 q=reflect(-v,n);float e=smoothstep(-1.,1.05,q.y+.18*sin(q.x*3.1)),w=smoothstep(.3,.95,q.y)*.5+smoothstep(.35,1.,-q.x)*.22;vec3 ir=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+f*.85+y*1.5)),iw=mix(vec3(1.),.45+.72*ir,dI);vec3 g=iw*mix(dD,dT,mix(l*l*.9+.18,e,dP.x))*mix(.55,1.,ao)+mix(vec3(1.),dT,dP.x*.6)*(w*dP.x+sp*(.25+dP.x*.5));c=mix(c,g,dK);}
float lg=leg*(1.-smoothstep(.40,.50,y));float a=max(.12+.86*pow(f,1.4),max(lg*.93,solid));a=max(a,sp*.5);gl_FragColor=vec4(c,a*mix(op,1.,lg*step(.01,op)));
#include <colorspace_fragment>
}` });
}

// 圧縮した3Dデータを、three.jsの形に戻す
export function decode(J, buf) {
  const dv = new DataView(buf), out = {};
  for (const [name, m] of Object.entries(J.m)) {
    const n = m.nv, u8 = new Uint8Array(buf, m.o, n * 6), oct = new Int8Array(buf, m.o + n * 6, n * 2), ax = new Uint8Array(buf, m.o + n * 8, n * 2); let o = m.o + n * 10;
    const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), aux = new Uint8Array(n * 2);
    for (let k = 0; k < 3; k++) { let q = 0; for (let i = 0; i < n; i++) { q = (q + u8[k * n + i] + (u8[(k + 3) * n + i] << 8)) & 65535; pos[i * 3 + k] = J.lo[k] + q * J.sc; } }
    for (let i = 0; i < n; i++) { let x = oct[i] / 127, y = oct[n + i] / 127, z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = x; x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(t)) * (y >= 0 ? 1 : -1); } const l = 127 / Math.hypot(x, y, z); nor[i * 4] = x * l; nor[i * 4 + 1] = y * l; nor[i * 4 + 2] = z * l; aux[i * 2] = ax[i]; aux[i * 2 + 1] = ax[n + i]; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(nor, 4), 3, 0, true)); g.setAttribute('aux', new T.BufferAttribute(aux, 2, true));
    if (m.ex) { const e = new Uint16Array(n); for (let i = 0; i < n; i++) e[i] = dv.getUint16(o + i * 2, true); g.setAttribute('ex', new T.BufferAttribute(e, 1, true)); o += n * 2; }
    const c = new Uint8Array(buf, o, m.ic), idx = n > 65535 ? new Uint32Array(m.ni) : new Uint16Array(m.ni); let hw = 0, p = 0;
    for (let i = 0; i < m.ni; i++) { let v = 0, s = 0, b; do { b = c[p++]; v |= (b & 127) << s; s += 7; } while (b & 128); const x = hw - v; idx[i] = x; if (x + 1 > hw) hw = x + 1; }
    g.setIndex(new T.BufferAttribute(idx, 1)); g.boundingBox = new T.Box3(new T.Vector3(...m.lo), new T.Vector3(...m.hi)); g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere());
    out[name] = g;
  }
  return out;
}

export async function createBody(canvas, { progress = () => {}, base = './' } = {}) {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const J = await (await fetch(base + 'body.json')).json(), out = new Uint8Array(J.bytes); let got = 0;
  // 3Dデータは4つに分けた文字（base64）。同時に読みこんで、元のバイト列に戻す
  const texts = await Promise.all([...Array(J.files)].map(async (_, i) => {
    const r = await fetch(`${base}body-${i + 1}.json`); if (!r.ok) throw new Error('body ' + r.status); if (!r.body?.getReader) return r.text();
    const rd = r.body.getReader(), td = new TextDecoder(); let s = ''; for (;;) { const { done, value } = await rd.read(); if (done) break; s += td.decode(value, { stream: true }); got += value.length; progress(Math.min(.9, got / J.size * .9)); } return s;
  }));
  let at = 0; for (let i = 0; i < texts.length; i++) { for (const row of JSON.parse(texts[i])) { const s = atob(row); for (let k = 0; k < s.length; k++) out[at++] = s.charCodeAt(k); } texts[i] = null; }
  if (at !== J.bytes) throw new Error('body size'); const buf = out.buffer;

  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.02; R.setClearAlpha(0);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .05, 20), root = new T.Group(); S.add(root);
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .03).texture; S.environmentIntensity = .62; pm.dispose();
  const key = new T.DirectionalLight('#fff4e6', 2.3), rim = new T.DirectionalLight('#cfe8ff', 1.5); key.position.set(-1.4, 2.2, 2.4); rim.position.set(1.8, 1.0, -1.6); S.add(key, rim);

  const skinMat = skin(), skinU = skinMat.uniforms, DK = { value: 0 }; skinU.dK = DK; let DF = null, EX = null, dressOn = false;   // DF: 着せかえの決め方（部品の名前と、もとの色から、色と質感を返す）
  const P = {};
  for (const [name, g] of Object.entries(decode(J, buf))) {
    const mat = name === 'skin' ? skinMat : material(name, DK), mesh = new T.Mesh(g, mat), pre = new T.Mesh(g, new T.MeshBasicMaterial({ colorWrite: false, transparent: true })); mesh.name = name; pre.visible = false; root.add(pre, mesh);
    P[name] = { mesh, pre, mat, o: 1, to: 1, box: g.boundingBox };
  }
  progress(.96);
  const order = { ribs: 20, cartil: 20, skull: 22, teeth: 22, muscle: 30, skin: 40 };
  const BONES = ['skull', 'teeth', 'spine', 'disc', 'ribs', 'cartil', 'femur', 'pelvis', 'limb', 'hyoid'];

  /* ---------- 状態 ---------- */
  const st = { yaw: 0, pitch: .03, tx: 0, ty: .82, tz: 0, w: .72, h: 1.72, rx: .5, ry: .5, rw: 1, rh: 1 }, go = { ...st };
  let W = 1, H = 1, sel = null, layer = 'organ', rect = null, dirty = true, alive = true, spin = 0, theme = 'light', zoom = 1, onFrame = () => {}, OV = { v: true, n: true };   // OV: 内臓の画面に、血管・神経を重ねるか
  // 筋肉や骨を1つずつ選ぶときの部品。左側の形を、左右の両方にする
  const EACH = {}, MID = /^([avns]_.*|m_(dia|abs)|b_(fro|par|tem|occ|fac|mand|cerv|thor|lumb|sacr))$/, mine = n => n[1] === '_';
  function both(g) { const p = g.attributes.position, N = p.count, o = new T.BufferGeometry(); for (const n in g.attributes) { const a = g.attributes[n], z = a.itemSize, D = new Float32Array(N * z * 2); for (let i = 0; i < N; i++) for (let k = 0; k < z; k++) { const x = a.getComponent(i, k); D[i * z + k] = x; D[(N + i) * z + k] = k === 0 && (n === 'position' || n === 'normal') ? -x : x; } o.setAttribute(n, new T.BufferAttribute(D, z)); } const q = g.index, I = new Uint32Array(q.count * 2); for (let i = 0; i < q.count; i += 3) { const a = q.getX(i), b = q.getX(i + 1), c = q.getX(i + 2); I.set([a, b, c], i); I.set([N + a, N + c, N + b], q.count + i); } o.setIndex(new T.BufferAttribute(I, 1)); o.computeBoundingBox(); o.boundingSphere = o.boundingBox.getBoundingSphere(new T.Sphere()); return o; }
  function put(n, G) { if (P[n]) return; const g = MID.test(n) ? G : both(G), mat = n[0] === 's' ? spotMat(g, n) : material(n, DK), mesh = new T.Mesh(g, mat), pre = new T.Mesh(g, new T.MeshBasicMaterial({ colorWrite: false, transparent: true })); mesh.name = n; pre.visible = mesh.visible = false; root.add(pre, mesh); P[n] = { mesh, pre, mat, o: 0, to: 0, box: g.boundingBox }; wear(n); }
  function wear(n) { const p = P[n]; if (!DF || !p || n[0] === 's' && mine(n)) return; const u = n === 'skin' ? skinU : p.mat.userData.u, k = kindOf(n), d = DF(n, Array.isArray(k) ? k[0] : k); if (n === 'skin') { u.dT.value.set(d.c); u.dD.value.set(d.d); } else u.dC.value.set(d.c); u.dP.value.set(...d.p); u.dI.value = d.i || 0; p.gl = n === 'skin' ? 0 : d.p[2]; }
  function look() {                                               // それぞれの濃さを決める
    const f = sel && (EACH[sel] || ORGAN[sel]), on = new Set(f?.parts), mus = layer === 'muscle' && !f, bone = layer === 'bone' && !f, ves = layer === 'vessel' && !f, skn = f ? f.kind === 's' : layer === 'skin', nrv = layer === 'nerve' && !f, NV = ['brain', 'cereb', 'stem'], TUBE = ['artery', 'vein', 'wart', 'wvein'], HRT = ['heart', 'coronary', 'cveins', 'pulart', 'pulvein'];
    for (const [n, p] of Object.entries(P)) {
      let o = 1;
      if (skn) o = n === 'skin' ? 1 : on.has(n) ? .72 : 0;
      else if (ves) o = TUBE.includes(n) || HRT.includes(n) ? 1 : n === 'skin' ? .42 : BONES.includes(n) ? (n === 'teeth' ? 0 : .12) : 0;
      else if (nrv) o = n[0] === 'n' && mine(n) ? 1 : NV.includes(n) ? .82 : n === 'skin' ? .40 : BONES.includes(n) ? (n === 'teeth' ? 0 : .15) : 0;
      else if (f?.kind === 'n') o = on.has(n) ? 1 : f.area?.has(n) ? f.ao || .62 : f.ctx?.[n] ?? (n[0] === 'n' && mine(n) ? .10 : n === 'skin' ? .42 : BONES.includes(n) ? (n === 'teeth' ? 0 : .22) : 0);
      else if (f?.kind === 'v') o = on.has(n) ? 1 : f.ctx?.[n] ?? (TUBE.includes(n) ? .15 : n === 'skin' ? .45 : BONES.includes(n) ? (n === 'teeth' ? 0 : .14) : n === 'heart' ? .32 : 0);
      else if (!f && layer === 'organ' && n[0] === 'n' && mine(n)) o = n === 'n_ico' || !OV.n ? 0 : 1;                  // 肋間神経は、肝臓や肺の前を横切って見づらいので出さない
      else if (mine(n) || n === 'wart' || n === 'wvein') o = on.has(n) ? 1 : 0;      // wart・wvein: 胸とお腹の細かい血管。血管の画面だけで見せる
      else if (f?.kind) o = on.has(n) ? 1 : n === 'skin' ? (f.kind === 'm' ? .3 : .45) : n === 'muscle' ? (f.kind === 'm' ? .13 : 0) : BONES.includes(n) ? (f.kind === 'm' ? .8 : .24) : 0;
      else if (f) { o = on.has(n) ? 1 : n === 'skin' ? (f.leg ? .55 : .5) : n === 'muscle' ? 0 : BONES.includes(n) ? (n === 'skull' || n === 'teeth' ? .05 : .13) : 0; if (f.leg && n === 'limb') o = .12; if (sel === 'heart' && (n === 'artery' || n === 'vein')) o = .3; if (n === 'eye') o = 0; if ((sel === 'thyroid') && n === 'airway') o = 1; if (f.leg && (n === 'artery' || n === 'vein')) o = .0; }
      else if (mus) o = n === 'skin' ? 0 : 1;
      else if (bone) o = n === 'skin' ? .45 : n === 'muscle' ? 0 : BONES.includes(n) ? 1 : 0;
      else o = n === 'muscle' ? 0 : n === 'skull' ? .10 : n === 'teeth' ? 0 : n === 'ribs' || n === 'cartil' ? .10 : n === 'eye' ? 0 : n === 'lungs' ? .62 : n === 'limb' || n === 'femur' ? .5 : 1;
      if (!f && layer === 'organ' && !OV.v && ['artery', 'vein', 'pulart', 'pulvein'].includes(n)) o = 0;
      if (mus && ['brain', 'cereb', 'stem', 'heart', 'lungs', 'liver', 'stomach', 'colon', 'smallint', 'kidneys', 'pancreas', 'spleen', 'bladder'].includes(n)) o = 0;
      p.to = o; p.mat.userData.u && (p.gto = f && (f.main || f.parts).includes(n) ? .16 : 0);
    }
    go.leg = f?.leg ? 1 : 0; go.solid = skn ? 1 : 0; dirty = true;
  }
  function frame() {                                              // カメラの行き先を決める
    const f = sel && (EACH[sel] || ORGAN[sel]); let b;
    if (f) { b = new T.Box3(); if (f.box) b.set(new T.Vector3(...f.box[0]), new T.Vector3(...f.box[1])); else for (const n of f.main?.length ? f.main : f.parts) b.union(P[n].box); }
    else b = new T.Box3(new T.Vector3(-.335, -.02, -.1), new T.Vector3(.335, 1.655, .1));
    const c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()), k = f ? f.fit : 1.03;
    if (f) { let d = f.view[0] - go.yaw; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; go.yaw += d; go.pitch = f.view[1]; }
    go.tx = c.x; go.ty = c.y; go.tz = c.z; const cy = Math.abs(Math.cos(go.yaw)), sy = Math.abs(Math.sin(go.yaw)), wide = f ? s.x * cy + s.z * sy : s.x; go.w = wide * k; go.h = s.y * k;
    const r = rect || { x: 0, y: 0, w: W, h: H }; go.rx = (r.x + r.w / 2) / W; go.ry = (r.y + r.h / 2) / H; go.rw = r.w / W; go.rh = r.h / H; dirty = true;
  }
  const L3 = (a, b, k) => a + (b - a) * k, v3 = new T.Vector3();
  function place() {
    const t = Math.tan(cam.fov * Math.PI / 360), hh = Math.max(st.h / st.rh, st.w / st.rw * H / W) / zoom, d = hh / 2 / t; cam.aspect = W / H;
    root.rotation.set(0, -st.yaw, 0); v3.set(st.tx, st.ty, st.tz).applyAxisAngle(T.Object3D.DEFAULT_UP, -st.yaw);
    cam.position.set(v3.x, v3.y + Math.sin(st.pitch) * d, v3.z + Math.cos(st.pitch) * d); cam.lookAt(v3); cam.setViewOffset(W, H, (.5 - st.rx) * W, (.5 - st.ry) * H, W, H); cam.near = Math.max(.02, d - 1.2); cam.far = d + 1.6; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); root.updateMatrixWorld();
  }
  function step(dt) {
    const k = still ? 1 : 1 - Math.exp(-dt * 5.2); let mv = 0;
    for (const n in go) { if (n === 'leg' || n === 'solid') continue; const d = go[n] - st[n]; if (Math.abs(d) > 1e-4) { st[n] = L3(st[n], go[n], k); mv = 1; } else st[n] = go[n]; }
    const dt1 = DF && dressOn ? 1 : 0; if (Math.abs(dt1 - DK.value) > .003) { DK.value = L3(DK.value, dt1, k); mv = 1; } else DK.value = dt1;
    if (EX) { EX.u.value = DK.value; EX.group.visible = DK.value > .004 && !(sel && !dressOn && DK.value < .02) && EX.only.includes(layer); }
    const lg = skinU.leg.value; if (Math.abs((go.leg || 0) - lg) > .004) { skinU.leg.value = L3(lg, go.leg || 0, k); mv = 1; } else skinU.leg.value = go.leg || 0; const sd = skinU.solid.value; if (Math.abs((go.solid || 0) - sd) > .004) { skinU.solid.value = L3(sd, go.solid || 0, k); mv = 1; } else skinU.solid.value = go.solid || 0;
    for (const [n, p] of Object.entries(P)) {
      if (Math.abs(p.to - p.o) > .004) { p.o = L3(p.o, p.to, k); mv = 1; } else p.o = p.to;
      if (n === 'skin') { skinU.op.value = p.o; p.mesh.visible = p.pre.visible = p.o > .01; p.pre.renderOrder = 39; p.mesh.renderOrder = 40; continue; }
      const glass = p.gl && DK.value > .004, full = p.o > .985 && !glass; p.mesh.visible = p.o > .008; const gone = p.to < .008 && !full; p.pre.visible = p.mesh.visible && !full && !gone; p.mat.depthWrite = !gone; /* 消えていく途中のものは、皮膚を隠さない */ p.mat.transparent !== !full && (p.mat.transparent = !full, p.mat.needsUpdate = true); p.mat.opacity = full ? 1 : p.o; const ro = full ? 0 : n[0] === 's' && mine(n) ? 44 : order[n] || 10; p.mesh.renderOrder = ro + .5; p.pre.renderOrder = ro; if (glass) { p.box.getCenter(v3).applyMatrix4(root.matrixWorld); const z = 12 - v3.distanceTo(cam.position); p.pre.renderOrder = z; p.mesh.renderOrder = z + .0005; }
      const u = p.mat.userData.u; if (u && Math.abs((p.gto || 0) - u.glow.value) > .003) { u.glow.value = L3(u.glow.value, p.gto || 0, k); mv = 1; }
    }
    return mv;
  }
  let last = 0, clock = 0, slow = 0, low = false, lastDraw = 0;
  const dpr = () => Math.min(2, devicePixelRatio || 1), res1 = r => { R.setPixelRatio(r); R.setSize(W, H, false); };
  canvas.addEventListener('webglcontextrestored', () => { dirty = true; });
  function draw() { place(); R.render(S, cam); onFrame(); }
  function loop(now) {
    requestAnimationFrame(loop); if (!alive) { last = now; return; } const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; clock += dt;
    let mv = step(dt); if (Math.abs(spin) > .0004) { go.yaw += spin; st.yaw += spin; spin *= Math.exp(-dt * 4); mv = 1; }
    const beat = !still && (sel === 'heart' || sel === 'lungs');
    if (beat) { mv = 1; const h = clock * 1.15 % 1, pulse = Math.exp(-(((h - .12) / .07) ** 2)) + .55 * Math.exp(-(((h - .34) / .08) ** 2)), sc = sel === 'heart' ? 1 - .035 * pulse : 1 + .022 * Math.sin(clock * 1.7); for (const n of sel === 'heart' ? ['heart', 'coronary', 'cveins'] : ['lungs']) for (const o of [P[n].mesh, P[n].pre]) { const c = P[n === 'lungs' ? 'lungs' : 'heart'].box.getCenter(v3); o.scale.setScalar(sc); o.position.set(c.x * (1 - sc), c.y * (1 - sc), c.z * (1 - sc)); } }
    // 動きが重い端末では、動いている間だけ細かさを下げ、止まったら元に戻す
    if (mv && now - lastDraw < 400) { slow = now - lastDraw > 45 ? slow + 1 : Math.max(0, slow - 1); if (slow > 6 && !low && dpr() > 1) { low = true; res1(Math.max(1, dpr() * .6)); } } else if (!mv && low) { low = false; slow = 0; res1(dpr()); dirty = true; }
    if (mv || dirty) { dirty = false; draw(); lastDraw = now; }
  }
  /* ---------- 指とマウス ---------- */
  const pts = new Map(); let moved = 0, pd = 0, tap = () => {};
  canvas.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = pts.size > 1 ? 99 : 0; spin = 0; try { canvas.setPointerCapture(e.pointerId); } catch {} });
  canvas.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zoom = Math.min(4, Math.max(.8, zoom * d / pd)); pd = d; dirty = true; return; }
    if (moved > 6) { const s = -dx * .0085; go.yaw += s; st.yaw += s; spin = s * .6; go.pitch = st.pitch = Math.max(-.5, Math.min(.7, st.pitch + dy * .004)); dirty = true; }
  });
  const up = e => { if (!pts.delete(e.pointerId)) return; pd = 0; if (moved < 7 && e.type === 'pointerup') { const r = canvas.getBoundingClientRect(); tap(api.pick(e.clientX - r.left, e.clientY - r.top)); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.min(4, Math.max(.8, zoom * Math.exp(-e.deltaY * .0012))); dirty = true; }, { passive: false });
  const ray = new T.Raycaster(), m2 = new T.Vector2();
  const api = {
    pick(x, y) {                                     // 印の近く → 当たった臓器（心臓は肺より優先） → いちばん近い印
      if (!sel && layer !== 'organ' && api.near) { place(); m2.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(m2, cam); const near = api.near().map(id => { const p = api.project(id); return [Math.hypot(p[0] - x, p[1] - y), id]; }).sort((a, c) => a[0] - c[0])[0]; if (near?.[0] < 16) return near[1]; const hits = []; for (const [id, f] of Object.entries(EACH)) if (f.kind === layer[0]) for (const n of f.parts) { const h = P[n] && ray.intersectObject(P[n].mesh, false)[0]; if (h) hits.push([h.distance, id]); } return hits.length ? hits.sort((a, c) => a[0] - c[0])[0][1] : near?.[0] < 40 ? near[1] : null; }
      place(); const near = Object.keys(ORGAN).filter(id => OV.v || sel || id !== 'vessel').map(id => { const p = api.project(id); return [Math.hypot(p[0] - x, p[1] - y), id]; }).sort((a, c) => a[0] - c[0])[0];
      if (!sel && near[0] < 18) return near[1]; m2.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(m2, cam); const hits = [], seen = {};
      for (const [id, f] of Object.entries(ORGAN)) for (const n of f.main?.length ? f.main : id === 'leg' ? [] : f.parts) { if (seen[n] || P[n].o < .5) continue; seen[n] = 1; const h = ray.intersectObject(P[n].mesh, false)[0]; if (h) hits.push([id === 'heart' ? h.distance - .12 : h.distance, id]); }
      if (hits.length) return hits.sort((a, c) => a[0] - c[0])[0][1]; const h = ray.intersectObject(P.skin.mesh, false)[0]; if (h && root.worldToLocal(h.point.clone()).y < .42) return 'leg';
      return !sel && near[0] < 44 ? near[1] : null;
    },
    goal(f) { const s = { ...st }; for (const n in s) st[n] = go[n]; place(); const r = f(); Object.assign(st, s); place(); return r; },   // カメラが着いたあとの場所で計算する
    project(id) { const a = (EACH[id] || ORGAN[id]).at; v3.set(...a).applyMatrix4(root.matrixWorld).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; },
    focus(id, r, back) { if (id !== sel) { zoom = 1; if (!id) { const h = back ? Math.PI : 0; go.yaw = h + Math.round((go.yaw - h) / (2 * Math.PI)) * 2 * Math.PI; go.pitch = .03; } } sel = id; rect = r || null; look(); frame(); },
    layer(m) { if (m === layer) return; layer = m; look(); }, get back() { return Math.cos(st.yaw) < 0; }, has: id => !!(EACH[id] && EACH[id].ready || ORGAN[id]), at(D) { for (const [id, d] of Object.entries(D)) EACH[id] ||= { kind: id[0], at: d.at, parts: [], ctx: d.ctx }; },
    shot({ w, h, fit, yaw = 0, pitch = .03, scale = 1, dress, after }) {   // dress: { f, ex } をわたすと、そのときだけ別の着せかえで写す
      const kf = DF, kx = EX, swap = x => { if (x !== EX) { if (EX) root.remove(EX.group); EX = x || null; if (EX) root.add(EX.group); } }; if (dress) { swap(dress.ex); DF = dress.f || null; if (DF) for (const n in P) wear(n); }       // いまの着せかえの体を、すけた背景の絵にする（記録カード用）
      const kW = W, kH = H, ks = { ...st }, kg = { ...go }, kz = zoom, kl = layer, ke = sel, kr = rect, kd = dressOn, kk = DK.value, ko = Object.entries(P).map(([n, p]) => [p, p.o, p.gto || 0, p.mat.userData?.u?.glow.value || 0]);
      sel = null; layer = 'organ'; zoom = 1; dressOn = true; W = w; H = h; look(); R.setPixelRatio(scale); R.setSize(w, h, false); rect = { x: 0, y: h * .02, w, h: h * .96 }; go.yaw = yaw; frame(); go.yaw = yaw; go.pitch = pitch; if (fit === 'bust') { go.tx = 0; go.ty = 1.31; go.tz = 0; go.w = .56; go.h = .72; } go.leg = 0; go.solid = 0; Object.assign(st, go); for (const p of Object.values(P)) p.o = p.to; DK.value = DF ? 1 : 0; skinU.leg.value = 0; skinU.solid.value = 0; step(1); place(); step(1); R.render(S, cam);
      const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0);
      W = kW; H = kH; zoom = kz; layer = kl; sel = ke; rect = kr; dressOn = kd; DK.value = kk; if (dress) { swap(kx); DF = kf; if (DF) for (const n in P) wear(n); after?.(); } look(); Object.assign(st, ks); Object.assign(go, kg); ko.forEach(([p, o]) => { p.o = o; }); res1(dpr()); step(0); draw(); dirty = true; return c;
    },
    still(g, w, h) {                                 // 体とは別の物（花わくなど）を、同じ光で1枚の絵にする
      const q = new T.Scene(), c = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, -900, 900), k = key.clone(), m = rim.clone(), o = document.createElement('canvas'); q.environment = S.environment; q.environmentIntensity = S.environmentIntensity; q.add(k, m, g); R.setPixelRatio(1); R.setSize(w, h, false); R.render(q, c); o.width = w; o.height = h; o.getContext('2d').drawImage(canvas, 0, 0); res1(dpr()); draw(); dirty = true; return o;
    },
    icon(at, sz, yaw, pit, solid) { Object.assign(go, { tx: at[0], ty: at[1], tz: at[2], w: sz, h: sz, rx: .5, ry: .5, rw: 1, rh: 1, yaw, pitch: pit, solid }); Object.assign(st, go); for (let i = 0; i < 90; i++) step(.05); dirty = true; },   // アイコンの絵を描くときだけ使う
    dress(f, ex) { if (ex !== EX && (f || !EX)) { if (EX) root.remove(EX.group); EX = ex || null; if (EX) root.add(EX.group); } DF = f; if (f) for (const n in P) wear(n); dirty = true; }, dressed(b) { if (b !== dressOn) { dressOn = b; dirty = true; } },
    over(o) { if (o.v === OV.v && o.n === OV.n) return; OV = o; look(); },
    nerves(G) { for (const n in G) if (n[0] === 'n' && mine(n)) put(n, G[n]); look(); },   // 内臓の画面にも、神経を重ねる
    each(D, G) { for (const [id, d] of Object.entries(D)) { const b = new T.Box3(); for (const n of [...d.part, ...(d.area || [])]) { if (!P[n] && !G[n]) throw new Error('part ' + n); put(n, G[n]); if (!d.part.includes(n)) continue; const q = (G[n] || P[n].mesh.geometry).attributes.position; if (d.one) for (let i = 0; i < q.count; i += 3) { if (q.getX(i) * d.one > .02) b.expandByPoint(v3.fromBufferAttribute(q, i)); } else b.union(G[n] ? G[n].boundingBox : P[n].box); } if (d.box) b.set(new T.Vector3(...d.box[0]), new T.Vector3(...d.box[1])); EACH[id] = { kind: id[0], at: d.at, ctx: d.ctx, area: new Set(d.area), ao: d.ao, parts: d.part, main: d.part, view: d.vw, fit: d.vw[2], box: [b.min.toArray(), b.max.toArray()], ready: 1 }; } look(); }, turn() { go.yaw += Math.PI; dirty = true; }, get sel() { return sel; },
    size(w, h) { W = Math.max(1, w); H = Math.max(1, h); low = false; slow = 0; res1(dpr()); frame(); },
    run(b) { alive = b; dirty = true; }, tap(f) { tap = f; }, frame(f) { onFrame = f; }, snap() { const s = still; for (let i = 0; i < 90; i++) step(.05); draw(); return s; }, view(y, p) { go.yaw = st.yaw = y; go.pitch = st.pitch = p; dirty = true; },
    canvas, R, P, geo: n => P[n]?.mesh.geometry,
  };
  look(); frame(); Object.assign(st, go); for (const p of Object.values(P)) p.o = p.to; step(1); requestAnimationFrame(loop); progress(1); return api;
}
