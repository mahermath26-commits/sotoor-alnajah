/* محرك السبورة: رسم متجهي، تمرير بالإصبع، تكبير، تحديد، ممحاة، أشكال، ملاحظات */
const BG_COLORS = [
  { k: 'white', n: 'أبيض', c: '#ffffff', ink: '#111827' }, { k: 'cream', n: 'كريمي', c: '#fdf8ec', ink: '#111827' },
  { k: 'green', n: 'سبورة خضراء', c: '#1f4d3a', ink: '#ffffff' }, { k: 'black', n: 'أسود', c: '#14161a', ink: '#ffffff' },
  { k: 'navy', n: 'كحلي', c: '#13294b', ink: '#ffffff' }, { k: 'gray', n: 'رمادي فاتح', c: '#eef1f5', ink: '#111827' }
];
const BG_PATTERNS = [
  { k: 'none', n: 'سادة' }, { k: 'grid', n: 'مربعات' }, { k: 'smallgrid', n: 'مربعات صغيرة' }, { k: 'lines', n: 'مسطر' },
  { k: 'dots', n: 'نقاط' }, { k: 'coord', n: 'مستوى إحداثي' }, { k: 'iso', n: 'نقاط متساوية القياس' }, { k: 'music', n: 'أربع خطوط (خط)' }
];

class Board {
  constructor(app, host, id) {
    this.app = app; this.id = id;
    const { el } = UI;
    this.el = el('div', { class: 'pane' });
    this.main = el('canvas', { class: 'main' });
    this.live = el('canvas', { class: 'live' });
    this.overlay = el('div', { class: 'overlay' });
    this.scroll = el('div', { class: 'vscroll' }, el('i'));
    this.thumb = this.scroll.firstChild;
    this.zLabel = el('span', { class: 'z' }, '100%');
    const nb = (ic, t, fn) => el('button', { title: t, html: IC.svg(ic), onclick: fn });
    this.pgLabel = el('button', { class: 'pg', title: 'اضغط لعرض كل الصفحات والانتقال إليها', onclick: () => this.pagesMenu() }, '');
    this.pgBox = el('div', { class: 'pgbox hidden' },
      nb('up', 'الصفحة السابقة', () => this.gotoPage(this.currentPage() - 1)), this.pgLabel, nb('down', 'الصفحة التالية', () => this.gotoPage(this.currentPage() + 1)));
    this.nav = el('div', { class: 'pagenav' }, this.pgBox,
      nb('up', 'للأعلى', () => this.scrollBy(-0.85)), nb('down', 'للأسفل', () => this.scrollBy(0.85)),
      nb('minus', 'تصغير', () => this.zoomAt(1 / 1.2)), this.zLabel, nb('plus', 'تكبير', () => this.zoomAt(1.2)),
      nb('fit', 'ملاءمة العرض', () => this.fitWidth()));
    this.el.append(this.main, this.live, this.overlay, this.scroll, this.nav);
    host.append(this.el);
    this.ctx = this.main.getContext('2d');
    this.lctx = this.live.getContext('2d');
    this.objects = []; this.assets = {};
    this.bg = 'white'; this.pattern = 'none';
    this.view = { x: 0, y: 0, z: 1 };
    this.sel = new Set();
    this.hist = []; this.fut = [];
    this.docId = null; this.docName = null;
    this.pointers = new Map();
    this.op = null; this.laser = [];
    this.dpr = Math.max(1, Math.min(3, devicePixelRatio || 1));
    new ResizeObserver(() => this.resize()).observe(this.el);
    this.bindEvents(); this.bindScroll();
    this.snapshot(true);
  }
  get st() { return this.app.st; }
  get inkDefault() { return (BG_COLORS.find(b => b.k === this.bg) || BG_COLORS[0]).ink; }
  get bgColor() { return (BG_COLORS.find(b => b.k === this.bg) || BG_COLORS[0]).c; }

  resize() {
    const r = this.el.getBoundingClientRect();
    this.W = Math.max(1, r.width); this.H = Math.max(1, r.height);
    for (const c of [this.main, this.live]) {
      c.width = Math.round(this.W * this.dpr); c.height = Math.round(this.H * this.dpr);
      c.style.width = this.W + 'px'; c.style.height = this.H + 'px';
    }
    this.render(); this.renderLive();
  }
  /* تحويل الإحداثيات */
  toWorld(sx, sy) { return [this.view.x + sx / this.view.z, this.view.y + sy / this.view.z]; }
  toScreen(wx, wy) { return [(wx - this.view.x) * this.view.z, (wy - this.view.y) * this.view.z]; }
  evPos(e) { const r = this.live.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

  /* ===== الأصول (الصور) ===== */
  addAsset(blob, key) {
    key = key || 'a' + DB.uid();
    const a = { blob, img: null };
    this.assets[key] = a;
    const url = URL.createObjectURL(blob);
    const im = new Image();
    im.onload = () => { a.img = im; this.render(); };
    im.src = url;
    a.ready = new Promise(r => { im.addEventListener('load', r); im.addEventListener('error', r); });
    return key;
  }

  /* ===== السجل (تراجع/إعادة) ===== */
  ser() { return JSON.stringify(this.objects, (k, v) => k.startsWith('_') ? undefined : v); }
  snapshot(initial) {
    const s = this.ser();
    if (this.hist.length && this.hist[this.hist.length - 1] === s) return;
    this.hist.push(s); if (this.hist.length > 80) this.hist.shift();
    if (!initial) { this.fut = []; this.changed(); }
  }
  undo() { if (this.hist.length < 2) return; this.fut.push(this.hist.pop()); this.objects = JSON.parse(this.hist[this.hist.length - 1]); this.sel.clear(); this.changed(); this.render(); }
  redo() { if (!this.fut.length) return; const s = this.fut.pop(); this.hist.push(s); this.objects = JSON.parse(s); this.sel.clear(); this.changed(); this.render(); }
  changed() { this.app.onBoardChanged(this); }

  /* ===== الحدود والاختبار ===== */
  bbox(o) {
    if (o._b) return o._b;
    let b;
    switch (o.type) {
      case 'stroke': {
        let a = Infinity, c = Infinity, d = -Infinity, f = -Infinity;
        for (const p of o.pts) { if (p[0] < a) a = p[0]; if (p[1] < c) c = p[1]; if (p[0] > d) d = p[0]; if (p[1] > f) f = p[1]; }
        const m = o.width / 2 + 1; b = [a - m, c - m, d + m, f + m]; break;
      }
      case 'shape': { const m = o.width + 4; b = [Math.min(o.x1, o.x2) - m, Math.min(o.y1, o.y2) - m, Math.max(o.x1, o.x2) + m, Math.max(o.y1, o.y2) + m]; break; }
      case 'arc': b = [o.cx - o.r - o.width, o.cy - o.r - o.width, o.cx + o.r + o.width, o.cy + o.r + o.width]; break;
      case 'text': { const [w, h] = this.textSize(o); b = [o.x, o.y, o.x + w, o.y + h]; break; }
      default: b = [o.x, o.y, o.x + o.w, o.y + o.h];
    }
    o._b = b; return b;
  }
  inval(o) { delete o._b; if (o.children) o.children.forEach(c => this.inval(c)); }
  textSize(o) {
    if (o._ts) return o._ts;
    const c = this.lctx; c.save(); c.font = this.textFont(o);
    const lines = String(o.text).split('\n'); let w = 10;
    lines.forEach(l => { w = Math.max(w, c.measureText(l).width); });
    c.restore(); o._ts = [w + 4, lines.length * o.size * 1.35 + 4]; return o._ts;
  }
  textFont(o) { return `${o.bold ? 'bold ' : ''}${o.size}px ${o.font || '"Segoe UI",Tahoma,"Noto Sans Arabic",sans-serif'}`; }
  hit(o, x, y, tol = 6) {
    const b = this.bbox(o);
    if (x < b[0] - tol || x > b[2] + tol || y < b[1] - tol || y > b[3] + tol) return false;
    if (o.type === 'stroke') {
      const r = o.width / 2 + tol, r2 = r * r, P = o.pts;
      if (P.length === 1) return (P[0][0] - x) ** 2 + (P[0][1] - y) ** 2 < r2;
      for (let i = 1; i < P.length; i++) if (segDist2(x, y, P[i - 1], P[i]) < r2) return true;
      return false;
    }
    if (o.type === 'shape' && ['line', 'arrow', 'darrow', 'dline', 'segment', 'ray'].includes(o.kind)) {
      const r = o.width / 2 + tol; return segDist2(x, y, [o.x1, o.y1], [o.x2, o.y2]) < r * r;
    }
    if (o.type === 'arc') { const d = Math.hypot(x - o.cx, y - o.cy); return Math.abs(d - o.r) < o.width + tol; }
    return true;
  }
  topAt(x, y) {
    for (let i = this.objects.length - 1; i >= 0; i--) if (this.hit(this.objects[i], x, y, 6 / this.view.z)) return this.objects[i];
    return null;
  }
  noteAt(x, y) {
    for (let i = this.objects.length - 1; i >= 0; i--) { const o = this.objects[i]; if (o.type === 'note' && x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h) return o; }
    return null;
  }
  contentBounds() {
    let b = null;
    for (const o of this.objects) { const q = this.bbox(o); b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q.slice(); }
    return b;
  }

  /* ===== الرسم ===== */
  render() {
    if (this._raf) return;
    this._raf = requestAnimationFrame(() => { this._raf = 0; this.draw(); this.updateScroll(); });
  }
  draw() {
    const c = this.ctx, d = this.dpr, { x: vx, y: vy, z } = this.view;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.fillStyle = this.bgColor; c.fillRect(0, 0, this.W, this.H);
    this.drawPattern(c, vx, vy, z, this.W, this.H);
    c.setTransform(d * z, 0, 0, d * z, -vx * z * d, -vy * z * d);
    const vr = [vx, vy, vx + this.W / z, vy + this.H / z];
    for (const o of this.objects) {
      const b = this.bbox(o);
      if (b[2] < vr[0] || b[0] > vr[2] || b[3] < vr[1] || b[1] > vr[3]) continue;
      this.drawObj(c, o);
    }
    // التحديد
    if (this.sel.size) {
      c.setTransform(d, 0, 0, d, 0, 0);
      const sb = this.selBounds(); if (sb) {
        const [a, b2] = this.toScreen(sb[0], sb[1]), [e, f] = this.toScreen(sb[2], sb[3]);
        c.save(); c.strokeStyle = '#2563eb'; c.lineWidth = 1.5; c.setLineDash([6, 4]); c.strokeRect(a - 4, b2 - 4, e - a + 8, f - b2 + 8); c.setLineDash([]);
        const locked = [...this.sel].some(o => o.locked);
        if (!locked) for (const [hx, hy] of [[a - 4, b2 - 4], [e + 4, b2 - 4], [a - 4, f + 4], [e + 4, f + 4]]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(hx, hy, 9, 0, 7); c.fill(); c.stroke(); }
        c.restore();
      }
    }
    this.zLabel.textContent = arNum(Math.round(z * 100) + '%');
    // أرقام الصفحات تحت كل صفحة + مؤشر الصفحة الحالية
    const pages = this.pages();
    this.pgBox.classList.toggle('hidden', pages.length < 2 && !pages.length);
    if (pages.length) {
      c.setTransform(d * z, 0, 0, d * z, -vx * z * d, -vy * z * d);
      const dark = this.inkDefault === '#ffffff';
      pages.forEach((p, i) => {
        if (p.y + p.h + 40 < vr[1] || p.y > vr[3]) return;
        const fz = 15, tx = p.x + p.w / 2, ty = p.y + p.h + 22;
        c.save(); c.font = `bold ${fz}px Tahoma`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl';
        const t = `صفحة ${arNum(i + 1)} من ${arNum(pages.length)}`, w = c.measureText(t).width + 22;
        c.fillStyle = dark ? 'rgba(255,255,255,.14)' : 'rgba(37,99,235,.1)'; c.beginPath(); c.roundRect ? c.roundRect(tx - w / 2, ty - 13, w, 26, 13) : c.rect(tx - w / 2, ty - 13, w, 26); c.fill();
        c.fillStyle = dark ? '#e2e8f0' : '#1d4ed8'; c.fillText(t, tx, ty + 1); c.restore();
      });
      this.pgLabel.textContent = arNum(`${this.currentPage() + 1} من ${pages.length}`);
    }
  }
  drawPattern(c, vx, vy, z, W, H, forceInk) {
    const p = this.pattern; if (p === 'none') return;
    const dark = this.inkDefault === '#ffffff';
    const lc = dark ? 'rgba(255,255,255,.16)' : 'rgba(37,99,235,.16)';
    c.save(); c.strokeStyle = lc; c.fillStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(30,41,59,.35)'; c.lineWidth = 1;
    const grid = (step) => {
      const s = step * z; if (s < 5) return;
      const ox = -((vx * z) % s), oy = -((vy * z) % s);
      c.beginPath();
      for (let x = ox; x < W; x += s) { c.moveTo(Math.round(x) + .5, 0); c.lineTo(Math.round(x) + .5, H); }
      for (let y = oy; y < H; y += s) { c.moveTo(0, Math.round(y) + .5); c.lineTo(W, Math.round(y) + .5); }
      c.stroke();
    };
    if (p === 'grid') grid(40);
    else if (p === 'smallgrid') { grid(20); c.strokeStyle = dark ? 'rgba(255,255,255,.28)' : 'rgba(37,99,235,.28)'; grid(100); }
    else if (p === 'lines' || p === 'music') {
      const s = (p === 'music' ? 18 : 42) * z, oy = -((vy * z) % (p === 'music' ? s * 6 : s));
      c.beginPath();
      if (p === 'lines') for (let y = oy; y < H; y += s) { c.moveTo(0, y); c.lineTo(W, y); }
      else for (let y = oy; y < H; y += s * 6) for (let i = 0; i < 4; i++) { c.moveTo(0, y + i * s); c.lineTo(W, y + i * s); }
      c.stroke();
    } else if (p === 'dots' || p === 'iso') {
      const s = 30 * z; if (s >= 6) {
        const r = Math.max(1, 1.6 * Math.min(z, 1.5)), sy = p === 'iso' ? s * 0.866 : s;
        const oy = -((vy * z) % (p === 'iso' ? sy * 2 : sy));
        let row = 0;
        for (let y = oy; y < H; y += sy, row++) {
          const sh = p === 'iso' && row % 2 ? s / 2 : 0, ox = -((vx * z) % s) + sh;
          for (let x = ox - s; x < W; x += s) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
        }
      }
    } else if (p === 'coord') {
      grid(40);
      const [ox, oy] = [(0 - vx) * z, (0 - vy) * z];
      c.strokeStyle = dark ? 'rgba(255,255,255,.7)' : 'rgba(30,41,59,.7)'; c.lineWidth = 1.6; c.beginPath();
      c.moveTo(0, oy); c.lineTo(W, oy); c.moveTo(ox, 0); c.lineTo(ox, H); c.stroke();
      c.font = '11px Tahoma'; c.textAlign = 'center'; c.textBaseline = 'top';
      const s = 40 * z, step = s < 22 ? 5 : 1;
      for (let i = Math.ceil(vx / 40); i * 40 < vx + W / z; i++) if (i && i % step === 0) c.fillText(arNum(i), (i * 40 - vx) * z, oy + 3);
      c.textAlign = 'right'; c.textBaseline = 'middle';
      for (let i = Math.ceil(vy / 40); i * 40 < vy + H / z; i++) if (i && i % step === 0) c.fillText(arNum(String(-i).replace('-', '−')), ox - 4, (i * 40 - vy) * z);
    }
    c.restore();
  }
  drawObj(c, o) {
    switch (o.type) {
      case 'stroke': drawStroke(c, o); break;
      case 'shape': Shapes.draw(c, o); break;
      case 'arc': c.save(); c.strokeStyle = o.color; c.lineWidth = o.width; c.lineCap = 'round'; if (o.dash) c.setLineDash([o.width * 3, o.width * 2]); c.beginPath(); c.arc(o.cx, o.cy, o.r, o.a0, o.a1, o.a1 < o.a0); c.stroke(); c.restore(); break;
      case 'image': {
        const a = this.assets[o.asset];
        c.save();
        if (o.page) { c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 12; c.fillStyle = '#fff'; c.fillRect(o.x, o.y, o.w, o.h); c.shadowColor = 'transparent'; }
        if (a && a.img) c.drawImage(a.img, o.x, o.y, o.w, o.h);
        else { c.fillStyle = '#e2e8f0'; c.fillRect(o.x, o.y, o.w, o.h); }
        c.restore(); break;
      }
      case 'text': {
        c.save(); c.font = this.textFont(o); c.fillStyle = o.color; c.textBaseline = 'top';
        const [w] = this.textSize(o), rtl = /[؀-ۿ]/.test(o.text);
        c.direction = rtl ? 'rtl' : 'ltr'; c.textAlign = rtl ? 'right' : 'left';
        String(o.text).split('\n').forEach((l, i) => c.fillText(l, rtl ? o.x + w - 2 : o.x + 2, o.y + 2 + i * o.size * 1.35));
        c.restore(); break;
      }
      case 'note': {
        c.save();
        c.shadowColor = 'rgba(0,0,0,.22)'; c.shadowBlur = 14; c.shadowOffsetY = 4;
        c.fillStyle = o.color || '#fffbea'; c.fillRect(o.x, o.y, o.w, o.h); c.shadowColor = 'transparent';
        c.fillStyle = o.head || '#f5c518'; c.fillRect(o.x, o.y, o.w, 28);
        c.fillStyle = '#1e293b'; c.font = 'bold 13px Tahoma'; c.textBaseline = 'middle'; c.textAlign = 'right'; c.direction = 'rtl';
        c.fillText('✥ ملاحظة — اسحب من هنا', o.x + o.w - 10, o.y + 14);
        c.textAlign = 'left'; c.font = 'bold 16px Tahoma'; c.fillText('✕', o.x + 9, o.y + 14);
        c.strokeStyle = 'rgba(37,99,235,.22)'; c.lineWidth = 1; c.beginPath();
        for (let y = o.y + 28 + (o.gap || 34); y < o.y + o.h - 4; y += (o.gap || 34)) { c.moveTo(o.x + 10, y); c.lineTo(o.x + o.w - 10, y); }
        c.stroke();
        c.strokeStyle = 'rgba(220,38,38,.35)'; c.beginPath(); c.moveTo(o.x + o.w - 34, o.y + 28); c.lineTo(o.x + o.w - 34, o.y + o.h); c.stroke();
        c.fillStyle = 'rgba(100,116,139,.6)'; c.beginPath(); c.moveTo(o.x, o.y + o.h); c.lineTo(o.x + 18, o.y + o.h); c.lineTo(o.x, o.y + o.h - 18); c.fill();
        c.beginPath(); c.rect(o.x, o.y + 28, o.w, o.h - 28); c.clip();
        c.translate(o.x, o.y);
        (o.children || []).forEach(ch => this.drawObj(c, ch));
        c.restore(); break;
      }
    }
  }
  /* رسم منطقة من السبورة إلى لوحة (للتصدير واللقطات) */
  renderRegion(r, scale = 2, withBg = true) {
    const W = Math.max(1, Math.round((r[2] - r[0]) * scale)), H = Math.max(1, Math.round((r[3] - r[1]) * scale));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    if (withBg) { c.fillStyle = this.bgColor; c.fillRect(0, 0, W, H); this.drawPattern(c, r[0], r[1], scale, W, H); }
    c.setTransform(scale, 0, 0, scale, -r[0] * scale, -r[1] * scale);
    for (const o of this.objects) { const b = this.bbox(o); if (b[2] < r[0] || b[0] > r[2] || b[3] < r[1] || b[1] > r[3]) continue; this.drawObj(c, o); }
    return cv;
  }

  /* الطبقة الحية: معاينة أثناء الرسم + الليزر + الممحاة */
  renderLive() {
    if (this._rafL) return;
    this._rafL = requestAnimationFrame(() => { this._rafL = 0; this.drawLive(); });
  }
  drawLive() {
    const c = this.lctx, d = this.dpr, { x: vx, y: vy, z } = this.view;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.W, this.H);
    const op = this.op;
    c.setTransform(d * z, 0, 0, d * z, -vx * z * d, -vy * z * d);
    if (op && op.kind === 'stroke') {
      if (op.note) { c.save(); c.beginPath(); c.rect(op.note.x, op.note.y + 28, op.note.w, op.note.h - 28); c.clip(); c.translate(op.note.x, op.note.y); drawStroke(c, op.obj); c.restore(); }
      else drawStroke(c, op.obj);
    }
    if (op && op.kind === 'shape' && op.obj) Shapes.draw(c, op.obj);
    if (op && op.kind === 'compass') {
      c.save(); c.strokeStyle = this.st.color; c.lineWidth = 1.5 / z; c.setLineDash([6 / z, 5 / z]);
      c.beginPath(); c.arc(op.cx, op.cy, op.r, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(op.cx, op.cy); c.lineTo(op.cx + op.r * Math.cos(op.ang), op.cy + op.r * Math.sin(op.ang)); c.stroke();
      c.fillStyle = '#dc2626'; c.beginPath(); c.arc(op.cx, op.cy, 4 / z, 0, 7); c.fill();
      c.font = `${14 / z}px Tahoma`; c.fillStyle = '#2563eb'; c.fillText('نق = ' + arNum((op.r / 40).toFixed(1)), op.cx + 8 / z, op.cy - 8 / z);
      if (op.arc) { c.strokeStyle = this.st.color; c.lineWidth = this.st.width; c.lineCap = 'round'; c.beginPath(); c.arc(op.cx, op.cy, op.r, op.a0, op.a0 + op.sweep, op.sweep < 0); c.stroke(); }
      c.restore();
    }
    c.setTransform(d, 0, 0, d, 0, 0);
    if (op && (op.kind === 'marquee' || op.kind === 'region')) {
      const x = Math.min(op.sx, op.cx), y = Math.min(op.sy, op.cy), w = Math.abs(op.cx - op.sx), h = Math.abs(op.cy - op.sy);
      c.save(); c.strokeStyle = op.kind === 'region' ? '#dc2626' : '#2563eb'; c.setLineDash([6, 4]); c.lineWidth = 2; c.fillStyle = op.kind === 'region' ? 'rgba(220,38,38,.08)' : 'rgba(37,99,235,.08)';
      c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); c.restore();
    }
    if (this.eraserAt) {
      const [ex, ey] = this.eraserAt; c.save(); c.strokeStyle = '#64748b'; c.fillStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5;
      c.beginPath(); c.arc(ex, ey, this.st.eraserSize / 2, 0, 7); c.fill(); c.stroke(); c.restore();
    }
    // الليزر
    const now = performance.now();
    this.laser = this.laser.filter(p => now - p.t < 900);
    if (this.laser.length) {
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      for (let i = 1; i < this.laser.length; i++) {
        const a = this.laser[i - 1], b = this.laser[i]; if (b.t - a.t > 120 || b.brk) continue;
        const age = 1 - (now - b.t) / 900;
        c.strokeStyle = `rgba(239,68,68,${age})`; c.lineWidth = 6 * age + 2; c.shadowColor = 'rgba(255,0,0,.8)'; c.shadowBlur = 12;
        const [x1, y1] = this.toScreen(a.x, a.y), [x2, y2] = this.toScreen(b.x, b.y);
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      }
      const l = this.laser[this.laser.length - 1], [lx, ly] = this.toScreen(l.x, l.y);
      c.fillStyle = '#ff2d2d'; c.shadowBlur = 18; c.beginPath(); c.arc(lx, ly, 6, 0, 7); c.fill();
      c.restore();
      this.renderLive();
    }
    // البث المباشر: كتابة الطرف الآخر أثناء رسمها + مؤشر المعلم
    if (this.remoteStroke) { const r = this.remoteStroke; c.save(); c.setTransform(d * z, 0, 0, d * z, -vx * z * d, -vy * z * d); c.translate(r.nx, r.ny); drawStroke(c, r.o); c.restore(); }
    if (this.remotePtr) {
      const p = this.remotePtr, [sx, sy] = this.toScreen(p.x, p.y), ci = this.app.cursorImg && p.s && p.s !== 'auto' ? this.app.cursorImg(p.s, p.c, 56) : null;
      c.save(); c.setTransform(d, 0, 0, d, 0, 0);
      if (ci && ci.img.complete && ci.img.naturalWidth) c.drawImage(ci.img, sx - ci.hx, sy - ci.hy, ci.sz, ci.sz);
      else { c.fillStyle = 'rgba(220,38,38,.85)'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(sx, sy, 8, 0, 7); c.fill(); c.stroke(); }
      c.restore();
    }
    // المؤشر المرسوم (يد تمسك قلمًا...) للّمس والقلم والتسجيل
    if (this.ptr) {
      const p = this.ptr; let a = 1;
      if (p.fade) { a = 1 - (performance.now() - p.fade) / 700; if (a <= 0) this.ptr = null; else this.renderLive(); }
      if (this.ptr && !p.hidden && p.c.img.complete && p.c.img.naturalWidth) { c.save(); c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = a; c.drawImage(p.c.img, p.x - p.c.hx, p.y - p.c.hy, p.c.sz, p.c.sz); c.restore(); }
    }
  }
  trackPtr(e, pos) {
    this.app.onPtr && this.app.onPtr(this, pos);
    const c = this.app.ptrCursor ? this.app.ptrCursor(e) : null;
    if (!c || (this.op && this.op.kind === 'gesture')) { if (this.ptr) { this.ptr = null; this.renderLive(); } return; }
    this.ptr = { x: pos[0], y: pos[1], c, fade: 0, touch: e.pointerType !== 'mouse' }; this.renderLive();
  }

  /* ===== التمرير والتكبير ===== */
  setView(x, y, z) {
    if (z != null) this.view.z = Math.min(6, Math.max(0.15, z));
    this.view.x = x; this.view.y = y;
    this.render(); this.renderLive(); this.app.onViewChanged && this.app.onViewChanged(this);
  }
  pages() { return this.objects.filter(o => o.page).sort((a, b) => a.y - b.y); }
  currentPage() {
    const P = this.pages(); if (!P.length) return 0;
    const cy = this.view.y + this.H / this.view.z * 0.4;
    let best = 0; P.forEach((p, i) => { if (p.y <= cy) best = i; });
    return best;
  }
  gotoPage(i) {
    const P = this.pages(); if (!P.length) return;
    i = Math.max(0, Math.min(P.length - 1, i)); const p = P[i], z = this.view.z;
    this.animTo(p.x - (this.W / z - p.w) / 2, p.y - 16 / z);
  }
  pagesMenu() {
    const P = this.pages(); if (!P.length) return;
    const grid = UI.el('div', { class: 'shot-grid', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(120px,1fr))' } });
    const cur = this.currentPage();
    let m;
    P.forEach((p, i) => {
      const a = this.assets[p.asset], src = a && a.img ? a.img.src : '';
      grid.append(UI.el('div', { class: 'lib-card', style: { cursor: 'pointer', borderColor: i === cur ? '#2563eb' : null, borderWidth: i === cur ? '3px' : null }, onclick: () => { m.close(); this.gotoPage(i); } },
        UI.el('img', { src, style: { height: '150px' } }), UI.el('div', { class: 'meta', style: { textAlign: 'center' } }, UI.el('b', {}, 'صفحة ' + arNum(i + 1)))));
    });
    const go = UI.el('input', { type: 'number', min: 1, max: P.length, placeholder: 'رقم', style: { width: '90px' } });
    m = UI.modal({ title: `صفحات الملف (${arNum(P.length)} صفحة)`, wide: true, body: UI.el('div', {},
      UI.el('div', { class: 'rowf' }, UI.el('span', {}, 'انتقل إلى الصفحة'), go, UI.el('button', { class: 'btn', onclick: () => { const n = parseInt(String(go.value).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660)); if (n) { m.close(); this.gotoPage(n - 1); } } }, 'انتقال')), grid) });
  }
  scrollBy(f) { this.animTo(this.view.x, this.view.y + f * this.H / this.view.z); }
  animTo(tx, ty) {
    const sx = this.view.x, sy = this.view.y, t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / 260), e = 1 - Math.pow(1 - k, 3); this.setView(sx + (tx - sx) * e, sy + (ty - sy) * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  zoomAt(f, sx = this.W / 2, sy = this.H / 2) {
    const [wx, wy] = this.toWorld(sx, sy), z = Math.min(6, Math.max(0.15, this.view.z * f));
    this.setView(wx - sx / z, wy - sy / z, z);
  }
  fitWidth() {
    const b = this.contentBounds();
    if (!b) { this.setView(0, 0, 1); return; }
    const z = Math.min(3, (this.W - 50) / (b[2] - b[0] + 40));
    this.setView(b[0] - 20 - (this.W / z - (b[2] - b[0] + 40)) / 2, Math.max(b[1] - 20, this.view.y), z);
  }
  scrollRange() {
    const b = this.contentBounds(), vh = this.H / this.view.z;
    let top = Math.min(0, this.view.y), bot = Math.max(this.view.y + vh, vh);
    if (b) { top = Math.min(top, b[1] - 40); bot = Math.max(bot, b[3] + vh * 0.6); }
    return [top, bot];
  }
  updateScroll() {
    const [t, b] = this.scrollRange(), vh = this.H / this.view.z, H = this.scroll.clientHeight;
    const r = b - t, th = Math.max(40, H * vh / r), tp = (this.view.y - t) / (r - vh || 1) * (H - th);
    this.thumb.style.height = th + 'px'; this.thumb.style.top = Math.max(0, Math.min(H - th, tp)) + 'px';
  }
  bindScroll() {
    UI.drag(this.thumb, (dx, dy, st) => {
      const H = this.scroll.clientHeight, th = this.thumb.offsetHeight, vh = this.H / this.view.z;
      const [t, b] = st.range; const y = st.vy + dy / Math.max(1, H - th) * (b - t - vh);
      this.setView(this.view.x, y);
    }, () => ({ vy: this.view.y, range: this.scrollRange() }));
    this.scroll.addEventListener('pointerdown', e => {
      if (e.target !== this.scroll) return;
      const r = this.scroll.getBoundingClientRect(); this.scrollBy((e.clientY - r.top) < this.thumb.offsetTop ? -0.85 : 0.85);
    });
  }

  /* ===== الأحداث ===== */
  bindEvents() {
    const L = this.live;
    L.addEventListener('pointerdown', e => this.down(e));
    L.addEventListener('pointermove', e => this.move(e));
    L.addEventListener('pointerup', e => this.up(e));
    L.addEventListener('pointercancel', e => this.up(e, true));
    L.addEventListener('pointerleave', e => { if (this.ptr && (e.pointerType === 'mouse' || this.st.keepHand === false)) { this.ptr.fade = performance.now(); } if (this.eraserAt && !this.op) { this.eraserAt = null; } this.renderLive(); });
    L.addEventListener('contextmenu', e => e.preventDefault());
    L.addEventListener('dblclick', e => this.dbl(e));
    L.addEventListener('wheel', e => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) { const [sx, sy] = this.evPos(e); this.zoomAt(Math.exp(-e.deltaY * 0.0025), sx, sy); }
      else {
        const k = e.deltaMode === 1 ? 30 : 1;
        this.setView(this.view.x + (e.shiftKey ? e.deltaY : e.deltaX) * k / this.view.z, this.view.y + (e.shiftKey ? 0 : e.deltaY) * k / this.view.z);
      }
    }, { passive: false });
  }
  isPanTrigger(e) {
    return e.button === 1 || this.app.spaceDown || this.st.tool === 'hand' || (this.st.fingerScroll && e.pointerType === 'touch');
  }
  down(e) {
    if (this.st.tool === 'text') e.preventDefault();
    this.app.setActive(this);
    this.live.setPointerCapture(e.pointerId);
    const pos = this.evPos(e);
    this.trackPtr(e, pos);
    if (e.isPrimary) this.downInfo = { x: pos[0], y: pos[1], t: performance.now(), tool: this.st.tool, snaps: this.hist.length, seq: this._seq || 0 };
    if (e.isPrimary) { // بداية لمسة جديدة: تنظيف أي مؤشرات عالقة
      this.pointers.clear();
      if (this.op && this.op.kind === 'gesture') this.op = null;
      if (e.pointerType !== 'pen' && !this.penDown) this.penDown = false;
    }
    this.pointers.set(e.pointerId, { x: pos[0], y: pos[1], type: e.pointerType });
    if (e.pointerType === 'pen') this.penDown = true;
    if (e.pointerType === 'touch' && this.penDown) return; // رفض راحة اليد
    // إيماءة بإصبعين: تمرير وتكبير
    const touches = [...this.pointers.values()].filter(p => p.type === 'touch');
    if (touches.length === 2) {
      if (this.ptr) this.ptr.hidden = true; this.downInfo = null;
      if (this.op && this.op.kind === 'stroke' && this.op.obj.pts.length < 12) this.op = null;
      else if (this.op && this.op.kind !== 'gesture') this.finish();
      const [a, b] = touches;
      this.op = { kind: 'gesture', d0: Math.hypot(a.x - b.x, a.y - b.y), m0: [(a.x + b.x) / 2, (a.y + b.y) / 2], v0: { ...this.view } };
      this.renderLive(); return;
    }
    if (this.op && !(this.op.kind === 'compass' && this.op.phase === 'sweep')) return;
    if (e.button === 2) return;
    const [wx, wy] = this.toWorld(...pos);
    if (this.isPanTrigger(e)) { this.op = { kind: 'pan', sx: pos[0], sy: pos[1], vx: this.view.x, vy: this.view.y, hist: [[performance.now(), pos[0], pos[1]]] }; this.live.style.cursor = 'grabbing'; return; }
    if (this.app.regionMode) { this.op = { kind: 'region', sx: pos[0], sy: pos[1], cx: pos[0], cy: pos[1] }; return; }
    const tool = this.st.tool;
    // التعامل مع رأس الملاحظة (سحب/إغلاق/تحجيم)
    if (tool !== 'eraser' && tool !== 'laser') {
      const n = this.noteAt(wx, wy);
      if (n) {
        if (wy < n.y + 28) {
          if (wx < n.x + 28) { this.objects.splice(this.objects.indexOf(n), 1); this.snapshot(); this.render(); return; }
          this.op = { kind: 'move', objs: [n], lx: wx, ly: wy, moved: false }; return;
        }
        if (wx < n.x + 22 && wy > n.y + n.h - 22) { this.op = { kind: 'noteResize', n, lx: wx, ly: wy }; return; }
      }
    }
    switch (tool) {
      case 'pen': this.startStroke(e, wx, wy, pos); break;
      case 'laser': this.op = { kind: 'laser' }; this.laser.push({ x: wx, y: wy, t: performance.now(), brk: true }); this.app.onLaser && this.app.onLaser(this, wx, wy, true); this.renderLive(); break;
      case 'eraser': this.op = { kind: 'erase', any: false }; this.eraseAt(wx, wy); break;
      case 'shape': this.op = { kind: 'shape', x0: wx, y0: wy, obj: null }; break;
      case 'text': this.textAt(wx, wy); break;
      case 'note': this.op = { kind: 'noteNew', x0: wx, y0: wy, sx: pos[0], sy: pos[1], cx: pos[0], cy: pos[1] }; break;
      case 'compass': this.compassDown(wx, wy); break;
      case 'select': this.selectDown(e, wx, wy, pos); break;
    }
  }
  move(e) {
    const pos = this.evPos(e);
    const pt = this.pointers.get(e.pointerId);
    if (pt) { pt.x = pos[0]; pt.y = pos[1]; }
    if (e.buttons || e.pointerType === 'pen' || e.pointerType === 'mouse') this.trackPtr(e, pos);
    const [wx, wy] = this.toWorld(...pos);
    if (!this.op) {
      if (this.st.tool === 'eraser') { this.eraserAt = pos; this.renderLive(); }
      if (this.st.tool === 'laser' && e.pointerType === 'mouse') { this.laser.push({ x: wx, y: wy, t: performance.now() }); this.app.onLaser && this.app.onLaser(this, wx, wy, false); this.renderLive(); }
      return;
    }
    if (e.pointerType === 'touch' && this.penDown && this.op.kind !== 'gesture') return;
    const op = this.op;
    switch (op.kind) {
      case 'gesture': {
        const t = [...this.pointers.values()].filter(p => p.type === 'touch'); if (t.length < 2) return;
        const [a, b] = t, d = Math.hypot(a.x - b.x, a.y - b.y), m = [(a.x + b.x) / 2, (a.y + b.y) / 2];
        const z = Math.min(6, Math.max(0.15, op.v0.z * d / (op.d0 || 1)));
        const wx0 = op.v0.x + op.m0[0] / op.v0.z, wy0 = op.v0.y + op.m0[1] / op.v0.z;
        this.setView(wx0 - m[0] / z, wy0 - m[1] / z, z); break;
      }
      case 'pan':
        this.setView(op.vx - (pos[0] - op.sx) / this.view.z, op.vy - (pos[1] - op.sy) / this.view.z);
        op.hist.push([performance.now(), pos[0], pos[1]]); if (op.hist.length > 6) op.hist.shift(); break;
      case 'stroke': {
        const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        const r = this.live.getBoundingClientRect();
        for (const ev of evs.length ? evs : [e]) {
          let [x, y] = this.toWorld(ev.clientX - r.left, ev.clientY - r.top);
          if (op.snap) [x, y] = projectOn(x, y, op.snap);
          if (op.note) { x -= op.note.x; y -= op.note.y; }
          const P = op.obj.pts, l = P[P.length - 1];
          if ((l[0] - x) ** 2 + (l[1] - y) ** 2 < 0.25 / (this.view.z * this.view.z)) continue;
          P.push([+x.toFixed(2), +y.toFixed(2), +(ev.pressure || 0.5).toFixed(2)]);
        }
        this.renderLive(); this.app.onLiveStroke && this.app.onLiveStroke(this, op); break;
      }
      case 'laser': this.laser.push({ x: wx, y: wy, t: performance.now() }); this.app.onLaser && this.app.onLaser(this, wx, wy, false); this.renderLive(); break;
      case 'erase': this.eraserAt = pos; this.eraseAt(wx, wy); this.renderLive(); break;
      case 'shape': {
        let x2 = wx, y2 = wy; const def = Shapes.BY[this.st.shape] || {};
        const dx = x2 - op.x0, dy = y2 - op.y0;
        if (def.sq || e.shiftKey) { const s = Math.max(Math.abs(dx), Math.abs(dy)); x2 = op.x0 + Math.sign(dx || 1) * s; y2 = op.y0 + Math.sign(dy || 1) * s; }
        else if (def.eq) { const s = Math.abs(dx); x2 = op.x0 + dx; y2 = op.y0 + Math.sign(dy || 1) * s * 0.866; }
        else if (['line', 'arrow', 'darrow', 'dline', 'segment', 'ray'].includes(this.st.shape) && e.shiftKey === false && this.st.snapAngles) {
          const a = Math.atan2(dy, dx), sn = Math.round(a / (Math.PI / 12)) * (Math.PI / 12), L = Math.hypot(dx, dy);
          if (Math.abs(a - sn) < 0.06) { x2 = op.x0 + L * Math.cos(sn); y2 = op.y0 + L * Math.sin(sn); }
        }
        op.obj = { type: 'shape', kind: this.st.shape, x1: op.x0, y1: op.y0, x2, y2, color: this.st.color, width: this.st.width, fill: this.st.fill ? this.fillColor() : null, dash: this.st.dash, n: this.st.shapeN };
        this.renderLive(); break;
      }
      case 'noteNew': op.cx = pos[0]; op.cy = pos[1]; break;
      case 'compass': this.compassMove(wx, wy); break;
      case 'move': {
        const dx = wx - op.lx, dy = wy - op.ly; op.lx = wx; op.ly = wy;
        if (Math.abs(dx) + Math.abs(dy) > 0) op.moved = true;
        op.objs.forEach(o => { if (!o.locked) moveObj(o, dx, dy); this.inval(o); }); this.render(); break;
      }
      case 'noteResize': { const n = op.n; const dx = wx - op.lx, dy = wy - op.ly; op.lx = wx; op.ly = wy; n.x += dx; n.w = Math.max(160, n.w - dx); n.h = Math.max(100, n.h + dy); this.inval(n); this.render(); break; }
      case 'resize': {
        const [ax, ay] = op.anchor, sx = (wx - ax) / (op.px - ax || 1), sy = e.shiftKey ? sx : (wy - ay) / (op.py - ay || 1);
        const keep = op.keepAspect ? Math.max(Math.abs(sx), Math.abs(sy)) * Math.sign(sx || 1) : null;
        this.objects = JSON.parse(op.orig);
        const ids = new Set(op.ids);
        this.objects.forEach(o => { if (ids.has(o.id)) scaleObj(o, ax, ay, keep ?? sx, keep != null ? Math.abs(keep) * Math.sign(sy || 1) : sy); });
        this.sel = new Set(this.objects.filter(o => ids.has(o.id))); this.render(); break;
      }
      case 'marquee': case 'region': op.cx = pos[0]; op.cy = pos[1]; this.renderLive(); break;
    }
  }
  up(e, cancel) {
    this.pointers.delete(e.pointerId);
    if (this.ptr && e.pointerType !== 'mouse' && this.st.keepHand === false) { this.ptr.fade = performance.now(); this.renderLive(); }
    if (e.pointerType === 'pen') this.penDown = false;
    const op = this.op;
    // النقر مرتين: التبديل بين القلم ويد التحريك
    const di = this.downInfo, pos0 = this.evPos(e);
    const isTap = di && !cancel && this.pointers.size === 0 && performance.now() - di.t < 320 && Math.hypot(pos0[0] - di.x, pos0[1] - di.y) < 12 && (di.tool === 'pen' || di.tool === 'hand') && op && (op.kind === 'stroke' || op.kind === 'pan');
    if (!op) return;
    if (op.kind === 'gesture') { if (this.pointers.size === 0) { this.op = null; } return; }
    if (op.kind === 'pan' && e.pointerType !== 'mouse') {
      const h = op.hist; if (h.length > 2) {
        const a = h[0], b = h[h.length - 1], dt = Math.max(16, b[0] - a[0]);
        let vx = (b[1] - a[1]) / dt, vy = (b[2] - a[2]) / dt;
        if (performance.now() - b[0] < 80 && Math.hypot(vx, vy) > 0.25) {
          const fr = () => { vx *= 0.94; vy *= 0.94; this.setView(this.view.x - vx * 16 / this.view.z, this.view.y - vy * 16 / this.view.z); if (Math.hypot(vx, vy) > 0.02 && !this.op) requestAnimationFrame(fr); };
          this.op = null; requestAnimationFrame(fr); this.app.applyCursor(); return;
        }
      }
    }
    if (cancel && op.kind === 'stroke') { this.op = null; this.renderLive(); return; }
    this.finish(e);
    if (isTap && this.st.dblTapToggle !== false) this.handleTap(pos0, di);
    else if (!isTap) this.lastTap = null;
  }
  handleTap(pos, di) {
    const now = performance.now(), L = this.lastTap;
    const made = (this._seq || 0) > di.seq ? this._lastStroke : null; // نقطة رُسمت بالنقرة
    if (L && now - L.t < 450 && Math.hypot(pos[0] - L.x, pos[1] - L.y) < 40) {
      // احذف النقاط الصغيرة التي رسمتها النقرتان ثم بدّل الأداة
      const ids = new Set([...L.ids, ...(made ? [made.id] : [])]);
      if (ids.size) {
        const rm = arr => arr.filter(o => { if (o.children) o.children = rm(o.children); return !ids.has(o.id); });
        this.objects = rm(this.objects); this.objects.forEach(o => this.inval(o));
        this.hist.splice(Math.max(1, this.hist.length - ids.size), ids.size); this.fut = [];
        this.render();
      }
      this.lastTap = null;
      const to = this.st.tool === 'hand' ? 'pen' : 'hand';
      this.app.setTool(to);
      UI.toast(to === 'hand' ? '✋ وضع التحريك — انقر مرتين للعودة إلى القلم' : '✏️ وضع القلم — انقر مرتين للتحريك');
      return;
    }
    this.lastTap = { t: now, x: pos[0], y: pos[1], ids: made ? [made.id] : [] };
  }
  finish(e) {
    const op = this.op; if (!op) return;
    if (op.kind === 'compass' && op.phase !== 'done') { this.compassUp(); return; }
    this.op = null; this.app.applyCursor();
    switch (op.kind) {
      case 'stroke': {
        let o = op.obj;
        if (o.pts.length === 1) o.pts.push([o.pts[0][0] + 0.1, o.pts[0][1] + 0.1, o.pts[0][2]]);
        if (this.st.pen === 'smart') o = recognize(o) || o;
        o.id = DB.uid();
        if (op.note) { op.note.children = op.note.children || []; op.note.children.push(o); this.inval(op.note); }
        else this.objects.push(o);
        this._lastStroke = o; this._seq = (this._seq || 0) + 1;
        this.app.onLiveStroke && this.app.onLiveStroke(this, null);
        this.snapshot(); this.render(); break;
      }
      case 'shape': if (op.obj && (Math.abs(op.obj.x2 - op.obj.x1) > 3 || Math.abs(op.obj.y2 - op.obj.y1) > 3)) {
        op.obj.id = DB.uid();
        const n = this.noteAt(op.obj.x1, op.obj.y1);
        if (n && this.st.attachToNotes !== false) { const c = { ...op.obj, x1: op.obj.x1 - n.x, x2: op.obj.x2 - n.x, y1: op.obj.y1 - n.y, y2: op.obj.y2 - n.y }; n.children = n.children || []; n.children.push(c); this.inval(n); }
        else this.objects.push(op.obj);
        this.snapshot(); this.render();
      } break;
      case 'erase': if (op.any) this.snapshot(); this.render(); break;
      case 'noteNew': {
        let [x0, y0] = this.toWorld(op.sx, op.sy), [x1, y1] = this.toWorld(op.cx, op.cy);
        let w = Math.abs(x1 - x0), h = Math.abs(y1 - y0);
        if (w < 60 || h < 60) { w = 360; h = 260; x0 = x0 - w / 2; y0 = y0 - 20; } else { x0 = Math.min(x0, x1); y0 = Math.min(y0, y1); }
        this.objects.push({ id: DB.uid(), type: 'note', x: x0, y: y0, w, h, color: this.st.noteColor || '#fffbea', gap: 34, children: [] });
        this.snapshot(); this.render(); this.app.setTool('pen'); UI.toast('اكتب داخل الملاحظة بالقلم، واسحبها من الشريط الأصفر'); break;
      }
      case 'move': case 'noteResize': if (op.moved !== false) this.snapshot(); break;
      case 'resize': this.snapshot(); break;
      case 'marquee': {
        const [ax, ay] = this.toWorld(Math.min(op.sx, op.cx), Math.min(op.sy, op.cy)), [bx, by] = this.toWorld(Math.max(op.sx, op.cx), Math.max(op.sy, op.cy));
        if (!op.add) this.sel.clear();
        for (const o of this.objects) { if (o.locked) continue; const b = this.bbox(o); if (b[0] >= ax && b[2] <= bx && b[1] >= ay && b[3] <= by) this.sel.add(o); }
        this.render(); this.renderLive(); this.app.updateSelBar(); break;
      }
      case 'region': {
        this.renderLive();
        const x = Math.min(op.sx, op.cx), y = Math.min(op.sy, op.cy), w = Math.abs(op.cx - op.sx), h = Math.abs(op.cy - op.sy);
        if (w < 10 || h < 10) { UI.toast('حدد منطقة أكبر'); return; }
        const [ax, ay] = this.toWorld(x, y), [bx, by] = this.toWorld(x + w, y + h);
        this.app.regionDone(this, [ax, ay, bx, by]); break;
      }
    }
    this.renderLive();
  }
  dbl(e) {
    if (this.st.tool !== 'select' && this.st.tool !== 'text') return;
    const [wx, wy] = this.toWorld(...this.evPos(e));
    const o = this.topAt(wx, wy);
    if (o && o.type === 'text') this.textAt(o.x, o.y, o);
  }

  /* ===== القلم ===== */
  fillColor() { const c = this.st.fillColor || this.st.color; return hexA(c, this.st.fillAlpha ?? 0.25); }
  startStroke(e, wx, wy, pos) {
    const pen = this.st.pen;
    let width = this.st.width;
    const o = { type: 'stroke', pen, color: this.st.color, width, pts: [] };
    if (pen === 'highlighter') o.alpha = 0.35;
    // الالتصاق بالمسطرة
    let snap = null;
    const ln = this.app.instr && this.app.instr.snapLine(e.clientX, e.clientY);
    if (ln) { const r = this.live.getBoundingClientRect(); const [a, b] = this.toWorld(ln[0] - r.left, ln[1] - r.top), [c, d] = this.toWorld(ln[2] - r.left, ln[3] - r.top); snap = [a, b, c, d];[wx, wy] = projectOn(wx, wy, snap); }
    const note = this.st.attachToNotes === false ? null : this.noteAt(wx, wy);
    o.pts.push(note ? [wx - note.x, wy - note.y, e.pressure || 0.5] : [wx, wy, e.pressure || 0.5]);
    if (e.pointerType !== 'pen') o.nop = 1; // بدون ضغط
    this.op = { kind: 'stroke', obj: o, note, snap };
    this.renderLive();
  }

  /* ===== الممحاة ===== */
  eraseAt(wx, wy) {
    const r = this.st.eraserSize / 2 / this.view.z, mode = this.st.eraserMode;
    const proc = (arr, ox, oy) => {
      let changed = false;
      for (let i = arr.length - 1; i >= 0; i--) {
        const o = arr[i], x = wx - ox, y = wy - oy;
        if (o.locked) continue;
        if (o.type === 'note') {
          if (x >= o.x && x <= o.x + o.w && y >= o.y + 28 && y <= o.y + o.h) {
            if (proc(o.children || [], ox + o.x, oy + o.y)) { changed = true; this.inval(o); }
            else if (mode === 'object' && !(o.children || []).length && this.st.eraseNotes) { arr.splice(i, 1); changed = true; }
          }
          continue;
        }
        if (!this.hit(o, x, y, r)) continue;
        if (mode === 'object' || o.type !== 'stroke') {
          if (o.type === 'image' && mode !== 'object') continue;
          arr.splice(i, 1); changed = true; continue;
        }
        // ممحاة جزئية: تقسيم الخط
        const parts = []; let cur = [];
        const rr = (r + o.width / 2) ** 2;
        for (const p of o.pts) {
          if ((p[0] - x) ** 2 + (p[1] - y) ** 2 < rr) { if (cur.length) parts.push(cur); cur = []; }
          else cur.push(p);
        }
        if (cur.length) parts.push(cur);
        const total = parts.reduce((s, q) => s + q.length, 0);
        if (total === o.pts.length) continue;
        const repl = parts.filter(q => q.length > 1).map(q => ({ ...o, id: DB.uid(), pts: q, _b: undefined }));
        arr.splice(i, 1, ...repl); changed = true;
      }
      return changed;
    };
    if (proc(this.objects, 0, 0)) { this.op && (this.op.any = true); this.sel.clear(); this.render(); }
  }

  /* ===== النص ===== */
  textAt(wx, wy, existing) {
    this.commitText && this.commitText();
    const z = this.view.z, [sx, sy] = this.toScreen(wx, wy);
    const size = existing ? existing.size : this.st.fontSize;
    const ta = UI.el('textarea', { class: 'textedit', dir: 'auto', placeholder: 'اكتب هنا...' });
    ta.value = existing ? existing.text : '';
    Object.assign(ta.style, { left: sx + 'px', top: sy + 'px', fontSize: size * z + 'px', color: existing ? existing.color : this.st.color, fontWeight: (existing ? existing.bold : this.st.bold) ? 'bold' : 'normal' });
    if (existing) { const [w, h] = this.textSize(existing); ta.style.width = (w * z + 30) + 'px'; ta.style.height = (h * z + 20) + 'px'; existing._hidden = true; this.objects.splice(this.objects.indexOf(existing), 1); this.render(); }
    this.el.append(ta); ta.focus(); setTimeout(() => ta.focus(), 30);
    let done = false;
    const commit = () => {
      if (done) return; done = true; this.commitText = null;
      if (ta.isConnected) ta.remove();
      const t = ta.value.replace(/\s+$/, '');
      if (t) this.objects.push({ id: existing ? existing.id : DB.uid(), type: 'text', x: wx, y: wy, text: t, size, color: existing ? existing.color : this.st.color, bold: existing ? existing.bold : this.st.bold });
      this.snapshot(); this.render();
    };
    this.commitText = commit;
    ta.addEventListener('blur', commit);
    ta.addEventListener('keydown', ev => { if (ev.key === 'Escape') ta.blur(); ev.stopPropagation(); });
  }

  /* ===== الفرجار ===== */
  compassDown(wx, wy) {
    const op = this.op && this.op.kind === 'compass' ? this.op : null;
    if (op && op.phase === 'sweep') { op.arc = true; op.a0 = Math.atan2(wy - op.cy, wx - op.cx); op.last = op.a0; op.sweep = 0; op.phase = 'drawing'; this.renderLive(); return; }
    this.op = { kind: 'compass', phase: 'radius', cx: wx, cy: wy, r: 0, ang: 0 };
  }
  compassMove(wx, wy) {
    const op = this.op;
    if (op.phase === 'radius') { op.r = Math.hypot(wx - op.cx, wy - op.cy); op.ang = Math.atan2(wy - op.cy, wx - op.cx); }
    else if (op.phase === 'drawing') {
      const a = Math.atan2(wy - op.cy, wx - op.cx); let d = a - op.last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
      op.sweep = Math.max(-2 * Math.PI, Math.min(2 * Math.PI, op.sweep + d)); op.last = a; op.ang = a;
    }
    this.renderLive();
  }
  compassUp() {
    const op = this.op;
    if (op.phase === 'radius') { if (op.r < 5) { this.op = null; this.renderLive(); return; } op.phase = 'sweep'; UI.toast('الآن اسحب حول المركز لرسم القوس أو الدائرة'); this.renderLive(); return; }
    if (op.phase === 'drawing') {
      if (Math.abs(op.sweep) > 0.02) this.objects.push({ id: DB.uid(), type: 'arc', cx: op.cx, cy: op.cy, r: op.r, a0: op.a0, a1: op.a0 + op.sweep, color: this.st.color, width: this.st.width });
      this.op = null; this.snapshot(); this.render(); this.renderLive();
    }
  }

  /* ===== التحديد ===== */
  selBounds() {
    let b = null; for (const o of this.sel) { const q = this.bbox(o); b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q.slice(); } return b;
  }
  selectDown(e, wx, wy, pos) {
    // مقابض تغيير الحجم
    if (this.sel.size && ![...this.sel].some(o => o.locked)) {
      const sb = this.selBounds(), pad = 4 / this.view.z, hr = 16 / this.view.z;
      const corners = [[sb[0] - pad, sb[1] - pad, sb[2], sb[3]], [sb[2] + pad, sb[1] - pad, sb[0], sb[3]], [sb[0] - pad, sb[3] + pad, sb[2], sb[1]], [sb[2] + pad, sb[3] + pad, sb[0], sb[1]]];
      for (const [hx, hy, ax, ay] of corners) if (Math.hypot(wx - hx, wy - hy) < hr) {
        this.op = { kind: 'resize', anchor: [ax, ay], px: hx, py: hy, orig: this.ser(), ids: [...this.sel].map(o => o.id), keepAspect: [...this.sel].some(o => o.type === 'image' || o.type === 'text') };
        return;
      }
    }
    const o = this.topAt(wx, wy);
    if (o) {
      if (!this.sel.has(o)) { if (!e.shiftKey) this.sel.clear(); this.sel.add(o); }
      this.op = { kind: 'move', objs: [...this.sel], lx: wx, ly: wy, moved: false };
    } else {
      if (!e.shiftKey) this.sel.clear();
      this.op = { kind: 'marquee', sx: pos[0], sy: pos[1], cx: pos[0], cy: pos[1], add: e.shiftKey };
    }
    this.render(); this.app.updateSelBar();
  }
  deleteSel() { if (!this.sel.size) return; this.objects = this.objects.filter(o => !this.sel.has(o)); this.sel.clear(); this.snapshot(); this.render(); this.app.updateSelBar(); }
  dupSel() {
    if (!this.sel.size) return; const n = [];
    for (const o of this.sel) { const c = JSON.parse(JSON.stringify(o, (k, v) => k.startsWith('_') ? undefined : v)); c.id = DB.uid(); c.locked = false; moveObj(c, 30, 30); n.push(c); }
    this.objects.push(...n); this.sel = new Set(n); this.snapshot(); this.render(); this.app.updateSelBar();
  }
  orderSel(front) {
    const s = this.objects.filter(o => this.sel.has(o)), r = this.objects.filter(o => !this.sel.has(o));
    this.objects = front ? [...r, ...s] : [...s, ...r]; this.snapshot(); this.render();
  }
  lockSel() { const lock = ![...this.sel].every(o => o.locked); this.sel.forEach(o => o.locked = lock); this.snapshot(); this.render(); this.app.updateSelBar(); return lock; }
  recolorSel(color) {
    this.sel.forEach(o => { if ('color' in o) o.color = color; if (o.type === 'note') o.color = color; });
    this.snapshot(); this.render();
  }

  /* ===== إضافة عناصر ===== */
  viewCenter() { return this.toWorld(this.W / 2, this.H / 2); }
  async addImage(blob, opt = {}) {
    const key = this.addAsset(blob);
    await this.assets[key].ready;
    const im = this.assets[key].img; if (!im) { UI.toast('تعذر قراءة الصورة'); return; }
    const maxW = opt.w || Math.min(this.W / this.view.z * 0.6, im.naturalWidth);
    const w = maxW, h = w * im.naturalHeight / im.naturalWidth;
    const [cx, cy] = this.viewCenter();
    let x = opt.x ?? cx - w / 2, y = opt.y ?? cy - h / 2;
    while (this.objects.some(q => q.type === 'image' && Math.abs(q.x - x) < 8 && Math.abs(q.y - y) < 8)) { x += 30 / this.view.z; y += 30 / this.view.z; }
    const o = { id: DB.uid(), type: 'image', asset: key, x, y, w, h };
    this.objects.push(o); this.sel = new Set([o]);
    this.snapshot(); this.render(); this.app.updateSelBar();
    if (this.st.tool !== 'select') this.app.setTool('select');
    return o;
  }
  /* إضافة صفحات (PDF/عرض تقديمي) مكدسة عموديًا */
  async addPages(blobs, onProgress) {
    const b = this.contentBounds();
    let y = b ? b[3] + 60 : 30; const W = 1000, x = 0;
    const first = y;
    for (let i = 0; i < blobs.length; i++) {
      const key = this.addAsset(blobs[i]); await this.assets[key].ready;
      const im = this.assets[key].img; const h = im ? W * im.naturalHeight / im.naturalWidth : W * 1.41;
      this.objects.push({ id: DB.uid(), type: 'image', asset: key, x, y, w: W, h, page: true, locked: true });
      y += h + 40; onProgress && onProgress(i + 1);
    }
    this.snapshot();
    const z = Math.min(2.5, (this.W - 60) / W); this.setView(x - (this.W / z - W) / 2, first - 20, z);
  }
  clear() { this.objects = []; this.sel.clear(); this.snapshot(); this.render(); this.app.updateSelBar(); }

  /* ===== حفظ/تحميل ===== */
  toData() { return { v: 1, objects: JSON.parse(this.ser()), bg: this.bg, pattern: this.pattern, view: { ...this.view } }; }
  usedAssets() {
    const used = new Set(); const walk = arr => arr.forEach(o => { if (o.asset) used.add(o.asset); if (o.children) walk(o.children); }); walk(this.objects);
    const out = {}; used.forEach(k => { if (this.assets[k]) out[k] = this.assets[k].blob; }); return out;
  }
  async load(data, assets) {
    this.objects = data.objects || []; this.bg = data.bg || 'white'; this.pattern = data.pattern || 'none';
    this.assets = {};
    const ps = []; for (const [k, blob] of Object.entries(assets || {})) { this.addAsset(blob, k); ps.push(this.assets[k].ready); }
    this.view = data.view ? { ...data.view } : { x: 0, y: 0, z: 1 };
    this.sel.clear(); this.hist = []; this.fut = []; this.snapshot(true); this.dirty = false;
    await Promise.all(ps); this.render();
  }
  async thumbnail(max = 320) {
    const b = this.contentBounds(); if (!b) return null;
    const pages = this.objects.filter(o => o.page);
    let r = pages.length ? this.bbox(pages[0]) : [b[0], b[1], b[2], Math.min(b[3], b[1] + Math.max(b[2] - b[0], 400) * 0.75)];
    if (!pages.length) { const w = Math.max(400, r[2] - r[0]), h = Math.max(300, r[3] - r[1]), cx = (r[0] + r[2]) / 2; r = [cx - w / 2 - 20, r[1] - 20, cx + w / 2 + 20, r[1] + h + 20]; }
    const sc = max / Math.max(r[2] - r[0], r[3] - r[1]);
    const cv = this.renderRegion(r, sc); return cv.toDataURL('image/jpeg', 0.7);
  }
  exportPages() {
    const pages = this.objects.filter(o => o.page).map(o => this.bbox(o)).map(b => [b[0], b[1], b[2], b[3]]).sort((a, b) => a[1] - b[1]);
    const b = this.contentBounds(); if (!b) return [];
    if (pages.length) {
      // أضف أي محتوى أسفل آخر صفحة
      const last = pages[pages.length - 1];
      if (b[3] > last[3] + 30) { const w = last[2] - last[0], h = w * 1.414; for (let y = last[3] + 20; y < b[3]; y += h) pages.push([last[0], y, last[2], y + h]); }
      return pages.map(p => [p[0] + 0.01, p[1] + 0.01, p[2] - 0.01, p[3] - 0.01]);
    }
    const pad = 30, x0 = b[0] - pad, x1 = Math.max(b[2] + pad, x0 + 700), w = x1 - x0, h = w * 1.414, out = [];
    for (let y = b[1] - pad; y < b[3] + pad; y += h) out.push([x0, y, x1, y + h]);
    return out;
  }
}

/* ===== دوال مساعدة ===== */
function segDist2(x, y, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  let t = l ? ((x - a[0]) * dx + (y - a[1]) * dy) / l : 0; t = Math.max(0, Math.min(1, t));
  return (x - a[0] - t * dx) ** 2 + (y - a[1] - t * dy) ** 2;
}
function projectOn(x, y, s) {
  const [a, b, c, d] = s, dx = c - a, dy = d - b, l = dx * dx + dy * dy || 1, t = ((x - a) * dx + (y - b) * dy) / l;
  return [a + t * dx, b + t * dy];
}
function hexA(hex, a) {
  if (!hex || hex[0] !== '#') return hex; let h = hex.slice(1); if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}
function moveObj(o, dx, dy) {
  if (o.pts) o.pts.forEach(p => { p[0] += dx; p[1] += dy; });
  if ('x1' in o) { o.x1 += dx; o.x2 += dx; o.y1 += dy; o.y2 += dy; }
  if ('cx' in o) { o.cx += dx; o.cy += dy; }
  if ('x' in o && o.type !== 'shape') { o.x += dx; o.y += dy; }
  delete o._b;
}
function scaleObj(o, ax, ay, sx, sy) {
  const X = v => ax + (v - ax) * sx, Y = v => ay + (v - ay) * sy;
  delete o._b; delete o._ts;
  switch (o.type) {
    case 'stroke': o.pts.forEach(p => { p[0] = X(p[0]); p[1] = Y(p[1]); }); break;
    case 'shape': o.x1 = X(o.x1); o.x2 = X(o.x2); o.y1 = Y(o.y1); o.y2 = Y(o.y2); break;
    case 'arc': o.cx = X(o.cx); o.cy = Y(o.cy); o.r *= Math.abs(sx); break;
    case 'text': o.x = X(o.x); o.y = Y(o.y); o.size = Math.max(6, o.size * Math.abs(sy)); if (sx < 0) o.x -= 0; break;
    case 'note': {
      const nx = X(o.x), ny = Y(o.y), nw = o.w * sx, nh = o.h * sy;
      o.x = Math.min(nx, nx + nw); o.y = Math.min(ny, ny + nh); o.w = Math.max(160, Math.abs(nw)); o.h = Math.max(100, Math.abs(nh)); break;
    }
    default: { const nx = X(o.x), ny = Y(o.y), nw = o.w * sx, nh = o.h * sy; o.x = Math.min(nx, nx + nw); o.y = Math.min(ny, ny + nh); o.w = Math.abs(nw); o.h = Math.abs(nh); }
  }
}
function strokePath(c, P) {
  c.beginPath(); c.moveTo(P[0][0], P[0][1]);
  if (P.length < 3) { for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); return; }
  for (let i = 1; i < P.length - 1; i++) { const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; c.quadraticCurveTo(P[i][0], P[i][1], mx, my); }
  const l = P[P.length - 1]; c.lineTo(l[0], l[1]);
}
function drawStroke(c, o) {
  const P = o.pts; if (!P.length) return;
  c.save(); c.strokeStyle = o.color; c.fillStyle = o.color; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = o.width;
  switch (o.pen) {
    case 'highlighter':
      c.globalAlpha = o.alpha || 0.35; c.lineCap = 'square'; c.lineJoin = 'round'; strokePath(c, P); c.stroke(); break;
    case 'dashed': c.setLineDash([o.width * 2.5, o.width * 2]); strokePath(c, P); c.stroke(); break;
    case 'brush': {
      // قلم خطاط بريشة مائلة
      const nx = Math.cos(-Math.PI / 4) * o.width * 0.7, ny = Math.sin(-Math.PI / 4) * o.width * 0.7;
      c.beginPath();
      for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; c.moveTo(a[0] - nx, a[1] - ny); c.lineTo(a[0] + nx, a[1] + ny); c.lineTo(b[0] + nx, b[1] + ny); c.lineTo(b[0] - nx, b[1] - ny); c.closePath(); }
      c.fill(); c.lineWidth = 1; strokePath(c, P); c.stroke(); break;
    }
    case 'chalk': {
      c.globalAlpha = 0.82; strokePath(c, P); c.stroke();
      c.globalAlpha = 0.35; c.lineWidth = o.width * 0.45; c.save(); c.translate(o.width * 0.18, -o.width * 0.15); strokePath(c, P); c.stroke(); c.restore();
      c.globalAlpha = 0.5; c.globalCompositeOperation = 'destination-out';
      let s = P.length * 7 + 3; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      for (let i = 0; i < P.length; i += 2) { const p = P[i]; c.beginPath(); c.arc(p[0] + (rnd() - .5) * o.width, p[1] + (rnd() - .5) * o.width, o.width * 0.12, 0, 7); c.fill(); }
      break;
    }
    default: {
      const pressure = !o.nop && P.some(p => Math.abs(p[2] - 0.5) > 0.02);
      if (pressure && P.length > 2) {
        for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; c.lineWidth = o.width * (0.35 + b[2] * 1.3); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
      } else { strokePath(c, P); c.stroke(); }
    }
  }
  c.restore();
}
/* القلم الذكي: يتعرف على الخط المستقيم والدائرة والمستطيل والمثلث */
function recognize(o) {
  const P = o.pts; if (P.length < 6) return null;
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity, len = 0;
  P.forEach((p, i) => { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); if (i) len += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); });
  const w = c - a, h = d - b, diag = Math.hypot(w, h); if (diag < 15) return null;
  const s = P[0], e = P[P.length - 1], gap = Math.hypot(e[0] - s[0], e[1] - s[1]);
  const base = { type: 'shape', color: o.color, width: o.width, fill: null, dash: false };
  // خط مستقيم
  const L = Math.hypot(e[0] - s[0], e[1] - s[1]);
  if (L > 0.85 * len) {
    let mx = 0; P.forEach(p => { mx = Math.max(mx, Math.sqrt(segDist2(p[0], p[1], s, e))); });
    if (mx < 0.07 * L + 3) {
      let x2 = e[0], y2 = e[1]; const ang = Math.atan2(y2 - s[1], x2 - s[0]), sn = Math.round(ang / (Math.PI / 4)) * (Math.PI / 4);
      if (Math.abs(ang - sn) < 0.09) { x2 = s[0] + L * Math.cos(sn); y2 = s[1] + L * Math.sin(sn); }
      return { ...base, kind: 'line', x1: s[0], y1: s[1], x2, y2 };
    }
  }
  if (gap > 0.25 * Math.max(w, h)) return null;
  // مضلع
  const simp = rdp(P.map(p => [p[0], p[1]]), diag * 0.07);
  let v = simp.slice(); if (v.length > 2 && Math.hypot(v[0][0] - v[v.length - 1][0], v[0][1] - v[v.length - 1][1]) < diag * 0.2) v.pop();
  // دائرة
  const cx = a + w / 2, cy = b + h / 2; const rs = P.map(p => Math.hypot((p[0] - cx) / (w / 2 || 1), (p[1] - cy) / (h / 2 || 1)));
  const mean = rs.reduce((x, y) => x + y, 0) / rs.length, sd = Math.sqrt(rs.reduce((x, y) => x + (y - mean) ** 2, 0) / rs.length);
  if (sd / mean < 0.12 && v.length > 4) {
    if (Math.abs(w - h) < 0.18 * Math.max(w, h)) { const r = (w + h) / 4; return { ...base, kind: 'circle', x1: cx - r, y1: cy - r, x2: cx + r, y2: cy + r }; }
    return { ...base, kind: 'ellipse', x1: a, y1: b, x2: c, y2: d };
  }
  if (v.length === 4) {
    const axis = v.every((p, i) => { const q = v[(i + 1) % 4], ang = Math.abs(Math.atan2(q[1] - p[1], q[0] - p[0])) % (Math.PI / 2); return ang < 0.25 || ang > Math.PI / 2 - 0.25; });
    if (axis) return { ...base, kind: 'rect', x1: a, y1: b, x2: c, y2: d };
  }
  if (v.length >= 3 && v.length <= 8) return { ...o, pen: 'pen', pts: [...v, v[0]].map(p => [p[0], p[1], 0.5]), nop: 1 };
  return null;
}
function rdp(pts, eps) {
  if (pts.length < 3) return pts;
  let mx = 0, idx = 0; const a = pts[0], b = pts[pts.length - 1];
  for (let i = 1; i < pts.length - 1; i++) { const d = segDist2(pts[i][0], pts[i][1], a, b); if (d > mx) { mx = d; idx = i; } }
  if (Math.sqrt(mx) > eps) { const l = rdp(pts.slice(0, idx + 1), eps), r = rdp(pts.slice(idx), eps); return l.slice(0, -1).concat(r); }
  return [a, b];
}
