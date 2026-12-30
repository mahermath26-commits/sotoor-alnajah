/* التطبيق الرئيسي: سبورة «سطور النجاح» */
const APP_VERSION = '2.3';
const App = (() => {
  const { el } = UI;
  const DEF = {
    tool: 'pen', pen: 'pen', color: '#111827', width: 3, penWidths: { pen: 3, marker: 9, highlighter: 24, brush: 7, chalk: 7, dashed: 3, smart: 3 },
    fill: false, fillAlpha: 0.25, fillColor: null, dash: false, shape: 'rect', shapeN: 4, eraserMode: 'partial', eraserSize: 34, eraseNotes: true,
    fontSize: 30, bold: false, arDigits: true, cursorStyle: 'auto', cursorBig: false, keepHand: true, dblTapToggle: true, showClock: true, clock24: false, noteColor: '#fffbea', fingerScroll: false, snapAngles: true, attachToNotes: true, split: false, splitRatio: 0.5, splitDir: 'v'
  };
  let st;
  try { st = { ...DEF, ...JSON.parse(localStorage.getItem('sotoor-settings') || '{}') }; } catch { st = { ...DEF }; }
  st.tool = st.tool === 'compass' || st.tool === 'laser' ? 'pen' : st.tool;
  const saveSt = () => localStorage.setItem('sotoor-settings', JSON.stringify(st));
  const COLORS = ['#111827', '#ffffff', '#2563eb', '#dc2626', '#16a34a', '#f59e0b', '#9333ea', '#ec4899', '#0891b2', '#92400e', '#64748b', '#facc15'];
  const PENS = [['pen', 'قلم عادي'], ['marker', 'قلم عريض'], ['highlighter', 'قلم تظليل'], ['brush', 'قلم خطّاط'], ['chalk', 'طباشير'], ['dashed', 'قلم متقطع'], ['smart', 'القلم الذكي']];
  const A = {
    st, boards: [], active: null, spaceDown: false, regionMode: false, logoImg: null, instr: Tools.instr,
    setActive(B) { if (this.active === B) return; this.active = B; this.boards.forEach(b => b.el.classList.toggle('active', b === B)); this.updateSelBar(); },
  };

  /* ===== البناء ===== */
  function init() {
    const host = document.getElementById('boards');
    const b1 = new Board(A, host, 0);
    const div = el('div', { class: 'divider' }, el('span', {}, '50% | 50%'));
    host.append(div);
    const b2 = new Board(A, host, 1);
    A.boards = [b1, b2]; A.divider = div; A.active = b1;
    b1.el.classList.add('active');
    applySplit();
    bindDivider();
    buildTop(); buildRail(); buildClock();
    bindKeys();
    UI.loadImg('icons/mark.png').then(i => A.logoImg = i).catch(() => { });
    restoreSession().finally(() => {
      const sp = document.getElementById('splash'); sp.style.opacity = 0; setTimeout(() => sp.remove(), 400);
      A.applyCursor();
      const lm = location.hash.match(/^#live=([a-z0-9]{4,20})$/);
      if (lm) { st.split = false; applySplit(); Live.joinAsStudent(lm[1]); }
      else if (!localStorage.getItem('sotoor-welcomed')) { localStorage.setItem('sotoor-welcomed', 1); help(); }
    });
    if (st.bgDefault) { A.boards.forEach(b => { b.bg = st.bgDefault; b.pattern = st.patDefault || 'none'; b.render(); }); }
    registerSW();
  }

  /* ===== تقسيم السبورة ===== */
  function applySplit() {
    const host = document.getElementById('boards'), [b1, b2] = A.boards;
    host.classList.toggle('single', !st.split);
    host.classList.toggle('horizontal', st.splitDir === 'h');
    b2.el.classList.toggle('hidden', !st.split); A.divider.classList.toggle('hidden', !st.split);
    b1.el.style.flex = st.split ? `${st.splitRatio} 1 0` : '1 1 0'; b2.el.style.flex = `${1 - st.splitRatio} 1 0`;
    A.divider.firstChild.textContent = `${Math.round(st.splitRatio * 100)}% | ${Math.round((1 - st.splitRatio) * 100)}%`;
    if (!st.split && A.active === b2) A.setActive(b1);
    const btn = document.querySelector('[data-act=split]'); btn && btn.classList.toggle('on', st.split);
  }
  function bindDivider() {
    const d = A.divider, host = document.getElementById('boards');
    d.addEventListener('pointerdown', e => {
      e.preventDefault(); d.setPointerCapture(e.pointerId);
      const mv = ev => {
        const r = host.getBoundingClientRect();
        let ratio = st.splitDir === 'h' ? (ev.clientY - r.top) / r.height : (r.right - ev.clientX) / r.width;
        ratio = Math.max(0.12, Math.min(0.88, ratio));
        for (const s of [0.25, 1 / 3, 0.5, 2 / 3, 0.75]) if (Math.abs(ratio - s) < 0.015) ratio = s;
        st.splitRatio = ratio; applySplit();
      };
      const up = () => { d.removeEventListener('pointermove', mv); d.removeEventListener('pointerup', up); saveSt(); };
      d.addEventListener('pointermove', mv); d.addEventListener('pointerup', up);
    });
    d.addEventListener('dblclick', splitMenu);
  }
  function splitMenu() {
    const opt = (t, s, fn) => el('div', { class: 'menu-item', onclick: () => { fn(); applySplit(); saveSt(); m.close(); } }, el('b', {}, t), el('small', {}, s));
    const ratios = [[0.5, '50% | 50%'], [0.6, '60% | 40%'], [0.4, '40% | 60%'], [0.7, '70% | 30%'], [0.3, '30% | 70%'], [0.75, '75% | 25%']];
    const m = UI.modal({ title: 'تقسيم السبورة', body: el('div', {},
      el('div', { class: 'section-t' }, 'طريقة العرض'),
      el('div', { class: 'menu-grid' },
        opt('سبورة واحدة', 'إلغاء التقسيم', () => st.split = false),
        opt('جزءان جنبًا إلى جنب', 'تقسيم رأسي', () => { st.split = true; st.splitDir = 'v'; }),
        opt('جزءان فوق وتحت', 'تقسيم أفقي', () => { st.split = true; st.splitDir = 'h'; })),
      el('div', { class: 'section-t' }, 'نسبة كل جزء (أو اسحب الفاصل بين الجزأين)'),
      el('div', { class: 'menu-grid' }, ...ratios.map(([r, t]) => opt(t, st.splitDir === 'h' ? 'الأعلى | الأسفل' : 'اليمين | اليسار', () => { st.split = true; st.splitRatio = r; }))),
      el('div', { class: 'notice', style: { marginTop: '12px' } }, 'كل جزء سبورة مستقلة: اضغط على الجزء لتفعيله ثم اكتب أو افتح فيه ملفًا (مثلًا: ملف PDF في جزء، وحل المسألة في الجزء الآخر).')) });
  }

  /* ===== الشريط العلوي ===== */
  function buildTop() {
    const T = document.getElementById('topActions');
    const b = (ic, label, act, fn, cls = '') => { const x = el('button', { class: 'tbtn ' + cls, 'data-act': act, title: label, html: IC.svg(ic) + `<span>${label}</span>` }); x.onclick = fn; return x; };
    T.append(
      b('newdoc', 'جديد', 'new', newBoard), b('import', 'فتح ملف', 'open', openFile), b('library', 'المكتبة', 'library', library), b('book', 'عارض الكتب', 'book', () => Book.open()),
      b('tools', 'الأدوات', 'tools', toolsMenu), b('calc', 'الحاسبة', 'calc', () => Calc.open()), el('span', { class: 'sep' }), b('save', 'حفظ', 'save', saveDialog),
      b('export', 'تصدير', 'export', () => Media.exportDialog(false)), b('share', 'مشاركة', 'share', () => Media.exportDialog(true)), el('span', { class: 'sep' }),
      b('record', 'تسجيل', 'record', () => Media.recordDialog(), 'rec'), b('live', 'بث مباشر', 'live', () => Live.panel(), 'rec'), b('camera', 'لقطة شاشة', 'shot', () => Media.screenshotMenu()),
      b('split', 'تقسيم', 'split', splitMenu), b('bg', 'الخلفية', 'bg', bgMenu), b('select', 'المؤشر', 'cursor', cursorMenu), el('span', { class: 'sep' }),
      b('full', 'ملء الشاشة', 'full', fullscreen), b('gear', 'الإعدادات', 'settings', settings), b('install', 'تثبيت', 'install', install), b('help', 'مساعدة', 'help', help));
  }
  function fullscreen() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => { }); }

  /* ===== شكل المؤشر: سهم، قلم، يد صغيرة ===== */
  const CURSORS = {
    arrow: { n: 'سهم', hot: [3, 2], svg: c => `<path d="M3 2V25L9.2 19 13.6 29.2 17.6 27.4 13.3 17.6H21.8Z" fill="#fff" stroke="#111827" stroke-width="1.6" stroke-linejoin="round"/>` },
    pen: { n: 'قلم', hot: [2, 30], svg: c => `<path d="M2 30L5 21 23 3 29 9 11 27Z" fill="${c}" stroke="#111827" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 30L5 21 11 27Z" fill="#fde68a" stroke="#111827" stroke-width="1.2" stroke-linejoin="round"/><path d="M2 30L3.6 25.4 6.6 28.4Z" fill="#111827"/><path d="M19.5 6.5L25.5 12.5" stroke="#111827" stroke-width="1.2"/>` },
    hand: { n: 'يد تمسك قلمًا', vb: 64, hot: [60, 4], svg: c => `<g transform="translate(64 0) scale(-1 1) rotate(90 32 32)"><path d="M50 20 L66 4" stroke="#7c4a2d" stroke-width="19" stroke-linecap="round"/><path d="M50 20 L66 4" stroke="#f6c39b" stroke-width="16" stroke-linecap="round"/><path d="M57 13 L68 2" stroke="#1d4ed8" stroke-width="22"/><path d="M29 27 C35 15 52 12 59 21 C64 29 61 43 51 50 C44 55 35 53 31 46 C27 40 26 33 29 27Z" fill="#f6c39b" stroke="#7c4a2d" stroke-width="2"/><path d="M33 45 C30 49 26 51 23 50" stroke="#7c4a2d" stroke-width="9.5" stroke-linecap="round" fill="none"/><path d="M33 45 C30 49 26 51 23 50" stroke="#eab38a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M12.5 51.5 L47 17" stroke="#111827" stroke-width="9" stroke-linecap="round"/><path d="M12.5 51.5 L47 17" stroke="${c}" stroke-width="6.2" stroke-linecap="round"/><path d="M47 17 L51 13" stroke="#111827" stroke-width="9" stroke-linecap="round"/><path d="M47 17 L51 13" stroke="#f9a8d4" stroke-width="6.2" stroke-linecap="round"/><path d="M9.6 48.6 L15.4 54.4 L4 60Z" fill="#fde68a" stroke="#111827" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 60 L6.2 55.2 L8.8 57.8Z" fill="#111827"/><path d="M37 23 C31 28 24 35 19 41" stroke="#7c4a2d" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M37 23 C31 28 24 35 19 41" stroke="#f6c39b" stroke-width="7.4" stroke-linecap="round" fill="none"/><path d="M18.6 41.4 C18 40 18.5 38.6 20 38.2" stroke="#c98b64" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M43 39 C37 43 30 46 24 47" stroke="#7c4a2d" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M43 39 C37 43 30 46 24 47" stroke="#f6c39b" stroke-width="7.4" stroke-linecap="round" fill="none"/><path d="M30 30 C33 31 35 33 36 35" stroke="#c98b64" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>` }
  };
  function cursorCSS(kind, big) {
    const c = CURSORS[kind], vb = c.vb || 32, sz = big ? 48 : 32, k = sz / vb;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}" viewBox="0 0 ${vb} ${vb}">${c.svg(st.color && st.color !== '#ffffff' ? st.color : '#facc15')}</svg>`;
    const fallback = kind === 'hand' ? 'crosshair' : kind === 'pen' ? 'crosshair' : 'default';
    return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}") ${Math.round(c.hot[0] * k)} ${Math.round(c.hot[1] * k)}, ${fallback}`;
  }
  A.applyCursor = () => {
    const k = st.tool, cs = st.cursorStyle;
    const auto = k === 'hand' ? 'grab' : k === 'select' ? 'default' : k === 'text' ? 'text' : 'crosshair';
    const cur = cs && cs !== 'auto' && CURSORS[cs] ? cursorCSS(cs, st.cursorBig) : auto;
    A.boards.forEach(b => { if (!(b.op && b.op.kind === 'pan')) b.live.style.cursor = cur; });
    // اليد ظاهرة دائمًا على الأجهزة اللوحية (حتى قبل الكتابة)
    const touchDev = matchMedia('(any-pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    A.boards.forEach(b => {
      if (!cs || cs === 'auto' || st.keepHand === false) { if (b.ptr && b.ptr.touch !== false && !(Media.isRecording && Media.isRecording())) { b.ptr = null; b.renderLive(); } return; }
      const c = A.ptrCursor && A.ptrCursor({ pointerType: 'touch' });
      if (!c) return;
      if (b.ptr) { if (b.ptr.touch) { b.ptr.c = c; b.ptr.fade = 0; } b.renderLive(); }
      else if (touchDev && b.W) { b.ptr = { x: b.W * 0.55, y: b.H * 0.45, c, fade: 0, touch: true }; b.renderLive(); }
    });
    const btn = document.querySelector('[data-act=cursor]'); if (btn) btn.classList.toggle('on', cs && cs !== 'auto');
  };
  /* رسم المؤشر داخل السبورة: للّمس وقلم الأجهزة اللوحية (لا يوجد مؤشر فيها) وأثناء التسجيل */
  const curImgCache = {};
  A.ptrCursor = e => {
    const cs = st.cursorStyle; if (!cs || cs === 'auto' || !CURSORS[cs]) return null;
    if (e && e.pointerType === 'mouse' && !(Media.isRecording && Media.isRecording())) return null;
    const sz = e && e.pointerType === 'mouse' ? (st.cursorBig ? 48 : 32) : (st.cursorBig ? 76 : 56);
    return A.cursorImg(cs, st.color, sz);
  };
  A.cursorImg = (cs, color, sz) => {
    if (!CURSORS[cs]) return null;
    const col = color && color !== '#ffffff' ? color : '#facc15', key = cs + sz + col;
    let c = curImgCache[key];
    if (!c) {
      const d = CURSORS[cs], vb = d.vb || 32, img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}" viewBox="0 0 ${vb} ${vb}">${d.svg(col)}</svg>`);
      c = curImgCache[key] = { img, sz, hx: d.hot[0] * sz / vb, hy: d.hot[1] * sz / vb };
      img.onload = () => A.boards.forEach(b => b.renderLive());
    }
    return c;
  };
  function cursorMenu() {
    const preview = kind => kind === 'auto' ? el('div', { style: { fontSize: '30px', lineHeight: '48px' } }, '✛')
      : el('div', { html: `<svg width="48" height="48" viewBox="0 0 ${CURSORS[kind].vb || 32} ${CURSORS[kind].vb || 32}">${CURSORS[kind].svg(st.color !== '#ffffff' ? st.color : '#facc15')}</svg>` });
    const item = (kind, name, sub) => el('div', { class: 'menu-item', style: { borderColor: (st.cursorStyle || 'auto') === kind ? '#2563eb' : null, background: (st.cursorStyle || 'auto') === kind ? '#dbeafe' : null },
      onclick: () => { st.cursorStyle = kind; saveSt(); A.applyCursor(); m.close(); cursorMenu(); } }, preview(kind), el('b', {}, name), el('small', {}, sub));
    const m = UI.modal({ title: 'شكل المؤشر', body: el('div', {},
      el('div', { class: 'menu-grid' },
        item('arrow', 'سهم', 'مؤشر سهم واضح'), item('pen', 'قلم', 'بلون القلم الحالي'), item('hand', 'يد تمسك قلمًا', 'كأن المعلم يكتب بيده'), item('auto', 'تلقائي', 'حسب الأداة المختارة')),
      el('label', { class: 'rowf', style: { marginTop: '12px' } }, el('input', { type: 'checkbox', checked: st.keepHand !== false || null, onchange: e => { st.keepHand = e.target.checked; saveSt(); A.applyCursor(); } }), el('b', {}, 'إبقاء المؤشر ظاهرًا دائمًا على السبورة'), el('span', { style: { color: '#64748b', fontSize: '13px' } }, '(في الأجهزة اللوحية: تبقى اليد ظاهرة وتتحرك مع الكتابة)')),
      el('label', { class: 'rowf', style: { marginTop: '6px' } }, el('input', { type: 'checkbox', checked: st.cursorBig || null, onchange: e => { st.cursorBig = e.target.checked; saveSt(); A.applyCursor(); } }), el('b', {}, 'مؤشر كبير'), el('span', { style: { color: '#64748b', fontSize: '13px' } }, '(أوضح عند العرض على جهاز العرض)')),
      el('div', { class: 'notice' }, 'يظهر المؤشر مع الفأرة على اللابتوب، وعلى الأجهزة اللوحية يظهر تحت الإصبع أو القلم أثناء الكتابة، ويظهر أيضًا في فيديو التسجيل. لا يغيّر عمل الأداة: القلم يكتب والممحاة تمسح كالمعتاد. (اختيار المؤشر يُحفظ لكل جهاز على حدة)')) });
  }

  /* ===== الساعة الرقمية ===== */
  function buildClock() {
    const c = el('div', { id: 'clock', title: 'اضغط للتبديل بين نظام 12 و 24 ساعة' }, el('div', { class: 't' }), el('div', { class: 'd' }));
    c.onclick = () => { st.clock24 = !st.clock24; saveSt(); tick(); };
    document.body.append(c);
    const z = n => String(n).padStart(2, '0');
    const loc = () => AR_DIGITS ? 'ar-SA' : 'ar-SA-u-nu-latn';
    function tick() {
      c.classList.toggle('hidden', st.showClock === false);
      const d = new Date(); let h = d.getHours(); const ap = h < 12 ? 'ص' : 'م';
      if (!st.clock24) { h = h % 12 || 12; }
      c.firstChild.innerHTML = `<span class="hm">${arNum(`${z(h)}:${z(d.getMinutes())}`)}</span><span class="s">${arNum(':' + z(d.getSeconds()))}</span>${st.clock24 ? '' : `<span class="ap">${ap}</span>`}`;
      let ds; try { ds = d.toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' }); } catch { ds = d.toDateString(); }
      c.lastChild.textContent = ds;
    }
    tick(); setInterval(tick, 1000);
    A.refreshClock = tick;
  }

  /* ===== شريط الأدوات الجانبي ===== */
  const RAIL = [
    ['select', 'select', 'تحديد'], ['hand', 'hand', 'تحريك'], ['pen', 'pen', 'قلم'], ['highlighter', 'highlighter', 'تظليل'], ['eraser', 'eraser', 'ممحاة'],
    ['shape', 'shapes', 'أشكال'], ['text', 'text', 'نص'], ['note', 'note', 'ملاحظة'], ['laser', 'laser', 'ليزر'], ['compass', 'compass', 'فرجار'], ['geo', 'ruler', 'مسطرة ومنقلة']
  ];
  function buildRail() {
    const R = document.getElementById('toolbar'); R.innerHTML = '';
    RAIL.forEach(([k, ic, label]) => R.append(el('button', { class: 'tool', 'data-tool': k, title: label, html: IC.svg(ic) + `<span>${label}</span>`, onclick: () => railClick(k) })));
    R.append(el('div', { class: 'rail-sep' }));
    const sw = el('button', { class: 'tool', title: 'اللون والسماكة', onclick: () => showSub('pen', true) }, el('span', { class: 'swatch-mini', id: 'swMini' }), el('span', {}, 'اللون'));
    R.append(sw, el('div', { class: 'rail-sep' }),
      el('button', { class: 'tool', 'data-cmd': 'undo', title: 'تراجع (Ctrl+Z)', html: IC.svg('undo') + '<span>تراجع</span>', onclick: () => A.active.undo() }),
      el('button', { class: 'tool', 'data-cmd': 'redo', title: 'إعادة (Ctrl+Y)', html: IC.svg('redo') + '<span>إعادة</span>', onclick: () => A.active.redo() }),
      el('button', { class: 'tool', 'data-cmd': 'clear', title: 'مسح السبورة', html: IC.svg('trash') + '<span>مسح الكل</span>', onclick: async () => { if (await UI.confirm('مسح السبورة', 'هل تريد مسح كل محتوى هذه السبورة؟ (يمكن التراجع)')) A.active.clear(); } }));
    refreshRail();
  }
  function railClick(k) {
    if (k === 'geo') return geoMenu();
    if (k === 'highlighter') { const same = st.tool === 'pen' && st.pen === 'highlighter'; setPen('highlighter'); A.setTool('pen'); if (same) toggleSub('pen'); else showSub('pen'); return; }
    if (k === 'pen' && st.pen === 'highlighter') { setPen('pen'); A.setTool('pen'); showSub('pen'); return; }
    if (st.tool === k) { toggleSub(k); return; }
    A.setTool(k);
    if (['pen', 'shape', 'eraser', 'text', 'note'].includes(k)) showSub(k); else hideSub();
  }
  A.setTool = (k) => {
    if (A.active.commitText) A.active.commitText();
    st.tool = k; saveSt(); refreshRail();
    A.boards.forEach(b => { b.op = null; b.eraserAt = null; b.renderLive(); if (k !== 'select') { b.sel.clear(); b.render(); } });
    A.applyCursor();
    A.updateSelBar();
    if (k === 'compass') UI.toast('الفرجار: اضغط مكان المركز واسحب لتحديد نصف القطر، ثم اسحب حول المركز لرسم القوس');
  };
  function setPen(p) { st.pen = p; st.width = st.penWidths[p] || 3; if (p === 'chalk' && A.active.inkDefault === '#111827') { } saveSt(); refreshRail(); }
  function refreshRail() {
    document.querySelectorAll('#toolbar .tool[data-tool]').forEach(b => {
      const k = b.dataset.tool;
      b.classList.toggle('on', k === 'highlighter' ? st.tool === 'pen' && st.pen === 'highlighter' : k === 'pen' ? st.tool === 'pen' && st.pen !== 'highlighter' : st.tool === k);
    });
    const sw = document.getElementById('swMini'); if (sw) sw.style.background = st.color;
    A.applyCursor && A.applyCursor();
  }
  function geoMenu() {
    const m = UI.modal({ title: 'الأدوات الهندسية', body: el('div', { class: 'menu-grid' },
      mi('ruler', 'مسطرة', 'بالسنتيمتر — يُرسم الخط عليها مستقيمًا', () => { m.close(); Tools.instr.add('ruler'); A.setTool('pen'); }),
      mi('protractor', 'منقلة', 'لقياس الزوايا ورسمها', () => { m.close(); Tools.instr.add('protractor'); }),
      mi('setsquare', 'مثلث 30°-60°', 'مثلث قائم للرسم', () => { m.close(); Tools.instr.add('setsquare'); A.setTool('pen'); }),
      mi('setsquare', 'مثلث 45°', 'مثلث قائم متطابق الضلعين', () => { m.close(); Tools.instr.add('setsquare45'); A.setTool('pen'); }),
      mi('compass', 'الفرجار', 'لرسم الدوائر والأقواس', () => { m.close(); A.setTool('compass'); }),
      mi('shapes', 'الأشكال الهندسية', 'ثنائية وثلاثية الأبعاد', () => { m.close(); A.setTool('shape'); showSub('shape'); })) });
  }
  function mi(ic, t, s, fn) { return el('div', { class: 'menu-item', onclick: fn }, el('div', { class: 'ic', html: IC.svg(ic) }), el('b', {}, t), s ? el('small', {}, s) : null); }

  /* ===== لوحة خيارات الأداة ===== */
  let subFor = null;
  function hideSub() { document.getElementById('subbar').classList.add('hidden'); subFor = null; }
  function toggleSub(k) { if (subFor === k) hideSub(); else showSub(k); }
  function showSub(k, colorOnly) {
    const S = document.getElementById('subbar'); S.innerHTML = ''; S.classList.remove('hidden'); subFor = k;
    const title = t => el('div', { class: 'sub-title' }, t);
    const colors = () => {
      const c = el('div', { class: 'colors' });
      COLORS.forEach(col => c.append(el('div', { class: 'sw' + (st.color === col ? ' on' : ''), style: { background: col }, onclick: () => { st.color = col; saveSt(); refreshRail(); showSub(subFor === k ? k : k, colorOnly); A.active.sel.size && A.active.recolorSel(col); } })));
      const ci = el('input', { type: 'color', value: st.color.length === 7 ? st.color : '#000000', oninput: e => { st.color = e.target.value; saveSt(); refreshRail(); } });
      c.append(ci); return c;
    };
    const width = (min = 1, max = 60) => {
      const lab = el('b', {}, st.width);
      const r = el('input', { type: 'range', min, max, value: st.width, oninput: e => { st.width = +e.target.value; lab.textContent = st.width; if (st.tool === 'pen') st.penWidths[st.pen] = st.width; saveSt(); } });
      return el('div', { class: 'rowf' }, el('label', {}, 'السماكة'), r, lab, ...[2, 4, 8, 14].map(w => el('button', { class: 'opt', style: { minWidth: '40px' }, onclick: () => { st.width = w; if (st.tool === 'pen') st.penWidths[st.pen] = w; saveSt(); showSub(k, colorOnly); } }, el('div', { style: { width: w + 'px', height: w + 'px', borderRadius: '50%', background: '#111' } }))));
    };
    if (k === 'pen') {
      if (!colorOnly) {
        S.append(title('نوع القلم'));
        const g = el('div', { class: 'grid-btns' });
        PENS.forEach(([p, n]) => { const cv = el('canvas', { width: 88, height: 68 }); previewPen(cv, p); g.append(el('button', { class: 'opt' + (st.pen === p ? ' on' : ''), onclick: () => { setPen(p); A.setTool('pen'); showSub('pen'); } }, cv, n)); });
        S.append(g);
        if (st.pen === 'smart') S.append(el('div', { class: 'notice', style: { marginTop: '8px' } }, 'القلم الذكي: ارسم دائرة أو مستطيلًا أو مثلثًا أو خطًا باليد وسيتحول تلقائيًا إلى شكل هندسي منتظم.'));
      }
      S.append(title('اللون'), colors(), width());
    } else if (k === 'eraser') {
      const g = el('div', { class: 'grid-btns' });
      [['partial', 'ممحاة جزئية', 'تمسح ما تمر عليه فقط'], ['object', 'ممحاة العناصر', 'تحذف الخط أو الشكل كاملًا']].forEach(([m, n, s]) => g.append(el('button', { class: 'opt' + (st.eraserMode === m ? ' on' : ''), style: { minWidth: '150px' }, onclick: () => { st.eraserMode = m; saveSt(); showSub('eraser'); } }, el('b', {}, n), el('small', {}, s))));
      const lab = el('b', {}, st.eraserSize);
      S.append(title('نوع الممحاة'), g, el('div', { class: 'rowf' }, el('label', {}, 'حجم الممحاة'), el('input', { type: 'range', min: 8, max: 160, value: st.eraserSize, oninput: e => { st.eraserSize = +e.target.value; lab.textContent = st.eraserSize; saveSt(); } }), lab),
        el('div', { class: 'notice' }, 'الصفحات المستوردة (PDF والعروض) مقفلة ولا تُمسح بالممحاة؛ تُمسح الكتابة فوقها فقط.'));
    } else if (k === 'shape') {
      Object.entries(Shapes.CATS).forEach(([c, n]) => {
        S.append(title(n)); const g = el('div', { class: 'grid-btns' });
        Shapes.LIST.filter(s => s.c === c).forEach(s => { const cv = el('canvas', { width: 88, height: 68 }); previewShape(cv, s.k); g.append(el('button', { class: 'opt' + (st.shape === s.k ? ' on' : ''), title: s.n, onclick: () => { st.shape = s.k; saveSt(); A.setTool('shape'); if (s.param) showSub('shape'); else hideSub(); UI.toast('اسحب على السبورة لرسم: ' + s.n); } }, cv, s.n)); });
        S.append(g);
      });
      const def = Shapes.BY[st.shape];
      const opts = el('div', { class: 'rowf' },
        el('label', {}, el('input', { type: 'checkbox', checked: st.fill || null, onchange: e => { st.fill = e.target.checked; saveSt(); } }), ' تعبئة الشكل بلون شفاف'),
        el('label', {}, el('input', { type: 'checkbox', checked: st.dash || null, onchange: e => { st.dash = e.target.checked; saveSt(); } }), ' خطوط متقطعة'));
      if (def && def.param) {
        const lab = { sides: 'عدد الأضلاع', parts: 'عدد الأجزاء', range: 'المدى (من −ن إلى ن)', cells: 'عدد الأعمدة' }[def.param];
        opts.append(el('label', {}, lab + ' '), el('input', { type: 'number', min: 2, max: 30, value: st.shapeN, style: { width: '64px' }, oninput: e => { st.shapeN = Math.max(2, +e.target.value || 4); saveSt(); } }));
      }
      S.append(title('خيارات'), opts, el('div', { class: 'notice' }, 'اسحب على السبورة لرسم الشكل. اضغط Shift (في لوحة المفاتيح) للحفاظ على التناسب.'), title('اللون'), colors(), width(1, 20));
    } else if (k === 'text') {
      const lab = el('b', {}, st.fontSize);
      S.append(title('حجم الخط'), el('div', { class: 'rowf' }, el('input', { type: 'range', min: 12, max: 120, value: st.fontSize, oninput: e => { st.fontSize = +e.target.value; lab.textContent = st.fontSize; saveSt(); } }), lab,
        el('label', {}, el('input', { type: 'checkbox', checked: st.bold || null, onchange: e => { st.bold = e.target.checked; saveSt(); } }), ' عريض')),
        el('div', { class: 'notice' }, 'اضغط على السبورة لكتابة نص. اضغط مرتين على نص موجود لتعديله.'), title('اللون'), colors());
    } else if (k === 'note') {
      const g = el('div', { class: 'colors' });
      ['#fffbea', '#fef3c7', '#e0f2fe', '#dcfce7', '#fce7f3', '#ffffff', '#ede9fe'].forEach(c => g.append(el('div', { class: 'sw' + (st.noteColor === c ? ' on' : ''), style: { background: c }, onclick: () => { st.noteColor = c; saveSt(); showSub('note'); } })));
      S.append(title('لون الملاحظة'), g, el('div', { class: 'notice', style: { marginTop: '8px' } }, 'اضغط أو اسحب على السبورة لإضافة ورقة ملاحظة مسطرة. اكتب داخلها بالقلم، واسحبها من الشريط الأصفر لتحريكها لأي مكان، وكبّرها من الزاوية السفلية. ✕ لحذفها.'));
    }
  }
  function previewPen(cv, p) {
    const c = cv.getContext('2d'); const o = { type: 'stroke', pen: p, color: p === 'highlighter' ? '#facc15' : st.color === '#ffffff' ? '#111827' : st.color, width: { pen: 3, marker: 8, highlighter: 16, brush: 6, chalk: 6, dashed: 3, smart: 3 }[p], pts: [], nop: 1 };
    for (let i = 0; i <= 30; i++) { const x = 10 + i * 2.3; o.pts.push([x, 36 + Math.sin(i / 4.5) * 16, 0.5]); }
    if (p === 'chalk') { c.fillStyle = '#1f4d3a'; c.fillRect(0, 0, 88, 68); o.color = '#fff'; }
    drawStroke(c, o);
  }
  function previewShape(cv, k) { const c = cv.getContext('2d'); const def = Shapes.BY[k]; let x1 = 12, y1 = 8, x2 = 76, y2 = 60; if (def.sq) { x1 = 18; x2 = 70; } if (k === 'rtri' || k === 'angle' || k === 'rangle') { x1 = 14; } Shapes.draw(c, { kind: k, x1, y1, x2, y2, color: '#1e293b', width: 2, n: k === 'numline' ? 2 : 4 }); }

  /* ===== شريط التحديد ===== */
  A.updateSelBar = () => {
    const S = document.getElementById('selbar'), B = A.active;
    if (!B || !B.sel.size || st.tool !== 'select') { S.classList.add('hidden'); return; }
    S.classList.remove('hidden'); S.innerHTML = '';
    const locked = [...B.sel].every(o => o.locked);
    const b = (ic, t, fn) => el('button', { html: IC.svg(ic) + t, onclick: fn });
    S.append(b('trash', 'حذف', () => B.deleteSel()), b('copy', 'تكرار', () => B.dupSel()), b('front', 'للأمام', () => B.orderSel(true)), b('back', 'للخلف', () => B.orderSel(false)),
      b(locked ? 'unlock' : 'lock', locked ? 'فك القفل' : 'قفل', () => B.lockSel()),
      b('camera', 'حفظ كلقطة', () => { const sb = B.selBounds(); Media.saveShot(B, sb); }),
      b('close', 'إلغاء', () => { B.sel.clear(); B.render(); A.updateSelBar(); }));
  };

  /* ===== الخلفية ===== */
  function bgMenu() {
    const B = A.active;
    const body = el('div');
    const cg = el('div', { class: 'menu-grid' });
    BG_COLORS.forEach(c => cg.append(el('div', { class: 'menu-item' + (B.bg === c.k ? ' on' : ''), style: { borderColor: B.bg === c.k ? '#2563eb' : null }, onclick: () => {
      const wasDark = B.inkDefault === '#ffffff'; B.bg = c.k; B.render();
      const dark = c.ink === '#ffffff'; if (dark !== wasDark) { st.color = c.ink; if (dark && st.pen === 'pen') { } saveSt(); refreshRail(); }
      A.onBoardChanged(B); m.close(); bgMenu();
    } }, el('div', { style: { width: '60px', height: '40px', borderRadius: '8px', background: c.c, border: '1px solid #cbd5e1' } }), c.n)));
    const pg = el('div', { class: 'menu-grid' });
    BG_PATTERNS.forEach(p => pg.append(el('div', { class: 'menu-item', style: { borderColor: B.pattern === p.k ? '#2563eb' : null }, onclick: () => { B.pattern = p.k; B.render(); A.onBoardChanged(B); m.close(); bgMenu(); } }, el('b', {}, p.n))));
    body.append(el('div', { class: 'section-t' }, 'لون السبورة'), cg, el('div', { class: 'section-t' }, 'نمط الخلفية'), pg,
      el('label', { class: 'rowf' }, el('input', { type: 'checkbox', onchange: e => { if (e.target.checked) { st.bgDefault = B.bg; st.patDefault = B.pattern; } else { delete st.bgDefault; delete st.patDefault; } saveSt(); } }), 'اجعلها الخلفية الافتراضية للسبورات الجديدة'));
    const m = UI.modal({ title: 'خلفية السبورة', body });
  }

  /* ===== قائمة الأدوات ===== */
  function toolsMenu() {
    const sec = (t, ...items) => [el('div', { class: 'section-t' }, t), el('div', { class: 'menu-grid' }, ...items)];
    const go = fn => () => { m.close(); fn(); };
    const m = UI.modal({ title: 'أدوات المعلم', wide: true, body: el('div', {},
      ...sec('الرياضيات',
        mi('calc', 'الآلة الحاسبة العلمية', 'fx-991 بالكسور', go(() => Calc.open())),
        mi('area', 'قوانين المساحة والحجوم', 'اضغط الشكل لعرض قانونه', go(() => Tools.areaLaws())),
        mi('graph', 'المستوى الإحداثي والدوال المثلثية', 'اكتب الدالة فتُمثَّل فورًا', go(() => Tools.grapher('trig'))),
        mi('graph', 'راسم الدوال', 'جبرية: خطية، تربيعية...', go(() => Tools.grapher())),
        mi('minus', 'خط الأعداد', arNum('من −10 إلى 10'), go(() => Tools.numberLine())),
        mi('tools', arNum('لوحة الأعداد 1 - 100'), 'تلوين ومضاعفات', go(() => Tools.numberBoards(Tools.PG_HUNDRED))),
        mi('star', 'الأعداد الأولية', arNum('من 1 إلى 100'), go(() => Tools.numberBoards('الأعداد الأولية'))),
        mi('area', 'الأعداد المربعة', arNum('حتى 300'), go(() => Tools.numberBoards(Tools.PG_SQ))),
        mi('shapes', 'الأشكال الهندسية', 'ثنائية وثلاثية الأبعاد', go(() => { A.setTool('shape'); showSub('shape'); })),
        mi('ruler', 'المسطرة والمنقلة والمثلث', 'أدوات هندسية', go(geoMenu))),
      ...sec('الكيمياء',
        mi('atom', 'الجدول الدوري', '118 عنصرًا بالعربية', go(() => Science.periodicTable())),
        mi('flask', 'الكتلة المولية', 'حساب من الصيغة', go(() => Science.molarMass())),
        mi('flask', 'الأيونات متعددة الذرات', 'صيغ وشحنات', go(() => Science.ions())),
        mi('image', 'أدوات المختبر', 'رسومات جاهزة', go(() => Science.stamps()))),
      ...sec('الفيزياء',
        mi('magnet', 'القوانين والثوابت', 'فيزياء وكيمياء', go(() => Science.laws())),
        mi('gear', 'محول الوحدات', 'طول، كتلة، طاقة...', go(() => Science.converter())),
        mi('image', 'رموز الدوائر والبصريات', 'رسومات جاهزة', go(() => Science.stamps()))),
      ...sec('الأحياء',
        mi('dna', 'مربع بانيت', 'الوراثة المندلية', go(() => Science.punnett())),
        mi('image', 'رسومات الأحياء', 'خلايا و DNA', go(() => Science.stamps())),
        mi('paw', 'الحيوانات وصغارها وأصواتها', 'صور وأصوات', go(() => Media.animalsTool()))),
      ...sec('أدوات عامة',
        mi('map', 'عواصم دول العالم', arNum('195 دولة مع اختبار'), go(() => Tools.capitals())),
        mi('map', 'الخرائط', 'دول العالم والمملكة', go(() => Tools.maps())),
        mi('image', 'العملات الورقية السعودية', 'للعدّ ومسائل النقود', go(() => Tools.currency())),
        mi('timer', 'ساعة العقارب', 'حرّك العقارب لتعليم الوقت', go(() => Tools.analogClock())),
        mi('timer', 'المؤقت', 'عد تنازلي وساعة إيقاف', go(() => Tools.timer())),
        mi('dice', 'الاختيار العشوائي', 'طالب، مجموعات، نرد', go(() => Tools.picker())),
        mi('curtain', 'الستارة', 'إخفاء جزء من السبورة', go(() => Tools.curtain())),
        mi('spot', 'الكشاف', 'تسليط الضوء على جزء', go(() => Tools.spotlight())),
        mi('camera', 'معرض اللقطات', 'لقطات الشاشة المحفوظة', go(() => Media.gallery())),
        mi('book', 'عارض الكتب', 'تقليب الصفحات والكتابة عليها', go(() => Book.open())),
        mi('image', 'إدراج صورة', 'من الجهاز', go(async () => { const fs = await UI.pickFile('image/*', true); for (const f of fs) await A.active.addImage(f); }))))
    });
  }

  /* ===== إدراج عناصر جاهزة ===== */
  A.insertSVG = async (svg, worldW = 300) => {
    const img = await UI.svgToImg(svg);
    const w = img.naturalWidth || 300, h = img.naturalHeight || 300, sc = Math.max(2, 900 / w);
    const cv = document.createElement('canvas'); cv.width = w * sc; cv.height = h * sc; cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    const B = A.active, [cx, cy] = B.viewCenter(), ww = Math.min(worldW, B.W / B.view.z * 0.8);
    return B.addImage(await UI.canvasBlob(cv), { w: ww, x: cx - ww / 2, y: cy - ww * h / w / 2 });
  };
  A.insertFormula = async (name, formula) => {
    const cv = document.createElement('canvas'), c = cv.getContext('2d');
    c.font = 'bold 54px "Cambria Math","Times New Roman",serif'; const fw = c.measureText(formula).width;
    c.font = '30px Tahoma'; const nw = c.measureText(name).width;
    const W = Math.max(fw, nw) + 60, H = 140; cv.width = W; cv.height = H;
    c.fillStyle = 'rgba(255,255,255,.92)'; c.strokeStyle = '#2563eb'; c.lineWidth = 3; c.beginPath(); c.roundRect ? c.roundRect(2, 2, W - 4, H - 4, 18) : c.rect(2, 2, W - 4, H - 4); c.fill(); c.stroke();
    c.fillStyle = '#2563eb'; c.font = '30px Tahoma'; c.textAlign = 'center'; c.direction = 'rtl'; c.fillText(name, W / 2, 42);
    c.fillStyle = '#111827'; c.font = 'bold 54px "Cambria Math","Times New Roman",serif'; c.direction = 'ltr'; c.fillText(formula, W / 2, 112);
    const B = A.active; return B.addImage(await UI.canvasBlob(cv), { w: W / 2 });
  };
  /* تحويل جدول HTML إلى بطاقة صورة */
  A.insertHTMLCard = async (title, html) => {
    const tmp = el('div', { html }); const rows = [...tmp.querySelectorAll('tr')].map(tr => [...tr.children].map(td => ({ t: td.textContent.trim(), h: td.tagName === 'TH' })));
    const extra = [...tmp.querySelectorAll('p')].map(p => p.textContent.trim()).filter(Boolean);
    const cv = document.createElement('canvas'), c = cv.getContext('2d'), F = 26, pad = 14, rh = F * 1.9;
    c.font = `${F}px Tahoma`;
    const ncol = Math.max(1, ...rows.map(r => r.length)), cw = Array(ncol).fill(60);
    rows.forEach(r => { if (r.length === ncol) r.forEach((x, i) => { c.font = `${x.h ? 'bold ' : ''}${F}px Tahoma`; cw[i] = Math.max(cw[i], c.measureText(x.t).width + pad * 2); }); });
    c.font = `${F}px Tahoma`; const ew = Math.max(0, ...extra.map(e => c.measureText(e).width + 40));
    const W = Math.max(cw.reduce((a, b) => a + b, 0) + 40, ew, 400), H = 80 + rows.length * rh + extra.length * rh + 30;
    cv.width = W; cv.height = H;
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = '#2563eb'; c.fillRect(0, 0, W, 60);
    c.fillStyle = '#fff'; c.font = `bold ${F + 4}px Tahoma`; c.textAlign = 'center'; c.direction = 'rtl'; c.fillText(title, W / 2, 41);
    let y = 76; const tableW = cw.reduce((a, b) => a + b, 0), x0 = W - (W - tableW) / 2;
    rows.forEach(r => {
      let x = x0; const span = r.length < ncol;
      r.forEach((cell, i) => {
        const w = span ? (i === r.length - 1 ? tableW - (x0 - x) : cw.slice(i, i + ncol - r.length + 1).reduce((a, b) => a + b, 0)) : cw[i];
        c.fillStyle = cell.h ? '#dbeafe' : '#fff'; c.fillRect(x - w, y, w, rh); c.strokeStyle = '#94a3b8'; c.lineWidth = 1.5; c.strokeRect(x - w, y, w, rh);
        c.fillStyle = '#111827'; c.font = `${cell.h ? 'bold ' : ''}${F}px Tahoma`; c.textAlign = 'right'; c.direction = /[؀-ۿ]/.test(cell.t) ? 'rtl' : 'ltr';
        if (c.direction === 'ltr') { c.textAlign = 'center'; c.fillText(cell.t, x - w / 2, y + rh * 0.66); } else c.fillText(cell.t, x - pad, y + rh * 0.66);
        x -= w;
      });
      y += rh;
    });
    c.font = `${F}px Tahoma`; c.fillStyle = '#334155'; c.textAlign = 'right'; c.direction = 'rtl'; extra.forEach(e => { y += rh * 0.9; c.fillText(e, W - 20, y); });
    const B = A.active; return B.addImage(await UI.canvasBlob(cv), { w: Math.min(W / 2, 700) });
  };

  /* ===== لقطة منطقة ===== */
  A.startRegion = () => {
    A.regionMode = true;
    const h = el('div', { class: 'hint', id: 'regionHint' }, 'اسحب مستطيلًا على السبورة لتحديد منطقة اللقطة', el('button', { onclick: () => { A.regionMode = false; h.remove(); } }, 'إلغاء'));
    document.body.append(h);
  };
  A.regionDone = (B, rect) => { A.regionMode = false; document.getElementById('regionHint')?.remove(); Media.saveShot(B, rect); };
  A.setRecording = on => { const b = document.querySelector('[data-act=record]'); if (b) { b.classList.toggle('on', on); b.querySelector('span').textContent = on ? 'إيقاف' : 'تسجيل'; } };

  /* ===== الحفظ والمكتبة ===== */
  const savedAssets = new Set();
  async function storeAssets(B) {
    const used = B.usedAssets();
    for (const [k, blob] of Object.entries(used)) {
      if (savedAssets.has(k)) continue;
      if (!(await DB.get('kv', 'asset:' + k))) await DB.put('kv', 'asset:' + k, blob);
      savedAssets.add(k);
    }
    return Object.keys(used);
  }
  async function fetchAssets(keys) { const out = {}; for (const k of keys || []) { const b = await DB.get('kv', 'asset:' + k); if (b) { out[k] = b; savedAssets.add(k); } } return out; }
  A.saveToLibrary = async (B, name, kind) => {
    if (B.commitText) B.commitText();
    const id = B.docId || 'd' + DB.uid();
    const prev = B.docId ? await DB.get('docs', id) : null;
    const assetKeys = await storeAssets(B);
    const thumb = await B.thumbnail();
    await DB.put('docs', id, { name: name || B.docName || 'سبورة', kind: kind || B.docKind || (prev && prev.kind) || 'board', created: prev ? prev.created : Date.now(), updated: Date.now(), thumb, data: B.toData(), assetKeys, pages: B.objects.filter(o => o.page).length });
    B.docId = id; B.docName = name || B.docName || 'سبورة';
    B.dirty = false; updateSaveBtn();
    return id;
  };
  /* سؤال الحفظ قبل إغلاق المحتوى الحالي: يعيد false إذا اختار المعلم «إلغاء» */
  A.askSave = (B) => new Promise(res => {
    if (B.commitText) B.commitText();
    if (!B.dirty || !B.objects.length) return res(true);
    let done = false;
    UI.modal({ title: 'حفظ التعديلات؟', body: `<p style="font-size:16px">يوجد كتابة أو تعديلات غير محفوظة${B.docName ? ` على «${B.docName}»` : ' على السبورة'}.</p><p>هل تريد حفظها في المكتبة قبل المتابعة؟</p>`,
      buttons: [
        { label: 'حفظ', onClick: async () => { done = true; const ok = await saveNow(B); res(ok); } },
        { label: 'لا تحفظ', cls: 'warn', onClick: () => { done = true; res(true); } },
        { label: 'إلغاء', cls: 'sec', onClick: () => { done = true; res(false); } }],
      onClose: () => { if (!done) res(false); } });
  });
  A.prepareImport = async (B) => {
    if (!(await A.askSave(B))) return false;
    B.docId = null; B.docName = null; B.docKind = null; B.objects = []; B.sel.clear(); B.hist = []; B.fut = []; B.snapshot(true); B.dirty = false; B.render(); updateSaveBtn();
    return true;
  };
  async function openDoc(id, B = A.active) {
    const d = await DB.get('docs', id); if (!d) return;
    if (!(await A.prepareImport(B))) return;
    await B.load(d.data, await fetchAssets(d.assetKeys));
    B.docId = id; B.docName = d.name; B.docKind = d.kind; B.dirty = false; updateSaveBtn();
    UI.toast('تم فتح: ' + d.name);
  }
  /* الحفظ: أول مرة يُسأل عن الاسم، وبعدها يُحفظ مباشرة */
  async function saveNow(B, asNew) {
    if (B.commitText) B.commitText();
    if (!B.objects.length) { UI.toast('السبورة فارغة'); return false; }
    let name = B.docName;
    if (!B.docId || asNew) {
      name = await UI.ask(asNew ? 'حفظ كملف جديد' : 'حفظ في المكتبة', 'اسم الملف', B.docName || 'درس ' + new Date().toLocaleDateString('ar-SA'));
      if (!name) return false;
      if (asNew) B.docId = null;
    }
    await A.saveToLibrary(B, name); UI.toast('✓ تم الحفظ: ' + name);
    return true;
  }
  async function saveDialog() {
    const B = A.active;
    if (B.docId) {
      UI.modal({ title: 'حفظ', body: `<p>الملف الحالي: <b>${B.docName}</b></p>`, buttons: [
        { label: 'حفظ التعديلات', onClick: () => saveNow(B) },
        { label: 'حفظ كملف جديد', cls: 'y', onClick: () => saveNow(B, true) },
        { label: 'إلغاء', cls: 'sec' }] });
    } else await saveNow(B);
  }
  function updateSaveBtn() {
    const b = document.querySelector('[data-act=save]'); if (!b) return;
    const dirty = A.boards.some(x => x.dirty && x.objects.length);
    b.classList.toggle('dirty', dirty); b.title = dirty ? 'توجد تعديلات غير محفوظة' : 'حفظ';
  }
  A.updateSaveBtn = updateSaveBtn;
  async function library() {
    const grid = el('div', { class: 'lib-grid' });
    const q = el('input', { placeholder: 'بحث في المكتبة...', style: { flex: '1' } });
    const load = async () => {
      grid.innerHTML = '';
      const all = (await DB.all('docs')).sort((a, b) => b.value.updated - a.value.updated).filter(d => !q.value || d.value.name.includes(q.value));
      if (!all.length) grid.append(el('div', { class: 'empty' }, 'المكتبة فارغة. افتح ملفًا أو اكتب على السبورة ثم اضغط «حفظ».'));
      all.forEach(({ key, value: d }) => {
        const kind = { pdf: 'PDF', pptx: 'عرض تقديمي', board: 'سبورة' }[d.kind] || 'سبورة';
        grid.append(el('div', { class: 'lib-card' },
          el('img', { src: d.thumb || 'icons/icon-192.png', onclick: () => { m.close(); openDoc(key); } }),
          el('div', { class: 'meta' }, el('b', {}, d.name), el('small', {}, `${kind}${d.pages ? ' · ' + d.pages + ' صفحة' : ''} · ${new Date(d.updated).toLocaleDateString('ar-SA')}`)),
          el('div', { class: 'acts' },
            el('button', { onclick: () => { m.close(); openDoc(key); } }, 'فتح'),
            st.split ? el('button', { onclick: () => { m.close(); openDoc(key, A.boards[A.active === A.boards[0] ? 1 : 0]); } }, 'الجزء الآخر') : null,
            el('button', { onclick: async () => { const n = await UI.ask('إعادة تسمية', 'الاسم الجديد', d.name); if (n) { d.name = n; await DB.put('docs', key, d); A.boards.forEach(b => { if (b.docId === key) b.docName = n; }); load(); } } }, 'تسمية'),
            el('button', { onclick: async () => { if (await UI.confirm('حذف', `حذف «${d.name}» من المكتبة نهائيًا؟`)) { await DB.del('docs', key); A.boards.forEach(b => { if (b.docId === key) b.docId = null; }); gcAssets(); load(); } } }, 'حذف'))));
      });
    };
    q.oninput = load;
    const m = UI.modal({ title: 'مكتبة الملفات', wide: true, body: el('div', {},
      el('div', { class: 'rowf' }, q, el('button', { class: 'btn', onclick: () => { m.close(); openFile(); } }, 'إضافة ملف'), el('button', { class: 'btn y', onclick: async () => { await saveNow(A.active); load(); } }, 'حفظ السبورة الحالية')),
      el('div', { class: 'notice' }, 'هنا الملفات التي حفظتها بزر «حفظ» مع الكتابة عليها، وتعمل بدون إنترنت. الحفظ لا يتم إلا عند الضغط على «حفظ».'), grid) });
    load();
  }
  async function gcAssets() {
    const keep = new Set();
    (await DB.all('docs')).forEach(d => (d.value.assetKeys || []).forEach(k => keep.add(k)));
    A.boards.forEach(b => Object.keys(b.assets).forEach(k => keep.add(k)));
    for (const k of await DB.keys('kv')) if (String(k).startsWith('asset:') && !keep.has(k.slice(6))) { await DB.del('kv', k); savedAssets.delete(k.slice(6)); }
  }
  async function newBoard() {
    const B = A.active;
    if (!(await A.prepareImport(B))) return;
    if (st.bgDefault) { B.bg = st.bgDefault; B.pattern = st.patDefault || 'none'; }
    B.setView(0, 0, 1);
    UI.toast('سبورة جديدة');
  }
  async function openFile() {
    const fs = await UI.pickFile('.pdf,.pptx,.ppt,image/*,.sotoor,application/pdf', true);
    for (const f of fs) await Media.importFile(f);
  }
  A.packBoard = async B => {
    const assets = {};
    for (const [k, blob] of Object.entries(B.usedAssets())) assets[k] = await UI.readAs(blob, 'readAsDataURL');
    return { app: 'sotoor-alnajah', v: 1, name: B.docName, data: B.toData(), assets };
  };
  A.openBoardFile = async (file, B) => {
    try {
      const j = JSON.parse(await file.text()); if (j.app !== 'sotoor-alnajah') throw 0;
      const assets = {}; for (const [k, u] of Object.entries(j.assets || {})) assets[k] = await (await fetch(u)).blob();
      await B.load(j.data, assets); B.docName = j.name || file.name.replace(/\.\w+$/, ''); B.dirty = true; updateSaveBtn();
      UI.toast('تم فتح ملف السبورة — اضغط «حفظ» لحفظه في المكتبة');
    } catch { UI.toast('ملف غير صالح'); }
  };

  /* ===== تتبع التعديلات (لا يوجد حفظ تلقائي) ===== */
  A.onBoardChanged = B => { if (Live.student) { B.dirty = false; Live.changed(B); return; } B.dirty = true; updateSaveBtn(); Live.changed(B); };
  A.onViewChanged = B => Live.view(B);
  A.onLiveStroke = (B, op) => Live.stroke(B, op);
  A.onPtr = (B, pos) => Live.ptr(B, pos[0], pos[1]);
  A.onLaser = (B, x, y, brk) => Live.laser(B, x, y, brk);
  async function restoreSession() {
    // لا استرجاع تلقائي: نحذف بقايا الحفظ التلقائي من الإصدارات السابقة
    try { for (const i of [0, 1]) await DB.del('kv', 'session-' + i); } catch { }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  }
  addEventListener('beforeunload', e => { if (A.boards.some(b => b.dirty && b.objects.length) || (window.Book && Book.dirty)) { e.preventDefault(); e.returnValue = ''; } });

  /* ===== لوحة المفاتيح ===== */
  function bindKeys() {
    addEventListener('keydown', e => {
      if (e.target.closest('input,textarea,select,.calc')) return;
      const B = A.active, k = e.key.toLowerCase();
      if (e.ctrlKey || e.metaKey) {
        if (k === 'z') { e.preventDefault(); e.shiftKey ? B.redo() : B.undo(); }
        else if (k === 'y') { e.preventDefault(); B.redo(); }
        else if (k === 's') { e.preventDefault(); A.active.docId ? saveNow(A.active) : saveDialog(); }
        else if (k === 'o') { e.preventDefault(); openFile(); }
        else if (k === 'd') { e.preventDefault(); B.dupSel(); }
        else if (k === '=' || k === '+') { e.preventDefault(); B.zoomAt(1.2); }
        else if (k === '-') { e.preventDefault(); B.zoomAt(1 / 1.2); }
        return;
      }
      if (k === ' ') { A.spaceDown = true; B.live.style.cursor = 'grab'; e.preventDefault(); return; }
      if (k === 'delete' || k === 'backspace') { B.deleteSel(); return; }
      if (k === 'escape') { B.sel.clear(); B.render(); A.updateSelBar(); hideSub(); A.regionMode = false; document.getElementById('regionHint')?.remove(); return; }
      if (k === 'pagedown' || k === 'pageup') { if (B.pages().length) B.gotoPage(B.currentPage() + (k === 'pagedown' ? 1 : -1)); else B.scrollBy(k === 'pagedown' ? 0.85 : -0.85); e.preventDefault(); return; }
      if (k === 'arrowdown' || k === 'arrowup') { B.scrollBy(k === 'arrowdown' ? 0.15 : -0.15); e.preventDefault(); return; }
      const map = { v: 'select', h: 'hand', p: 'pen', e: 'eraser', s: 'shape', t: 'text', n: 'note', l: 'laser' };
      if (map[k]) railClick(map[k]);
    });
    addEventListener('keyup', e => { if (e.key === ' ' && !e.target.closest('input,textarea,select,.calc')) { A.spaceDown = false; A.setTool(st.tool); } });
    // لصق صورة من الحافظة
    addEventListener('paste', e => { if (e.target.closest('input,textarea')) return; for (const it of e.clipboardData.items) if (it.type.startsWith('image/')) { A.active.addImage(it.getAsFile()); e.preventDefault(); } });
    // سحب وإفلات الملفات
    addEventListener('dragover', e => e.preventDefault());
    addEventListener('drop', async e => { e.preventDefault(); for (const f of e.dataTransfer.files) await Media.importFile(f); });
    // إخفاء لوحة الخيارات عند البدء بالرسم
    document.getElementById('stage').addEventListener('pointerdown', () => { if (subFor && !['shape'].includes(subFor)) hideSub(); else if (subFor === 'shape') hideSub(); }, true);
  }

  /* ===== الإعدادات ===== */
  function settings() {
    const chk = (k, label, help) => el('label', { class: 'rowf', style: { alignItems: 'flex-start' } }, el('input', { type: 'checkbox', checked: st[k] || null, onchange: e => { st[k] = e.target.checked; saveSt(); A.refreshClock && A.refreshClock(); } }), el('div', {}, el('b', {}, label), help ? el('div', { style: { fontSize: '12.5px', color: '#64748b' } }, help) : null));
    UI.modal({ title: 'الإعدادات — الإصدار ' + arNum(APP_VERSION), body: el('div', {},
      el('label', { class: 'rowf', style: { alignItems: 'flex-start' } }, el('input', { type: 'checkbox', checked: st.arDigits !== false || null, onchange: e => { st.arDigits = e.target.checked; AR_DIGITS = st.arDigits; saveSt(); A.boards.forEach(b => b.render()); UI.toast('تم — أعد فتح الأدوات المفتوحة ليظهر التغيير فيها'); } }), el('div', {}, el('b', {}, 'الأرقام العربية (١٢٣)'), el('div', { style: { fontSize: '12.5px', color: '#64748b' } }, 'الأرقام في المحاور وخط الأعداد والحاسبة واللوحات تظهر بالأرقام العربية. أزل العلامة لاستخدام 123.'))),
      el('label', { class: 'rowf', style: { alignItems: 'flex-start' } }, el('input', { type: 'checkbox', checked: st.dblTapToggle !== false || null, onchange: e => { st.dblTapToggle = e.target.checked; saveSt(); } }), el('div', {}, el('b', {}, 'النقر مرتين يبدّل بين القلم ويد التحريك'), el('div', { style: { fontSize: '12.5px', color: '#64748b' } }, 'انقر نقرتين سريعتين على السبورة للانتقال من القلم إلى التحريك والعكس.'))),
      chk('showClock', 'إظهار الساعة الرقمية', 'ساعة بالوقت الفعلي أسفل يسار الشاشة. اضغط عليها للتبديل بين نظام 12 و 24 ساعة.'),
      chk('fingerScroll', 'الإصبع للتمرير والقلم للكتابة', 'مناسب للأجهزة اللوحية مع قلم: الإصبع يحرّك السبورة لأعلى وأسفل، والقلم يكتب فقط. (بدونها: التمرير بإصبعين أو بأداة «تحريك» أو بشريط التمرير الجانبي)'),
      chk('attachToNotes', 'الكتابة داخل الملاحظات تتحرك معها', 'عند الكتابة فوق ورقة ملاحظة تصبح الكتابة جزءًا منها'),
      chk('snapAngles', 'تثبيت زوايا الخطوط', 'الخطوط والأسهم تلتصق بالزوايا 0° و15° و30° و45°...'),
      chk('eraseNotes', 'ممحاة العناصر تحذف الملاحظات الفارغة'),
      el('div', { class: 'section-t' }, 'التخزين'),
      el('button', { class: 'btn sec', onclick: async () => { const e = navigator.storage && await navigator.storage.estimate(); UI.toast(e ? `المستخدم: ${(e.usage / 1048576).toFixed(1)} ميجابايت من ${(e.quota / 1073741824).toFixed(1)} جيجابايت` : 'غير متاح'); } }, 'عرض المساحة المستخدمة'),
      el('button', { class: 'btn sec', style: { marginInlineStart: '6px' }, onclick: async () => { await gcAssets(); UI.toast('تم تنظيف الملفات غير المستخدمة'); } }, 'تنظيف التخزين'),
      el('div', { class: 'section-t' }, 'إلغاء التثبيت والحذف'),
      el('button', { class: 'btn sec', onclick: uninstallHelp }, 'طريقة إلغاء التثبيت'),
      el('button', { class: 'btn warn', style: { marginInlineStart: '6px' }, onclick: wipeAll }, 'حذف كل بيانات التطبيق')),
      buttons: [{ label: 'تم' }] });
  }

  /* ===== إلغاء التثبيت وحذف البيانات ===== */
  function uninstallHelp() {
    UI.modal({ title: 'إلغاء تثبيت سطور النجاح', wide: true, body: `
      <div class="notice">إلغاء التثبيت يزيل الأيقونة فقط. لحذف ملفاتك المحفوظة داخل التطبيق أيضًا اضغط أولًا «حذف كل بيانات التطبيق» من الإعدادات، أو فعّل خيار مسح البيانات عند إلغاء التثبيت.</div>
      <div class="section-t">لابتوب ويندوز</div>
      <p><b>الطريقة الأولى:</b> افتح قائمة ابدأ ← ابحث عن «سطور النجاح» ← زر الفأرة الأيمن ← «إلغاء التثبيت» (Uninstall) ← ضع علامة على «مسح البيانات من Microsoft Edge» إن أردت حذف الملفات أيضًا ← «إزالة».</p>
      <p><b>الطريقة الثانية:</b> من داخل التطبيق المثبت: زر القائمة ⋯ أعلى النافذة ← «إلغاء تثبيت سطور النجاح». أو افتح في Edge العنوان <span class="ltr">edge://apps</span> ← ⋯ بجانب التطبيق ← «إلغاء التثبيت».</p>
      <p>بعد ذلك يمكنك حذف مجلد <b class="ltr">sotoor</b> من جهازك.</p>
      <div class="section-t">جهاز لوحي أندرويد</div>
      <p>اضغط مطولًا على أيقونة «سطور النجاح» ← «إلغاء التثبيت» أو «إزالة». أو: الإعدادات ← التطبيقات ← سطور النجاح ← إلغاء التثبيت.</p>
      <div class="section-t">آيباد</div>
      <p>اضغط مطولًا على الأيقونة ← «إزالة التطبيق» ← «حذف من الشاشة الرئيسية». ولحذف البيانات: الإعدادات ← Safari ← متقدم ← بيانات مواقع الويب ← احذف الموقع.</p>
      <div class="section-t">إعادة التثبيت</div>
      <p>في أي وقت: شغّل <span class="ltr">Start-Sotoor-Windows.bat</span> على ويندوز، أو افتح رابط التطبيق على الجهاز اللوحي، ثم «تثبيت» من جديد.</p>`, buttons: [{ label: 'حسنًا' }] });
  }
  async function wipeAll() {
    if (!(await UI.confirm('حذف كل البيانات', 'سيتم حذف كل الملفات المحفوظة في المكتبة، واللقطات، وصور وأصوات الحيوانات، والخرائط، والإعدادات من هذا الجهاز. لا يمكن التراجع. هل أنت متأكد؟'))) return;
    if (!(await UI.confirm('تأكيد أخير', 'هل تريد فعلًا حذف كل شيء؟'))) return;
    A.boards.forEach(b => b.dirty = false);
    try { indexedDB.deleteDatabase('sotoor-alnajah'); } catch { }
    try { localStorage.clear(); } catch { }
    try { for (const k of await caches.keys()) await caches.delete(k); } catch { }
    try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch { }
    UI.toast('تم حذف كل البيانات — يمكنك الآن إلغاء تثبيت التطبيق');
    setTimeout(() => location.reload(), 1500);
  }

  /* ===== التثبيت والعمل بدون إنترنت ===== */
  let deferred = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
  addEventListener('appinstalled', () => UI.toast('تم تثبيت سطور النجاح على جهازك 🎉'));
  async function install() {
    if (deferred) { deferred.prompt(); const r = await deferred.userChoice; deferred = null; if (r.outcome === 'accepted') return; }
    const standalone = matchMedia('(display-mode: standalone)').matches;
    UI.modal({ title: standalone ? 'التطبيق مثبت ✓' : 'تثبيت التطبيق على جهازك', body: `
      ${standalone ? '<div class="notice">أنت تستخدم النسخة المثبتة الآن، وتعمل بدون إنترنت.</div>' : ''}
      <div class="section-t">على لابتوب ويندوز</div>
      <p>${location.hostname === 'localhost' ? 'أنت تشغّل السبورة من الجهاز الآن ✓ — ' : ''}اضغط أيقونة التثبيت <b>⊕</b> في شريط العنوان في Edge (أو القائمة ⋯ ← التطبيقات ← تثبيت هذا الموقع كتطبيق). ستظهر أيقونة «سطور النجاح» على سطح المكتب وتعمل بعدها بدون ملف التشغيل.<br>
      إن لم تكن السبورة مفتوحة من الجهاز: فك ضغط الملف ثم اضغط مرتين على <b class="ltr">Start-Sotoor-Windows.bat</b>.</p>
      <div class="section-t">على الجهاز اللوحي (أندرويد / آيباد)</div>
      <p>يلزم رابط على الإنترنت مرة واحدة (مثل حساب Netlify المجاني — التفاصيل في ملف «اقرأني»). افتح الرابط ← في Chrome: القائمة ⋮ ← «تثبيت التطبيق». في Safari: زر المشاركة ← «إضافة إلى الشاشة الرئيسية».</p>
      <div class="section-t">العمل بدون إنترنت</div>
      <p>بعد أول فتح يُخزَّن التطبيق كاملًا على الجهاز ويعمل بدون إنترنت، وكل ملفاتك محفوظة داخله.</p>` , buttons: [{ label: 'حسنًا' }] });
  }
  function registerSW() {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW', e));
  }

  /* ===== المساعدة ===== */
  function help() {
    UI.modal({ title: 'مرحبًا بك في سبورة سطور النجاح — الإصدار ' + arNum(APP_VERSION), wide: true, body: `
      <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><img src="icons/logo.jpg" style="width:120px;border-radius:14px"><p style="flex:1;min-width:240px">سبورة ذكية لمعلمي الرياضيات والعلوم، تعمل على لابتوب ويندوز والأجهزة اللوحية، وتعمل بدون إنترنت. كل عملك يُحفظ تلقائيًا.</p></div>
      <table class="lawt">
      <tr><th>أريد أن...</th><th>الطريقة</th></tr>
      <tr><td>أكتب وأرسم</td><td>أداة «قلم» من الشريط الأيمن، واضغطها مرة ثانية لاختيار نوع القلم (عادي، عريض، تظليل، خطاط، طباشير، متقطع، ذكي) واللون والسماكة.</td></tr>
      <tr><td>أتحرك لأعلى وأسفل</td><td>بإصبعين على اللوحي، أو أداة «تحريك» بإصبع واحد، أو شريط التمرير على اليسار، أو عجلة الفأرة. ويمكن من الإعدادات جعل الإصبع للتمرير والقلم للكتابة.</td></tr>
      <tr><td>أرسم شكلًا هندسيًا</td><td>أداة «أشكال»: خطوط، أشكال مستوية، أدوات رياضية (مستوى إحداثي، خط أعداد، كسور)، ومجسمات ثلاثية الأبعاد.</td></tr>
      <tr><td>أقسم السبورة</td><td>زر «تقسيم» في الأعلى، واسحب الفاصل لتغيير نسبة كل جزء.</td></tr>
      <tr><td>أفتح PDF أو صورة أو عرض PowerPoint</td><td>زر «فتح ملف» أو اسحب الملف إلى السبورة. يُحفظ في «المكتبة» لتعود إليه في أي وقت.</td></tr>
      <tr><td>أحفظ عملي</td><td>زر «حفظ» في الأعلى (أو <span class="ltr">Ctrl+S</span>). لا يُحفظ شيء تلقائيًا؛ وتظهر نقطة صفراء على زر «حفظ» عند وجود تعديلات غير محفوظة، ويسألك التطبيق قبل الإغلاق.</td></tr>
      <tr><td>أبدّل بين القلم والتحريك</td><td>انقر نقرتين سريعتين على السبورة.</td></tr>
      <tr><td>أتنقّل بين صفحات ملف PDF</td><td>أزرار الصفحة أسفل السبورة (صفحة ٣ / ١٠)، واضغط الرقم لعرض كل الصفحات، أو مفتاحا PageUp / PageDown.</td></tr>
      <tr><td>أبث الدرس لطلابي</td><td>زر «بث مباشر» ← «بدء البث» ← أرسل الرابط للطلاب. يرون سبورتك ويسمعون صوتك، ويمكنك السماح لهم بالكتابة.</td></tr>
      <tr><td>أعرض كتابًا وأقلّب صفحاته</td><td>زر «عارض الكتب» ← افتح ملف PDF. قلّب بالأسهم أو بالسحب، واختر «قلم» للكتابة على الصفحات، ثم «حفظ» لحفظه في «كتبي».</td></tr>
      <tr><td>ألغي التثبيت</td><td>الإعدادات ← «طريقة إلغاء التثبيت».</td></tr>
      <tr><td>أصدّر أو أشارك</td><td>زر «تصدير» أو «مشاركة»: PDF أو صورة، ومشاركة مباشرة لواتساب وغيره.</td></tr>
      <tr><td>أسجّل الشرح</td><td>زر «تسجيل»: صورة السبورة (أو الشاشة كاملة) مع صوتك، ويمكن إظهار الكاميرا.</td></tr>
      <tr><td>الأدوات العلمية</td><td>زر «الأدوات»: الحاسبة، قوانين المساحة، الجدول الدوري، القوانين، الحيوانات، الخرائط، المؤقت وغيرها.</td></tr>
      <tr><td>اختصارات لوحة المفاتيح</td><td><span class="ltr">Ctrl+Z</span> تراجع · <span class="ltr">Ctrl+Y</span> إعادة · <span class="ltr">P</span> قلم · <span class="ltr">E</span> ممحاة · <span class="ltr">V</span> تحديد · <span class="ltr">Space</span> مع السحب للتحريك · <span class="ltr">Delete</span> حذف المحدد · <span class="ltr">Ctrl</span>+عجلة الفأرة للتكبير</td></tr>
      </table>`, buttons: [{ label: 'ابدأ' }, { label: 'طريقة التثبيت', cls: 'y', onClick: install }] });
  }

  document.addEventListener('DOMContentLoaded', init);
  return A;
})();
