import { ORGANS, TOPICS, WORDS, SOURCES, WFIG } from './data.js?v=390f267e';
import { DRUGS, TERMS, PLUS, KIND, CATS, DGRP, MORE } from './drugs.js?v=390f267e';
import { BASIC, LINK, TFIG, ABOUT } from './basic.js?v=390f267e';
import { KINDS as MOVE } from './move.js?v=390f267e';
import { LAYERS } from './layer.js?v=390f267e';
import { NERVES } from './nerve.js?v=390f267e';
import { EXAM, CASES, FIELDS } from './exam.js?v=390f267e';
import { JOBS, GROUPS } from './jobs.js?v=390f267e';
import { QF, OF } from './qfig.js?v=390f267e';
import { NQ, NQ2, KEEP, GQ, SUB, ALT } from './byjob.js?v=390f267e';
import { PL } from './plink.js?v=390f267e';
import { calendar, solved, readOne, streak } from './cal.js?v=390f267e';

const $ = s => document.querySelector(s), dlg = $('#word'), app = $('#app'), body = $('#body'), foot = $('#foot'), ttl = $('#ttl');
const cl = s => s.match(/(?:なぜ、)?[^、]+、?/g).map(c => `<span class="ib">${esc(c)}</span>`).join('');   // 見出しは、「、」で折り返す
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`).replace(/([_^])\{([^{}]*)\}/g, (m, k, t) => k === '_' ? `<sub>${t}</sub>` : `<sup>${t}</sup>`);   // _{小さい下の字} ^{小さい上の字}
// 用語: もとの語に、薬・薬のことば・足した語を合わせる。DG=薬の説明、AL=なかまの薬の名前 → のっている語
const kana = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)), DG = {}, AL = new Map([['CYP3A4', 'CYP'], ['CYP2D6', 'CYP'], ['CYP2C9', 'CYP'], ['CYP2C19', 'CYP'], ['CYP1A2', 'CYP'], ['ジェネリック医薬品', '後発医薬品'], ['部分刺激薬', '部分作動薬'], ['治療薬物モニタリング', 'TDM']]);
for (const [w, y, d, e, f] of [...MORE, ...TERMS]) { WORDS.push([w, y || kana(w), d, e]); if (w !== f) WFIG[w] = f; } for (const w of TERMS) KIND[w[0]] = 'w';
for (const [w, y, g, d, at, use, care, ex, f] of DRUGS) { WORDS.push([w, y || kana(w), d]); KIND[w] = 'd'; DG[w] = { g, at, use, care, ex }; if (w !== f) WFIG[w] = f; } for (const w in PLUS) { const [g, at, use, care, ex] = PLUS[w]; DG[w] = { g, at, use, care, ex }; }
for (const w in DG) for (const a of (DG[w].ex || '').split('・')) if (a) AL.set(a, w);
const O = Object.fromEntries(ORGANS.map(o => [o.id, o])), W = new Map(WORDS.map(w => [w[0], w])), kindW = w => KIND[w[0]] || 'i';
const rich = s => esc(s).replace(/\{([^}|]+)(?:\|([^}]+))?\}/g, (_, a, b) => `<button class="w" data-w="${b || a}">${a}</button>`);
const plain = s => s.replace(/\{([^}|]+)(?:\|[^}]+)?\}/g, '$1');
// 臓器ごとの3つの分け方。解剖学・生理学の問題の名前は「heart.a」「heart.f」
const SEC = { a: ['解剖学', 'つくり'], f: ['生理学', 'はたらき'], p: ['病理学', '病気のなぜ'] }, BT = Object.fromEntries(ORGANS.flatMap(o => ['a', 'f'].map(k => [`${o.id}.${k}`, { t: `${o.name}の${SEC[k][0]}`, qs: BASIC[o.id][k].qs }]))), G = t => TOPICS[t] || BT[t];
// 筋肉（m.名前）・骨（b.名前）・血管（v.名前）・神経（n.名前）・皮膚（s.名前）。問題の名前も、同じ形にする
const KINDS = { ...MOVE, v: LAYERS.v, ...NERVES, s: LAYERS.s }, KL = { m: 'muscle', b: 'bone', v: 'vessel', n: 'nerve', s: 'skin' }, IT = Object.fromEntries(Object.entries(KINDS).flatMap(([k, [, l]]) => l.map(o => [`${k}.${o.id}`, o]))), TAG = { a: '解剖学', f: '生理学', p: '病理学', n: '看護', j: '' }; for (const k in IT) BT[k] = { t: IT[k].n, qs: IT[k].qs };
const parts = (o, k) => k === 'p' ? o.topics : [`${o.id}.${k}`], every = o => ['a', 'f', 'p'].flatMap(k => parts(o, k));
const topicOrgan = { ...Object.fromEntries(ORGANS.flatMap(o => every(o).map(t => [t, o.id]))), ...Object.fromEntries(Object.keys(IT).map(k => [k, k])) }, pageOf = t => t[1] === '.' && t[0] === 'w' ? '#w-' + t.slice(2) : TOPICS[t] ? '#t-' + t : (IT[t] ? '#' : '#o-') + t.replace('.', '-');
const hrefOf = k => IT[k] ? pageOf(k) : '#o-' + k;
const GRP = { w: ['「なぜ」', ''], ...SEC, m: ['筋肉', '19の筋肉'], b: ['骨格', '17の骨'], v: ['血管の名前', '20の血管'], n: ['神経の名前', '18の神経'], s: ['皮膚', '16の場所'] }, inG = k => k === 'w' ? WK() : KINDS[k] ? Object.keys(IT).filter(t => t[0] === k) : ORGANS.flatMap(o => parts(o, k));
const wide = matchMedia('(min-width:900px)');

/* ---------- 記録（この端末の中だけに保存） ---------- */
const KEY = 'karada-naze-1', dstr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const later = n => { const d = new Date(); d.setDate(d.getDate() + n); return dstr(d); };
let S = { a: {}, read: {}, days: {}, size: 1, remind: false }; const per = () => S.per || 10;   // per 1回に解く数
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
// 目指す職種。選ぶと、試験の問題（EX 練習問題、PAST 過去問）と、説明の「〜につなげる」（JC）が入れかわる
let J = JOBS.ns, JI = 'ns', JB = {}, QX = {}, ALL = [], JC = null, EX = EXAM, PAST = [], PFIELDS = {}, PKIND = {}, PSETS = {}, PCASE = {}, PYS = []; const XM = new Map(EXAM.map(q => [q.id, q])), JOBQ = {}, BYQ = {};
async function useJob(id) {
  const [d, b] = await Promise.all([JOBQ[id] || JOBS[id].load(), BYQ[id] || import(`./by-${id}.js?v=390f267e`).then(m => m.BY)]); JOBQ[id] = d; BYQ[id] = JB = b; J = JOBS[id]; JI = id; JC = d.CARE ? d : null; EX = d.QS ? d.QS.map(jq) : EXAM; PAST = [...d.PAST || []].sort((p, q) => q.past - p.past || (p.no[0] === q.no[0] ? p.no.slice(1) - q.no.slice(1) : p.no < q.no ? -1 : 1));
  PFIELDS = d.PFIELDS || {}; PKIND = d.PKIND || {}; PSETS = d.PSETS || {}; PCASE = d.PCASE || {}; PYS = Object.keys(PSETS).map(Number).sort((p, q) => q - p); for (const q of [...EX, ...PAST]) XM.set(q.id, q);
  for (const k of WK()) { delete BT[k]; delete topicOrgan[k]; } for (const w of JB.W) { BT['w.' + w.id] = { t: w.t, qs: w.qs }; topicOrgan['w.' + w.id] = w.og; } GRP.w = ['仕事の「なぜ」', `${JB.W.length}テーマ`]; QX = {}; ALL = qsOf([...Object.keys(TOPICS), ...Object.keys(BT)]);
  TAG.j = J.tag; if (!PAST.length) S.xt = 'x'; $('#jobb').textContent = J.s || J.n; $('#jobb').title = J.n; days(); badge(); $('#tabs [data-t=exam]').href = '#' + (S.xt || 'p');
}
// その職種で出す確認問題の番号。0・1… 共通、g0… 看護の問題のかわり、ph0… その職種の問題
const WK = () => Object.keys(BT).filter(k => k[1] === '.' && k[0] === 'w'), QI = t => QX[t] ||= (() => { const no = J.g === 'n' ? [] : [...KEEP[JI]?.split(' ').includes(t) ? [] : NQ[t] || [], ...J.g === 'd' ? [] : NQ2[t] || []], cut = no.length === G(t).qs.length; return [...G(t).qs.map((_, i) => i).filter(i => !no.includes(i)), ...(cut && GQ[t] || []).map((_, i) => 'g' + i), ...(JB.Q[t] || []).map((_, i) => JI + i)]; })();
const pgrid = () => PL[JI] ? `<h3>部位でえらぶ</h3><div class="orgs">${ORGANS.filter(o => PL[JI][o.id]).map(o => { const l = PL[JI][o.id], n = l.filter(i => S.a['x-' + i]?.ok).length; return `<a href="#kq-${o.id}"><b>${o.name}</b><span>${n}/${l.length}</span></a>`; }).join('')}</div>` : '';   // 部位ごとの過去問（医師は練習問題）
const kqn = l => { const p = l.filter(i => XM.get(i)?.past).length; return p === l.length ? '過去問' : p ? '国試の問題' : '練習問題'; };   // 過去問と練習問題がまざる時は「国試の問題」
const kq = (k, n) => { const l = PL[JI]?.[k]; if (!l) return ''; return `<a class="btn two kq" href="#kq-${k}">${n}の${kqn(l)}（${J.s || J.n}・${l.length}問）</a>`; };   // その部位の過去問
const careL = l => `<ul class="care">${l.map(c => `<li><b>${rich(c[0])}</b><p><em>なぜ？</em>${rich(c[1])}</p></li>`).join('')}</ul>`;
const jq = q => ({ ...q, job: 1 }), FN = f => f === 'care' ? J.care : FIELDS[f], careOf = t => JC ? JC.CARE[t] : { c: TOPICS[t].care, p: TOPICS[t].points }, altOf = k => ALT[J.g]?.[k], subOf = (k, o) => J.g !== 'n' && SUB[k] || o.sub, stepsOf = (k, o) => JC ? [...(altOf(k)?.st(o) || o.st).filter(s => s[0] !== 'n'), ['j', ...JC.SIDE[k]]] : o.st;
const py = () => PSETS[S.py] ? S.py : PYS[0], PY = () => PAST.filter(q => q.past === py()), ids = l => l.map(q => ['x', q.id]), XALL = () => ids([...EX, ...PAST]);   // PY: いま選んでいる回の問題。記録の名前は x-<番号>
const getQ = (t, i) => t === 'x' ? XM.get(i) : typeof i === 'string' ? i[0] === 'g' ? GQ[t][i.slice(1)] : BYQ[i.slice(0, 2)].Q[t][i.slice(2)] : G(t).qs[i], nameC = (q, c) => q.tap ? O[c[0]].name : c[0], half = h => J.nn ? J.nn[h === 'A' ? 0 : 1] : h === 'A' ? '午前' : '午後', ampm = no => (J.nn ? '問' : half(no[0])) + no.slice(1), from1 = (t, i) => { if (t !== 'x') return G(t).t; const q = XM.get(i); return q.past ? `過去問：第${q.past}回 ${ampm(q.no)}` : '練習問題：' + FN(q.f); };
// 1問の答え合わせ。p は選んだ場所（2つ選ぶ問題は配列、数字の問題は文字）
const mine = x => [].concat(x.p).map(i => x.o[i]), good = x => { const d = getQ(x.t, x.i), n = d.na || 1; if (d.num) return x.p === d.num; const m = mine(x); return d.either ? m[0] < n : m.length === n && m.every(c => c < (d.of || n)); };
const shw = (d, p) => d.dot && p ? p.length > d.dot ? p.slice(0, d.dot) + '.' + p.slice(d.dot) : p : p;   // 小数で答える問題（234 → 23.4）
const keys = d => d.num ? [0] : [...Array(d.of || d.na || 1).keys()], qSeg = d => d.q.split('|'), isT = s => s !== '{f}' && s !== '[表]', qEnd = d => d.ph ? qSeg(d).filter(s => /選べ/.test(s)).pop() || qSeg(d)[0] : d.num ? qSeg(d).find(s => /求めよ|求めなさい/.test(s)) || qSeg(d)[0] : qSeg(d).filter(s => isT(s) && !/^ただし/.test(s)).pop(), keyT = d => keys(d).map(k => nameC(d, d.c[k])).join(d.either ? ' または ' : '／') + (d.of ? `（このうち${d.na}つ）` : '');   // 正解の一覧と、一覧で見せる短い問題文
const ordOf = (t, i) => { const q = getQ(t, i); return q.ord ? [...q.ord] : q.c.map((_, k) => k).sort(() => Math.random() - .5); };   // 過去問は、本番と同じ選択肢の順番
const qid = (t, i) => t + '-' + i, qsOf = ts => ts.flatMap(t => QI(t).map(i => [t, i]));
const GAP = [1, 3, 7, 14, 30];                       // 次に出すまでの日数。正解するたびに長くなる
const readIt = k => { S.read[k] = 1; readOne(S, dstr(), k); save(); };      // 解説を最後まで読んだ印
const seen = (el, fn) => { if (!el || !window.IntersectionObserver) return; let t = 0; const io = new IntersectionObserver(es => { clearTimeout(t); if (es[es.length - 1].isIntersecting) t = setTimeout(() => { io.disconnect(); if (el.isConnected) fn(); }, 3000); }, { root: body, threshold: .6 }); io.observe(el); };      // 最後の段が3秒見えていたら、読んだことにする
function answer(t, i, ok) {
  const k = qid(t, i), r = S.a[k] || { n: 0, c: 0, b: 0 }; r.n++; r.ok = ok; if (ok) r.c++; r.b = ok ? Math.min(4, r.b + 1) : 0; r.due = later(GAP[r.b]); S.a[k] = r;
  const d = dstr(); S.days[d] = (S.days[d] || 0) + 1; solved(S, d, ok); save(); badge(); S.quiet || native?.haptic(ok); if (ok) pop();
}
const due = () => { const d = dstr(); return [...ALL, ...XALL()].filter(([t, i]) => S.a[qid(t, i)]?.due <= d); };
const doneX = (f, L = EX) => { const l = L.filter(f); return [l.filter(q => S.a['x-' + q.id]?.ok).length, l.length]; };
const done = ts => { const q = qsOf(ts).map(([t, i]) => S.a[qid(t, i)]?.ok); return [q.filter(Boolean).length, q.length]; };
const dots = t => `<span class="dots" role="img" aria-label="正解ずみ ${done([t])[0]}問">${QI(t).map(i => { const r = S.a[qid(t, i)]; return `<i class="${r ? r.ok ? 'o' : 'x' : ''}"></i>`; }).join('')}</span>`;
function badge() { const n = due().length; $('#due').textContent = n || ''; }

/* ---------- 3Dの人体 ---------- */
let B = null, native = null, spots = null;
// 着せかえ（dress.js）。入れていない版では DR が空のままで、入り口も出ない
let DR = null, dctx = null, BD = null, BS = null;            // BD 掲示板の画面、BS その置き場所。どちらかがないときは、入り口も出ない
const boardOK = () => !!BD && !!(native ? native.board : BS);
const shop = () => native ? native.shop : null, dressOK = () => !!DR && (!native || !!native.shop), worn = () => dressOK() && (!shop() || shop().own) ? S.dr || {} : {}, bust = () => mode === 'job' || mode === 'dress';
// 記録カードにのせる数字
const cardData = () => { const r = Object.values(S.a), n = r.reduce((s, x) => s + x.n, 0), t = new Date(); const k = streak(S); return { date: `${t.getFullYear()}年${t.getMonth() + 1}月${t.getDate()}日（${'日月火水木金土'[t.getDay()]}）`, file: dstr(t).replace(/\D/g, ''), job: `${J.n}をめざして勉強中`, today: S.days[dstr(t)] || 0, total: n, streak: k, left: S.nocd ? 0 : exam(), bg: DR ? DR.bgOf(worn().bg, worn().oshi) : ['#e9f7f2', '#a9dccf'], oshi: worn().oshi || '' }; };
// 掲示板にわたす物。ほかの人のカードは、そのときだけ体を着せかえて写し、すぐ元にもどす
const boardCtx = () => ({ S, save, screen, body, store: native ? native.board : BS, jobs: JOBS, job: S.job || 'ns', get B() { return B; }, ready: B ? null : bodyReady, designs: DR ? DR.CARDS : [], own: !shop() || shop().own, data: cardData, worn, bgOf: (b, o) => DR ? DR.bgOf(b, o) : ['#e9f7f2', '#a9dccf'], shot: (o, look, oshi, scale) => B.shot({ ...o, scale, dress: DR?.look(look, oshi, B.P) || {}, after: () => { const t = worn(); DR?.look(t.body, t.oshi, B.P); } }) });
const dressRow = '<div class="set"><span>着せかえ<small>金の体や、花まるの演出で楽しめます</small></span><a class="txt go" href="#dress">開く</a></div>', wear = (t = worn()) => { if (!DR) return; DR.bg(t.bg, t.oshi); if (B) { const o = DR.look(t.body, t.oshi, B.P); if (o || !B.plain) B.dress(o ? o.f : null, o?.ex); B.plain = !o; B.dressed(!!o && !focused && (mode === 'home' || mode === 'dress' || mode === 'full' && !/^#(q|xq|pq|kq)/.test(location.hash))); } };
const L = $('#labels'), SV = $('#lines');
// 人体の表示（内臓・筋肉・骨・血管・神経・皮膚）に合わせて、名前を入れかえる
let lay = 'organ', backNow = false, NOW = []; const LAYER = { organ: ['内臓', '部位を選ぶと、説明が開きます'], muscle: ['筋肉', '筋肉を選ぶと、説明が開きます'], bone: ['骨', '骨を選ぶと、説明が開きます'], vessel: ['血管', '血管を選ぶと、説明が開きます'], nerve: ['神経', '神経を選ぶと、説明が開きます'], skin: ['皮膚', '場所を選ぶと、説明が開きます'] };
const LIST = { organ: ORGANS.map(o => ({ key: o.id, name: o.name, side: o.side, qs: every(o), sub: o.topics.map(t => TOPICS[t].t).join('、') })), ...Object.fromEntries(Object.entries(KL).map(([k, l]) => [l, Object.entries(IT).filter(([t]) => t[0] === k).map(([key, o]) => ({ key, name: o.l || o.n, full: o.n, side: o.s, back: !!o.back, qs: [key], get sub() { return subOf(key, o); } }))])) };
// 内臓の画面に、血管と神経を重ねる・はずす。S.nov 血管なし、S.non 神経なし
let no3d = false, nervesOn = null; const OVB = $('#ov'), over = () => { B?.over({ v: !S.nov || mode === 'tap', n: !S.non }); if (B && !S.non) nervesOn ||= import('./fig.js?v=390f267e').then(f => f.pack('nrv')).then(G => B.nerves(G)).catch(e => { console.error(e); nervesOn = null; }); };   // 神経の形は、体が出てから読みこむ
OVB.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.v; S[k] = S[k] ? 0 : 1; save(); over(); names(); };
function names() { OVB.hidden = lay !== 'organ' || no3d; OVB.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', !S[b.dataset.v])); NOW = LIST[lay].filter(o => lay === 'organ' ? !(o.key === 'vessel' && S.nov && !no3d) : o.back === backNow); L.dataset.l = lay; L.innerHTML = NOW.map(o => `<button class="${o.side}" data-o="${o.key}"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.500"/><circle cx="10" cy="10" r="7.500" pathLength="100"/></svg>${o.name}</button>`).join(''); SV.innerHTML = NOW.map(() => '<g><path/><circle r="3.500"/></g>').join(''); spots = null; rings(); if (B) { if (mode === 'home') place(); } else if (L.classList.contains('plain')) plainLabels(); }
const each = {}, getEach = p => each[p] ||= figs().then(f => Promise.all((p === 'nrv' ? ['nrv', 'sen'] : [p]).map(f.pack)).then(l => l[0])).then(G => bodyReady.then(() => { B?.each(Object.fromEntries(Object.entries(IT).filter(([k]) => packOf[k[0]] === p)), G); if (focused && IT[focused]) view(focused); })).catch(e => { console.error(e); delete each[p]; }), packOf = { m: 'move', b: 'move', v: 'lay', n: 'nrv', s: 'lay' };
function setLayer(l) { const ch = l !== lay; lay = l; B?.layer(l); document.querySelectorAll('#tools [data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l)); $('#hint').textContent = LAYER[l][1]; if (l !== 'organ') getEach(packOf[l[0]]); if (ch) names(); }
function rings() { NOW.forEach((o, i) => { const [a, n] = done(o.qs), c = L.children[i].querySelectorAll('circle')[1]; c.style.strokeDasharray = `${a / n * 100} 100`; c.style.display = a ? '' : 'none'; L.children[i].setAttribute('aria-label', `${o.full || o.name} ${n}問中${a}問 正解ずみ`); }); }
function place() {                                   // ラベルを左右に並べる
  if (!B) return; const w = $('#stage').clientWidth, h = $('#stage').clientHeight, big = wide.matches, low = $('#tools').offsetTop - 24, Y = B.goal(() => NOW.map(o => B.project(o.key)[1])); spots = [];
  for (const side of 'LR') {
    const row = $('#hrow'), mid = row.offsetTop + row.offsetHeight / 2, over = [['#look', 44], ['#exam', 36]].filter(([q]) => { const e = $(q); return e.offsetWidth && e.textContent && (e.offsetLeft + e.offsetWidth / 2 < row.offsetWidth / 2) === (side === 'L'); }).map(x => mid + x[1]), top = Math.max($('#top').offsetTop + $('#top').offsetHeight + 25, ...over);      // 上にあるボタンや日数の、すぐ下から並べる
    const os = NOW.map((o, i) => ({ i, y: Y[i], b: L.children[i] })).filter(x => NOW[x.i].side === side).sort((a, b) => a.y - b.y), bot = low - (side === 'L' && lay === 'organ' && h > 470 ? 104 : 0), g = Math.min(big ? 62 : 52, (bot - top) / (os.length - 1));
    os.forEach(x => x.t = x.y);
    for (let n = 0; n < 400; n++) { for (let k = 1; k < os.length; k++) { const d = g - (os[k].t - os[k - 1].t); if (d > 0) { os[k].t += d / 2; os[k - 1].t -= d / 2; } } for (const x of os) x.t = Math.min(bot, Math.max(top, x.t)); }
    const c = Math.max(big ? 22 : 8, big ? w / 2 - 330 : 0);
    if (side === 'L') OVB.style.left = c + (h > 470 ? 0 : 122) + 'px';   // 横向きのスマホでは、名前の右どなりに置く
    for (const x of os) { x.b.style.top = x.t - 22 + 'px'; x.b.style[side === 'L' ? 'left' : 'right'] = c + 'px'; spots[x.i] = { y: x.t, x: side === 'L' ? c + x.b.offsetWidth : w - c - x.b.offsetWidth, s: side === 'L' ? 1 : -1 }; }
  }
  lines();
}
function lines() { if (!spots || !app.classList.contains('home')) return; NOW.forEach((o, i) => { const p = B.project(o.key), s = spots[i], g = SV.children[i]; g.firstChild.setAttribute('d', `M${s.x} ${s.y}H${(s.x + s.s * Math.max(0, Math.min(9, (p[0] - s.x) * s.s / 2))).toFixed(1)}L${p[0].toFixed(1)} ${p[1].toFixed(1)}`); g.lastChild.setAttribute('cx', p[0].toFixed(1)); g.lastChild.setAttribute('cy', p[1].toFixed(1)); }); }
let focused = null;
function view(id) {                                  // 3Dをどこに、どの大きさで見せるか
  focused = id; if (!B) return; const w = $('#stage').clientWidth, h = $('#stage').clientHeight, big = wide.matches;
  if (!id || !B.has(id)) { const t = $('#top').offsetTop + (big ? w < 600 ? 92 : 54 : $('#exam').offsetWidth ? 74 : 66), b = $('#tools'); B.focus(null, { x: w * (big ? .2 : .13), y: t, w: w * (big ? .6 : .74), h: b.offsetTop - (big ? 14 : 12) - t }, backNow && lay !== 'organ'); }
  else { const t = big ? h : parseFloat(app.style.getPropertyValue('--px')) || h * .42; B.focus(id, big ? { x: 0, y: 30, w, h: h - 60 } : { x: 10, y: 34, w: w - 20, h: t - 44 }); }
}
const fit = () => { if (!B) return; layoutSheet(); B.size($('#stage').clientWidth, $('#stage').clientHeight); if (mode !== 'tap' && !bust()) view(focused); if (!focused) { if (mode === 'tap') pinView(); else if (bust()) jobView(); B.snap(); place(); pinPlace(); } };

/* ---------- 画面 ---------- */
let mode = 'home', grown = false, quiz = null;
function layoutSheet() {
  const h = innerHeight, f = { home: 1, job: .17, dress: .44, organ: .42, topic: .38, tap: .6, full: 0 }[mode], e = body.lastElementChild;   // tap は、問題文がちょうど入る高さにする
  const y = mode === 'home' ? h : mode === 'tap' && e ? Math.max(h * .4, Math.min(h * .72, h - (e.offsetTop + e.offsetHeight + 14 + foot.offsetHeight + $('#tabs').offsetHeight))) : grown && mode !== 'full' ? Math.max(70, h * .1) : h * f;
  app.style.setProperty('--top', mode === 'home' ? '100%' : y + 'px'); app.style.setProperty('--px', y); const see = wide.matches || (mode !== 'full' && y > 110); STAGE.hidden = !see; B?.run(!dlg.open && see && !app.classList.contains('figon'));
  if (mode === 'tap') pinView(); if (bust()) jobView();
}
function screen(m, title, tab, html, act = '') {
  if (m !== 'tap') { PIN.replaceChildren(); pins = null; } if (page) { page = null; figs().then(f => { if (!page && !dlg.open) f.hide(); }); } STAGE.replaceChildren();
  body.onscroll = null; mode = m; B?.layer(m === 'tap' || m === 'dress' ? 'organ' : lay); over(); if (m === 'dress') focused = null; else { dctx = null; if (m === 'home' || m === 'full') focused = null; wear(); } app.className = [m === 'home' ? 'home' : '', m === 'full' ? 'full' : '', m === 'tap' ? 'tap' : '', m === 'job' ? 'pick' : '', m === 'dress' ? 'drs' : '', tab !== 'home' && !/^#w(-|$)/.test(location.hash) ? 'tab' : '', grown ? 'big' : ''].join(' ');
  ttl.textContent = title; body.innerHTML = html; foot.innerHTML = act; body.scrollTop = 0; layoutSheet();
  document.querySelectorAll('#tabs a').forEach(a => a.dataset.t === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
const jobView = () => { if (!B || wide.matches) return; const w = $('#stage').clientWidth, t = parseFloat(app.style.getPropertyValue('--px')); B.focus(null, { x: w * .1, y: 26, w: w * .8, h: t * 2.1 }); };   // 職種を選ぶ画面では、上半身を見せる
const V = {
  job() {                                            // 最初の画面。目指す職種を選ぶ
    grown = false; focused = null; const first = !S.job;
    screen('job', first ? 'からだのなぜ' : '職種をかえる', 'home', `<h2 class="big1">目指す職種を選んでください</h2><p class="lead">選んだ職種に合わせて、説明と試験の問題が変わります。${first ? 'あとから、いつでも変えられます。' : '学習の記録は、消えません。'}</p>
      ${Object.entries(GROUPS).map(([g, t]) => { const L = Object.entries(JOBS).filter(([, j]) => j.g === g); return `<h3 class="jg">${t}</h3><div class="jobs n${L.length}">${L.map(([k, j]) => `<button data-j="${k}" ${k === S.job ? 'aria-current="true"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${j.ic}</svg><b>${j.n}</b><span>${j.one}</span><small>${j.qn.split('・').map((t, i, l) => `<u class="nb">${t}${i < l.length - 1 ? '・' : ''}</u>`).join('')}</small></button>`).join('')}</div>`; }).join('')}`);
    if (!B) $('#hint').textContent = LAYER[lay][1]; else if (wide.matches) view(null);
    body.onclick = async e => { const b = e.target.closest('[data-j]'); if (!b || body.dataset.busy) return; body.dataset.busy = 1; b.setAttribute('aria-current', 'true'); const id = b.dataset.j; try { if (id !== S.job) { await useJob(id); quiz = null; S.job = id; setLayer(JB.lay); backNow = false; S.pk = undefined; if (PAST.length) S.xt = 'p'; $('#tabs [data-t=exam]').href = '#' + (S.xt || 'p'); save(); } } catch (x) { console.error(x); } delete body.dataset.busy; if (location.hash && location.hash !== '#job') route(); else if (location.hash) location.hash = ''; else route(); };
  },
  home() {
    grown = false; const n = due().length, nk = [...new Set([...(lay === JB.lay ? JB.first.map(f => f[0]) : []), ...(lay === 'organ' ? Object.keys(TOPICS) : LIST[lay].map(o => o.key))])].find(t => !S.read[t]), next = nk && [pageOf(nk), G(nk).t];
    screen('home', '', 'home', `<h2 class="big1">${{ organ: 'どこが気になる？', muscle: 'どの筋肉を見る？', bone: 'どの骨を見る？', vessel: 'どの血管を見る？', nerve: 'どの神経を見る？', skin: '皮膚の、どこを見る？' }[lay]}</h2><p class="lead">${{ organ: '部位を選ぶと、解剖学（つくり）・生理学（はたらき）・病理学（病気のなぜ）の順に学べます。', muscle: 'どこにあって、縮むとどう動くか。力が入らないと何が起こるかまで学べます。', bone: '部分の名前と、はたらき。折れたときに何が起こるかまで学べます。', vessel: 'どこを通って、どこへ行くか。つまると何が起こるかまで学べます。', nerve: 'どこを通って、何を動かし、どこを感じるか。傷つくと何が起こるかまで学べます。', skin: '見て、さわって、何が分かるか。病気と、皮膚の守り方まで学べます。' }[lay]}最後の1段は、${J.n}の仕事とのつながりです。</p>
      <div style="margin:18px 0 24px">${n ? `<a class="btn" href="#q-review">きょうの復習 ${n}問</a>` : next ? `<a class="btn" href="${next[0]}">${esc(next[1])}を学ぶ</a>` : `<a class="btn" href="#q-all">${per()}問まとめて解く</a>`}</div>
      <div class="list ${lay === 'organ' ? '' : 'two'}">${LIST[lay].map(o => { const [a, m] = done(o.qs); return `<a href="${hrefOf(o.key)}"><b>${o.full || o.name}</b><span>${o.sub}</span><em>${a}/${m}</em></a>`; }).join('')}</div>`);
    rings(); view(null); if (B) { if (!spots) place(); setTimeout(lines, 0); }
  },
  organ(id, sec) {                                   // 臓器の画面。a 解剖学、f 生理学、p 病理学
    const o = O[id]; S.sec = { ...S.sec }; const k = SEC[sec] ? sec : S.sec[id] || 'a'; S.sec[id] = k; save();
    const seg = `<div class="kseg oseg">${Object.entries(SEC).map(([e, [t, u]]) => { const [a, n] = done(parts(o, e)); return `<a href="#o-${id}-${e}" ${e === k ? 'aria-current="page"' : ''}><b>${t}</b><span>${u}</span><i class="mini" role="img" aria-label="${n}問中${a}問 正解ずみ"><i style="width:${a / n * 100}%"></i></i></a>`; }).join('')}</div>`;
    if (k === 'p') {
      const card = t => { const T = TOPICS[t]; return `<div class="topic dz"><h2>${esc(T.t)}</h2><p class="qsub">${esc(T.q)}</p><div class="df">${defOf(t)}</div><div class="row"><a class="btn" href="#t-${t}">なぜをたどる</a><a class="btn two" href="#q-${t}">問題 ${QI(t).length}問</a></div><p class="st">正解ずみ${dots(t)}</p></div>`; };
      const toc = o.topics.length > 2 ? `<nav class="toc" aria-label="病気の一覧">${o.topics.map((t, i) => `<button data-i="${i}">${esc(TOPICS[t].t)}</button>`).join('')}</nav>` : '';
      screen('organ', o.name, 'home', `${seg}${toc}${o.topics.map(card).join('')}${o.also ? `<h3>${o.name}に関係するテーマ</h3>${o.also.map(card).join('')}` : ''}<a class="btn two" style="margin-top:10px" href="#qo-${id}">${o.name}の問題をまとめて解く（${done(every(o))[1]}問）</a>${kq(id, o.name)}`);
      const cards = body.querySelectorAll('.dz'); body.querySelectorAll('.toc button').forEach(e => e.onclick = () => { const c = cards[+e.dataset.i]; c.scrollIntoView({ block: 'start', behavior: S.calm || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); c.tabIndex = -1; c.focus({ preventScroll: true }); });
      view(id); return;
    }
    const D = BASIC[id][k], me = `${id}.${k}`, jo = JB.O[me], sts = jo ? [...D.s, jo] : D.s, nx = { a: ['f', '次は、生理学', '「はたらき」を見る'], f: ['p', '次は、病理学', '「こわれると、どうなる？」を見る'] }[k];
    screen('organ', o.name, 'home', `${seg}<section class="xp os"><ol>${sts.map((s, i) => `<li class="step" role="button" tabindex="0" data-s="${i}"><i>${i + 1}</i><div>${s === jo ? `<small class="tg j">${J.tag}</small>` : ''}<b>${rich(s[1])}</b><p>${rich(s[2])}</p></div></li>`).join('')}</ol>${chart(D.g)}</section>
      <div class="chk"><p>${o.name}の${SEC[k][0]}${dots(me)}</p><a class="btn" href="#q-${me}">確認問題 ${QI(me).length}問</a>${kq(id, o.name)}</div><a class="nxt" href="#o-${id}-${nx[0]}"><small>${nx[1]}</small><b>${nx[2]}</b></a>`);
    steps(sts.map(s => [id, s[0]]), () => readIt(me));
  },
  item(k, id) {                                      // 筋肉・骨・血管・神経・皮膚の画面
    const key = `${k}.${id}`, o = IT[key], [kn, all] = KINDS[k], at = all.indexOf(o), nx = all[(at + 1) % all.length], sts = stepsOf(key, o); setLayer(KL[k]); if (backNow !== !!o.back) { backNow = !!o.back; names(); }
    screen('organ', kn, 'home', `<h2 class="big1">${o.n}</h2><p class="yomi">${esc(o.y)}</p><p class="qsub">${esc(subOf(key, o))}</p>${o.area?.length ? '<p class="lgd"><i></i>むらさき＝傷つくと、しびれる所</p>' : ''}
      <section class="xp os"><ol>${sts.map((s, i) => `<li class="step" role="button" tabindex="0" data-s="${i}"><i>${i + 1}</i><div><small class="tg ${s[0]}">${TAG[s[0]]}</small><b>${rich(s[2])}</b><p>${rich(s[3])}</p></div></li>`).join('')}</ol>${chart(['tbl', 'まとめ', [[{ b: '部分', m: 'つく所・神経', v: '項目', n: '項目', s: '項目' }[k], o.n], ...(altOf(key)?.g || o.g)]])}</section>
      <div class="chk"><p>${o.n}${dots(key)}</p><a class="btn" href="#q-${key}">確認問題 ${QI(key).length}問</a>${kq(key, o.n)}</div><a class="nxt" href="#${k}-${nx.id}"><small>次の${kn}</small><b>${nx.n}</b></a>`);
    steps(sts.map(s => [key, s[1] || null]), () => readIt(key));
  },
  why() {                                            // その職種の「なぜ」の一覧と、おすすめの順番
    const nm = t => G(t).t, W = JB.W;
    screen('full', '仕事の「なぜ」', 'exam', `<h2 class="big1">仕事の「なぜ」</h2><p class="lead">${esc(JB.lead)}</p>
      <div class="ws">${W.map(w => { const [a, m] = done(['w.' + w.id]); return `<a href="#w-${w.id}"><small>${esc(w.t)}</small><b>${cl(w.q)}</b><em>${a}/${m}</em></a>`; }).join('')}</div>
      <h3>からだは、ここから</h3><p class="note">${J.n}を目指す人が、先に見ておくとつながりやすい順です。</p><ol class="fst">${JB.first.map(([t, s], i) => `<li><a href="${pageOf(t)}"><i>${S.read[t] ? '○' : i + 1}</i><b>${esc(nm(t))}</b><span>${esc(s)}</span></a></li>`).join('')}</ol>`);
    calm();
  },
  theme(id) {                                        // その職種の「なぜ」。病気のテーマと同じように、1つずつたどる
    const w = JB.W.find(w => w.id === id), key = 'w.' + id, n = w.ch.length, at = JB.W.indexOf(w), nx = JB.W[(at + 1) % JB.W.length]; let k = S.read[key] ? n : 1;
    const step = (c, i) => `<li>${i ? '<div class="why">なぜ？</div>' : ''}<div class="step" role="button" tabindex="0" data-s="${i}"><b>${rich(c[1])}</b><p>${rich(c[2])}</p></div></li>`;
    const rest = () => `<div class="ans"><small>${esc(w.q)}</small><b>${esc(w.a)}</b></div><h3>試験で問われるところ</h3><ul class="pts">${w.p.map(p => `<li>${rich(p)}</li>`).join('')}</ul><a class="nxt" href="#w-${nx.id}"><small>次の「なぜ」</small><b>${cl(nx.q)}</b></a>`;
    const more = () => `<button class="ask">なぜ？</button><button class="txt" data-all>ぜんぶ見る</button>`;
    screen('topic', '仕事の「なぜ」', 'exam', `<h2 class="big1">${cl(w.q)}</h2><p class="qsub">${esc(w.t)}</p><section id="why"><ol class="chain">${w.ch.slice(0, k).map(step).join('')}</ol><div id="more">${k < n ? more() : rest()}</div></section>`, `<a class="btn" href="#q-${key}">問題を解く（${QI(key).length}問）</a>`);
    foot.hidden = k < n; const on = steps(w.ch.map(c => [w.og, c[0]]));
    const open = to => { const ol = body.querySelector('.chain'); while (k < to) ol.insertAdjacentHTML('beforeend', step(w.ch[k], k++)); if (k >= n) { $('#more').innerHTML = rest(); foot.hidden = false; readIt(key); } on(k - 1); scrollTo_(ol.lastElementChild); }, tap = body.onclick;
    if (k >= n) seen(body.querySelector('.chain').lastElementChild, () => readIt(key));      // 前に読んだ解説を、もう一度読んだとき
    body.onclick = e => { if (e.target.closest('.ask')) open(k + 1); else if (e.target.closest('[data-all]')) { open(n); on(0); body.scrollTo({ top: 0 }); } else tap(e); };
  },
  topic(id) {
    const T = TOPICS[id], n = T.chain.length, og = topicOrgan[id]; let k = S.read[id] ? n : 1;
    const step = (c, i) => `<li>${i ? '<div class="why">なぜ？</div>' : ''}<div class="step" role="button" tabindex="0" data-s="${i + 1}"><b>${rich(c[1])}</b><p>${rich(c[2])}</p></div></li>`, A = ABOUT[id];   // 0番は「簡単な説明」、1番から「なぜ」
    const me = careOf(id);
    const rest = () => `<div class="ans"><small>${esc(T.q)}</small><b>${esc(T.a)}</b></div>${id === 'edema' ? pics : ''}
      <h3>つくりと、はたらきから見ると</h3>${linkOf(id)}<div class="row lkb"><a class="btn two" href="#o-${og}-a">${O[og].name}の解剖学</a><a class="btn two" href="#o-${og}-f">${O[og].name}の生理学</a></div>
      <h3>${J.h}</h3>${careL(me.c)}<h3>試験で問われるところ</h3><ul class="pts">${me.p.map(p => `<li>${rich(p)}</li>`).join('')}</ul>
      ${kq(id, T.t)}<details class="case team" data-t="${id}"><summary>ほかの職種は、どう見る？</summary><div></div></details>`;
    const more = () => `<button class="ask">なぜ？</button><button class="txt" data-all>ぜんぶ見る</button>`;
    screen('topic', `${O[og].name}の病理学`, 'home', `<h2 class="big1">${esc(T.t)}</h2>${A.y ? `<p class="yomi">${esc(A.y)}</p>` : ''}<p class="qsub">${esc(T.q)}</p>
      <div class="step abt" role="button" tabindex="0" data-s="0"><h3>${A.k || 'どんな病気？'}</h3>${defOf(id, 1)}<dl><dt>おもな症状</dt><dd>${rich(A.s)}</dd><dt>おもな原因</dt><dd>${rich(A.c)}</dd></dl></div>
      <section id="why"><h3>なぜをたどる</h3><p class="qsub">${esc(T.q)}</p><ol class="chain">${T.chain.slice(0, k).map(step).join('')}</ol><div id="more">${k < n ? more() : rest()}</div></section>`, `<a class="btn" href="#q-${id}">問題を解く（${QI(id).length}問）</a>`);
    foot.hidden = k < n; const on = steps([[og, A.f, 'なぜをたどる', '#why'], ...T.chain.map((c, i) => [c[0], TFIG[id][i]])]);
    const open = to => { const ol = body.querySelector('.chain'); while (k < to) ol.insertAdjacentHTML('beforeend', step(T.chain[k], k++)); if (k >= n) { $('#more').innerHTML = rest(); foot.hidden = false; readIt(id); } on(k); scrollTo_(ol.lastElementChild); }, tap = body.onclick;
    if (k >= n) seen(body.querySelector('.chain').lastElementChild, () => readIt(id));      // 前に読んだ解説を、もう一度読んだとき
    body.onclick = e => { if (e.target.closest('.ask')) open(k + 1); else if (e.target.closest('[data-all]')) { open(n); on(1); scrollTo_($('#why')); } else tap(e); };
    body.onscroll = () => { if (body.querySelector('.abt[data-on]') && $('#why').offsetTop - body.offsetTop - body.scrollTop < body.clientHeight * .3) on(1); };   // 説明を読み終えて下へ進んだら、図も「なぜ」に切り替える
  },
  quiz(name, title, list, from) {
    if (!quiz || quiz.name !== name || quiz.end) { quiz = { name, title, from, list: list.map(([t, i]) => ({ t, i, o: ordOf(t, i), p: null })), at: 0, tab: from ? /^#([xp](-|$)|w)/.test(from) ? 'exam' : 'home' : 'review' }; } else if (/^#[pxo](-|$)/.test(came)) quiz.from = from;
    ask();
  },
  kokushi() {
    const row = (h, b, t, f) => { const [n, m] = doneX(f); return `<a href="#xq-${h}"><b>${b}</b><span>${t}</span><em>${n}/${m}</em></a>`; }, miss = ids(EX).filter(([t, i]) => S.a[qid(t, i)]?.ok === false).length;
    screen('full', '国試', 'exam', `${sw('x')}<h2 class="big1">からだで解く練習問題</h2><p class="lead">${JC ? `${J.n}を目指す人のための、オリジナルの${EX.length}問。本番と同じ、5つの選択肢です。` : `過去問で問われたテーマをもとに作った、オリジナルの${EX.length}問。`}答えると、からだの中が動いて「なぜ」を見せます。</p>
      <div style="margin-top:18px"><a class="btn" href="#xq-mix">おまかせで${per()}問</a>${miss ? `<a class="btn two" href="#xq-miss">まちがいだけ解く（${miss}問）</a>` : ''}</div>
      <h3>仕事の「なぜ」</h3><p class="ktxt">${J.n}の仕事につながる、体のしくみです。</p><div class="list wide whys">${JB.W.map(w => { const [a, m] = done(['w.' + w.id]); return `<a href="#w-${w.id}"><b>${cl(w.q)}</b><em>${a}/${m}</em></a>`; }).join('')}<a href="#w"><b>からだを学ぶ、おすすめの順</b><em></em></a></div>${PAST.length ? '' : pgrid()}
      <h3>出題の形でえらぶ</h3><div class="list wide">${Object.entries(J.kd).map(([h, [k, t]]) => row(h, k, t, q => q.k === k)).join('')}${JC ? '' : row('tap', 'からだをタップ', '臓器を選んで答える', q => q.tap)}</div>
      ${JC ? '' : `<h3>状況設定</h3><div class="list wide">${Object.entries(CASES).map(([k, c]) => row(k, c[0], '', q => q.cs === k)).join('')}</div>`}
      <h3>分野でえらぶ</h3><div class="list wide">${Object.keys(FIELDS).filter(k => EX.some(q => q.f === k && !q.cs)).map(k => row(k, FN(k), '', q => q.f === k && !q.cs)).join('')}</div>
      <p class="note" style="margin-top:22px">${JC ? 'このアプリのために作った、オリジナルの問題です。本番の問題ではありません。' : '第113〜115回 看護師国家試験（厚生労働省が公表）のテーマをもとに作成しました。'}問題文・選択肢・解説は独自に書いたもので、国や試験の実施機関が作ったものではありません。${JC ? '' : '出典は「設定」のいちばん下にあります。'}</p>`);
    S.xt = 'x'; xtab(); calm();
  },
  past() {
    if (!PAST.length) { screen('full', '国試', 'exam', `${sw('p')}<h2 class="big1">${J.n}は、練習問題で学びます</h2><p class="lead">${EX.length}問の練習問題は、このアプリのオリジナルです。体の3Dと、すべての選択肢の理由がつきます。${J.ex}の過去問は、厚生労働省のページで読めます。</p><div style="margin-top:18px"><a class="btn" href="#x">練習問題を解く（${EX.length}問）</a><a class="btn two" href="${J.url}" target="_blank" rel="noopener">${J.last}などの過去問を読む</a></div>`); body.onclick = null; calm(); return; }
    const pk = PKIND[S.pk] ? S.pk : Object.keys(PKIND)[0], [kn, lo, hi] = PKIND[pk], isK = k => q => q.k === PKIND[k][0], st = q => S.a['x-' + q.id]?.ok, y = py(), set = PSETS[y], ALLY = PY(), L = ALLY.filter(isK(pk)), [n, m] = doneX(() => 1, L), miss = L.filter(q => st(q) === false).length, tried = L.some(q => st(q) !== undefined), by = new Map(L.map(q => [q.no, q])), N = pk === 'c' ? '3つの事例' : per() + '問';
    const cell = no => { const q = by.get(no), o = q && st(q), i = no.slice(1); return q ? `<a href="#pq-${no}" data-no class="${o ? 'o' : o === false ? 'x' : ''}" aria-label="${ampm(no)}${J.nn ? '' : '番'} ${o ? '正解ずみ' : o === false ? 'まちがい' : 'まだ'}">${i}</a>` : `<span aria-label="${ampm(no)}${J.nn ? '' : '番'}は、のせていない問題">${i}</span>`; };
    const grid = h => { const l = [...new Set([...[...Array(hi - lo + 1)].map((_, i) => lo + i), ...L.filter(q => q.no[0] === h).map(q => +q.no.slice(1))])].sort((p, q) => p - q).filter(n => { const q = ALLY.find(q => q.no === h + n); return q ? q.k === kn : !J.nn || set.out.includes(h + n); }); return J.nn && !l.length ? '' : `<h4>${half(h)}</h4><div class="nums">${l.map(n => cell(h + n)).join('')}</div>`; };
    const no = `<h3>番号でえらぶ</h3><p class="key"><i class="o"></i>正解ずみ<i class="x"></i>まちがい<i></i>まだ${set.out.some(e => +e.slice(1) >= lo && +e.slice(1) <= hi) ? '<i class="z"></i>のせていない' : ''}</p>${grid('A')}${grid('B')}`;
    const fl = `<h3>分野でえらぶ</h3><div class="list wide">${Object.entries(PFIELDS).map(([k, t]) => { const [a, b] = doneX(q => q.f === k, L); return b ? `<a href="#pq-f-${k}" data-no><b>${t}</b><span></span><em>${a}/${b}</em></a>` : ''; }).join('')}</div>`;
    const cs = h => `<h3>${half(h)}</h3><div class="list wide cases">${Object.values(PCASE).filter(c => c.y === y && c.no[0] === h).map(c => `<a href="#pq-${c.no}" data-no><b>${c.tt}</b><span>${c.a}〜${c.b}</span><i class="dots" role="img" aria-label="正解ずみ ${doneX(q => q.pc === c.id, L)[0]}問">${L.filter(q => q.pc === c.id).map(q => `<i class="${st(q) ? 'o' : st(q) === false ? 'x' : ''}"></i>`).join('')}</i></a>`).join('')}</div>`;
    screen('full', '国試', 'exam', `${sw('p')}<div class="yseg${PYS.length === 3 ? ' y3' : ''}" role="group" aria-label="過去問の回">${PYS.map(k => { const [a, b] = doneX(q => q.past === k, PAST); return `<a href="#p-${k}" data-no ${k === y ? 'aria-current="page"' : ''}><b>${PSETS[k].t}</b><span>${a}/${b}問</span></a>`; }).join('')}</div><h2 class="big1">${set.t}の過去問</h2><p class="lead">${set.d}の本番で出た問題を、そのまま${ALLY.length}問。答えると、3Dの図や表を使った解説で「なぜ」が分かります。</p>
      <div class="kseg">${Object.entries(PKIND).map(([k, [t]]) => { const [a, b] = doneX(isK(k), ALLY); return `<a href="#p-${k}" ${k === pk ? 'aria-current="page"' : ''}><b>${t}</b><span>${a}/${b}</span></a>`; }).join('')}</div>
      <p class="ktxt">${PKIND[pk][3] || { h: '基礎の問題。本番では、8割以上の正解が合格の条件です。', g: 'しくみと判断を問う問題。2つ選ぶ問題もあります。', c: '1人の患者さんの文を読んで、3問に答えます。' }[pk]}</p>
      <div class="pbar" role="img" aria-label="${m}問中${n}問 正解ずみ"><i style="width:${n / m * 100}%"></i></div><p class="pnum">${kn}の正解ずみ<b>${n}</b>/ ${m}問</p>
      <div style="margin-top:14px"><a class="btn" href="#pq-next" data-no>${n === m ? 'もう一度' : tried ? '続きから' : 'はじめから'}${N}</a>${miss ? `<a class="btn two" href="#pq-miss" data-no>まちがいだけ解く（${miss}問）</a>` : ''}</div>
      ${pk === 'c' ? cs('A') + cs('B') : pk === 'h' ? no + fl : fl + no}
      ${pgrid()}
      <p class="note" style="margin-top:22px">出典：<a href="${set.url}" target="_blank" rel="noopener">${set.t}${J.ex}の問題および正答</a>（厚生労働省）。問題文・選択肢・正答は、公表されたとおりです。解説はこのアプリのオリジナルで、国が作ったものではありません。${set.fig || '図や写真は、このアプリで描き直したものです。'}${set.out.length ? `採点から外された${set.out.map(ampm).join('・')}は、のせていません。` : ''}${set.note || ''}</p>`);
    body.onclick = e => { if (e.target.closest('[data-no]')) quiz = null; }; S.xt = 'p'; S.pk = pk; S.py = y; xtab(); calm();
  },
  review() {
    const n = due().length, seen = [...ALL, ...XALL()].filter(([t, i]) => S.a[qid(t, i)]), miss = seen.filter(([t, i]) => !S.a[qid(t, i)].ok), nx = seen.map(([t, i]) => S.a[qid(t, i)].due).filter(d => d > dstr()).sort()[0];
    screen('full', '復習', 'review', `<h2 class="big1">${n ? `きょうは${n}問` : seen.length ? 'きょうの復習は終わりました' : 'まだ復習はありません'}</h2><p class="lead">${n ? '忘れかけたころにもう一度解くと、長く覚えていられます。' : seen.length ? `次の復習は${nx ? `${+nx.slice(5, 7)}月${+nx.slice(8)}日` : 'これから決まります'}。` : '問題を解くと、忘れたころにここへ出てきます。'}</p>
      <div style="margin-top:20px">${n ? '<a class="btn" href="#q-review">復習をはじめる</a>' : `<a class="btn" href="#q-all">${per()}問まとめて解く</a>`}</div>
      ${miss.length ? `<h3>まちがえたままの問題 ${miss.length}問</h3><ul class="miss">${miss.slice(0, 12).map(([t, i]) => `<li><b>${esc(from1(t, i))}</b>${esc(qEnd(getQ(t, i)))}</li>`).join('')}</ul><a class="btn two" href="#q-miss">まちがいだけ解く</a>` : ''}
      <h3>分野でえらんで${per()}問</h3><div class="list wide">${Object.entries(GRP).map(([k, [t, u]]) => { const [a, m] = done(inG(k)); return `<a href="#q-s${k}"><b>${t}</b><span>${u}</span><em>${a}/${m}</em></a>`; }).join('')}</div>
      <h3>次に出るまでの間隔</h3><p class="note">まちがえた問題は翌日。正解するたびに3日、7日、14日、30日と、間が長くなります。</p>`);
    calm();
  },
  words() {                                          // S.wc: えらんだ項目
    const row = 'あかさたなはまやらわ', heads = 'あいうえお,かきくけこがぎぐげご,さしすせそざじずぜぞ,たちつてとだぢづでど,なにぬねの,はひふへほばびぶべぼぱぴぷぺぽ,まみむめも,やゆよ,らりるれろ,わをん'.split(','), by = l => l.sort((a, b) => a[1].localeCompare(b[1], 'ja')), inK = k => WORDS.filter(w => !k || kindW(w) === k || k === 'd' && DG[w[0]]);
    screen('full', '用語・薬をしらべる', 'home', `<label><span class="lead" style="display:block;margin-bottom:8px">用語と、およそ2,600の薬を探せます。薬は、商品名でも、使う症状でも探せます。</span><input type="search" id="find" placeholder="例：リナクロチド、ロキソニン、便秘" autocomplete="off"></label><div class="cats" id="wc" role="group" aria-label="項目">${CATS.map(([k, t]) => `<button data-k="${k}">${t}<i>${inK(k).length}</i></button>`).join('')}</div><div class="words" id="wl"></div>`);
    const li = w => { const d = DG[w[0]]; return `<button data-w="${esc(w[0])}">${esc(w[0])}<span>${esc(w[2])}</span>${d?.ex ? `<span class="ex">${esc(d.ex)}</span>` : ''}</button>`; }, sec = (t, l, id = '') => l.length ? `<h3${id ? ` id="${id}"` : ''}>${t}</h3>${l.map(li).join('')}` : '';
    const show = q => { q = q.trim().toLowerCase(); const k = S.wc || '', hq = kana(q); $('#wc').hidden = !!q; document.querySelectorAll('#wc button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); let h = '';
      if (q) { const hit = by(WORDS.filter(w => w[0].toLowerCase().includes(q) || w[1].includes(hq) || w[2].includes(q) || kana((DG[w[0]]?.ex || '').toLowerCase()).includes(hq))); const R = M?.search(q), dw = hit.filter(w => kindW(w) === 'd'), rest = R ? dw.filter(w => !R.hit.some(o => o.n === w[0])) : [], name = w => w[0].toLowerCase().startsWith(q) || w[1].startsWith(hq), first = !!R?.hit.length, uw = WORDS.filter(w => DG[w[0]] && !hit.includes(w) && DG[w[0]].use.includes(q));   // 薬の名前に合うものを先に、説明に出てくるだけのものは後に
        const dr = R ? [...rest.filter(name).map(li), ...R.hit.map(o => W.has(o.n) ? li(W.get(o.n)) : M.row(o)), ...rest.filter(w => !name(w)).map(li)].join('') + (R.all > R.hit.length ? `<p class="note">ほかに${R.all - R.hit.length}件あります。もう少し長く入れてください。</p>` : '') : dw.map(li).join(''), kd = R && (R.kinds.length || R.kp.length || uw.length) ? `<h3>「${esc(q)}」に関係する薬の種類</h3>${uw.map(li).join('')}${R.kinds.slice(0, 20).map(M.krow).join('')}${R.kp.slice(0, 12).map(M.row).join('')}` : '', drug = dr ? `<h3>薬</h3>${dr}` : '';
        h = (first ? drug : '') + CATS.slice(1).map(([c, t]) => c === 'd' ? first ? '' : drug : sec(t, hit.filter(w => kindW(w) === c))).join('') + kd;
        if (!h) { const l = M?.like(q) || []; h = M ? `<p class="lead" style="margin-top:20px">「${esc(q)}」は、見つかりませんでした。</p>${l.length ? `<h3>もしかして</h3>${l.map(o => W.has(o.n) ? li(W.get(o.n)) : M.row(o)).join('')}` : '<p class="note" style="margin-top:8px">はじめの3文字くらいで、もう一度探してみてください。市販の薬は、箱に書いてある成分の名前で探せます。</p>'}` : '<p class="lead" style="margin-top:20px">探しています</p>'; } }
      else if (k === 'd') { const o = S.wo ? 1 : 0; h = `<div class="seg" id="wo" role="group" aria-label="ならべ方">${['あいうえお順', '種類ごと'].map((t, i) => `<button data-v="${i}" aria-pressed="${i === o}">${t}</button>`).join('')}</div>${M ? (o ? M.kinds() : M.abc()) + '<p class="note" style="margin-top:22px">量や使い方は、必ず最新の添付文書で確かめてください。</p>' : '<p class="lead" style="margin-top:20px">薬の一覧を読みこんでいます</p>'}`; }
      else { const l = by(inK(k)); h = k === 'w' ? `<div style="height:14px"></div>${TERMS.map(w => li(W.get(w[0]))).join('')}` : heads.map((c, i) => sec(row[i], l.filter(w => c.includes(w[1][0])))).join(''); }
      $('#wl').innerHTML = h; mark(); }, dn = () => { const i = $('#wc [data-k=d] i'); if (i && M) i.textContent = M.total.toLocaleString(); };
    const jump = id => { const e = $('#' + id), x = $('#wl .wix'); if (e) body.scrollTop += e.getBoundingClientRect().top - body.getBoundingClientRect().top - x.offsetHeight - 2; }, mark = () => { const l = [...document.querySelectorAll('#wl section')]; if (!l.length) return; const y = body.getBoundingClientRect().top + 70; let k = l[0]; for (const s of l) if (s.getBoundingClientRect().top <= y) k = s; const j = $('#wj'); if (j) j.value = k.id; else document.querySelectorAll('#wl .wix button').forEach(b => b.toggleAttribute('aria-current', b.dataset.j === k.id)); };   // いま見ている行・分野の印
    let tick = 0; body.onscroll = () => { tick ||= requestAnimationFrame(() => { tick = 0; mark(); }); }; dn();
    show(''); $('#find').oninput = e => show(e.target.value); if (!M) med().then(() => { const f = $('#find'); if (!f) return; dn(); if (f.value || S.wc === 'd') show(f.value); }).catch(e => console.error(e)); $('#wc').onclick = e => { const b = e.target.closest('button'); if (b) { S.wc = b.dataset.k; save(); show(''); } };
    $('#wl').addEventListener('click', e => { const b = e.target.closest('[data-j],#wo button'); if (!b) return; if (b.dataset.j) jump(b.dataset.j); else { S.wo = +b.dataset.v; save(); const y = body.scrollTop; show(''); body.scrollTop = y; } }); $('#wl').addEventListener('change', e => { if (e.target.id === 'wj') jump(e.target.value); }); calm();
  },
  setting(keep) {                                        // 設定。S.per 1回の問題数、S.calm 3Dを止める、S.quiet 正解の動き・振動なし、S.nocd 国試までの日数をかくす、S.hour お知らせの時刻
    const sg = (id, now, l) => `<div class="seg" id="${id}" role="group">${l.map(([v, t]) => `<button data-v="${v}" aria-pressed="${now === v}">${t}</button>`).join('')}</div>`, row = (t, s, x) => `<div class="set"><span>${t}${s ? `<small>${s}</small>` : ''}</span>${x}</div>`, top = keep ? body.scrollTop : 0;
    screen('full', '設定', 'home', `<h3>勉強</h3>
      ${row(`目指す職種<b class="now">${J.n}</b>`, '', '<a class="txt go" href="#job">変える</a>')}
      ${row('国試までの日数', J.day ? `次の試験は、${J.day[0]}年${J.day[1]}月${J.day[2]}日` : '', sg('nocd', S.nocd ? 1 : 0, [[0, '出す'], [1, 'かくす']]))}
      ${row('1回に解く問題', '「おまかせ」「次の問題」などの数', sg('per', per(), [[5, '5問'], [10, '10問'], [20, '20問']]))}
      ${native ? row('復習のお知らせ', '毎日、1回お知らせします', sg('remind', S.remind ? S.hour ?? 20 : '', [['', 'なし'], [7, '朝7時'], [12, '昼12時'], [20, '夜8時']])) : row('復習のお知らせ', 'iPhoneのアプリで使えます', '')}
      <h3>見え方と動き</h3>
      <div class="set col"><span>文字の形</span>${sg('font', S.font || 0, [[0, 'まる'], [1, 'ゴシック'], [2, '教科書'], [3, '明朝']])}</div>
      ${row('文字の大きさ', '', sg('size', S.size, [[.92, '小'], [1, '中'], [1.16, '大']]))}
      ${row('3Dの図', '止めても、指で回せます', sg('calm3', S.calm ? 1 : 0, [[0, '動かす'], [1, '止める']]))}
      ${row('正解したときの演出', native ? '大きな○と、振動' : '大きな○の動き', sg('quiet', S.quiet ? 1 : 0, [[0, 'あり'], [1, 'なし']]))}
      ${dressOK() ? row('着せかえ', '体・背景・正解の演出の見た目を変えて、楽しめます', '<a class="txt go" href="#dress">開く</a>') : ''}
      <h3>記録</h3>
      <div class="set" id="wipe"><span>学習の記録を消す<small>解いた問題と、読んだ印を消します。もとにもどせません</small></span><button class="txt go">消す</button></div>
      <h3>このアプリについて</h3>
      <details class="more"><summary>使うときの注意</summary><p class="note">医療系の学生のための学習用アプリです。診断や治療の判断には使わないでください。自分や家族の体のことで心配があるときは、医師に相談してください。実習や仕事では、医師・指導者の指示と、施設の手順に従ってください。薬の量や使い方は、必ず最新の添付文書で確かめてください。「過去問」の問題文・選択肢・正答は、厚生労働省が公表した国家試験のとおりです。図や写真は、このアプリで描き直しました（薬剤師の構造式やグラフは、公表された図をならべ直したものです）。解説はこのアプリのオリジナルです。看護師の「練習問題」は、第113〜115回 看護師国家試験のテーマをもとに、加工して作成しました。そのほかの職種の「練習問題」は、独自に作ったものです。部位ごとの問題は独自に作ったものです。このアプリは、国や試験の実施機関とは関係ありません。</p></details>
      <details class="more" id="privacy"><summary>プライバシー</summary><ul class="note"><li>個人の情報は、集めていません。名前やメールアドレスの登録も、いりません。</li><li>解いた問題・読んだ印・設定は、この端末の中だけに保存します。作った人にも、ほかの会社にも送りません。${native ? '端末のバックアップには、含まれることがあります。' : ''}</li><li>広告や、使い方を調べる仕組みは入っていません。</li>${native ? '<li>復習のお知らせは、端末の中だけで動きます。上の「復習のお知らせ」で、いつでも止められます。</li>' : ''}<li>記録は、上の「学習の記録を消す」で消せます。${native ? 'アプリを消すと、記録もすべて消えます。' : ''}</li><li>メールで問い合わせたときの、メールアドレスと内容は、返事のためだけに使います。</li></ul></details>
      <details class="more"><summary>お問い合わせ</summary><p class="note">まちがいや、使いにくい所に気づいたら教えてください。問題の番号や、開いていた画面の名前があると助かります。<br>メール：<a href="mailto:studio.tm.apps.jp@gmail.com">studio.tm.apps.jp@gmail.com</a><br>作った人：.tm　版：1.0</p></details>
      <details class="more"><summary>参考にした資料</summary><ul class="note">${SOURCES.map(s => `<li><a href="${esc(encodeURI(s[1]))}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join('')}</ul></details>
      <details class="more"><summary>使っている素材</summary><ul class="note"><li>人体の3Dデータ：<a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/" target="_blank" rel="noopener">BodyParts3D</a>, © The Database Center for Life Science licensed under <a href="https://creativecommons.org/licenses/by/4.0/deed.ja" target="_blank" rel="noopener">CC Attribution 4.0 International</a>。形を軽くし、色と質感をつけ、皮膚の表面を整えました。手足・首・お腹の細かい血管は、BodyParts3D 4.0の形を、この体の骨と筋肉に合わせて動かし、なめらかにしました。甲状腺と、首の一部・顔の血管は、位置を合わせて作り足したものです。神経は、脳と視神経のほかは元のデータにないので、骨・筋肉・血管の位置に合わせて作り足しました。細かい枝分かれは省いています。通り道や感覚の範囲には、人によるちがいがあります。</li><li>人物の3Dデータ：<a href="https://static.makehumancommunity.org/" target="_blank" rel="noopener">MakeHuman</a>（CC0）をもとに、服・髪・肌を作り足しました。実在の人物ではありません。</li><li>血管・細胞・肺胞・糸球体などの細かい図は、このアプリのために作った模式図です。大きさの比や数、色は、見やすいように変えています。</li><li>three.js（MIT License）、Zen Maru Gothic・BIZ UDPGothic・BIZ UDPMincho・Klee One（SIL Open Font License 1.1）</li></ul></details>`);
    body.scrollTop = top;
    const pick = (id, f) => { const e = $('#' + id); if (e) e.onclick = async q => { const b = q.target.closest('button'); if (!b) return; await f(b.dataset.v === '' ? '' : +b.dataset.v); save(); size(); days(); V.setting(1); $(`#${id} [aria-pressed=true]`)?.focus({ preventScroll: true }); }; };
    pick('nocd', v => { S.nocd = v; }); pick('per', v => { S.per = v; quiz = null; }); pick('size', v => { S.size = v; }); pick('font', v => { S.font = v; }); pick('calm3', v => { S.calm = v; F?.then(f => f.calm(v)); }); pick('quiet', v => { S.quiet = v; });
    pick('remind', async v => { if (v === '') { await native.remind(false); S.remind = false; } else { S.hour = v; S.remind = await native.remind(true, v); } });
    $('#wipe').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.sure) { S = { ...S, a: {}, read: {}, days: {}, dl: {}, tr: null }; quiz = null; save(); badge(); V.setting(1); $('#wipe span').firstChild.textContent = '記録を消しました'; } else { b.dataset.sure = 1; b.textContent = '本当に消す'; b.style.color = 'var(--red)'; } };
    calm();
  },
  async card() {                                         // 勉強の記録カード。見た目は card.js、着せかえのデザインは dress.js
    const K = await import('./card.js?v=390f267e'); if (location.hash !== '#card') return;
    K.page({ S, save, screen, body, data: cardData, get B() { return B; }, ready: B ? null : bodyReady, designs: dressOK() ? DR.CARDS : [], own: !shop() || shop().own, board: boardOK() });
  },
  board() { BD.page(boardCtx()); }, post() { BD.post(boardCtx()); },
  record() {
    const r = Object.values(S.a), n = r.reduce((s, x) => s + x.n, 0), c = r.reduce((s, x) => s + x.c, 0), [ok, all] = done([...ORGANS.flatMap(every), ...Object.keys(IT)]), E = exam(), [xo, xa] = doneX(() => 1), [po, pa] = doneX(() => 1, PAST);
    const wk = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return [d, S.days[dstr(d)] || 0]; }), mx = Math.max(10, ...wk.map(x => x[1]));
    screen('full', '記録', 'record', `<div class="fig">${E ? `<div><small>第${J.no}回 ${J.ex}まで</small><b>${E}<i>日</i></b></div>` : ''}<div><small>部位の問題</small><b>${ok}<i>/ ${all}問</i></b></div>${pa ? `<div><small>過去問</small><b>${po}<i>/ ${pa}問</i></b></div>` : ''}<div><small>練習問題</small><b>${xo}<i>/ ${xa}問</i></b></div>${n ? `<div><small>正答率（のべ${n}問）</small><b>${Math.round(c / n * 100)}<i>%</i></b></div>` : ''}</div>
      <a class="btn two" style="margin-top:20px" href="#card">今日の記録を、カードにする</a>
      <h3 class="calt">カレンダー</h3><div class="cal" id="cal"></div>
      <h3>この7日間に解いた数</h3><div class="week">${wk.map(([d, v]) => `<div>${v || ''}<i class="${v ? '' : 'z'}" style="height:${v / mx * 72}px"></i>${'日月火水木金土'[d.getDay()]}</div>`).join('')}</div>
      <h3>分野ごとの正解ずみ</h3><ul class="bars">${Object.entries(GRP).map(([k, [t]]) => { const [a, m] = done(inG(k)); return `<li><a href="#q-s${k}">${t}</a><div><i style="width:${a / m * 100}%"></i></div><span>${a}/${m}</span></li>`; }).join('')}</ul>
      <h3>部位ごとの正解ずみ</h3><ul class="bars">${ORGANS.map(o => { const [a, m] = done(every(o)); return `<li><a href="#o-${o.id}">${o.name}</a><div><i style="width:${a / m * 100}%"></i></div><span>${a}/${m}</span></li>`; }).join('')}</ul>${dressOK() ? `<h3>ごほうび</h3>${dressRow}` : ''}`);
    calendar($('#cal'), S, J); calm();
  },
};
// 「国試」タブの中の切り替え：過去問と練習問題
const sw = on => `<div class="sw">${[['p', '過去問', PAST.length ? `本番の問題をそのまま<br>${PAST.length}問` : '厚生労働省の<br>ページで読む', '<path d="M6 3.5h12v17H6zM9 8h6M9 12h6M9 16h3.500"/>'], ['x', '練習問題', `オリジナルの問題<br>${EX.length}問`, '<circle cx="12" cy="5" r="2.6"/><path d="M5 10.5c4 1.6 10 1.6 14 0M9.2 11.6V16L8 21.500M14.8 11.6V16l1.2 5.500M9.2 16h5.6"/>']].map(([k, b, t, s]) => `<a href="#${k}" ${k === on ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${s}</svg><b>${b}</b><span>${t}</span></a>`).join('')}</div>`;
const xtab = () => { save(); $('#tabs [data-t=exam]').href = '#' + (S.xt || 'p'); };
const calm = () => { if (wide.matches) view(null); };
// 簡単な説明。2つの病気があるテーマは、名前をつけて分ける
const defOf = (t, link) => ABOUT[t].d.map(([a, s]) => `<p>${a ? `<b>${esc(a)}</b>` : ''}${link ? rich(s) : esc(plain(s))}</p>`).join('');
// 病気の前に、もとの「つくり」と「はたらき」を思い出す
const linkOf = t => `<ol class="lk">${LINK[t].map((s, i) => `<li><i>${['つくり', 'はたらき', 'こわれると'][i]}</i>${esc(s)}</li>`).join('')}</ol>`;
const scrollTo_ = e => body.scrollTo({ top: e.offsetTop - body.offsetTop - 12, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
/* 解説の1段ごとに、上の3Dを切り替える。L: [[部位, 図の名前]…]。図がない段は、からだ全体を見せる */
const STAGE = $('#ofig');
function stageFig(key) {                             // 上半分に図を出す。key が空なら、からだにもどす
  if (key && page?.key === key && page.again && STAGE.querySelector('.ov canvas,canvas')) return;   // 同じ図なら、そのまま
  if (!key) { if (page) { page = null; figs().then(f => { if (!page && !dlg.open) f.hide(); }); } STAGE.replaceChildren(); app.classList.remove('figon'); layoutSheet(); return; }
  app.classList.add('figon'); const box = document.createElement('div'); box.className = 'fig3'; box.innerHTML = '<i></i>'; STAGE.replaceChildren(box); layoutSheet(); page = { box, key, again: () => stageFig(key) }; const me = page;
  figs().then(f => { if (page !== me || dlg.open) return; f.grab(box); return f.show(box, f.FIGS[key], () => bodyReady); }).catch(e => { console.error(e); if (page === me) stageFig(null); });
}
function steps(L, end) {
  let at = -1, whole = false; const show = () => { view(L[at][0]); stageFig(whole ? null : L[at][1]); };
  const on = i => { if (i === at) return; at = i; whole = false; body.querySelectorAll('.step').forEach(e => { const me = +e.dataset.s === i; e.toggleAttribute('data-on', me); e.querySelector('.ops')?.remove(); if (!me) return; const last = i === L.length - 1, d = document.createElement('div'); d.className = 'ops'; d.innerHTML = `${L[i][1] ? '<button data-whole aria-pressed="false">からだで見る</button>' : ''}${L[i][2] || end && !last ? `<button data-nx>${L[i][2] || '次へ'}</button>` : ''}`; if (d.children.length) (e.querySelector(':scope > div') || e).append(d); if (last) end?.(); }); show(); };
  body.onclick = e => {
    if (e.target.closest('.w,a')) return; const w = e.target.closest('[data-whole]'); if (w) { whole = !whole; w.setAttribute('aria-pressed', whole); w.textContent = whole ? '図で見る' : 'からだで見る'; show(); return; }
    if (e.target.closest('[data-nx]')) { const to = L[at][3]; on(at + 1); scrollTo_(body.querySelector(to || `.step[data-s="${at}"]`)); return; } const s = e.target.closest('.step'); if (s) on(+s.dataset.s);
  };
  on(0); if (end) seen(body.querySelector(`.step[data-s="${L.length - 1}"]`), end); return on;
}
const pics = `<div class="pic"><figure><img src="img/hose.jpg" alt="穴のあいたホースから水が飛び出している" loading="lazy"><figcaption>静水圧：水を強く流すほど、穴から外へ飛び出す</figcaption></figure><figure><img src="img/cuke.jpg" alt="塩をふったきゅうりから水が出ている" loading="lazy"><figcaption>浸透圧：濃いほうへ、水が引きよせられる</figcaption></figure><figure><img src="img/normal.jpg" alt="ふつうの毛細血管" loading="lazy"><figcaption>ふだん：出た水は回収される</figcaption></figure><figure><img src="img/edema.jpg" alt="血管の外に水がたまっている" loading="lazy"><figcaption>浮腫：血管の外に水がたまる</figcaption></figure></div>`;

/* ---------- 問題 ---------- */
const inside = (s, w, k) => { const p = s[k - 1] || '', n = s[k + w.length] || ''; return KT.test(w[0]) && KT.test(p) || KT.test(w[w.length - 1]) && KT.test(n) || AZ.test(w[0]) && AZ.test(p) || AZ.test(w[w.length - 1]) && AZ.test(n) || w === 'CYP' && /\d/.test(n) || /代謝拮抗薬$|効半減期$|偽痛風$|胎便吸引$/.test(s.slice(max0(k - 3), k + w.length)) || w === '吸引' && n === '分'; }, max0 = v => v < 0 ? 0 : v;   // 長い名前の、とちゅうだけを光らせない（ソマトスタチンの「スタチン」など）
let page = null, pins = null; const PIN = $('#pins'), NOLINK = new Set(TERMS.filter(w => !w[5]).map(w => w[0])), KT = /[ァ-ヶー]/, AZ = /[A-Za-z]/, WX = new RegExp([...WORDS.map(w => w[0]).filter(w => !NOLINK.has(w)), ...AL.keys()].sort((p, q) => q.length - p.length).join('|'), 'g');
const pageFig = (key, bare) => { const box = body.querySelector('.fig3'); if (!box) return; page = { box, key }; box.classList.toggle('bare', !!bare); const me = page; figs().then(f => { if (page !== me || dlg.open) return; if (!box.dataset.on) { box.dataset.on = 1; f.grab(box); } return f.show(box, f.FIGS[key], () => bodyReady); }).catch(e => { console.error(e); box.remove(); }); };
const prog = Q => Q.list.length > 25 ? `<div class="prog long" role="img" aria-label="${Q.list.length}問中${Q.at + 1}問目"><b>${Q.at + 1}<small>/ ${Q.list.length}</small></b><s><u style="width:${(Q.at + 1) / Q.list.length * 100}%"></u></s></div>` : `<div class="prog" role="img" aria-label="${Q.list.length}問中${Q.at + 1}問目">${Q.list.map((x, i) => `<i class="${x.p !== null ? good(x) ? 'o' : 'x' : i === Q.at ? 'n' : ''}"></i>`).join('')}</div>`;
const MARU = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="16"/></svg>', BATSU = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 12l24 24M36 12L12 36"/></svg>';
const num = (d, k) => d.ord ? d.ord.indexOf(k) + 1 + '. ' : '';   // 過去問は、選択肢の番号もつける
const oneL = (d, k) => `${num(d, k)}${esc(nameC(d, d.c[k]))}`, manyL = (d, l) => [...l].sort((p, q) => d.ord ? d.ord.indexOf(p) - d.ord.indexOf(q) : p - q).map(k => `<span>${oneL(d, k)}</span>`).join('');
const verdict = (d, right, m) => { const me = d.num ? esc((shw(d, m) || '―') + d.unit) : manyL(d, [].concat(m)), key = d.num ? esc(shw(d, d.num) + d.unit) : d.either ? right ? me : keys(d).map(k => `<span>${oneL(d, k)}</span>`).join('<small>または</small>') : d.of ? right ? me : manyL(d, keys(d)) + `<small>このうち、どの${d.na}つでも正解</small>` : manyL(d, keys(d)); return right ? `<div class="res o" role="status">${MARU}<div><b>正解！</b><p>${key}</p></div></div>` : `<div class="res x" role="status">${BATSU}<div><b>不正解</b><p><small>あなたの答え</small><i>${me}</i></p><p><small>正しい答え</small><strong>${key}</strong></p></div></div>`; };
/* 正解した瞬間に、大きな○を出す */
let popped = 0;
function pop() { if (!S.quiet && worn().pop && DR.pop(worn().pop, app, worn().oshi)) { popped = 1; return; } maru(); }
function maru() { document.querySelector('.pop')?.remove(); if (S.quiet || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const e = document.createElement('div'); e.className = 'pop'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = `<div>${MARU}<b>正解！</b></div>`; $('#app').append(e); popped = 1; e.firstChild.onanimationend = v => { if (v.target === e.firstChild) e.remove(); }; setTimeout(() => e.remove(), 4000); }
const ruby = (s, en) => (en || []).reduce((s, [w, e]) => s.replaceAll(esc(w), `<ruby${w.length > 10 ? ' class="lg"' : ''}>${esc(w)}<rt lang="en">${esc(e)}</rt></ruby>`), esc(s));   // 病名の下の小さな英語も、本番と同じ
const qTab = t => t.c ? `<div class="qtx"><table class="qtb${Math.max(...t.c.map(l => l.reduce((n, c) => n + c[1], 0))) > 3 ? ' wd' : ''}">${t.c.map(l => `<tr>${l.map(([s, c, r, h]) => `<t${h ? 'h' : 'd'}${c > 1 ? ` colspan="${c}"` : ''}${r > 1 ? ` rowspan="${r}"` : ''}>${esc(s)}</t${h ? 'h' : 'd'}>`).join('')}</tr>`).join('')}</table></div>` : `<table class="qtb${t.r[0].length > 4 ? ' wd' : ''}"><tr>${t.g.map(([s, n]) => `<th colspan="${n}" ${t.h && n < 2 ? 'rowspan="2"' : ''}>${s}</th>`).join('')}</tr>${t.h ? `<tr>${t.h.map(s => `<th>${s}</th>`).join('')}</tr>` : ''}${t.r.map(l => `<tr>${l.map(s => `<td>${s}</td>`).join('')}</tr>`).join('')}</table>`;
const bold = (s, bo) => (bo || []).reduce((s, w) => s.replaceAll(esc(w), `<b class="em">${esc(w)}</b>`), s), figNote = '<figcaption>図は、このアプリで描き直したものです</figcaption>';
// 図：fs があるもの（薬剤師）は、公表された図をならべ直した画像。タップで大きく見られる
const qFig = d => !d.fg && !QF[d.r] ? '' : d.fs ? `<figure class="qf z"><button type="button" data-zoom="${d.fs[0]}" aria-label="図を大きく見る"><img src="img/q/${d.fg}.png" alt="${esc(d.fd)}" width="${d.fs[0]}" height="${d.fs[1]}" style="width:${Math.round(d.fs[0] * 1.06)}px" decoding="async"></button><figcaption>${d.fc ? esc(d.fc) + '。' : ''}図をタップすると、大きく見られます</figcaption></figure>` : `<figure class="qf">${d.fg ? `<img src="img/q/${d.fg}.jpg" alt="${esc(d.fd)}" width="340" height="230" decoding="async">` : QF[d.r]()}${figNote}</figure>`;
const qLines = (d, l, m) => { let k = 0; return l.map((s, i) => s === '[表]' ? qTab([].concat(d.tb || d.t)[k++]) : s === '{f}' ? qFig(d) : i === m ? `<h2 class="qt">${bold(ruby(s, d.en), d.bo)}</h2>` : `<p class="qs${s[0] === '　' ? ' in' : ''}">${bold(ruby(s, d.en), d.bo)}</p>`).join(''); };
const qText = d => { const l = d.q.split('|'); return qLines(d, l, l.lastIndexOf(qEnd(d))) + (d.ft ? `<p class="note fn">${esc(d.ft)}</p>` : '') + (OF[d.r] ? `<p class="note fn">図は、このアプリで描き直したものです</p>` : d.pic ? `<p class="note fn">${d.pic === 2 ? '本番の問題には写真があります。このアプリでは、写真の内容を文章にかえました' : '本番の選択肢は絵です。このアプリでは、絵の内容を文章にかえました'}</p>` : ''); };
const zoomFig = b => { const im = b.querySelector('img'), z = document.createElement('div'), w = Math.max(innerWidth - 24, +b.dataset.zoom * 1.75), done = () => { z.remove(); removeEventListener('keydown', key); removeEventListener('hashchange', done); b.isConnected && b.focus(); }, key = e => { if (e.key === 'Escape') done(); }; addEventListener('hashchange', done); z.className = 'zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.setAttribute('aria-label', '大きな図'); z.innerHTML = `<div><img src="${im.getAttribute('src')}" alt="${esc(im.alt)}" style="width:${Math.min(w, 1100)}px"></div><button type="button">とじる</button>`; z.onclick = e => { if (e.target.tagName !== 'IMG') done(); }; $('#app').append(z); addEventListener('keydown', key); z.querySelector('button').focus(); };
$('#app').addEventListener('click', e => { const b = e.target.closest('[data-zoom]'); if (b) zoomFig(b); });
// 表とグラフ
function chart(g) {
  if (!g) return ''; const [k, t, R, note, H] = g;
  if (k === 'tbl') return `<figure class="gr g-tbl"><figcaption>${esc(t)}</figcaption><div><table>${R.map((l, i) => `<tr class="${H?.includes(i) ? 'hi' : ''}">${l.map(c => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</table></div>${note ? `<small>${esc(note)}</small>` : ''}</figure>`;
  const mx = k === 'bar' ? Math.max(...R.map(r => r[1])) : 1;
  const li = R.map(([a, b, hi, s], i) => k === 'bar' ? `<li class="${hi ? 'hi' : ''}"><span>${esc(a)}</span><i><u style="width:${b / mx * 100}%"></u></i><b>${s || b.toLocaleString()}</b></li>` : `<li class="${hi ? 'hi' : ''}" ${k === 'pyr' ? `style="width:${46 + i * 13.5}%"` : ''}><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('');
  return `<figure class="gr g-${k}"><figcaption>${esc(t)}</figcaption><ul>${li}</ul>${note ? `<small>${esc(note)}</small>` : ''}</figure>`;
}
function ask() {
  const Q = quiz, q = Q.list[Q.at]; if (!q) return result(); const x = q.t === 'x', d = getQ(q.t, q.i), a = q.p !== null, right = a && good(q), na = d.na || 1, two = !a && na > 1 && !d.either;
  if (d.tap && B && !a) return tapAsk();
  const used = new Set(), link = s => rich(s.replace(WX, (w, k) => used.has(w) || w === 'ショック' && s[k - 1] === '気' || inside(s, w, k) ? w : (used.add(w), `{${w}}`)));
  const head = !x && typeof q.i === 'string' && q.i[0] !== 'g' ? `<p class="kind m"><b>${J.n}</b>${esc(from1(q.t, q.i))}</p>` : x ? `<p class="kind m ${d.past ? 'past' : ''}"><b>${d.past ? '過去問' : d.k}</b>${d.past ? `第${d.past}回 ${d.k} ${ampm(d.no)}` : FN(d.f)}</p>${d.cs ? `<details class="case" ${a ? '' : 'open'}><summary>${esc(CASES[d.cs][0])}</summary><p>${esc(CASES[d.cs][1])}</p></details>` : ''}${d.pc ? `<details class="case ${d.ph ? 'ph' : ''}" ${a ? '' : 'open'}><summary>状況文（${ampm(PCASE[d.pc].no)}〜${PCASE[d.pc].b}）</summary>${qLines(PCASE[d.pc], PCASE[d.pc].t.split('|')).replaceAll('<p class="qs', '<p class="')}</details>` : ''}` : '';
  const has = x && d.x.some(s => s[0]), see = !x ? '' : a ? `<section class="xp" aria-label="解説">${has ? '<div class="fig3 in"><i></i></div>' : `<h3>解説</h3>${chart(d.g)}`}<ol>${d.x.map((s, i) => `<li class="step" role="button" tabindex="0" data-s="${i}"><i>${i + 1}</i><p>${link(s[1])}</p></li>`).join('')}</ol>${has ? chart(d.g) : ''}${d.n ? `<p class="plus">${esc(d.n)}</p>` : ''}</section>${d.num ? '' : '<h3>選択肢の理由</h3>'}` : d.pre ? '<div class="fig3 in"><i></i></div>' : '';
  screen('full', Q.title, Q.tab, `${prog(Q)}${a ? verdict(d, right, d.num ? q.p : mine(q)) : ''}${head}${qText(d)}${see}
    ${d.num ? a ? '' : `<div class="pad"><p>${d.dot ? `<b id="pv" class="dt" aria-live="polite"></b>` : '<b id="pv">　　</b>'}${d.unit}</p><div>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button data-n="x">消す</button></div></div>` : `${d.hd ? `<p class="hdr">${d.hd.map(esc).join('<s></s><wbr>')}</p>` : ''}<div class="ch ${two ? 'two' : ''} ${OF[d.r] ? 'pics' : ''}">${q.o.map((c, i) => { const ok = a && c < (d.of || na), me = a && [].concat(q.p).includes(i); return `<button data-c="${i}" ${a ? 'disabled' : two ? 'aria-pressed="false"' : ''} class="${ok ? 'ok' : me ? 'ng' : ''}"><i>${ok ? '○' : me ? '×' : i + 1}</i><span>${OF[d.r] ? OF[d.r][i] : ''}<b class="tx">${d.past ? ruby(d.c[c][0], d.en).replaceAll(' ―― ', '<s></s><wbr>') : esc(nameC(d, d.c[c]))}</b>${ok ? '<em>正解</em>' : ''}${me && (!ok || na > 1) ? '<em class="me">あなたの答え</em>' : ''}</span>${a ? `<p>${esc(d.c[c][1])}</p>` : ''}</button>`; }).join('')}</div>`}${x && a ? d.past ? `<p class="note" style="margin-top:16px">出典：第${d.past}回${J.ex} ${ampm(d.no)}（厚生労働省）。解説はこのアプリのオリジナルです。</p>` : d.job ? '<p class="note" style="margin-top:16px">このアプリのオリジナルの問題です。</p>' : `<p class="note" style="margin-top:16px">${d.cs ? CASES[d.cs][2] : `第${d.r.slice(0, 3)}回 ${d.r[3] === 'A' ? '午前' : '午後'}${d.r.slice(4)}`}のテーマをもとに作成（第${d.cs ? CASES[d.cs][2].slice(1, 4) : d.r.slice(0, 3)}回 看護師国家試験、厚生労働省）</p>`.replace(/^(.*?)のテーマをもとに作成（第\d+回 看護師国家試験、厚生労働省）/, '$1（看護師国家試験、厚生労働省）のテーマをもとに作成') : ''}`,
    a ? `<div class="row">${x ? '' : `<a class="btn two" href="${pageOf(q.t)}">解説</a>`}<button class="btn ${right ? 'yes' : ''}" id="next">${Q.at + 1 < Q.list.length ? '次の問題' : '結果を見る'}</button></div>` : two || d.num ? `<button class="btn" id="fix" disabled>${d.num ? '答え合わせ' : '2つ選んで答え合わせ'}</button>` : '');
  foot.hidden = false; app.classList.remove('tab'); body.onclick = null; if (wide.matches) view(x ? null : topicOrgan[q.t]);
  if (x && a) {
    let seen = 0; const on = i => { seen = 1; body.querySelectorAll('.step').forEach(e => e.toggleAttribute('data-on', +e.dataset.s === i)); if (d.x[i][0] && page?.key !== d.x[i][0]) pageFig(d.x[i][0]); }, xp = body.querySelector('.xp'); if (popped) { popped = 0; setTimeout(() => { if (!seen && xp.isConnected) on(0); }, 480); } else on(0);   // ○の動きを先に見せてから、3Dを読みこむ
    body.querySelector('.xp').onclick = e => { if (e.target.closest('.w')) return; const s = e.target.closest('.step'); if (s) on(+s.dataset.s); };
  } else if (x && d.pre) pageFig(d.pre, 1);
  const fin = p => { q.p = p; answer(q.t, q.i, good(q)); ask(); }, fix = $('#fix');
  if (a) $('#next').onclick = () => { Q.at++; ask(); };
  else if (d.num) { let v = ''; const pv = () => { if (d.dot) $('#pv').innerHTML = [...d.num].map((_, i) => (i === d.dot ? '<u>.</u>' : '') + `<i>${v[i] || '&nbsp;'}</i>`).join(''); else $('#pv').textContent = v.padStart(d.num.length, '　'); }; body.querySelector('.pad').onclick = e => { const n = e.target.dataset?.n; if (!n) return; v = n === 'x' ? '' : d.dot ? (v.length < d.num.length ? v + n : v) : (v + n).slice(-d.num.length); pv(); fix.disabled = v.length < (d.dot ? d.num.length : 1); }; pv(); fix.onclick = () => fin(v); }
  else if (two) { const sel = []; body.querySelector('.ch').onclick = e => { const b = e.target.closest('button'); if (!b) return; const c = +b.dataset.c, k = sel.indexOf(c); if (k >= 0) sel.splice(k, 1); else { sel.push(c); if (sel.length > na) sel.shift(); } body.querySelectorAll('.ch button').forEach(e => e.setAttribute('aria-pressed', sel.includes(+e.dataset.c))); fix.disabled = sel.length < na; fix.textContent = sel.length < na ? `あと${na - sel.length}つ選んでください` : '答え合わせ'; }; fix.onclick = () => fin([...sel]); }
  else body.querySelector('.ch').onclick = e => { const b = e.target.closest('button'); if (!b) return; fin(+b.dataset.c); };
}
/* からだをタップして答える問題。4つの候補を、番号と線で示す */
function tapAsk() {
  const Q = quiz, q = Q.list[Q.at], d = getQ(q.t, q.i); grown = false; focused = null; const by = c => B.project(d.c[c][0])[1]; q.o.sort((m, n) => by(m) - by(n)); pins = q.o.map((c, i) => ({ c, i, id: d.c[c][0] }));
  PIN.innerHTML = `<svg aria-hidden="true">${pins.map(() => '<g><path/><circle r="4.5"/></g>').join('')}</svg>${pins.map((p, i) => `<button data-i="${i}" aria-label="${i + 1}番の場所">${i + 1}</button>`).join('')}`;
  screen('tap', Q.title, Q.tab, `${prog(Q)}<h2 class="qt">${esc(d.q)}</h2>`, '<button class="btn two" id="flip">からだを回して、うしろを見る</button>');
  foot.hidden = false; app.classList.remove('tab'); body.onclick = null; $('#flip').onclick = () => B.turn(); layoutSheet(); B.snap(); pinPlace();
}
function pinView() { if (!B || !pins) return; const w = $('#stage').clientWidth, h = $('#stage').clientHeight, big = wide.matches, t = big ? h : parseFloat(app.style.getPropertyValue('--px')); B.focus(null, big ? { x: w * .2, y: 60, w: w * .6, h: h - 120 } : { x: w * .16, y: 40, w: w * .68, h: t - 62 }); }
function pinPlace() {
  if (!pins || !B) return; const w = $('#stage').clientWidth, h = wide.matches ? $('#stage').clientHeight : parseFloat(app.style.getPropertyValue('--px')), off = wide.matches ? Math.max(40, w / 2 - 260) : 16;
  for (const side of 'LR') { const l = pins.filter(p => O[p.id].side === side).map(p => { p.y = B.project(p.id)[1]; return p; }).sort((m, n) => m.y - n.y); for (let n = 0; n < 60; n++) { for (let k = 1; k < l.length; k++) { const g = 62 - (l[k].y - l[k - 1].y); if (g > 0) { l[k].y += g / 2; l[k - 1].y -= g / 2; } } for (const p of l) p.y = Math.min(h - 40, Math.max(56, p.y)); } for (const p of l) { const b = PIN.children[p.i + 1], hw = Math.max(26, b.offsetWidth / 2); p.x = side === 'L' ? off + hw : w - off - hw; b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; } }
  pinLines();
}
function pinLines() { if (!pins || mode !== 'tap' || pins[0].x === undefined) return; pins.forEach((p, i) => { const g = PIN.firstChild.children[i], q = B.project(p.id); g.firstChild.setAttribute('d', `M${p.x} ${p.y}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`); g.lastChild.setAttribute('cx', q[0]); g.lastChild.setAttribute('cy', q[1]); }); }
function tapDone(i) {
  const Q = quiz, q = Q?.list[Q.at]; if (mode !== 'tap' || !q || q.p !== null) return; const d = getQ(q.t, q.i); q.p = i; answer(q.t, q.i, q.o[i] === 0);
  pins.forEach((p, k) => { const b = PIN.children[k + 1]; b.textContent = (p.c === 0 ? '○ ' : k === i ? '× ' : '') + O[p.id].name; b.className = p.c === 0 ? 'ok' : k === i ? 'ng' : ''; b.disabled = true; }); popped = 0; body.querySelector('.prog').outerHTML = prog(Q); body.querySelector('.qt').insertAdjacentHTML('beforebegin', verdict(d, q.o[i] === 0, q.o[i])); foot.innerHTML = `<button class="btn ${q.o[i] === 0 ? 'yes' : ''}" id="why">からだの中を見る</button>`; $('#why').onclick = ask; layoutSheet(); pinPlace();
}
PIN.onclick = e => { const b = e.target.closest('button'); if (b) tapDone(+b.dataset.i); };
function result() {
  const Q = quiz, ok = Q.list.filter(good), ng = Q.list.filter(x => !good(x)); Q.end = 1;
  screen('full', Q.title, Q.tab, `<p class="score m">${ok.length}<small> / ${Q.list.length}問 正解</small></p><p class="lead">${ng.length ? 'まちがえた問題は、あした「復習」に出ます。' : '全問正解です。忘れたころに「復習」でもう一度出ます。'}</p>
    ${ng.length ? `<h3>見直したい問題</h3><ul class="miss">${ng.map(x => `<li><b>${esc(from1(x.t, x.i))}</b>${esc(qEnd(getQ(x.t, x.i)))}<br>答え：${esc(keyT(getQ(x.t, x.i)))}</li>`).join('')}</ul>` : ''}`,
    `${ng.length ? '<button class="btn" id="again">まちがえた問題をもう一度</button>' : ''}${/^(xq-(h|g|r|mix)|pq-next|kq-.+)$/.test(Q.name) ? `<button class="btn ${ng.length ? 'two' : ''}" id="more10">${Q.name === 'pq-next' && S.pk === 'c' ? '次の3つの事例' : `次の${per()}問`}</button>` : ''}<a class="btn ${ng.length || /^(xq-(h|g|r|mix)|pq-next|kq-.+)$/.test(Q.name) ? 'two' : ''}" href="${Q.from || '#review'}">${Q.from ? '一覧にもどる' : '復習にもどる'}</a>`);
  app.classList.remove('tab'); foot.hidden = false; const mo = $('#more10'); if (mo) mo.onclick = () => { quiz = null; route(); }; const g = $('#again'); if (g) g.onclick = () => { quiz = { ...Q, end: 0, at: 0, list: ng.map(x => ({ ...x, p: null, o: ordOf(x.t, x.i) })) }; ask(); };
}

/* ---------- 用語の小窓（3Dの図つき） ---------- */
let F = null, bodyOK, wordNow = '', M = null, medQ = null; const med = () => medQ ||= import('./medui.js?v=390f267e').then(m => M = m.make({ W, DG, DGRP, esc, kana }));   // M: 薬の名前の一覧
// 薬の名前から開く窓。用語集にある薬は、3Dの図つきのほうを開く
function drug(n, kind) { if (!M) return; if (!kind) { if (W.has(n)) return word(n); const b = M.base(M.get(n)); if (b) return word(b, n); } wordNow = ''; dlg.innerHTML = kind ? M.kind(n) : M.drug(n); if (!dlg.open) { dlg.showModal(); B?.run(false); } dlg.scrollTop = 0; F?.then(f => { if (!wordNow) f.hide(); }); }
const bodyReady = new Promise(r => bodyOK = r), figs = () => F ||= Promise.all([import('./fig.js?v=390f267e'), import('./figs.js?v=390f267e'), import('./figs2.js?v=390f267e'), import('./figs3.js?v=390f267e'), import('./figs4.js?v=390f267e'), import('./figs5.js?v=390f267e'), import('./figs6.js?v=390f267e'), import('./figs7.js?v=390f267e'), import('./figs8.js?v=390f267e'), import('./figs9.js?v=390f267e'), import('./figs10.js?v=390f267e'), import('./figs11.js?v=390f267e'), import('./figs12.js?v=390f267e'), import('./figs13.js?v=390f267e')]).then(([f, s, x, p, q, r, a, m, v, w, d, e, n, h]) => { f.calm(S.calm); const FIGS = { ...s.FIGS, ...x.XFIGS, ...p.PFIGS, ...q.QFIGS, ...r.RFIGS, ...a.AFIGS, ...m.MFIGS, ...v.VFIGS, ...w.SFIGS, ...d.DFIGS, ...e.EFIGS, ...n.NFIGS, ...h.HFIGS }; for (const k in WFIG) FIGS[k] ??= FIGS[WFIG[k]]; return { ...f, FIGS }; });
function word(k, via) {
  const me = via || k; k = AL.get(k) || k; const w = W.get(k); if (!w) return; wordNow = k; const d = DG[k]; const ts = Object.entries(TOPICS).filter(([id, T]) => location.hash !== '#t-' + id && [...T.chain.map(c => c[1] + c[2]), ...careOf(id).c.flat(), ...careOf(id).p].some(s => s.includes(k + '}') || s.includes(k + '|')));
  dlg.innerHTML = `<div class="fig3" role="img" aria-label="${esc(w[0])}の3Dの図"><i></i></div><small>${esc(w[1])}${d ? `　／　${DGRP[d.g]}の薬` : ''}</small><h2 tabindex="-1" autofocus>${esc(me !== k && d ? me : w[0])}</h2>${me !== k && d ? `<p class="mate">「${esc(w[0])}」のなかまの薬です。</p>` : ''}<p>${esc(w[2])}</p>${d ? `<dl class="rx"><div><dt>どこに効く</dt><dd>${esc(d.at)}</dd></div><div><dt>何に使う</dt><dd>${esc(d.use)}</dd></div><div class="c"><dt>気をつけること</dt><dd>${esc(d.care)}</dd></div>${d.ex ? `<div><dt>なかまの薬</dt><dd>${esc(d.ex)}</dd></div>` : ''}${M ? M.names(me) : ''}</dl><p class="mate">量や使い方は、最新の添付文書で確かめてください。</p>` : ''}${w[3] ? `<p class="eg">たとえると、${esc(w[3])}</p>` : ''}<div class="go">${ts.map(([id, T]) => `<a href="#t-${id}">${esc(T.t)}の解説</a>`).join('')}</div><button class="btn two">とじる</button>`;
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; B?.run(false); const box = dlg.querySelector('.fig3');
  figs().then(f => { if (!dlg.open || wordNow !== k) return; f.grab(box); return f.show(box, f.FIGS[k], () => bodyReady); }).catch(e => { console.error(e); box.remove(); });
}
dlg.onclick = e => { if (e.target === dlg || e.target.closest('.btn,a')) dlg.close(); };
dlg.addEventListener('close', () => { if (page) page.again ? page.again() : pageFig(page.key); else figs().then(f => { if (!dlg.open) f.hide(); }); layoutSheet(); });
document.addEventListener('click', e => { const w = e.target.closest('[data-w],[data-m],[data-mk]'); if (!w) return; const { w: a, m, mk } = w.dataset; if (a) word(a); else drug(m || mk, !m); });
document.addEventListener('toggle', async e => {       // 「ほかの職種は、どう見る？」を開いたときに、中身を読みこむ
  const d = e.target, t = d.dataset?.t; if (!d.matches?.('.team') || !d.open || d.dataset.on) return; d.dataset.on = 1;
  const L = await Promise.all(Object.entries(JOBS).filter(([k]) => k !== S.job).map(async ([k, j]) => [j, k === 'ns' ? TOPICS[t].care : (JOBQ[k] || await import(`./job-${k}.js?v=390f267e`)).CARE[t].c])); const box = d.lastElementChild, pick = i => { box.innerHTML = `<div class="tj" role="group" aria-label="職種">${L.map(([j], k) => `<button data-i="${k}" aria-pressed="${k === i}">${j.n}</button>`).join('')}</div><h4>${L[i][0].n}</h4>${careL(L[i][1])}`; }; pick(0);
  box.onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); };
}, true);
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.step')) { e.preventDefault(); e.target.click(); } });

/* ---------- 行き先 ---------- */
let prev = '';
function route() {
  const h = location.hash.slice(1), [k, ...r] = h.split('-'), id = r.join('-'); body.onclick = null; foot.hidden = false; if (dlg.open) dlg.close(); if (h !== prev) grown = false;
  const fresh = (n, l) => l.map(q => { const r = S.a['x-' + q.id]; return [r ? r.ok ? 2 : 1 : 0, Math.random(), q]; }).sort((p, q) => p[0] - q[0] || p[1] - q[1]).slice(0, n).sort((p, q) => p[1] - q[1]).map(p => ['x', p[2].id]);   // まだ解いていない問題から
  const XQ = { mix: [`おまかせ${per()}問`, () => fresh(per(), EX.filter(q => !q.cs))], ...Object.fromEntries(Object.entries(J.kd).map(([h, [n]]) => [h, [n + ` ${per()}問`, () => fresh(per(), EX.filter(q => q.k === n))]])), ...(JC ? {} : { tap: ['からだをタップ', () => fresh(per(), EX.filter(q => q.tap))] }) };
  const freshB = (n, l) => l.map(([t, i]) => { const r = S.a[qid(t, i)]; return [r ? r.ok ? 2 : 1 : 0, Math.random(), [t, i]]; }).sort((p, q) => p[0] - q[0] || p[1] - q[1]).slice(0, n).map(p => p[2]);
  const take = (n, l) => [...l].sort(() => Math.random() - .5).slice(0, n);
  if (!S.job || k === 'job') V.job();
  else if (h === 'w') V.why(); else if (k === 'w' && JB.W.some(w => w.id === id)) V.theme(id);
  else if (k === 'kq' && PL[JI]?.[id]) V.quiz(h, `${O[id]?.name || G(id).t}の${kqn(PL[JI][id])}`, quiz?.name === h && !quiz.end ? [] : fresh(per(), PL[JI][id].map(i => XM.get(i)).filter(Boolean)), /^#[px](-|$)/.test(came) ? came : O[id] ? '#o-' + id : pageOf(id));
  else if (k === 'o' && O[r[0]]) V.organ(r[0], r[1]);
  else if (k === 't' && TOPICS[id]) V.topic(id);
  else if (k === 'qo' && O[id]) V.quiz(h, O[id].name, qsOf(every(O[id])), '#o-' + id);
  else if (k === 'q' && G(id)) V.quiz(h, G(id).t, qsOf([id]), TOPICS[id] ? `#o-${topicOrgan[id]}-p` : pageOf(id));
  else if (k === 'q' && id[0] === 's' && GRP[id[1]]) V.quiz(h, GRP[id[1]][0] + ` ${per()}問`, quiz?.name === h && !quiz.end ? [] : freshB(per(), qsOf(inG(id[1]))), '#review');
  else if (IT[k + '.' + id]) V.item(k, id);
  else if (h === 'q-review' && (due().length || quiz?.name === h && !quiz.end)) V.quiz(h, 'きょうの復習', take(20, due()));
  else if (h === 'q-miss') { const m = [...ALL, ...XALL()].filter(([t, i]) => S.a[qid(t, i)]?.ok === false); m.length || quiz?.name === h && !quiz.end ? V.quiz(h, 'まちがえた問題', take(20, m)) : V.review(); }
  else if (h === 'q-all') V.quiz(h, `まとめて${per()}問`, take(per(), ALL));
  else if (k === 'x') V.kokushi(); else if (k === 'p') { if (PKIND[id]) S.pk = id; else if (PSETS[id]) S.py = +id; V.past(); }
  else if (k === 'pq') {
    const go = quiz?.name === h && !quiz.end, st = q => S.a['x-' + q.id]?.ok, rank = q => st(q) === undefined ? 0 : st(q) ? 2 : 1, K = PKIND[S.pk] || Object.values(PKIND)[0] || [], Y = PY(), L = Y.filter(q => q.k === K[0]), X = l => l.map(q => ['x', q.id]), by = l => [...l].sort((p, q) => rank(p) - rank(q)), pair = (l, n) => { while (l[n]?.pc && l[n].pc === l[n - 1].pc) n++; return l.slice(0, n); };   // 続きの問題は、とちゅうで切らない
    if (id === 'next') { const cr = c => Math.min(...L.filter(q => q.pc === c.id).map(rank)), l = go ? [] : S.pk === 'c' ? Object.values(PCASE).filter(c => c.y === py()).sort((p, q) => cr(p) - cr(q)).slice(0, 3).flatMap(c => L.filter(q => q.pc === c.id)) : pair(by(L), per()); V.quiz(h, `${PSETS[py()].t} ${K[0]}`, X(l), '#p'); }
    else if (id === 'miss') { const m = L.filter(q => st(q) === false); m.length || go ? V.quiz(h, 'まちがえた過去問', X(m), '#p') : V.past(); }
    else if (r[0] === 'f' && PFIELDS[r[1]]) V.quiz(h, PFIELDS[r[1]], X(by(L.filter(q => q.f === r[1]))), '#p');
    else { const q0 = Y.find(q => q.no === id); q0 ? V.quiz(h, q0.pc ? PCASE[q0.pc].tt : `${PSETS[py()].t} ${half(id[0])}`, X(Y.filter(q => q.no[0] === id[0] && q.k === q0.k && q.pc === q0.pc && +q.no.slice(1) >= +id.slice(1))), '#p') : V.past(); }
  }
  else if (k === 'xq' && XQ[id]) V.quiz(h, XQ[id][0], quiz?.name === h && !quiz.end ? [] : XQ[id][1](), '#x');
  else if (k === 'xq' && CASES[id] && !JC) V.quiz(h, CASES[id][0], EXAM.filter(q => q.cs === id).map(q => ['x', q.id]), '#x');
  else if (k === 'xq' && FIELDS[id]) V.quiz(h, FN(id), fresh(99, EX.filter(q => q.f === id && !q.cs)), '#x');
  else if (h === 'xq-miss') { const m = ids(EX).filter(([t, i]) => S.a[qid(t, i)]?.ok === false); m.length || quiz?.name === h && !quiz.end ? V.quiz(h, 'まちがえた問題', take(20, m), '#x') : V.kokushi(); }
  else if (k === 'review' || h === 'q-review') V.review(); else if (k === 'words') V.words(); else if (k === 'record') V.record(); else if (h === 'set') V.setting(); else if (h === 'dress' && dressOK()) DR.page(dctx = { S, save, screen, body, host: app, native, shop: shop(), apply: wear, pop: (v, o) => v ? DR.pop(v, app, o) : maru(), from: came === '#record' ? 'record' : came === '#card' ? 'card' : 'set' }); else if (h === 'card') V.card(); else if (h === 'board' && boardOK()) V.board(); else if (h === 'post' && boardOK()) V.post(); else V.home();
  prev = h;
}
$('#back').onclick = () => { const [k, ...r] = location.hash.slice(1).split('-'), id = r.join('-'); if (k === 't') location.hash = quiz && !quiz.end && quiz.list[quiz.at]?.p != null && quiz.list[quiz.at].t === id ? quiz.name : `o-${topicOrgan[id]}-p`; else if (k === 'dress') location.hash = dctx?.from || 'set'; else if (k === 'card') location.hash = 'record'; else if (k === 'post') location.hash = came === '#card' ? 'card' : 'board'; else if (k === 'xq') location.hash = 'x'; else if (k === 'pq') location.hash = 'p'; else if (k === 'w') location.hash = 'x'; else if (quiz?.from && (k[0] === 'q' || k === 'kq')) location.hash = quiz.from; else if (k === 'q') location.hash = 'review'; else location.hash = ''; };
$('#grow').onclick = () => { if (mode === 'tap') return; grown = !grown; app.classList.toggle('big', grown); layoutSheet(); view(focused); };
L.onclick = e => { const b = e.target.closest('[data-o]'); if (b) location.hash = hrefOf(b.dataset.o); };
$('.seg').onclick = e => { const l = e.target.dataset.l; if (!l || l === lay) return; setLayer(l); V.home(); };
$('#turn').onclick = () => { if (B) B.turn(); else { backNow = !backNow; names(); $('#turn').textContent = backNow ? 'まえ' : 'うしろ'; } };
// うしろを向いたら、名前も、うしろ側のものに入れかえる
function facing() { if (!focused && mode === 'home' && B.back !== backNow) { backNow = B.back; if (lay !== 'organ') names(); } const t = backNow ? 'まえ' : 'うしろ'; if ($('#turn').textContent !== t) $('#turn').textContent = t; }
let came = ''; addEventListener('hashchange', e => { came = new URL(e.oldURL).hash; route(); });   // came 1つ前の画面

const exam = () => { const [y, m, n] = J.day, d = Math.round((new Date(y, m - 1, n) - new Date(new Date().toDateString())) / 864e5); return d > 0 ? d : 0; }, days = () => { const d = S.nocd ? 0 : exam(); $('#exam').innerHTML = d ? `国試まで<b>${d}</b>日` : ''; spots = null; };
const size = () => { const r = document.documentElement; r.style.setProperty('--fs', S.size || 1); S.font ? r.dataset.font = S.font : delete r.dataset.font; };
size();

/* ---------- はじまり ---------- */
const start = async saved => {
  if (!JOBS[S.job]) S.job = undefined; await useJob(S.job || 'ns'); if (saved?.quiz && S.job) quiz = saved.quiz; if (S.job) setLayer(JB.lay); if (document.querySelector('meta[name=dress]')) try { DR = await import('./dress.js?v=390f267e'); DR.init(); wear(); } catch (e) { DR = null; console.error(e); } if (document.querySelector('meta[name=board]')) try { [BD, BS] = await Promise.all([import('./board.js?v=390f267e'), import('./board-sample.js?v=390f267e').catch(() => null)]); BD.init(); } catch (e) { BD = null; console.error(e); } names(); route();
  if (window.Capacitor || window.webkit?.messageHandlers?.bridge) { try { native = (await import('./native.js?v=390f267e')).default; if (S.remind) native?.remind(true, S.hour ?? 20); wear(); } catch {} }
  if (boardOK()) BD.tab($('#tabs [data-t=record]'));
  try {
    const { createBody } = await import('./body.js?v=390f267e');
    B = await createBody($('#cv'), { progress: p => $('#load i').style.width = p * 100 + '%' });
    B.layer(mode === 'tap' ? 'organ' : lay); B.at(IT); B.near = () => NOW.map(o => o.key); B.frame(() => { facing(); lines(); pinLines(); }); B.tap(id => { if (mode === 'tap') { const i = pins?.findIndex(p => p.id === id) ?? -1; if (i >= 0) tapDone(i); } else if (id) location.hash = hrefOf(id); }); new ResizeObserver(fit).observe($('#stage')); fit(); if (mode !== 'job') view(focused); $('#load').classList.add('off'); bodyOK(B); window.READY = 1; window.BODY = B;
    over(); wear();
  } catch (e) { console.error(e); $('#load').innerHTML = '<p>3Dを表示できませんでした</p><small>左右の部位の名前から、解説と問題は使えます</small>'; L.classList.add('plain'); no3d = true; names(); plainLabels(); bodyOK(null); window.READY = 2; }
};
function plainLabels() { const h = $('#stage').clientHeight; for (const side of ['L', 'R']) [...L.querySelectorAll('.' + side)].forEach((b, i) => { b.style.top = 100 + i * Math.min(60, (h - 280) / 7) + 'px'; b.style[side === 'L' ? 'left' : 'right'] = '14px'; }); }
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ quiz })); hot?.ready ? hot.ready(start) : start(hot?.data);
