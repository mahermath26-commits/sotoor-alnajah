/* الآلة الحاسبة العلمية بأسلوب fx-991: كسور (بسط ومقام)، جذور مبسطة، دوال مثلثية، تباديل وتوافيق */
const Calc = (() => {
  /* ===== أعداد كسرية دقيقة (BigInt) ===== */
  const B = BigInt;
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const R = (n, d = 1n) => { if (d === 0n) throw new Error('Math ERROR'); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
  const rAdd = (a, b) => R(a.n * b.d + b.n * a.d, a.d * b.d), rSub = (a, b) => R(a.n * b.d - b.n * a.d, a.d * b.d);
  const rMul = (a, b) => R(a.n * b.n, a.d * b.d), rDiv = (a, b) => R(a.n * b.d, a.d * b.n);
  const rF = a => Number(a.n) / Number(a.d);
  const big = a => (a.n < 0n ? -a.n : a.n) > 10n ** 40n || a.d > 10n ** 40n;
  function fromDec(s) {
    let [i, f = ''] = s.split('.'); if (!i) i = '0';
    return R(B(i + f), 10n ** B(f.length));
  }
  function ratApprox(x, maxD = 1000) {
    if (!isFinite(x)) return null;
    let a = Math.floor(x), h1 = 1, h0 = 0, k1 = 0, k0 = 1, r = x;
    for (let i = 0; i < 20; i++) {
      a = Math.floor(r); const h = a * h1 + h0, k = a * k1 + k0;
      if (k > maxD) break; h0 = h1; h1 = h; k0 = k1; k1 = k;
      if (Math.abs(x - h / k) < 1e-11 * Math.max(1, Math.abs(x))) return R(B(h), B(k));
      if (r - a < 1e-14) break; r = 1 / (r - a);
    }
    return null;
  }
  /* جذر مبسط: k√m حيث m عدد صحيح خالٍ من المربعات */
  function sqfree(m) {
    let out = 1n, rest = m;
    if (m > 10n ** 14n) return null;
    for (let i = 2n; i * i <= rest; i++) { const s = i * i; while (rest % s === 0n) { rest /= s; out *= i; } }
    return [out, rest];
  }
  /* Num = {k: Rational, m: BigInt (تحت الجذر)} | null للقيم التقريبية ؛ f = القيمة العشرية */
  const N = (k, m = 1n) => ({ k, m, f: rF(k) * Math.sqrt(Number(m)) });
  const F = f => ({ k: null, f });
  const isQ = a => a.k && a.m === 1n;
  function sqrtQ(q) {
    if (q.n < 0n) throw new Error('Math ERROR');
    const s = sqfree(q.n * q.d); if (!s) return F(Math.sqrt(rF(q)));
    return N(R(s[0], q.d), s[1]);
  }
  function norm(v) { if (v.k && big(v.k)) return F(v.f); return v; }
  const add = (a, b, sg = 1) => {
    if (a.k && b.k && a.m === b.m) return norm(N(sg > 0 ? rAdd(a.k, b.k) : rSub(a.k, b.k), a.m));
    if (a.k && b.k && (a.k.n === 0n || b.k.n === 0n)) return a.k.n === 0n ? (sg > 0 ? b : mul(b, N(R(-1n)))) : a;
    return F(a.f + sg * b.f);
  };
  function mul(a, b) {
    if (a.k && b.k) {
      if (a.m === 1n && b.m === 1n) return norm(N(rMul(a.k, b.k)));
      const s = sqfree(a.m * b.m); if (s) return norm(N(rMul(rMul(a.k, b.k), R(s[0])), s[1]));
    }
    return F(a.f * b.f);
  }
  function div(a, b) {
    if (b.f === 0 && (!b.k || b.k.n === 0n)) throw new Error('Math ERROR');
    if (a.k && b.k) { // a/b = a * √mb / (kb * mb)
      const inv = N(R(b.k.d, b.k.n * b.m), b.m);
      return mul(a, inv);
    }
    return F(a.f / b.f);
  }
  function pow(a, e) {
    if (isQ(e) && a.k) {
      const q = e.k;
      if (q.d === 1n && (q.n < 0n ? -q.n : q.n) <= 400n) {
        let n = q.n < 0n ? -q.n : q.n, r = N(R(1n));
        for (let i = 0n; i < n; i++) r = mul(r, a);
        return q.n < 0n ? div(N(R(1n)), r) : r;
      }
      if (q.d <= 12n && isQ(a)) { // جذر نوني دقيق
        const d = Number(q.d), tryRoot = x => { const neg = x < 0n; if (neg && d % 2 === 0) return null; const ax = neg ? -x : x; const r = B(Math.round(Math.pow(Number(ax), 1 / d))); for (const c of [r - 1n, r, r + 1n]) if (c >= 0n && c ** B(d) === ax) return neg ? -c : c; return null; };
        const rn = tryRoot(a.k.n), rd = tryRoot(a.k.d);
        if (rn != null && rd != null) return pow(N(R(rn, rd)), N(R(q.n)));
        if (d === 2 && q.n === 1n) return sqrtQ(a.k);
      }
    }
    const f = Math.pow(a.f, e.f); if (isNaN(f)) throw new Error('Math ERROR');
    return F(f);
  }
  function fact(a) {
    if (!isQ(a) || a.k.d !== 1n || a.k.n < 0n || a.k.n > 1000n) throw new Error('Math ERROR');
    let r = 1n; for (let i = 2n; i <= a.k.n; i++) r *= i; return norm(N(R(r)));
  }
  function nPr(n, r, comb) {
    if (!isQ(n) || !isQ(r) || n.k.d !== 1n || r.k.d !== 1n || r.k.n > n.k.n || r.k.n < 0n) throw new Error('Math ERROR');
    let x = 1n; for (let i = 0n; i < r.k.n; i++) x *= n.k.n - i;
    if (comb) { let f = 1n; for (let i = 2n; i <= r.k.n; i++) f *= i; x /= f; }
    return norm(N(R(x)));
  }
  function fnum(f) { const q = ratApprox(f); return q && q.d <= 1000n ? N(q) : F(f); }

  /* ===== محرر التعبير البنائي ===== */
  let root = [], cur = { list: root, idx: 0 };
  const parent = new WeakMap();
  const state = { shift: false, deg: true, sd: false, mixed: false, ans: N(R(0n)), result: null, err: null, shown: false };
  function setParent(item) {
    for (const s of slots(item)) parent.set(item[s], { item, slot: s });
  }
  const slots = it => it.t === 'frac' ? ['n', 'd'] : it.t === 'sqrt' || it.t === 'abs' ? ['a'] : it.t === 'pow' ? ['e'] : it.t === 'root' ? ['i', 'a'] : [];
  function owner(list) { // يعيد {item, slot, list(الأب), idx}
    const p = parent.get(list); if (!p) return null;
    const pl = findList(root, p.item); return { ...p, plist: pl, pidx: pl.indexOf(p.item) };
  }
  function findList(list, item) {
    if (list.includes(item)) return list;
    for (const it of list) for (const s of slots(it)) { const r = findList(it[s], item); if (r) return r; }
    return null;
  }
  function fresh() { if (state.shown) { root = []; cur = { list: root, idx: 0 }; state.shown = false; state.result = null; state.err = null; } }
  function insert(item, enter, prefixAns) {
    if (state.shown) {
      const keepAns = prefixAns; root = []; cur = { list: root, idx: 0 }; state.shown = false; state.result = null; state.err = null;
      if (keepAns) { root.push({ t: 'c', v: 'Ans' }); cur.idx = 1; }
    }
    cur.list.splice(cur.idx, 0, item); cur.idx++;
    if (slots(item).length) { setParent(item); if (enter) cur = { list: item[slots(item)[0]], idx: 0 }; }
  }
  const ch = v => ({ t: 'c', v });
  function right() {
    const L = cur.list;
    if (cur.idx < L.length) { const it = L[cur.idx]; if (slots(it).length) cur = { list: it[slots(it)[0]], idx: 0 }; else cur.idx++; return; }
    const o = owner(L); if (!o) { cur.idx = 0; cur.list = root; return; }
    const ss = slots(o.item), i = ss.indexOf(o.slot);
    if (i < ss.length - 1) cur = { list: o.item[ss[i + 1]], idx: 0 }; else cur = { list: o.plist, idx: o.pidx + 1 };
  }
  function left() {
    const L = cur.list;
    if (cur.idx > 0) { const it = L[cur.idx - 1]; if (slots(it).length) { const s = slots(it); cur = { list: it[s[s.length - 1]], idx: it[s[s.length - 1]].length }; } else cur.idx--; return; }
    const o = owner(L); if (!o) { cur.idx = root.length; return; }
    const ss = slots(o.item), i = ss.indexOf(o.slot);
    if (i > 0) cur = { list: o.item[ss[i - 1]], idx: o.item[ss[i - 1]].length }; else cur = { list: o.plist, idx: o.pidx };
  }
  function del() {
    if (state.shown) { state.shown = false; state.result = null; cur = { list: root, idx: root.length }; return; }
    const L = cur.list;
    if (cur.idx > 0) {
      const it = L[cur.idx - 1];
      if (slots(it).length && slots(it).some(s => it[s].length)) { const s = slots(it); cur = { list: it[s[s.length - 1]], idx: it[s[s.length - 1]].length }; }
      else { L.splice(cur.idx - 1, 1); cur.idx--; }
      return;
    }
    const o = owner(L); if (!o) return;
    if (slots(o.item).every(s => !o.item[s].length)) { o.plist.splice(o.pidx, 1); cur = { list: o.plist, idx: o.pidx }; }
    else { // فك القالب: ضع محتواه مكانه
      const flat = slots(o.item).flatMap(s => o.item[s]);
      o.plist.splice(o.pidx, 1, ...flat); cur = { list: o.plist, idx: o.pidx };
    }
  }
  function clearAll() { root = []; cur = { list: root, idx: 0 }; state.result = null; state.err = null; state.shown = false; }

  /* ===== التحويل إلى رموز ثم التقييم ===== */
  const FN = ['sin(', 'cos(', 'tan(', 'sin⁻¹(', 'cos⁻¹(', 'tan⁻¹(', 'log(', 'ln(', '10^(', 'e^(', '∛(', 'logab('];
  function tokens(list, x) {
    const out = []; let num = '';
    const flush = () => { if (num) { if ((num.match(/\./g) || []).length > 1) throw new Error('Syntax ERROR'); out.push({ k: 'num', v: num }); num = ''; } };
    for (const it of list) {
      if (it.t === 'c' && /^[0-9.]$/.test(it.v)) { num += it.v; continue; }
      flush();
      if (it.t === 'frac') out.push({ k: 'val', v: div(evalList(it.n, x), evalList(it.d, x)) });
      else if (it.t === 'sqrt') { const a = evalList(it.a, x); out.push({ k: 'val', v: isQ(a) ? sqrtQ(a.k) : (a.f < 0 ? (() => { throw new Error('Math ERROR'); })() : F(Math.sqrt(a.f))) }); }
      else if (it.t === 'root') { const i = evalList(it.i, x), a = evalList(it.a, x); out.push({ k: 'val', v: pow(a, div(N(R(1n)), i)) }); }
      else if (it.t === 'abs') { const a = evalList(it.a, x); out.push({ k: 'val', v: a.k ? N(R(a.k.n < 0n ? -a.k.n : a.k.n, a.k.d), a.m) : F(Math.abs(a.f)) }); }
      else if (it.t === 'pow') out.push({ k: 'post', v: 'pow', e: evalList(it.e, x) });
      else {
        const v = it.v;
        if (FN.includes(v)) out.push({ k: 'fn', v: v.slice(0, -1) }, { k: 'lp' });
        else if (v === '(') out.push({ k: 'lp' }); else if (v === ')') out.push({ k: 'rp' });
        else if ('+−×÷'.includes(v) || v === 'P' || v === 'C') out.push({ k: 'op', v });
        else if (v === '-') out.push({ k: 'op', v: '−' });
        else if (v === '×10^') out.push({ k: 'op', v: 'E' });
        else if (v === 'π') out.push({ k: 'val', v: F(Math.PI), pi: 1 });
        else if (v === 'e') out.push({ k: 'val', v: F(Math.E) });
        else if (v === 'Ans') out.push({ k: 'val', v: state.ans });
        else if (v === 'x') { if (x == null) throw new Error('Syntax ERROR'); out.push({ k: 'val', v: F(x) }); }
        else if (v === '!' || v === '%' || v === '⁻¹' || v === '²' || v === '³') out.push({ k: 'post', v });
        else if (v === ',') out.push({ k: 'comma' });
        else throw new Error('Syntax ERROR');
      }
    }
    flush(); return out;
  }
  function evalList(list, x) {
    const T = tokens(list, x); if (!T.length) throw new Error('Syntax ERROR');
    let i = 0;
    const peek = () => T[i], next = () => T[i++];
    const startsValue = t => t && (t.k === 'num' || t.k === 'val' || t.k === 'lp' || t.k === 'fn');
    const prec = { '+': 1, '−': 1, '×': 2, '÷': 2, 'P': 3, 'C': 3, 'E': 5 };
    function expr(minP) {
      let left = unary();
      for (;;) {
        const t = peek();
        if (t && t.k === 'op' && prec[t.v] >= minP) {
          next(); const r = expr(prec[t.v] + 1);
          left = t.v === '+' ? add(left, r) : t.v === '−' ? add(left, r, -1) : t.v === '×' ? mul(left, r) : t.v === '÷' ? div(left, r)
            : t.v === 'P' ? nPr(left, r, false) : t.v === 'C' ? nPr(left, r, true) : mul(left, pow(N(R(10n)), r));
        } else if (startsValue(t) && minP <= 2) { left = mul(left, expr(3)); }
        else break;
      }
      return left;
    }
    function unary() {
      const t = peek();
      if (t && t.k === 'op' && (t.v === '−' || t.v === '+')) { next(); const v = expr(4); return t.v === '−' ? mul(N(R(-1n)), v) : v; }
      return postfix(primary());
    }
    function postfix(v) {
      for (;;) {
        const t = peek(); if (!t || t.k !== 'post') return v; next();
        if (t.v === 'pow') v = pow(v, t.e); else if (t.v === '²') v = pow(v, N(R(2n))); else if (t.v === '³') v = pow(v, N(R(3n)));
        else if (t.v === '⁻¹') v = div(N(R(1n)), v); else if (t.v === '!') v = fact(v); else if (t.v === '%') v = div(v, N(R(100n)));
      }
    }
    function primary() {
      const t = next(); if (!t) throw new Error('Syntax ERROR');
      if (t.k === 'num') return N(fromDec(t.v));
      if (t.k === 'val') return t.v;
      if (t.k === 'lp') { const v = expr(0); if (peek() && peek().k === 'rp') next(); return v; }
      if (t.k === 'fn') {
        next(); // lp
        const a = expr(0); let b = null;
        if (peek() && peek().k === 'comma') { next(); b = expr(0); }
        if (peek() && peek().k === 'rp') next();
        return applyFn(t.v, a, b);
      }
      throw new Error('Syntax ERROR');
    }
    const v = expr(0); if (i < T.length) throw new Error('Syntax ERROR'); return v;
  }
  function applyFn(f, a, b) {
    const toR = state.deg ? Math.PI / 180 : 1;
    const deg = state.deg;
    const exactTrig = (name, x) => {
      if (!deg) return null;
      let d = ((x % 360) + 360) % 360; if (Math.abs(d - Math.round(d)) > 1e-9) return null; d = Math.round(d);
      const s3 = N(R(1n, 2n), 3n), s2 = N(R(1n, 2n), 2n), half = N(R(1n, 2n)), one = N(R(1n)), zero = N(R(0n));
      const neg = v => mul(N(R(-1n)), v);
      const sinT = { 0: zero, 30: half, 45: s2, 60: s3, 90: one };
      const sinD = dd => { const q = Math.floor(dd / 90), r = dd % 90; let base = r === 0 ? (q % 2 ? one : zero) : sinT[q % 2 ? 90 - r : r]; if (!base) return null; return dd > 180 ? neg(base) : base; };
      if (name === 'sin') return sinD(d);
      if (name === 'cos') return sinD((d + 90) % 360);
      if (name === 'tan') { const s = sinD(d), c = sinD((d + 90) % 360); if (!s || !c) return null; if (c.f === 0) throw new Error('Math ERROR'); return div(s, c); }
      return null;
    };
    switch (f) {
      case 'sin': case 'cos': case 'tan': {
        const ex = exactTrig(f, a.f); if (ex) return ex;
        const v = Math[f](a.f * toR); if (f === 'tan' && Math.abs(Math.cos(a.f * toR)) < 1e-12) throw new Error('Math ERROR');
        return fnum(v);
      }
      case 'sin⁻¹': case 'cos⁻¹': case 'tan⁻¹': {
        const fn = { 'sin⁻¹': 'asin', 'cos⁻¹': 'acos', 'tan⁻¹': 'atan' }[f]; const v = Math[fn](a.f); if (isNaN(v)) throw new Error('Math ERROR');
        return deg ? fnum(v / toR) : F(v);
      }
      case 'log': if (a.f <= 0) throw new Error('Math ERROR'); return fnum(Math.log10(a.f));
      case 'logab': if (!b || a.f <= 0 || b.f <= 0 || a.f === 1) throw new Error('Math ERROR'); return fnum(Math.log(b.f) / Math.log(a.f));
      case 'ln': if (a.f <= 0) throw new Error('Math ERROR'); return fnum(Math.log(a.f));
      case '10^': return pow(N(R(10n)), a);
      case 'e^': return F(Math.exp(a.f));
      case '∛': return pow(a, N(R(1n, 3n)));
    }
    throw new Error('Syntax ERROR');
  }
  function equals() {
    if (state.shown && state.result) return;
    try {
      if (!root.length) return;
      const v = evalList(root);
      if (!isFinite(v.f)) throw new Error('Math ERROR');
      state.result = v; state.ans = v; state.err = null; state.sd = false;
      hist.unshift({ expr: clone(root), v }); if (hist.length > 20) hist.pop();
    } catch (e) { state.err = e.message || 'Syntax ERROR'; state.result = null; }
    state.shown = true;
  }
  const hist = [];
  const clone = l => JSON.parse(JSON.stringify(l));

  /* ===== التنسيق والعرض ===== */
  function fmtDec(f) {
    if (f === 0) return '0';
    const a = Math.abs(f);
    if (a >= 1e10 || a < 1e-9) {
      let [m, e] = f.toExponential(9).split('e'); m = m.replace(/\.?0+$/, '');
      return { m, e: String(+e) };
    }
    let s = (+f.toPrecision(10)).toString();
    if (s.includes('e')) return fmtDec(+s);
    return s;
  }
  const esc = s => String(s).replace(/-/g, '−');
  function resultHTML(v) {
    if (!state.sd && v.k && !(v.m === 1n && v.k.d === 1n)) {
      const k = v.k, neg = k.n < 0n, n = neg ? -k.n : k.n, rad = v.m !== 1n ? `<span class="sq">√<span class="r">${v.m}</span></span>` : '';
      if (n > 10n ** 10n || k.d > 10n ** 10n) return decHTML(v.f);
      const nTxt = (n === 1n && rad) ? '' : String(n);
      if (k.d === 1n) return `<span class="mx">${neg ? '−' : ''}${nTxt}${rad}</span>`;
      if (state.mixed && v.m === 1n && n > k.d) { const w = n / k.d, r = n % k.d; return `<span class="mx">${neg ? '−' : ''}${w}<span class="fr"><span class="n">${r}</span><span class="d">${k.d}</span></span></span>`; }
      return `<span class="mx">${neg ? '−' : ''}<span class="fr"><span class="n">${nTxt}${rad}</span><span class="d">${k.d}</span></span></span>`;
    }
    return decHTML(v.f);
  }
  function decHTML(f) { const d = fmtDec(f); return typeof d === 'string' ? esc(d) : `${esc(d.m)}×10<sup>${esc(d.e)}</sup>`; }
  function listHTML(list, withCur) {
    let h = '';
    const C = '<span class="cur"></span>';
    if (!list.length && list !== root) return withCur && cur.list === list ? C : '<span class="slot"></span>';
    list.forEach((it, i) => {
      if (withCur && cur.list === list && cur.idx === i) h += C;
      if (it.t === 'c') h += it.v === '×10^' ? '<span>ᴇ</span>' : `<span>${it.v === 'x' ? '<i>x</i>' : esc(it.v).replace('logab(', 'log▫(')}</span>`;
      else if (it.t === 'frac') h += `<span class="fr"><span class="n">${listHTML(it.n, withCur)}</span><span class="d">${listHTML(it.d, withCur)}</span></span>`;
      else if (it.t === 'sqrt') h += `<span class="sq">√<span class="r">${listHTML(it.a, withCur)}</span></span>`;
      else if (it.t === 'root') h += `<span class="sq"><span class="pw">${listHTML(it.i, withCur)}</span>√<span class="r">${listHTML(it.a, withCur)}</span></span>`;
      else if (it.t === 'abs') h += `<span>|${listHTML(it.a, withCur)}|</span>`;
      else if (it.t === 'pow') h += `<span class="pw">${listHTML(it.e, withCur)}</span>`;
    });
    if (withCur && cur.list === list && cur.idx === list.length) h += C;
    return h;
  }

  /* ===== الواجهة ===== */
  let ui = null;
  function key(k) {
    const sh = state.shift; state.shift = false;
    const I = (it, enter, ansPrefix) => insert(it, enter, ansPrefix);
    switch (k) {
      case 'shift': state.shift = !sh; break;
      case 'mode': state.deg = !state.deg; break;
      case 'left': if (state.shown) { state.shown = false; cur = { list: root, idx: root.length }; } else left(); break;
      case 'right': if (state.shown) { state.shown = false; cur = { list: root, idx: 0 }; } else right(); break;
      case 'sd': if (state.result) state.sd = !state.sd; break;
      case 'mixed': state.mixed = !state.mixed; break;
      case 'frac': if (sh) { I({ t: 'frac', n: [], d: [] }, true); } else I({ t: 'frac', n: [], d: [] }, true); break;
      case 'sqrt': sh ? I(ch('∛('), false) : I({ t: 'sqrt', a: [] }, true); break;
      case 'sq': sh ? I(ch('³'), false, true) : I(ch('²'), false, true); break;
      case 'pow': sh ? I({ t: 'root', i: [], a: [] }, true) : I({ t: 'pow', e: [] }, true, true); break;
      case 'log': I(ch(sh ? '10^(' : 'log('), false); break;
      case 'ln': I(ch(sh ? 'e^(' : 'ln('), false); break;
      case 'logab': I(ch('logab('), false); break;
      case 'neg': I(ch('−'), false); break;
      case 'inv': I(ch('⁻¹'), false, true); break;
      case 'sin': case 'cos': case 'tan': I(ch(k + (sh ? '⁻¹(' : '(')), false); break;
      case 'fact': I(ch('!'), false, true); break;
      case 'abs': I({ t: 'abs', a: [] }, true); break;
      case 'pct': I(ch('%'), false, true); break;
      case 'pi': I(ch(sh ? 'e' : 'π'), false); break;
      case 'e': I(ch('e'), false); break;
      case 'comma': I(ch(','), false); break;
      case 'ans': I(ch('Ans'), false); break;
      case 'exp': I(ch('×10^'), false, true); break;
      case 'x': I(ch('x'), false); break;
      case '+': case '−': I(ch(k), false, true); break;
      case '×': I(ch(sh ? 'P' : '×'), false, true); break;
      case '÷': I(ch(sh ? 'C' : '÷'), false, true); break;
      case 'del': del(); break;
      case 'ac': clearAll(); break;
      case '=': equals(); break;
      default: I(ch(k), false);
    }
    refresh();
  }
  function refresh() {
    if (!ui) return;
    ui.expr.innerHTML = arNum(`<span class="mx">${listHTML(root, !state.shown)}</span>`).replace(/٪/g, '%');
    ui.res.className = 'res' + (state.err ? ' err' : '');
    ui.res.innerHTML = state.err ? state.err : state.result ? arNum(resultHTML(state.result)) : '';
    ui.ind.innerHTML = `<span class="${state.shift ? 'on' : ''}">S</span><span>${state.deg ? 'D' : 'R'}</span><span>Math▲</span>${state.mixed ? '<span>a b/c</span>' : ''}`;
    ui.shiftBtn.classList.toggle('on', state.shift);
    ui.expr.scrollLeft = 1e6;
  }
  function open() {
    const { el } = UI;
    if (UI.wins.calc) { UI.wins.calc.front(); return; }
    const lcd = el('div', { class: 'lcd' }), ind = el('div', { class: 'ind' }), expr = el('div', { class: 'expr' }), res = el('div', { class: 'res' });
    lcd.append(ind, expr, res);
    const K = (lab, k, cls = '', sh = '') => el('button', { class: 'ck ' + cls, onclick: () => key(k), html: (sh ? `<small>${sh}</small>` : '') + (/^[0-9]$/.test(lab) ? arNum(lab) : lab) });
    const shiftBtn = K('SHIFT', 'shift', 'sh');
    const top = el('div', { class: 'keys' },
      shiftBtn, K('DEG/RAD', 'mode', 'md'), K('◀', 'left', 'md'), K('▶', 'right', 'md'), K('S⇔D', 'sd', 'md'), K('a<sup>b</sup>/<sub>c</sub>', 'mixed', 'md'),
      K('<span style="display:inline-flex;flex-direction:column;line-height:.9;font-size:11px"><span>▪</span><span style="border-top:1px solid #fff">▫</span></span>', 'frac'),
      K('√▫', 'sqrt', '', '∛'), K('x²', 'sq', '', 'x³'), K('x<sup>▫</sup>', 'pow', '', 'ⁿ√'), K('log', 'log', '', '10ˣ'), K('ln', 'ln', '', 'eˣ'),
      K('(−)', 'neg'), K('x⁻¹', 'inv'), K('sin', 'sin', '', 'sin⁻¹'), K('cos', 'cos', '', 'cos⁻¹'), K('tan', 'tan', '', 'tan⁻¹'), K('x!', 'fact'),
      K('(', '('), K(')', ')'), K('π', 'pi', '', 'e'), K('Abs', 'abs'), K('log<sub>▫</sub>▫', 'logab'), K('%', 'pct'), K(',', 'comma'));
    top.lastChild.style.display = 'none';
    const main = el('div', { class: 'keys main' },
      K('7', '7', 'n'), K('8', '8', 'n'), K('9', '9', 'n'), K('DEL', 'del', 'del'), K('AC', 'ac', 'del'),
      K('4', '4', 'n'), K('5', '5', 'n'), K('6', '6', 'n'), K('×', '×', 'op', 'nPr'), K('÷', '÷', 'op', 'nCr'),
      K('1', '1', 'n'), K('2', '2', 'n'), K('3', '3', 'n'), K('+', '+', 'op'), K('−', '−', 'op'),
      K('0', '0', 'n'), K('.', '.', 'n'), K('×10ˣ', 'exp', 'n'), K('Ans', 'ans', 'n'), K('=', '=', 'eq'));
    const tools = el('div', { class: 'tools' },
      el('button', { onclick: () => insertToBoard() }, 'إدراج في السبورة'),
      el('button', { onclick: () => { if (state.result) { navigator.clipboard && navigator.clipboard.writeText(plain(state.result)); UI.toast('تم نسخ النتيجة'); } } }, 'نسخ النتيجة'),
      el('button', { onclick: () => showHist() }, 'السجل'));
    const wrap = el('div', { class: 'calc', tabindex: 0 }, lcd, top, main, tools);
    wrap.addEventListener('keydown', e => {
      const m = { Enter: '=', '=': '=', Backspace: 'del', Escape: 'ac', '*': '×', '/': '÷', '-': '−', '+': '+', ArrowLeft: 'left', ArrowRight: 'right', '^': 'pow', '!': 'fact', '%': 'pct' };
      if (/^[0-9.()]$/.test(e.key)) key(e.key); else if (m[e.key]) key(m[e.key]); else return;
      e.preventDefault(); e.stopPropagation();
    });
    ui = { expr, res, ind, shiftBtn };
    UI.win('calc', 'الآلة الحاسبة العلمية fx-991', wrap, { w: 380, h: 'auto', pad: false, x: 20, y: 70, onClose: () => { ui = null; } });
    refresh(); setTimeout(() => wrap.focus(), 50);
  }
  function plain(v) { if (v.k && !state.sd) { const k = v.k; let s = (k.n < 0n ? '-' : '') + (k.n < 0n ? -k.n : k.n); if (v.m !== 1n) s += '√' + v.m; if (k.d !== 1n) s += '/' + k.d; return s; } const d = fmtDec(v.f); return typeof d === 'string' ? d : d.m + 'E' + d.e; }
  function showHist() {
    const b = UI.el('div');
    if (!hist.length) b.innerHTML = '<div class="empty">لا توجد عمليات بعد</div>';
    hist.forEach(h => b.append(UI.el('div', { style: { borderBottom: '1px solid #e2e8f0', padding: '8px', direction: 'ltr', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', fontSize: '18px', fontFamily: 'Cambria Math,serif' }, html: arNum(`<span class="mx">${listHTML(h.expr, false)}</span><b class="mx">= ${resultHTML(h.v)}</b>`) })));
    UI.modal({ title: 'سجل العمليات', body: b });
  }
  /* رسم التعبير والنتيجة كصورة وإدراجها على السبورة */
  async function insertToBoard() {
    if (!root.length) return UI.toast('اكتب عملية أولًا');
    if (!state.result && !state.err) equals(), refresh();
    const html = `<span class="mx">${listHTML(root, false)}</span>` + (state.result ? ` <span style="margin:0 8px">=</span> ${resultHTML(state.result)}` : '');
    const blob = await htmlToPng(arNum(html).replace(/٪/g, '%'), App.active.inkDefault);
    App.active.addImage(blob);
  }
  /* تحويل HTML الرياضي إلى صورة: تخطيط يدوي على لوحة */
  async function htmlToPng(html, color) {
    const tmp = UI.el('div', { style: { position: 'fixed', left: '-9999px', top: '0', fontSize: '44px', fontFamily: 'Cambria Math,Times New Roman,serif', color, direction: 'ltr', whiteSpace: 'nowrap', padding: '10px', display: 'inline-flex', alignItems: 'center' }, html });
    tmp.querySelectorAll('.fr>.n').forEach(n => n.style.borderBottomColor = color);
    tmp.querySelectorAll('.sq>.r').forEach(n => n.style.borderTopColor = color);
    document.body.append(tmp);
    const R0 = tmp.getBoundingClientRect(), sc = 2;
    const cv = document.createElement('canvas'); cv.width = Math.ceil(R0.width * sc); cv.height = Math.ceil(R0.height * sc);
    const c = cv.getContext('2d'); c.scale(sc, sc); c.fillStyle = color; c.strokeStyle = color; c.textBaseline = 'alphabetic';
    // نرسم كل عقدة نصية في موضعها، والخطوط (خط الكسر وخط الجذر)
    const walker = document.createTreeWalker(tmp, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (walker.nextNode()) {
      const t = walker.currentNode; if (!t.textContent.trim()) continue;
      const cs = getComputedStyle(t.parentElement);
      c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      for (let i = 0; i < t.textContent.length; i++) {
        range.setStart(t, i); range.setEnd(t, i + 1); const r = range.getBoundingClientRect();
        if (!r.width) continue; const m = c.measureText(t.textContent[i]);
        c.fillText(t.textContent[i], r.left - R0.left, r.top - R0.top + (r.height + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      }
    }
    tmp.querySelectorAll('.fr>.n').forEach(n => { const r = n.getBoundingClientRect(); c.lineWidth = 2; c.beginPath(); c.moveTo(r.left - R0.left, r.bottom - R0.top); c.lineTo(r.right - R0.left, r.bottom - R0.top); c.stroke(); });
    tmp.querySelectorAll('.sq>.r').forEach(n => { const r = n.getBoundingClientRect(); c.lineWidth = 2; c.beginPath(); c.moveTo(r.left - R0.left, r.top - R0.top); c.lineTo(r.right - R0.left, r.top - R0.top); c.stroke(); });
    tmp.remove();
    return UI.canvasBlob(cv);
  }
  /* تقييم نص (لراسم الدوال) مثل: x^2-3x+2 أو sin(x) */
  function parseStr(s) {
    const list = []; let i = 0;
    const fns = [['asin', 'sin⁻¹('], ['acos', 'cos⁻¹('], ['atan', 'tan⁻¹('], ['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['log', 'log('], ['ln', 'ln('], ['sqrt', 'S'], ['abs', 'A'], ['pi', 'π'], ['exp', 'e^(']];
    const group = j => { let dep = 0, k = j; for (; k < s.length; k++) { if (s[k] === '(') dep++; if (s[k] === ')') { dep--; if (!dep) break; } } return k; };
    while (i < s.length) {
      const rest = s.slice(i), f = fns.find(([n]) => rest.startsWith(n));
      if (f) {
        i += f[0].length;
        if (f[1] === 'π') { list.push(ch('π')); continue; }
        if (f[1] === 'S' || f[1] === 'A') {
          if (s[i] !== '(') throw new Error('Syntax ERROR');
          const j = group(i), inner = parseStr(s.slice(i + 1, j)); i = j + 1;
          list.push(f[1] === 'S' ? { t: 'sqrt', a: inner } : { t: 'abs', a: inner }); continue;
        }
        list.push(ch(f[1])); if (s[i] === '(') i++; continue;
      }
      const c = s[i];
      if (c === '^') {
        let e;
        if (s[i + 1] === '(') { const j = group(i + 1); e = s.slice(i + 2, j); i = j + 1; }
        else { const m = rest.slice(1).match(/^-?[0-9.]+|^[a-z]/); e = m ? m[0] : ''; i += 1 + e.length; }
        list.push({ t: 'pow', e: parseStr(e) }); continue;
      }
      const map = { '*': '×', '/': '÷', '-': '−', 'X': 'x' };
      list.push(ch(map[c] || c)); i++;
    }
    return list;
  }
  function evalString(s, x) {
    s = String(s).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/٫/g, '.').replace(/\s+/g, '').replace(/\*\*/g, '^').replace(/²/g, '^2').replace(/³/g, '^3').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    return evalList(parseStr(s), x).f;
  }
  return { open, key, evalString, htmlToPng, state };
})();
