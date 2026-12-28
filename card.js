// 勉強の記録カード：今日の記録を、1枚の画像（1080×1350）にする。画像はこの端末の中だけで作る
export const W = 1080, H = 1350;
const ZM = '"ZMaru","Hiragino Maru Gothic ProN","Hiragino Sans",sans-serif', INK = '#0f3033', SUB = '#486568', TEAL = '#0b6b68', RED = '#cc2b33';
export const round = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
export const text = (g, s, x, y, px, { c = INK, f = ZM, w = 700, a = 'left', max = 0, sp = 0 } = {}) => { g.fillStyle = c; g.textAlign = a; g.textBaseline = 'alphabetic'; let q = px; g.font = `${w} ${q}px ${f}`; while (max && q > 14 && g.measureText(s).width > max) g.font = `${w} ${--q}px ${f}`; if ('letterSpacing' in g) g.letterSpacing = sp + 'px'; g.fillText(s, x, y); const m = g.measureText(s).width; if ('letterSpacing' in g) g.letterSpacing = '0px'; return m; };
export const back = (g, [a, b], x = .5, y = .38) => { const q = g.createRadialGradient(W * x, H * y, 40, W * x, H * y, H * .8); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, W, H); };
export const put = (g, im, x, y, w, h) => { if (im) g.drawImage(im, x, y, w, h); };
// 数字のならび：大きい数と単位の下をそろえる
export const num = (g, x, y, n, u, px, c, a = 'left') => { g.font = `700 ${px}px ${ZM}`; const nw = g.measureText(n).width; g.font = `700 ${px * .36}px ${ZM}`; const uw = g.measureText(u).width, x0 = a === 'center' ? x - (nw + uw + px * .06) / 2 : x; text(g, n, x0, y, px, { c }); text(g, u, x0 + nw + px * .06, y, px * .36, { c: INK }); };
// まん中に大きく出す数。まだ1問も解いていない日は、国試までの日数にする
export const main = D => D.today ? ['今日、解いた問題', D.today, '問'] : D.total ? ['これまでに解いた問題', D.total, '問'] : D.left ? ['国試まで', D.left, '日'] : ['勉強をはじめた日', 1, '日目'], lead = D => main(D)[0], big = D => String(main(D)[1]), unit = D => main(D)[2];
export const chips = D => [D.left && D.total ? ['国試まで', D.left, '日'] : null, D.streak > 1 ? ['つづけて', D.streak, '日'] : D.today ? ['これまでに', D.total, '問'] : null].filter(Boolean);
export const FREE = { id: '', n: 'ふつう', shot: { w: 760, h: 1240, fit: 'full', yaw: .28 }, async draw(g, D, im) {
  back(g, D.bg, .68, .40); put(g, im, 356, 60, 760, 1240);
  text(g, 'からだのなぜ', 64, 128, 52); text(g, D.date, 66, 186, 30, { c: SUB }); text(g, D.job, 66, 232, 30, { c: TEAL });
  text(g, lead(D), 66, 470, 34, { c: SUB }); num(g, 58, 660, big(D), unit(D), 200, RED);
  let y = 740; for (const [a, n, b] of chips(D)) { g.fillStyle = '#ffffffe6'; round(g, 64, y, 332, 108, 54); g.fill(); text(g, a, 100, y + 65, 29, { c: SUB }); g.font = `700 54px ${ZM}`; const nw = g.measureText(String(n)).width; text(g, String(n), 342 - nw, y + 74, 54, { c: TEAL }); text(g, b, 348, y + 72, 27, { c: INK }); y += 128; }
  if (D.word) { g.font = `700 38px ${ZM}`; const w = Math.min(952, g.measureText(D.word).width + 92); g.fillStyle = '#fffffff2'; round(g, 64, 1196, w, 96, 48); g.fill(); text(g, D.word, 110, 1257, 38, { max: 860 }); }
} };
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* c: { S, save, screen, body, data(), B, designs（着せかえのデザイン）, own, native, close } */
export function page(c) {
  const all = [FREE, ...c.designs], { S } = c; let cur = all.find(o => o.id === (S.cd || '')) || FREE, blob = null, url = '', turn = 0;
  c.screen('full', '記録カード', 'record', `<p class="lead">今日の記録を、1枚の画像にします。画像は、この端末の中で作ります。どこにも送りません。</p>
    <div class="kcard"><img id="kimg" alt="" width="${W}" height="${H}"></div>
    ${all.length > 1 ? `<h3>デザイン</h3><div class="kseg2" id="kds" role="group">${all.map(o => `<button data-v="${o.id}" aria-pressed="${o === cur}">${o.n}</button>`).join('')}</div>` : ''}
    <h3><label for="kword">ひとこと（なくてもよい）</label></h3><input id="kword" class="kin" maxlength="18" placeholder="例：今日もがんばった" value="${esc(S.cw || '')}" enterkeyhint="done">
    <button class="btn" id="ksave" style="margin-top:18px">画像を保存・送る</button>${c.board ? '<a class="btn two" href="#post">掲示板で、みんなに見せる</a>' : ''}<p class="note" id="kmsg" role="status" style="margin-top:8px">保存できないときは、上の画像を長押ししても保存できます。</p>`);
  const id = s => c.body.querySelector(s), locked = () => cur !== FREE && !c.own;
  const draw = async () => { const me = ++turn, D = c.data(); D.word = (S.cw || '').trim(); try { await Promise.all([document.fonts.load(`700 60px "ZMaru"`, 'からだのなぜ0'), cur.fonts?.()]); } catch {} const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); let im = null; try { im = c.B?.shot(cur.shot) || null; } catch (e) { console.error(e); } await cur.draw(g, D, im, c.B); const b = await new Promise(r => cv.toBlob(r, 'image/png')); if (me !== turn || !id('#kimg')) return; blob = b; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b); id('#kimg').src = url; id('#kimg').alt = `${D.date}の記録カード。${lead(D)}、${big(D)}${unit(D)}`; id('#ksave').textContent = locked() ? '着せかえパックを見る' : '画像を保存・送る'; };
  if (id('#kds')) id('#kds').onclick = e => { const b = e.target.closest('button'); if (!b) return; cur = all.find(o => o.id === b.dataset.v); if (!locked()) { S.cd = cur.id; c.save(); } id('#kds').querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === b)); draw(); };
  let tm = 0; id('#kword').oninput = e => { S.cw = e.target.value; c.save(); clearTimeout(tm); tm = setTimeout(draw, 350); };
  id('#ksave').onclick = async () => { if (locked()) { location.hash = 'dress'; return; } if (!blob) return; const m = id('#kmsg'), name = `karada-no-naze-${c.data().file}.png`, say = t => { m.textContent = t; };
    try { if (window.claude?.use) { const d = await window.claude.use('downloads'); if (d) { await d.save({ filename: name, data: blob }); say('画像を保存しました。'); return; } } } catch { say('保存しませんでした。上の画像を長押ししても保存できます。'); return; }
    const f = new File([blob], name, { type: 'image/png' }); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); say('保存を始めました。見つからないときは、上の画像を長押しして（パソコンは右クリックで）保存してください。'); };
  draw(); c.ready?.then(b => { if (b && id('#kimg')) draw(); });   // 体の3Dがあとからできたら、もう一度描く
}
