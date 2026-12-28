// 記録のカレンダー。S.days 日ごとに解いた数、S.dl 日ごとの { o 正解, g まちがい, r 最後まで読んだ解説の数 }（この作りより前の日は、解いた数だけ）
const two = n => String(n).padStart(2, '0'), key = (y, m, d) => `${y}-${two(m + 1)}-${two(d)}`, W = '日月火水木金土';
const lv = (n, r) => n >= 30 ? 3 : n >= 10 ? 2 : n ? 1 : r ? 'r' : 0;
export const studied = (S, k) => !!(S.days[k] || S.dl?.[k]?.r);
const row = (S, k) => (S.dl ||= {})[k] ||= {};
export const solved = (S, k, ok) => { const r = row(S, k), p = ok ? 'o' : 'g'; r[p] = (r[p] || 0) + 1; };
export const readOne = (S, k, page) => { if (S.tr?.d !== k) S.tr = { d: k, p: [] }; if (S.tr.p.includes(page)) return; S.tr.p.push(page); const r = row(S, k); r.r = (r.r || 0) + 1; };   // 同じ日に同じ解説を読み直しても、1つと数える
export const streak = S => { const d = new Date(), k = () => key(d.getFullYear(), d.getMonth(), d.getDate()); let n = studied(S, k()) ? 1 : 0; for (let i = 1; i < 999; i++) { d.setDate(d.getDate() - 1); if (!studied(S, k())) break; n++; } return n; };

export function calendar(el, S, J) {
  const T = new Date(), t0 = key(T.getFullYear(), T.getMonth(), T.getDate()), [ey, em, ed] = J.day, ex = key(ey, em - 1, ed), left = Math.round((new Date(ey, em - 1, ed) - new Date(T.toDateString())) / 864e5);
  const all = [...Object.keys(S.days), ...Object.keys(S.dl || {})].filter(k => /^\d{4}-\d\d-\d\d$/.test(k) && k <= t0 && studied(S, k)).sort(), idx = k => +k.slice(0, 4) * 12 + +k.slice(5, 7) - 1, now = idx(t0), lo = all.length ? idx(all[0]) : now, hi = left > 0 ? Math.max(now, idx(ex)) : now;
  let at = now, sel = t0; const st = streak(S);
  const tell = k => { const [y, m, d] = k.split('-').map(Number), n = S.days[k] || 0, r = S.dl?.[k] || {}, o = [];
    if (n) o.push(`${n}問、解きました${(r.o || 0) + (r.g || 0) === n ? `（正解 ${r.o || 0}問）` : ''}。`); if (r.r) o.push(`解説を${r.r}つ、最後まで読みました。`); if (k === ex) o.push(`第${J.no}回 ${J.ex}の日です。${left > 0 ? `あと${left}日。` : ''}`);
    if (!o.length) o.push(k === t0 ? 'まだ記録がありません。1問だけでも、色がつきます。' : '記録はありません。'); return `<b>${m}月${d}日（${W[new Date(y, m - 1, d).getDay()]}）</b>${o.join('')}`; };
  const draw = () => {
    const y = Math.floor(at / 12), m = at % 12, n = new Date(y, m + 1, 0).getDate(), pad = new Date(y, m, 1).getDay(), ds = [...Array(n)].map((_, i) => key(y, m, i + 1)), on = ds.filter(k => studied(S, k)), q = on.reduce((s, k) => s + (S.days[k] || 0), 0), name = at === now ? '今月' : `${m + 1}月`;
    el.innerHTML = `<div class="calh"><button data-g="-1" aria-label="前の月" ${at <= lo ? 'disabled' : ''}><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><b>${y}年${m + 1}月</b><button data-g="1" aria-label="次の月" ${at >= hi ? 'disabled' : ''}><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div>
      <p class="cals">${on.length ? `${name}は<b>${on.length}</b>日間、${q ? `<b>${q}</b>問です。` : '勉強しました。'}` : at > now ? 'これからの月です。' : `${name}の記録は、まだありません。`}</p>
      <div class="calg">${[...W].map(w => `<i>${w}</i>`).join('')}${'<u></u>'.repeat(pad)}${ds.map((k, i) => { const v = S.days[k] || 0, r = S.dl?.[k]?.r || 0, e = k === ex; return `<button data-k="${k}" class="l${lv(v, r)}${k === t0 ? ' tdy' : ''}${e ? ' ex' : ''}" aria-pressed="${k === sel}" ${k > t0 && !e ? 'disabled' : ''} aria-label="${m + 1}月${i + 1}日。${e ? '国家試験の日。' : ''}${v ? v + '問' : r ? '解説を読んだ日' : k > t0 ? '' : '記録なし'}"><b>${i + 1}</b><span>${e ? '国試' : v || (r ? '解説' : '')}</span></button>`; }).join('')}</div>
      <p class="cald" role="status">${sel && idx(sel) === at ? tell(sel) : '日を押すと、その日の記録が出ます。'}</p>
      <div class="call" aria-hidden="true"><span><i class="lr"></i>解説を読んだ</span><span><i class="l1"></i>1問から</span><span><i class="l2"></i>10問から</span><span><i class="l3"></i>30問から</span></div>`;
  };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.g) { const g = b.dataset.g; at += +g; draw(); const f = el.querySelector(`[data-g="${g}"]`); (f.disabled ? el.querySelector('.calh button:not(:disabled)') : f)?.focus({ preventScroll: true }); return; }
    sel = b.dataset.k; el.querySelectorAll('.calg button').forEach(q => q.setAttribute('aria-pressed', q === b)); el.querySelector('.cald').innerHTML = tell(sel); };
  draw(); if (st > 1) el.previousElementSibling.insertAdjacentHTML('beforeend', `<small>いま<b>${st}</b>日つづいています</small>`);
}
