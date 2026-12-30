/* عارض الكتب: عرض ملف PDF ككتاب بصفحتين متقابلتين مع تقليب ثلاثي الأبعاد، والكتابة بالقلم على الصفحات */
const Book = (() => {
  const { el } = UI;
  let V = null; // حالة الكتاب المفتوح
  const COLORS = ['#111827', '#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#9333ea'];

  /* ===== الاختيار والفتح ===== */
  async function open() {
    const saved = (await DB.all('media')).filter(r => String(r.key).startsWith('book:')).sort((a, b) => (b.value.updated || 0) - (a.value.updated || 0));
    const B = App.active, hasPages = B.pages && B.pages().length > 0;
    let m;
    const item = (ic, t, s, fn) => el('div', { class: 'menu-item', onclick: () => { m.close(); fn(); } }, el('div', { class: 'ic', html: IC.svg(ic) }), el('b', {}, t), el('small', {}, s));
    const list = el('div', { class: 'lib-grid' });
    if (!saved.length) list.append(el('div', { class: 'empty' }, 'لا توجد كتب محفوظة بعد'));
    saved.forEach(({ key, value: v }) => list.append(el('div', { class: 'lib-card' },
      el('img', { src: v.thumb || 'icons/icon-192.png', style: { cursor: 'pointer' }, onclick: () => { m.close(); show({ id: key.slice(5), name: v.name, pages: v.pages, ann: v.ann || {} }); } }),
      el('div', { class: 'meta' }, el('b', {}, v.name), el('small', {}, arNum(`${v.pages.length} صفحة`))),
      el('div', { class: 'acts' },
        el('button', { onclick: () => { m.close(); show({ id: key.slice(5), name: v.name, pages: v.pages, ann: v.ann || {} }); } }, 'فتح'),
        el('button', { onclick: async () => { if (await UI.confirm('حذف الكتاب', `حذف «${v.name}» من كتبي؟`)) { await DB.del('media', key); m.close(); open(); } } }, 'حذف')))));
    m = UI.modal({ title: 'عارض الكتب', wide: true, body: el('div', {},
      el('div', { class: 'menu-grid' },
        item('book', 'فتح كتاب PDF', 'من جهازك', async () => { const [f] = await UI.pickFile('.pdf,application/pdf'); if (!f) return; try { const pages = await Media.pdfToBlobs(f, 'تجهيز الكتاب: ' + f.name); show({ id: null, name: f.name.replace(/\.pdf$/i, ''), pages, ann: {} }); } catch (e) { console.error(e); UI.toast('تعذر فتح الملف'); } }),
        item('image', 'صور كصفحات', 'اختر صورًا بالترتيب', async () => { const fs = await UI.pickFile('image/*', true); if (fs.length) show({ id: null, name: 'كتاب صور', pages: fs, ann: {} }); }),
        hasPages ? item('page', 'الملف المفتوح في السبورة', arNum(`${B.pages().length} صفحة`), () => show({ id: null, name: B.docName || 'كتاب', pages: B.pages().map(p => B.assets[p.asset].blob), ann: {} })) : null),
      el('div', { class: 'section-t' }, 'كتبي المحفوظة'), list) });
  }

  /* ===== بناء العارض ===== */
  function show(book) {
    close(true);
    V = { ...book, urls: [], imgs: [], s: 0, tool: 'flip', color: '#dc2626', width: 4, hist: [], dirty: false, anim: null };
    V.imgs = V.pages.map(b => { const u = URL.createObjectURL(b); V.urls.push(u); const i = new Image(); i.src = u; i.onload = () => { if (V && V.imgs[0] === i) layout(); else V && paint(); }; return i; });
    const root = V.root = el('div', { id: 'book' });
    const bar = el('div', { class: 'bk-bar' });
    const tb = (ic, t, fn, k) => { const b = el('button', { class: 'bk-t', title: t, html: IC.svg(ic) + `<span>${t}</span>`, onclick: fn }); if (k) b.dataset.k = k; return b; };
    V.label = el('span', { class: 'bk-pg' });
    const colors = el('div', { class: 'bk-colors' }, ...COLORS.map(c => el('span', { class: 'bk-sw', style: { background: c }, 'data-c': c, onclick: () => { V.color = c; if (V.tool === 'flip' || V.tool === 'eraser') setTool('pen'); syncBar(); } })));
    const wid = el('input', { type: 'range', min: 1, max: 14, value: V.width, oninput: e => V.width = +e.target.value, title: 'السماكة' });
    bar.append(tb('close', 'إغلاق', () => close()), el('b', { class: 'bk-title' }, V.name), V.label,
      el('span', { class: 'bk-sep' }),
      tb('hand', 'تقليب', () => setTool('flip'), 'flip'), tb('pen', 'قلم', () => setTool('pen'), 'pen'), tb('highlighter', 'تظليل', () => setTool('hl'), 'hl'), tb('eraser', 'ممحاة', () => setTool('eraser'), 'eraser'),
      colors, wid, tb('undo', 'تراجع', undo),
      el('span', { class: 'bk-sep' }),
      tb('export', 'إلى السبورة', toBoard), tb('save', 'حفظ', save, 'save'), tb('full', 'ملء الشاشة', () => document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen && root.requestFullscreen().catch(() => { })));
    V.stage = el('div', { class: 'bk-stage' });
    V.book = el('div', { class: 'bk-book' });
    V.stage.append(V.book);
    const prev = el('button', { class: 'bk-arrow bk-right', title: 'الصفحة السابقة', html: '›', onclick: () => go(-1) });
    const next = el('button', { class: 'bk-arrow bk-left', title: 'الصفحة التالية', html: '‹', onclick: () => go(1) });
    V.slider = el('input', { type: 'range', class: 'bk-slider', min: 0, max: 0, value: 0, dir: 'rtl', oninput: e => { V.s = +e.target.value; paint(); } });
    root.append(bar, V.stage, prev, next, el('div', { class: 'bk-foot' }, V.slider));
    document.body.append(root);
    bindPointer(); bindKeys();
    V.ro = new ResizeObserver(() => layout()); V.ro.observe(V.stage);
    syncBar(); layout();
  }
  function setTool(t) { V.tool = t; syncBar(); V.book.style.cursor = t === 'flip' ? 'grab' : t === 'eraser' ? 'cell' : 'crosshair'; }
  function syncBar() {
    V.root.querySelectorAll('.bk-t[data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === V.tool));
    V.root.querySelectorAll('.bk-sw').forEach(s => s.classList.toggle('on', s.dataset.c === V.color));
    const sv = V.root.querySelector('.bk-t[data-k=save]'); sv && sv.classList.toggle('dirty', V.dirty);
  }

  /* ===== التخطيط: صفحتان متقابلتان أو صفحة واحدة ===== */
  function spreadsFor(n, two) {
    if (!two) return Array.from({ length: n }, (_, i) => ({ r: null, l: i }));
    // كتاب عربي: الغلاف وحده ثم كل صفحتين معًا (اليمنى ثم اليسرى)
    const out = [{ r: null, l: 0 }];
    for (let i = 1; i < n; i += 2) out.push({ r: i, l: i + 1 < n ? i + 1 : null });
    return out;
  }
  function layout() {
    if (!V) return;
    const W = V.stage.clientWidth, H = V.stage.clientHeight, im = V.imgs.find(i => i.naturalWidth) || { naturalWidth: 1, naturalHeight: 1.414 };
    const a = im.naturalHeight / im.naturalWidth;
    const two = W / H > 1.05 / a && W > 700;
    const curPage = V.spreads ? pagesOf(V.spreads[V.s])[0] : 0;
    V.two = two; V.spreads = spreadsFor(V.pages.length, two);
    V.s = Math.max(0, V.spreads.findIndex(sp => sp.r === curPage || sp.l === curPage));
    let pw = Math.min((H - 24) / a, two ? (W - 120) / 2 : W - 110); pw = Math.max(120, pw);
    V.pw = Math.round(pw); V.ph = Math.round(pw * a);
    V.book.style.width = (two ? V.pw * 2 : V.pw) + 'px'; V.book.style.height = V.ph + 'px';
    V.book.innerHTML = '';
    V.slotL = slot('l'); V.slotR = two ? slot('r') : null;
    if (two) V.book.append(V.slotR.el, V.slotL.el, el('div', { class: 'bk-spine' })); else V.book.append(V.slotL.el);
    V.slider.max = V.spreads.length - 1;
    paint();
  }
  function slot(side) {
    const d = el('div', { class: 'bk-slot bk-' + side, style: { width: V.pw + 'px', height: V.ph + 'px' } }), cv = el('canvas');
    const dpr = Math.min(2.5, devicePixelRatio || 1); cv.width = V.pw * dpr; cv.height = V.ph * dpr; cv.style.width = V.pw + 'px'; cv.style.height = V.ph + 'px';
    d.append(cv); return { el: d, cv, side, page: null };
  }
  const pagesOf = sp => [sp.r, sp.l].filter(x => x != null);
  function renderPage(cv, i, shade) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
    if (i == null || i < 0 || i >= V.pages.length) return;
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    const im = V.imgs[i]; if (im && im.complete && im.naturalWidth) c.drawImage(im, 0, 0, W, H);
    for (const s of V.ann[i] || []) drawAnn(c, s, W, H);
    if (shade) { // ظل الطيّ قرب الكعب
      const g = shade === 'l' ? c.createLinearGradient(W, 0, W - W * 0.08, 0) : c.createLinearGradient(0, 0, W * 0.08, 0);
      g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
  }
  function drawAnn(c, s, W, H) {
    drawStroke(c, { pen: s.pen === 'hl' ? 'highlighter' : 'pen', color: s.color, width: s.w * W / 1000, alpha: 0.35, nop: 1, pts: s.pts.map(p => [p[0] * W, p[1] * H, 0.5]) });
  }
  function paint() {
    if (!V || !V.spreads) return;
    V.s = Math.max(0, Math.min(V.spreads.length - 1, V.s));
    const sp = V.spreads[V.s];
    V.slotL.page = sp.l; renderPage(V.slotL.cv, sp.l, V.two ? 'l' : null); V.slotL.el.classList.toggle('empty', sp.l == null);
    if (V.slotR) { V.slotR.page = sp.r; renderPage(V.slotR.cv, sp.r, 'r'); V.slotR.el.classList.toggle('empty', sp.r == null); }
    const ps = pagesOf(sp).map(x => x + 1);
    V.label.textContent = arNum(ps.length > 1 ? `صفحة ${ps[0]} و ${ps[1]} من ${V.pages.length}` : `صفحة ${ps[0] || 1} من ${V.pages.length}`);
    V.slider.value = V.s;
  }

  /* ===== التقليب ثلاثي الأبعاد ===== */
  function go(dir) {
    if (!V || V.anim) return;
    const to = V.s + dir; if (to < 0 || to >= V.spreads.length) return;
    const cur = V.spreads[V.s], nxt = V.spreads[to], two = V.two;
    // الصفحة التي تنقلب: التالي ← الصفحة اليسرى تنقلب نحو اليمين ، السابق ← الصفحة اليمنى تنقلب نحو اليسار
    const fwd = dir > 0, base = fwd ? V.slotL : (two ? V.slotR : V.slotL);
    const fl = el('div', { class: 'bk-flip ' + (fwd ? 'fwd' : 'back') + (two ? '' : ' single') });
    Object.assign(fl.style, { width: V.pw + 'px', height: V.ph + 'px', left: base.el.offsetLeft + 'px' });
    const mk = () => { const cv = el('canvas'); cv.width = base.cv.width; cv.height = base.cv.height; cv.style.width = V.pw + 'px'; cv.style.height = V.ph + 'px'; return cv; };
    const front = mk(), back = mk(), shF = el('div', { class: 'bk-sh' }), shB = el('div', { class: 'bk-sh' });
    const fF = el('div', { class: 'bk-face front' }, front, shF), fB = el('div', { class: 'bk-face back' }, back, shB);
    fl.append(fF, fB);
    let startA = 0, endA;
    if (two) {
      if (fwd) { renderPage(front, cur.l, 'l'); renderPage(back, nxt.r, 'r'); renderPage(V.slotL.cv, nxt.l, 'l'); V.slotL.el.classList.toggle('empty', nxt.l == null); endA = 180; }
      else { renderPage(front, cur.r, 'r'); renderPage(back, nxt.l, 'l'); renderPage(V.slotR.cv, nxt.r, 'r'); V.slotR.el.classList.toggle('empty', nxt.r == null); endA = -180; }
    } else {
      // صفحة واحدة: التالي تنقلب الحالية نحو اليمين، والسابق تعود الصفحة من اليمين
      if (fwd) { renderPage(front, cur.l); back.getContext('2d').fillStyle = '#f1f5f9'; back.getContext('2d').fillRect(0, 0, back.width, back.height); renderPage(V.slotL.cv, nxt.l); endA = 180; }
      else { renderPage(front, nxt.l); back.getContext('2d').fillStyle = '#f1f5f9'; back.getContext('2d').fillRect(0, 0, back.width, back.height); startA = 180; endA = 0; fl.classList.remove('back'); fl.classList.add('fwd'); }
    }
    V.book.append(fl);
    const t0 = performance.now(), D = 720;
    const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const step = now => {
      const k = Math.min(1, (now - t0) / D), e = ease(k), a = startA + (endA - startA) * e;
      fl.style.transform = `rotateY(${a}deg)`;
      const sh = Math.sin(Math.abs(a) * Math.PI / 180); shF.style.opacity = (sh * 0.45).toFixed(3); shB.style.opacity = (sh * 0.45).toFixed(3);
      fl.style.boxShadow = `0 0 ${Math.round(30 * sh)}px rgba(0,0,0,${(0.35 * sh).toFixed(2)})`;
      if (k < 1) V.anim = requestAnimationFrame(step);
      else { fl.remove(); V.anim = null; V.s = to; paint(); }
    };
    V.anim = requestAnimationFrame(step);
  }

  /* ===== الكتابة على الصفحات والتقليب بالسحب ===== */
  function bindPointer() {
    let cur = null;
    const hitSlot = e => { for (const s of [V.slotL, V.slotR]) { if (!s || s.page == null) continue; const r = s.cv.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return { s, r }; } return null; };
    const norm = (e, r) => [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))];
    V.stage.addEventListener('pointerdown', e => {
      if (V.anim || e.button === 2) return;
      V.stage.setPointerCapture(e.pointerId);
      const fingerFlip = V.tool !== 'flip' && e.pointerType === 'touch' && App.st.fingerScroll;
      if (V.tool === 'flip' || fingerFlip) { cur = { kind: 'swipe', x: e.clientX, y: e.clientY, t: performance.now() }; return; }
      const h = hitSlot(e); if (!h) return;
      if (V.tool === 'eraser') { cur = { kind: 'erase', s: h.s, r: h.r }; erase(h.s, norm(e, h.r)); return; }
      const st = { pen: V.tool === 'hl' ? 'hl' : 'pen', color: V.tool === 'hl' && V.color === '#111827' ? '#facc15' : V.color, w: (V.tool === 'hl' ? V.width * 4 : V.width) * 1000 / V.pw * 0.9, pts: [norm(e, h.r)] };
      cur = { kind: 'draw', s: h.s, r: h.r, st };
    });
    V.stage.addEventListener('pointermove', e => {
      if (!cur) return;
      if (cur.kind === 'draw') {
        const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        for (const ev of evs.length ? evs : [e]) cur.st.pts.push(norm(ev, cur.r));
        renderPage(cur.s.cv, cur.s.page, V.two ? cur.s.side : null); const c = cur.s.cv.getContext('2d'); drawAnn(c, cur.st, cur.s.cv.width, cur.s.cv.height);
      } else if (cur.kind === 'erase') erase(cur.s, norm(e, cur.r));
    });
    const up = e => {
      if (!cur) return; const c = cur; cur = null;
      if (c.kind === 'swipe') {
        const dx = e.clientX - c.x, dy = e.clientY - c.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx > 0 ? 1 : -1); // السحب لليمين = الصفحة التالية (كتاب عربي)
        else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && performance.now() - c.t < 350) { const r = V.book.getBoundingClientRect(); if (e.clientX < r.left + r.width * 0.3) go(1); else if (e.clientX > r.right - r.width * 0.3) go(-1); }
        return;
      }
      if (c.kind === 'draw' && c.st.pts.length) {
        if (c.st.pts.length === 1) c.st.pts.push([c.st.pts[0][0] + 0.0005, c.st.pts[0][1] + 0.0005]);
        c.st.pts = c.st.pts.map(p => [+p[0].toFixed(4), +p[1].toFixed(4)]);
        (V.ann[c.s.page] = V.ann[c.s.page] || []).push(c.st); V.hist.push({ t: 'add', p: c.s.page, st: c.st }); V.dirty = true; syncBar();
        renderPage(c.s.cv, c.s.page, V.two ? c.s.side : null);
      }
    };
    V.stage.addEventListener('pointerup', up); V.stage.addEventListener('pointercancel', up);
  }
  function erase(s, [x, y]) {
    const arr = V.ann[s.page]; if (!arr || !arr.length) return;
    const R = 0.02, keep = [];
    let removed = false;
    for (const st of arr) { const hit = st.pts.some((p, i) => i && segDist2(x, y, st.pts[i - 1], p) < R * R); if (hit) { V.hist.push({ t: 'del', p: s.page, st }); removed = true; } else keep.push(st); }
    if (removed) { V.ann[s.page] = keep; V.dirty = true; syncBar(); renderPage(s.cv, s.page, V.two ? s.side : null); }
  }
  function undo() {
    const h = V.hist.pop(); if (!h) return;
    if (h.t === 'add') V.ann[h.p] = (V.ann[h.p] || []).filter(x => x !== h.st); else (V.ann[h.p] = V.ann[h.p] || []).push(h.st);
    V.dirty = true; syncBar(); paint();
  }
  let keyH = null;
  function bindKeys() {
    keyH = e => { if (!V || e.target.closest('input,textarea')) return; if (e.key === 'ArrowLeft' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(1); } else if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); e.stopPropagation(); go(-1); } else if (e.key === 'Escape') close(); else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.stopPropagation(); undo(); } };
    addEventListener('keydown', keyH, true);
  }

  /* ===== إرسال الصفحة للسبورة، الحفظ، الإغلاق ===== */
  async function toBoard() {
    const sp = V.spreads[V.s], ps = pagesOf(sp); if (!ps.length) return;
    const im = V.imgs[ps[0]], W = Math.min(1600, im.naturalWidth || 1200), H = Math.round(W * (im.naturalHeight || 1.414) / (im.naturalWidth || 1));
    const cv = document.createElement('canvas'); cv.width = W * ps.length; cv.height = H;
    const c = cv.getContext('2d');
    // في الكتاب العربي: الصفحة اليمنى أولًا
    [...ps].reverse().forEach((p, k) => { const t = document.createElement('canvas'); t.width = W; t.height = H; renderPage(t, p); c.drawImage(t, k * W, 0); });
    const B = App.active; await B.addImage(await UI.canvasBlob(cv, 'image/jpeg', 0.9), { w: ps.length > 1 ? 1000 : 600 });
    UI.toast('تم إرسال الصفحة إلى السبورة — أغلق العارض لتراها');
  }
  async function save() {
    let name = V.name;
    if (!V.id) { name = await UI.ask('حفظ الكتاب في «كتبي»', 'اسم الكتاب', V.name); if (!name) return false; V.id = DB.uid(); V.name = name; V.root.querySelector('.bk-title').textContent = name; }
    const t = document.createElement('canvas'); t.width = 220; t.height = Math.round(220 * (V.imgs[0].naturalHeight || 1.414) / (V.imgs[0].naturalWidth || 1)); renderPage(t, 0);
    await DB.put('media', 'book:' + V.id, { name: V.name, pages: V.pages, ann: V.ann, updated: Date.now(), thumb: t.toDataURL('image/jpeg', 0.7) });
    V.dirty = false; syncBar(); UI.toast('✓ تم حفظ الكتاب مع الكتابة عليه في «كتبي»');
    return true;
  }
  async function close(force) {
    if (!V) return;
    if (!force && V.dirty) {
      const r = await new Promise(res => { let done = false; UI.modal({ title: 'حفظ الكتابة؟', body: '<p>كتبت على صفحات الكتاب ولم تحفظ. هل تريد الحفظ في «كتبي»؟</p>', buttons: [
        { label: 'حفظ', onClick: async () => { done = true; res(await save() ? 'ok' : 'cancel'); } }, { label: 'لا تحفظ', cls: 'warn', onClick: () => { done = true; res('ok'); } }, { label: 'إلغاء', cls: 'sec', onClick: () => { done = true; res('cancel'); } }], onClose: () => { if (!done) res('cancel'); } }); });
      if (r === 'cancel') return;
    }
    if (V.anim) cancelAnimationFrame(V.anim);
    V.ro && V.ro.disconnect(); removeEventListener('keydown', keyH, true);
    V.urls.forEach(u => URL.revokeObjectURL(u)); V.root.remove();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
    V = null;
  }
  return { open, show, close, get isOpen() { return !!V; }, get dirty() { return !!(V && V.dirty); } };
})();
