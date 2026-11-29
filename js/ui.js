/* أدوات الواجهة العامة: نوافذ عائمة، حوارات، تنبيهات */
/* الأرقام العربية (٠١٢٣٤٥٦٧٨٩) — تُفعَّل افتراضيًا ويمكن إيقافها من الإعدادات */
var AR_DIGITS = (() => { try { return JSON.parse(localStorage.getItem('sotoor-settings') || '{}').arDigits !== false; } catch { return true; } })();
function arNum(x) { const s = String(x); if (!AR_DIGITS) return s; return s.replace(/(\d)\.(\d)/g, '$1٫$2').replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/%/g, '٪'); }
const UI = (() => {
  function el(tag, attrs = {}, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
    return e;
  }
  let toastT;
  function toast(msg, ms = 2600) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
  }
  function modal({ title, body, buttons = [], wide = false, onClose }) {
    const root = document.getElementById('modalRoot');
    const bg = el('div', { class: 'modal-bg' });
    const m = el('div', { class: 'modal', style: wide ? { maxWidth: 'min(1100px,97vw)' } : null });
    const close = () => { bg.remove(); onClose && onClose(); };
    m.append(el('div', { class: 'modal-h' }, el('b', {}, title), el('button', { class: 'btn sec', onclick: close, html: IC.svg('close') })));
    const b = el('div', { class: 'modal-b' }); if (typeof body === 'string') b.innerHTML = body; else if (body) b.append(body);
    m.append(b);
    if (buttons.length) {
      const f = el('div', { class: 'modal-f' });
      buttons.forEach(bt => f.append(el('button', { class: 'btn ' + (bt.cls || ''), onclick: async () => { const r = bt.onClick ? await bt.onClick() : null; if (r !== false) close(); } }, bt.label)));
      m.append(f);
    }
    bg.append(m); root.append(bg);
    bg.addEventListener('pointerdown', e => { if (e.target === bg) close(); });
    return { close, body: b, el: m };
  }
  function ask(title, label, value = '') {
    return new Promise(res => {
      const inp = el('input', { value, type: 'text' });
      let done = false;
      const m = modal({
        title, body: el('div', { class: 'field' }, el('label', {}, label), inp),
        buttons: [{ label: 'موافق', onClick: () => { done = true; res(inp.value.trim()); } }, { label: 'إلغاء', cls: 'sec' }],
        onClose: () => { if (!done) res(null); }
      });
      setTimeout(() => { inp.focus(); inp.select(); }, 50);
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { done = true; res(inp.value.trim()); m.close(); } });
    });
  }
  function confirm(title, msg) {
    return new Promise(res => {
      let done = false;
      modal({ title, body: el('p', {}, msg), buttons: [{ label: 'نعم', cls: 'warn', onClick: () => { done = true; res(true); } }, { label: 'إلغاء', cls: 'sec' }], onClose: () => { if (!done) res(false); } });
    });
  }

  /* نوافذ عائمة قابلة للسحب وتغيير الحجم */
  const wins = {};
  let zTop = 60;
  function win(id, title, content, opt = {}) {
    if (wins[id]) { wins[id].front(); return wins[id]; }
    const w = el('div', { class: 'win' });
    const W = opt.w || 420, H = opt.h || 420;
    const vw = innerWidth, vh = innerHeight;
    w.style.width = Math.min(W, vw - 20) + 'px';
    if (opt.h !== 'auto') w.style.height = Math.min(H, vh - 80) + 'px';
    const L = opt.x != null ? opt.x : Math.max(10, (vw - Math.min(W, vw - 20)) / 2 - 40 + Object.keys(wins).length * 24);
    const T = opt.y != null ? opt.y : Math.max(64, 80 + Object.keys(wins).length * 24);
    w.style.left = L + 'px'; w.style.top = T + 'px';
    const head = el('div', { class: 'win-h' });
    const bMin = el('button', { title: 'تصغير', html: IC.svg('min') });
    const bClose = el('button', { title: 'إغلاق', html: IC.svg('close') });
    head.append(el('b', {}, title));
    (opt.headButtons || []).forEach(b => head.append(b));
    head.append(bMin, bClose);
    const body = el('div', { class: 'win-b' });
    if (opt.pad === false) body.style.padding = '0';
    if (content) body.append(content);
    const rs = el('div', { class: 'win-rs' });
    w.append(head, body, rs);
    document.getElementById('windows').append(w);
    const api = {
      el: w, body,
      front() { w.style.zIndex = ++zTop; },
      close() { w.remove(); delete wins[id]; opt.onClose && opt.onClose(); },
      setTitle(t) { head.querySelector('b').textContent = t; }
    };
    bClose.onclick = () => api.close();
    bMin.onclick = () => w.classList.toggle('min');
    w.addEventListener('pointerdown', () => api.front());
    drag(head, (dx, dy, st) => {
      w.style.left = Math.min(innerWidth - 60, Math.max(-w.offsetWidth + 80, st.l + dx)) + 'px';
      w.style.top = Math.min(innerHeight - 40, Math.max(0, st.t + dy)) + 'px';
    }, () => ({ l: w.offsetLeft, t: w.offsetTop }), e => e.target.closest('button'));
    drag(rs, (dx, dy, st) => {
      w.style.width = Math.max(240, st.w - dx) + 'px';
      w.style.left = (st.l + Math.min(dx, st.w - 240)) + 'px';
      w.style.height = Math.max(120, st.h + dy) + 'px';
      opt.onResize && opt.onResize();
    }, () => ({ w: w.offsetWidth, h: w.offsetHeight, l: w.offsetLeft }));
    wins[id] = api; api.front();
    return api;
  }
  function drag(handle, onMove, getStart, skip) {
    handle.addEventListener('pointerdown', e => {
      if (skip && skip(e)) return;
      e.preventDefault(); e.stopPropagation();
      const sx = e.clientX, sy = e.clientY, st = getStart ? getStart() : {};
      handle.setPointerCapture(e.pointerId);
      const mv = ev => onMove(ev.clientX - sx, ev.clientY - sy, st, ev);
      const up = () => { handle.removeEventListener('pointermove', mv); handle.removeEventListener('pointerup', up); handle.removeEventListener('pointercancel', up); };
      handle.addEventListener('pointermove', mv); handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
    });
  }
  /* أسماء ملفات آمنة على كل الأنظمة (بعض المتصفحات تتجاهل الأسماء العربية) */
  function safeName(name) {
    const m = name.match(/\.([a-z0-9]+)$/i), ext = m ? m[1] : 'bin';
    let base = name.replace(/\.[a-z0-9]+$/i, '').replace(/[^\x20-\x7E]+/g, ' ').replace(/[\\/:*?"<>|]+/g, '').trim().replace(/\s+/g, '_').replace(/^_+|_+$/g, '');
    base = base.replace(/[-_]*_[-_]*/g, '_').replace(/-{2,}/g, '-').replace(/^[-_]+|[-_]+$/g, '');
    if (!/[a-z0-9]/i.test(base.replace(/[\d_-]/g, ''))) base = 'Sotoor-Alnajah' + (base ? '_' + base : '');
    return base + '.' + ext;
  }
  function download(blob, name) {
    name = safeName(name);
    const a = el('a', { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  async function share(blob, name, text = 'من سبورة سطور النجاح') {
    name = safeName(name); const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: name, text }); return true; }
      catch (e) { if (e.name === 'AbortError') return true; }
    }
    download(blob, name);
    toast('المشاركة المباشرة غير مدعومة في هذا المتصفح — تم تنزيل الملف لمشاركته يدويًا');
    return false;
  }
  function pickFile(accept, multiple = false, dir = false) {
    return new Promise(res => {
      const i = el('input', { type: 'file', accept, multiple: multiple || null });
      if (dir) { i.webkitdirectory = true; i.multiple = true; }
      i.onchange = () => res([...i.files]);
      i.click();
    });
  }
  const readAs = (file, how) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r[how](file); });
  const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const canvasBlob = (c, type = 'image/png', q = 0.92) => new Promise(r => c.toBlob(r, type, q));
  const svgToImg = svg => loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
  function stamp() { const d = new Date(); const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}`; }
  return { el, toast, modal, ask, confirm, win, wins, drag, download, share, pickFile, readAs, loadImg, canvasBlob, svgToImg, stamp };
})();
