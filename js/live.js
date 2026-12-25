/* البث المباشر: المعلم يبث السبورة (والصوت) والطلاب يشاهدون عبر رابط، ويمكنهم الكتابة بإذن المعلم.
   الاتصال مباشر بين الأجهزة (WebRTC)، ويُستخدم خادم PeerJS العام المجاني للتعارف بين الأجهزة فقط. */
const Live = (() => {
  const { el } = UI;
  const PUBLIC_URL = 'https://mahermath26-commits.github.io/sotoor-alnajah/';
  const DEF_SIG = 'wss://0.peerjs.com/peerjs?key=peerjs';
  const SIG = () => { try { return localStorage.getItem('sotoor-signal') || DEF_SIG; } catch { return DEF_SIG; } };
  const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: 'stun:stun.cloudflare.com:3478' }];
  const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
  const clean = o => JSON.stringify(o, (k, v) => k.startsWith('_') ? undefined : v);
  const throttle = (fn, ms) => { let t = 0, timer = null, last; const f = (...a) => { last = a; const now = Date.now(); if (now - t >= ms) { t = now; fn(...a); } else if (!timer) timer = setTimeout(() => { timer = null; t = Date.now(); fn(...last); }, ms - (now - t)); }; f.cancel = () => { clearTimeout(timer); timer = null; }; return f; };

  /* ===== خادم التعارف (Signaling) ===== */
  class Signal {
    constructor(id, handlers) { this.id = id; this.token = rid(12); this.h = handlers; this.closed = false; this.connect(); }
    connect() {
      const url = `${SIG()}${SIG().includes('?') ? '&' : '?'}id=${this.id}&token=${this.token}&version=1.5.4`;
      const ws = this.ws = new WebSocket(url);
      ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; }
        if (m.type === 'OPEN') { this.open = true; this.h.open && this.h.open(); }
        else if (m.type === 'ID-TAKEN') this.h.error && this.h.error('taken');
        else if (m.type === 'ERROR') this.h.error && this.h.error('error', m);
        else if (m.type !== 'HEARTBEAT') this.h.msg && this.h.msg(m); };
      ws.onclose = () => { this.open = false; clearInterval(this.hb); if (!this.closed) { this.h.lost && this.h.lost(); setTimeout(() => !this.closed && this.connect(), 2500); } };
      ws.onerror = () => { };
      clearInterval(this.hb); this.hb = setInterval(() => { if (ws.readyState === 1) ws.send('{"type":"HEARTBEAT"}'); }, 5000);
    }
    send(type, dst, payload) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify({ type, dst, payload })); }
    close() { this.closed = true; clearInterval(this.hb); try { this.ws.close(); } catch { } }
  }

  /* ===== قناة البيانات مع تقسيم الرسائل الكبيرة ===== */
  function makePeer(sig, remoteId) {
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const P = { id: remoteId, pc, dc: null, q: [], parts: {}, pend: [], remoteSet: false, assets: new Set() };
    pc.onicecandidate = e => { if (e.candidate) sig.send('CANDIDATE', remoteId, { kind: 'ice', c: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate }); };
    return P;
  }
  async function addCand(P, c) { if (!P.remoteSet) { P.pend.push(c); return; } try { await P.pc.addIceCandidate(c); } catch { } }
  async function setRemote(P, desc) { await P.pc.setRemoteDescription(desc); P.remoteSet = true; for (const c of P.pend.splice(0)) try { await P.pc.addIceCandidate(c); } catch { } }
  function bindDC(P, dc, onMsg, onOpen, onClose) {
    P.dc = dc; dc.bufferedAmountLowThreshold = 256 * 1024;
    dc.onopen = () => onOpen && onOpen(P);
    dc.onclose = () => onClose && onClose(P);
    dc.onbufferedamountlow = () => flush(P);
    dc.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'part') { const b = P.parts[m.id] = P.parts[m.id] || []; b[m.i] = m.d; if (b.filter(x => x != null).length === m.n) { delete P.parts[m.id]; try { onMsg(P, JSON.parse(b.join(''))); } catch { } } return; }
      onMsg(P, m);
    };
  }
  function flush(P) { const dc = P.dc; if (!dc || dc.readyState !== 'open') return; while (P.q.length && dc.bufferedAmount < 1024 * 1024) dc.send(P.q.shift()); }
  function send(P, obj) {
    if (!P.dc || P.dc.readyState !== 'open') return;
    const s = JSON.stringify(obj), N = 48000;
    if (s.length <= N) P.q.push(s);
    else { const id = rid(6), n = Math.ceil(s.length / N); for (let i = 0; i < n; i++) P.q.push(JSON.stringify({ t: 'part', id, i, n, d: s.slice(i * N, (i + 1) * N) })); }
    flush(P);
  }
  const blobToDataURL = b => UI.readAs(b, 'readAsDataURL');

  /* ======================= المعلم ======================= */
  const T = { active: false, peers: new Map(), allowAll: false, audio: null, last: new Map(), order: '', bgKey: '', assetCache: {}, name: '' };
  const board = () => App.active;
  async function start(withAudio, name) {
    T.room = 's' + rid(9); T.name = name || ''; T.allowAll = false; T.last = new Map(); T.order = ''; T.bgKey = '';
    if (withAudio) { try { T.audio = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch { UI.toast('تعذر تشغيل الميكروفون — سيعمل البث بدون صوت'); T.audio = null; } }
    return new Promise(res => {
      T.sig = new Signal(T.room, {
        open: () => { if (!T.active) { T.active = true; snapshotState(); refreshUI(); res(true); } else UI.toast('تمت إعادة الاتصال بخادم البث'); },
        error: k => { if (!T.active) { UI.toast(k === 'taken' ? 'حاول مرة أخرى' : 'تعذر الاتصال بخادم البث — تأكد من الإنترنت'); stop(); res(false); } },
        lost: () => { if (T.active) UI.toast('انقطع الاتصال بالإنترنت… جارٍ إعادة المحاولة'); },
        msg: m => teacherSig(m)
      });
      setTimeout(() => { if (!T.active) { UI.toast('تعذر الاتصال بخادم البث — تأكد من الإنترنت'); stop(); res(false); } }, 15000);
    });
  }
  function stop() {
    for (const P of T.peers.values()) { send(P, { t: 'end' }); setTimeout(() => { try { P.pc.close(); } catch { } }, 300); }
    T.peers.clear(); T.sig && T.sig.close(); T.sig = null; T.active = false;
    if (T.audio) { T.audio.getTracks().forEach(t => t.stop()); T.audio = null; }
    refreshUI();
  }
  const link = () => `${PUBLIC_URL}#live=${T.room}`;
  async function teacherSig(m) {
    const p = m.payload || {}, P = T.peers.get(m.src);
    if (m.type === 'OFFER' && p.kind === 'join') return newStudent(m.src, (p.name || 'طالب').slice(0, 30));
    if (!P) return;
    if (m.type === 'ANSWER') { try { await setRemote(P, p.sdp); } catch { } }
    else if (m.type === 'CANDIDATE') addCand(P, p.c);
    else if (m.type === 'LEAVE' || m.type === 'EXPIRE') dropStudent(P);
  }
  async function newStudent(id, name) {
    if (T.peers.has(id)) dropStudent(T.peers.get(id));
    if (T.peers.size >= 40) { T.sig.send('OFFER', id, { kind: 'full' }); return; }
    const P = makePeer(T.sig, id); P.name = name; P.allow = T.allowAll; P.state = 'connecting'; T.peers.set(id, P);
    if (T.audio) T.audio.getTracks().forEach(t => P.pc.addTrack(t, T.audio));
    bindDC(P, P.pc.createDataChannel('sotoor', { ordered: true }), studentMsg, () => { P.state = 'on'; sendFull(P); refreshUI(); UI.toast(`انضم ${P.name}`); }, () => dropStudent(P));
    P.pc.onconnectionstatechange = () => { const s = P.pc.connectionState; if (s === 'failed' || s === 'closed') dropStudent(P); if (s === 'failed') UI.toast(`تعذر الاتصال بجهاز ${P.name} (شبكته تمنع الاتصال المباشر)`); };
    const offer = await P.pc.createOffer(); await P.pc.setLocalDescription(offer);
    T.sig.send('OFFER', id, { kind: 'sdp', sdp: P.pc.localDescription, teacher: T.name });
    refreshUI();
  }
  function dropStudent(P) { if (!T.peers.has(P.id)) return; T.peers.delete(P.id); try { P.pc.close(); } catch { } refreshUI(); }
  async function sendAsset(P, key) {
    if (P.assets.has(key)) return; const a = board().assets[key]; if (!a) return;
    P.assets.add(key); const data = T.assetCache[key] || (T.assetCache[key] = await blobToDataURL(a.blob));
    send(P, { t: 'asset', key, data });
  }
  async function sendFull(P) {
    const B = board(), objs = JSON.parse(clean(B.objects));
    const keys = new Set(); const walk = arr => arr.forEach(o => { if (o.asset) keys.add(o.asset); if (o.children) walk(o.children); }); walk(objs);
    for (const k of keys) await sendAsset(P, k);
    send(P, { t: 'full', objects: objs, bg: B.bg, pattern: B.pattern, allow: P.allow, teacher: T.name });
    sendView(B, P);
  }
  function snapshotState() {
    const B = board(); T.last = new Map(); B.objects.forEach(o => { if (!o.id) o.id = DB.uid(); T.last.set(o.id, clean(o)); });
    T.order = B.objects.map(o => o.id).join(','); T.bgKey = B.bg + '|' + B.pattern; T.boardRef = B;
  }
  let diffTimer = null;
  function changed(B) { if (!T.active || B !== board()) return; clearTimeout(diffTimer); diffTimer = setTimeout(() => broadcastDiff(B), 40); }
  async function broadcastDiff(B) {
    if (T.boardRef !== B) { snapshotState(); for (const P of T.peers.values()) if (P.state === 'on') sendFull(P); return; }
    const cur = new Map(), up = [];
    for (const o of B.objects) { if (!o.id) o.id = DB.uid(); const j = clean(o); cur.set(o.id, j); if (T.last.get(o.id) !== j) up.push(JSON.parse(j)); }
    const rm = [...T.last.keys()].filter(id => !cur.has(id)), order = B.objects.map(o => o.id).join(','), bgKey = B.bg + '|' + B.pattern;
    if (!up.length && !rm.length && order === T.order && bgKey === T.bgKey) return;
    const msg = { t: 'diff', up, rm, order: order !== T.order ? order.split(',').filter(Boolean) : null, bg: B.bg, pattern: B.pattern };
    T.last = cur; T.order = order; T.bgKey = bgKey;
    const keys = new Set(); const walk = arr => arr.forEach(o => { if (o.asset) keys.add(o.asset); if (o.children) walk(o.children); }); walk(up);
    for (const P of T.peers.values()) { if (P.state !== 'on') continue; for (const k of keys) await sendAsset(P, k); send(P, msg); }
  }
  function sendView(B, only) {
    if (!T.active || B !== board()) return;
    const m = { t: 'view', x: B.view.x, y: B.view.y, w: B.W / B.view.z, h: B.H / B.view.z };
    for (const P of only ? [only] : T.peers.values()) if (P.state === 'on') send(P, m);
  }
  const viewT = throttle(B => sendView(B), 120);
  const castAll = m => { for (const P of T.peers.values()) if (P.state === 'on') send(P, m); };
  const strokeT = throttle((o, nx, ny) => castAll({ t: 'ls', o, nx, ny }), 45);
  const ptrT = throttle((x, y) => castAll({ t: 'ptr', x, y, s: App.st.cursorStyle, c: App.st.color }), 60);
  const laserT = throttle(m => castAll(m), 25);
  function studentMsg(P, m) {
    const B = board();
    if (m.t === 'ls') { B.remoteStroke = m.o ? { o: m.o, nx: m.nx || 0, ny: m.ny || 0 } : null; B.renderLive(); return; }
    if (!P.allow && (m.t === 'add' || m.t === 'del' || m.t === 'upd')) { send(P, { t: 'allow', v: false }); return; }
    let ch = false;
    if (m.t === 'add') for (const o of (m.objs || []).slice(0, 50)) {
      if (!o || !['stroke', 'shape', 'text', 'arc'].includes(o.type)) continue;
      o.author = P.id; o.authorName = P.name; if (!o.id || B.objects.some(x => x.id === o.id)) o.id = DB.uid(); B.objects.push(o); ch = true;
    }
    if (m.t === 'del') { const ids = new Set(m.ids || []); const n = B.objects.length; B.objects = B.objects.filter(o => !(ids.has(o.id) && o.author === P.id)); ch = ch || n !== B.objects.length; }
    if (m.t === 'upd') for (const o of m.objs || []) { const i = B.objects.findIndex(x => x.id === o.id && x.author === P.id); if (i >= 0) { o.author = P.id; o.authorName = P.name; B.objects[i] = o; ch = true; } }
    if (ch) { B.remoteStroke = null; B.objects.forEach(o => B.inval(o)); B.snapshot(); B.render(); }
  }
  function setAllow(P, v) { P.allow = v; send(P, { t: 'allow', v }); refreshUI(); }
  function clearStudent(P) { const B = board(); const n = B.objects.length; B.objects = B.objects.filter(o => o.author !== P.id); if (n !== B.objects.length) { B.snapshot(); B.render(); } }

  /* ===== نافذة البث للمعلم ===== */
  let win = null;
  function panel() {
    if (S.on) return;
    if (UI.wins.live) { UI.wins.live.front(); return; }
    const body = el('div');
    win = UI.win('live', 'البث المباشر للطلاب', body, { w: 520, h: 640, onClose: () => { win = null; } });
    refreshUI();
  }
  function refreshUI() {
    const btn = document.querySelector('[data-act=live]');
    if (btn) { btn.classList.toggle('on', T.active); const n = [...T.peers.values()].filter(p => p.state === 'on').length; btn.querySelector('span').textContent = T.active ? arNum(`مباشر • ${n}`) : 'بث مباشر'; }
    if (!win || !win.el.isConnected) return;
    const b = win.body; b.innerHTML = '';
    if (!T.active) {
      const audio = el('input', { type: 'checkbox', checked: true }), name = el('input', { placeholder: 'مثال: أ. ماهر — درس الكسور', value: localStorage.getItem('sotoor-live-name') || '' });
      b.append(el('div', { class: 'notice', html: 'ابدأ البث ثم أرسل <b>الرابط</b> لطلابك (واتساب أو غيره). يفتح الطالب الرابط فيرى سبورتك مباشرة ويسمع صوتك، ويمكنك السماح له بالكتابة.<br>يلزم اتصال بالإنترنت لك وللطلاب.' }),
        el('div', { class: 'field' }, el('label', {}, 'اسم المعلم أو الدرس (يظهر للطلاب)'), name),
        el('label', { class: 'rowf' }, audio, el('b', {}, 'بث صوتي'), el('span', { style: { color: '#64748b', fontSize: '13px' } }, '(يسمع الطلاب شرحك عبر الميكروفون)')),
        el('button', { class: 'btn warn', style: { fontSize: '17px', padding: '12px 22px' }, onclick: async e => { e.target.disabled = true; e.target.textContent = 'جارٍ بدء البث…'; localStorage.setItem('sotoor-live-name', name.value.trim()); const ok = await start(audio.checked, name.value.trim()); if (!ok) { e.target.disabled = false; e.target.textContent = '● بدء البث المباشر'; } } }, '● بدء البث المباشر'),
        el('div', { class: 'notice', style: { marginTop: '12px', background: '#f1f5f9', borderColor: '#cbd5e1' } }, 'ملاحظة: يتصل جهازك بأجهزة الطلاب مباشرة. بعض شبكات الجوال أو الشبكات المؤسسية قد تمنع هذا النوع من الاتصال، فإن لم يتمكن طالب من الدخول فليجرّب شبكة واي فاي أخرى.'));
      return;
    }
    const inp = el('input', { value: link(), readonly: true, dir: 'ltr', style: { flex: '1', fontSize: '13px' }, onclick: e => e.target.select() });
    const students = [...T.peers.values()];
    const list = el('div');
    if (!students.length) list.append(el('div', { class: 'empty', style: { padding: '14px' } }, 'لم ينضم أحد بعد — أرسل الرابط لطلابك'));
    students.forEach(P => list.append(el('div', { class: 'rowf', style: { borderBottom: '1px solid #e2e8f0', padding: '6px 2px', margin: 0 } },
      el('span', { style: { width: '10px', height: '10px', borderRadius: '50%', background: P.state === 'on' ? '#16a34a' : '#f59e0b', flex: '0 0 auto' } }),
      el('b', { style: { flex: '1' } }, P.name),
      el('label', { class: 'rowf', style: { margin: 0, fontSize: '13px' } }, el('input', { type: 'checkbox', checked: P.allow || null, onchange: e => setAllow(P, e.target.checked) }), 'يكتب'),
      el('button', { class: 'btn sec', style: { padding: '4px 8px', fontSize: '12px' }, onclick: () => clearStudent(P) }, 'مسح كتابته'),
      el('button', { class: 'btn sec', style: { padding: '4px 8px', fontSize: '12px' }, onclick: () => { send(P, { t: 'end', kicked: true }); setTimeout(() => dropStudent(P), 200); } }, 'إخراج'))));
    const allAllow = el('input', { type: 'checkbox', checked: T.allowAll || null, onchange: e => { T.allowAll = e.target.checked; for (const P of T.peers.values()) setAllow(P, T.allowAll); } });
    const msgText = `انضم إلى درس سطور النجاح المباشر${T.name ? ' — ' + T.name : ''}:\n${link()}`;
    b.append(
      el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' } }, el('span', { class: 'dotr', style: { width: '12px', height: '12px', borderRadius: '50%', background: '#dc2626', animation: 'blink 1s infinite' } }), el('b', { style: { color: '#dc2626', fontSize: '17px' } }, 'البث يعمل الآن'), T.audio ? el('span', {}, '🎙️ مع الصوت') : el('span', { style: { color: '#64748b' } }, 'بدون صوت')),
      el('div', { class: 'field' }, el('label', {}, 'رابط الطلاب'), el('div', { class: 'rowf', style: { margin: 0 } }, inp)),
      el('div', { class: 'rowf' },
        el('button', { class: 'btn', onclick: async () => { try { await navigator.clipboard.writeText(link()); UI.toast('تم نسخ الرابط'); } catch { inp.select(); document.execCommand && document.execCommand('copy'); UI.toast('تم نسخ الرابط'); } } }, 'نسخ الرابط'),
        el('a', { class: 'btn y', href: 'https://wa.me/?text=' + encodeURIComponent(msgText), target: '_blank', style: { textDecoration: 'none' } }, 'إرسال عبر واتساب'),
        navigator.share ? el('button', { class: 'btn sec', onclick: () => navigator.share({ title: 'درس مباشر', text: msgText }).catch(() => { }) }, 'مشاركة') : null),
      el('div', { class: 'section-t' }, arNum(`الطلاب المتصلون (${students.filter(p => p.state === 'on').length})`)),
      el('label', { class: 'rowf' }, allAllow, el('b', {}, 'السماح لكل الطلاب بالكتابة')), list,
      el('button', { class: 'btn warn', style: { marginTop: '14px' }, onclick: async () => { if (await UI.confirm('إنهاء البث', 'هل تريد إنهاء البث المباشر؟ سيُفصل كل الطلاب.')) stop(); } }, '■ إنهاء البث'));
  }

  /* ======================= الطالب ======================= */
  const S = { on: false, remote: new Map(), order: [], allow: false, follow: true, assets: {}, chain: Promise.resolve() };
  function joinAsStudent(room) {
    S.on = true; S.room = room; document.body.classList.add('student');
    App.st.tool = 'hand'; App.setTool('hand');
    const name = el('input', { placeholder: 'اكتب اسمك', value: localStorage.getItem('sotoor-student-name') || '', style: { fontSize: '18px' } });
    const go = () => { const n = name.value.trim(); if (!n) { name.focus(); return; } localStorage.setItem('sotoor-student-name', n); m.close(); connect(n); };
    const m = UI.modal({ title: 'الانضمام إلى الدرس المباشر', body: el('div', {},
      el('div', { style: { textAlign: 'center' } }, el('img', { src: 'icons/logo.jpg', style: { width: '120px', borderRadius: '14px' } })),
      el('div', { class: 'field' }, el('label', {}, 'اسمك'), name)), buttons: [{ label: 'دخول الدرس', onClick: () => { go(); return false; } }] });
    name.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    setTimeout(() => name.focus(), 100);
    bar();
  }
  function bar(state) {
    let b = document.getElementById('liveBar');
    if (!b) { b = el('div', { id: 'liveBar' }); document.body.append(b); }
    b.innerHTML = '';
    const st = state || S.state || 'wait';
    const label = { wait: '⏳ في انتظار الدخول', connecting: '⏳ جارٍ الاتصال بالمعلم…', on: '🔴 مباشر', off: '⚪ انتهى البث', fail: '⚠️ تعذر الاتصال' }[st];
    b.append(el('b', {}, label), S.teacher ? el('span', {}, S.teacher) : null);
    if (st === 'on') {
      b.append(el('span', { class: 'pill ' + (S.allow ? 'ok' : '') }, S.allow ? '✍️ يمكنك الكتابة' : '👀 مشاهدة فقط'),
        el('button', { class: S.follow ? 'on' : '', onclick: () => { S.follow = !S.follow; if (S.follow && S.lastView) applyView(S.lastView); bar(); } }, S.follow ? '📺 متابعة المعلم' : '📺 متابعة المعلم (متوقفة)'));
      if (S.audioEl && S.audioEl.paused && S.audioEl.srcObject) b.append(el('button', { onclick: () => { S.audioEl.play().then(() => bar()).catch(() => { }); } }, '🔊 تشغيل الصوت'));
    }
    if (st === 'fail' || st === 'off') b.append(el('button', { onclick: () => location.reload() }, 'إعادة المحاولة'));
  }
  function setState(s, msg) { S.state = s; bar(); if (msg) UI.toast(msg, 4000); }
  function connect(name) {
    setState('connecting');
    const myId = S.myId = 't' + rid(10);
    S.sig = new Signal(myId, {
      open: () => S.sig.send('OFFER', S.room, { kind: 'join', name }),
      error: () => setState('fail', 'تعذر الاتصال بخادم البث — تأكد من الإنترنت'),
      msg: m => studentSig(m)
    });
    S.timer = setTimeout(() => { if (S.state !== 'on') setState('fail', 'لم يتم الاتصال — تأكد أن المعلم بدأ البث وأن الرابط صحيح'); }, 25000);
  }
  async function studentSig(m) {
    const p = m.payload || {};
    if (m.type === 'EXPIRE' && S.state !== 'on') return setState('fail', 'المعلم غير متصل الآن — تأكد أن البث بدأ');
    if (m.type === 'OFFER' && p.kind === 'full') return setState('fail', 'الدرس ممتلئ');
    if (m.type === 'OFFER' && p.kind === 'sdp') {
      S.teacher = p.teacher || '';
      const P = S.P = makePeer(S.sig, m.src);
      P.pc.ontrack = e => { const a = S.audioEl || (S.audioEl = el('audio', { autoplay: true })); document.body.append(a); a.srcObject = e.streams[0]; a.play().catch(() => bar()); };
      P.pc.ondatachannel = e => bindDC(P, e.channel, (P2, msg) => { S.chain = S.chain.then(() => fromTeacher(msg)).catch(err => console.warn(err)); }, () => { clearTimeout(S.timer); setState('on'); }, () => setState('off', 'انتهى البث'));
      P.pc.onconnectionstatechange = () => { const s = P.pc.connectionState; if (s === 'failed') setState('fail', 'تعذر الاتصال المباشر بجهاز المعلم — جرّب شبكة إنترنت أخرى'); };
      await setRemote(P, p.sdp);
      const ans = await P.pc.createAnswer(); await P.pc.setLocalDescription(ans);
      S.sig.send('ANSWER', m.src, { kind: 'sdp', sdp: P.pc.localDescription });
    } else if (m.type === 'CANDIDATE' && S.P) addCand(S.P, p.c);
  }
  async function fromTeacher(m) {
    const B = App.active;
    switch (m.t) {
      case 'asset': { const blob = await (await fetch(m.data)).blob(); S.assets[m.key] = blob; B.addAsset(blob, m.key); break; }
      case 'full': {
        S.allow = !!m.allow; S.teacher = m.teacher || S.teacher;
        S.remote = new Map(m.objects.map(o => [o.id, clean(o)])); S.order = m.objects.map(o => o.id);
        const keep = { ...B.assets };
        B.objects = m.objects; B.bg = m.bg || 'white'; B.pattern = m.pattern || 'none'; B.assets = keep;
        B.sel.clear(); B.hist = []; B.fut = []; B.snapshot(true); B.dirty = false; B.render(); bar(); break;
      }
      case 'diff': {
        const map = new Map(B.objects.map(o => [o.id, o]));
        for (const o of m.up) { map.set(o.id, o); S.remote.set(o.id, clean(o)); }
        for (const id of m.rm) { map.delete(id); S.remote.delete(id); }
        if (m.order) S.order = m.order; else { for (const o of m.up) if (!S.order.includes(o.id)) S.order.push(o.id); S.order = S.order.filter(id => S.remote.has(id)); }
        // كتابة الطالب التي لم تصل للمعلم بعد تبقى في الأعلى
        const pending = B.objects.filter(o => !S.remote.has(o.id) && o._pending);
        B.objects = [...S.order.map(id => map.get(id)).filter(Boolean), ...pending];
        B.bg = m.bg || B.bg; B.pattern = m.pattern || B.pattern;
        B.objects.forEach(o => B.inval(o)); B.sel.clear(); B.hist = [B.ser()]; B.fut = []; B.dirty = false; B.render(); break;
      }
      case 'view': S.lastView = m; if (S.follow) applyView(m); break;
      case 'ls': B.remoteStroke = m.o ? { o: m.o, nx: m.nx || 0, ny: m.ny || 0 } : null; B.renderLive(); break;
      case 'ptr': B.remotePtr = { x: m.x, y: m.y, s: m.s, c: m.c }; B.renderLive(); break;
      case 'lz': B.laser.push({ x: m.x, y: m.y, t: performance.now(), brk: m.b }); B.renderLive(); break;
      case 'allow': S.allow = !!m.v; bar(); UI.toast(S.allow ? '✍️ سمح لك المعلم بالكتابة' : '👀 أوقف المعلم الكتابة'); if (!S.allow) revert(); break;
      case 'end': S.state = 'off'; bar(); UI.toast(m.kicked ? 'أخرجك المعلم من الدرس' : 'أنهى المعلم البث', 5000); try { S.P.pc.close(); } catch { } S.sig && S.sig.close(); break;
    }
  }
  function applyView(m) {
    const B = App.active; if (!B.W) return;
    const z = Math.min(B.W / m.w, B.H / m.h);
    S.applying = true; B.setView(m.x + m.w / 2 - B.W / z / 2, m.y + m.h / 2 - B.H / z / 2, z); S.applying = false;
  }
  function revert() {
    const B = App.active, map = new Map(B.objects.map(o => [o.id, o]));
    B.objects = S.order.map(id => map.get(id) && S.remote.get(id) === clean(map.get(id)) ? map.get(id) : JSON.parse(S.remote.get(id) || 'null')).filter(Boolean);
    B.objects.forEach(o => B.inval(o)); B.render();
  }
  /* تغيّر محلي عند الطالب: نرسل كتابته فقط، ونعيد أي تعديل على محتوى المعلم */
  function studentChanged(B) {
    if (S.state !== 'on' || !S.P) return;
    const cur = new Map(B.objects.map(o => [o.id, o]));
    const add = [], del = [], upd = []; let bad = false;
    for (const o of B.objects) {
      if (!S.remote.has(o.id)) { if (!o._pending) { o.author = S.myId; o._pending = 1; add.push(JSON.parse(clean(o))); } }
      else if (S.remote.get(o.id) !== clean(o)) { const r = JSON.parse(S.remote.get(o.id)); if (r.author === S.myId) upd.push(JSON.parse(clean(o))); else bad = true; }
    }
    for (const id of S.remote.keys()) if (!cur.has(id)) { const r = JSON.parse(S.remote.get(id)); if (r.author === S.myId) del.push(id); else bad = true; }
    if ((add.length || del.length || upd.length) && !S.allow) { B.objects = B.objects.filter(o => !o._pending); revert(); UI.toast('👀 المعلم لم يسمح بالكتابة بعد'); return; }
    if (add.length) send(S.P, { t: 'add', objs: add });
    if (del.length) send(S.P, { t: 'del', ids: del });
    if (upd.length) send(S.P, { t: 'upd', objs: upd });
    if (bad) { revert(); UI.toast('يمكنك تعديل كتابتك فقط'); }
  }
  const sLiveT = throttle((o, nx, ny) => S.P && send(S.P, { t: 'ls', o, nx, ny }), 60);

  /* ===== ربط أحداث السبورة ===== */
  return {
    panel, start, stop, joinAsStudent, PUBLIC_URL,
    get teaching() { return T.active; }, get student() { return S.on; },
    changed(B) { if (S.on) { if (!S.applying) studentChanged(B); } else changed(B); },
    view(B) { if (S.on) { if (!S.applying && S.follow && S.state === 'on') { S.follow = false; bar(); } } else viewT(B); },
    stroke(B, op) {
      if (S.on) { if (!op) { sLiveT.cancel(); if (S.P) send(S.P, { t: 'ls', o: null }); return; } if (S.allow && S.state === 'on') sLiveT(op ? JSON.parse(clean(op.obj)) : null, op && op.note ? op.note.x : 0, op && op.note ? op.note.y : 0); return; }
      if (!T.active || B !== board()) return;
      if (!op) { strokeT.cancel(); castAll({ t: 'ls', o: null }); return; }
      strokeT(JSON.parse(clean(op.obj)), op.note ? op.note.x : 0, op.note ? op.note.y : 0);
    },
    ptr(B, sx, sy) { if (!T.active || B !== board()) return; const [x, y] = B.toWorld(sx, sy); ptrT(x, y); },
    laser(B, x, y, brk) { if (T.active && B === board()) laserT({ t: 'lz', x, y, b: brk ? 1 : 0 }); }
  };
})();
