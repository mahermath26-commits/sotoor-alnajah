/* الوسائط: الحيوانات وأصواتها، التسجيل، لقطات الشاشة، الاستيراد والتصدير */
const Media = (() => {
  const { el } = UI;

  /* ===================== الحيوانات وصغارها وأصواتها ===================== */
  const ANIMALS_DEFAULT = [
    ['lion', 'الأسد', 'الشِّبل', 'الزئير', '🦁'], ['horse', 'الحصان', 'المُهر', 'الصهيل', '🐴'], ['donkey', 'الحمار', 'الجحش', 'النهيق', '🫏'],
    ['cow', 'البقرة', 'العِجل', 'الخُوار', '🐄'], ['sheep', 'الخروف (النعجة)', 'الحَمَل', 'الثُّغاء', '🐑'], ['goat', 'الماعز', 'الجَدي', 'اليُعار', '🐐'],
    ['camel', 'الناقة (الجمل)', 'الحُوار', 'الرُّغاء', '🐫'], ['dog', 'الكلب', 'الجَرو', 'النُّباح', '🐕'], ['cat', 'القطة', 'الهُرَيرة', 'المُواء', '🐈'],
    ['wolf', 'الذئب', 'الجَرو (الدِّرص)', 'العُواء', '🐺'], ['fox', 'الثعلب', 'الهِجرِس', 'الضُّباح', '🦊'], ['elephant', 'الفيل', 'الدَّغفَل', 'النَّهيم', '🐘'],
    ['hen', 'الدجاجة', 'الكتكوت (الصوص)', 'القوقأة', '🐔'], ['rooster', 'الديك', 'الكتكوت', 'الصِّياح', '🐓'], ['pigeon', 'الحمامة', 'الزُّغلول', 'الهَديل', '🕊️'],
    ['duck', 'البطة', 'فرخ البط', 'البطبطة', '🦆'], ['frog', 'الضفدع', 'الشُّرغوف', 'النَّقيق', '🐸'], ['snake', 'الأفعى', '—', 'الفَحيح', '🐍'],
    ['crow', 'الغراب', 'الفرخ', 'النَّعيق', '🐦'], ['sparrow', 'العصفور', 'الفرخ', 'الزقزقة', '🐤'], ['mouse', 'الفأر', 'الدِّرص', 'الصَّئي', '🐭'],
    ['deer', 'الغزال', 'الخِشف', 'البُغام', '🦌'], ['bull', 'الثور', 'العِجل', 'الجُؤار', '🐂'], ['bee', 'النحلة', 'اليرقة', 'الطنين (الدَّوي)', '🐝'],
    ['eagle', 'النسر', 'الفرخ', 'الصفير', '🦅'], ['bear', 'الدب', 'الدَّيسم', '', '🐻'], ['rabbit', 'الأرنب', 'الخِرنِق', '', '🐇'], ['hyena', 'الضبع', 'الفُرعُل', '', '🐾']
  ].map(([id, name, young, sound, emoji]) => ({ id, name, young, sound, emoji }));
  let animals = null;
  async function loadAnimals() { animals = (await DB.get('media', 'animals-data')) || ANIMALS_DEFAULT.map(a => ({ ...a })); return animals; }
  const saveAnimals = () => DB.put('media', 'animals-data', animals);
  const mkey = (id, k) => `${id}:${k}`;
  const urlCache = {};
  async function mediaURL(id, k) { const b = await DB.get('media', mkey(id, k)); if (!b) return null; const key = mkey(id, k) + b.size; return urlCache[key] || (urlCache[key] = URL.createObjectURL(b)); }
  let audio = null;
  async function play(a) {
    const u = await mediaURL(a.id, 'sound');
    if (!u) { UI.toast(`لم يُضف صوت «${a.sound || a.name}» بعد — اضغط «إضافة صوت»`); return; }
    if (audio) audio.pause(); audio = new Audio(u); audio.play();
  }
  async function animalsTool() {
    await loadAnimals();
    const box = el('div');
    const grid = el('div', { class: 'cards', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(210px,1fr))' } });
    const q = el('input', { placeholder: 'ابحث عن حيوان...', style: { minWidth: '200px' } });
    const notice = el('div', { class: 'notice', html: `تعرض الأداة اسم كل حيوان واسم صغيره واسم صوته. <b>الصور الفوتوغرافية والأصوات الحقيقية</b> تضيفها مرة واحدة من جهازك (لكل حيوان، أو دفعة واحدة)، وتبقى محفوظة داخل التطبيق وتعمل بدون إنترنت.<br>
      للإضافة دفعة واحدة سمِّ الملفات هكذا: <span class="ltr">lion.jpg</span> (صورة الحيوان) ، <span class="ltr">lion-young.jpg</span> (صورة صغيره) ، <span class="ltr">lion.mp3</span> (صوته) — أو بالأسماء العربية: <b>الأسد.jpg</b> ، <b>الشبل.jpg</b> ، <b>الزئير.mp3</b>.` });
    const render = async () => {
      grid.innerHTML = '';
      const f = q.value.trim();
      for (const a of animals) {
        if (f && ![a.name, a.young, a.sound, a.id].some(s => (s || '').includes(f))) continue;
        grid.append(await card(a, render));
      }
    };
    q.oninput = render;
    box.append(notice, el('div', { class: 'rowf' }, q,
      el('button', { class: 'btn', onclick: async () => { const fs = await UI.pickFile('image/*,audio/*', true); await bulk(fs); render(); } }, 'إضافة صور وأصوات دفعة واحدة'),
      el('button', { class: 'btn sec', onclick: async () => { const fs = await UI.pickFile('', true, true); await bulk(fs); render(); } }, 'استيراد مجلد'),
      el('button', { class: 'btn y', onclick: () => editAnimal(null, render) }, 'إضافة حيوان')), grid);
    UI.win('animals', 'الحيوانات وصغارها وأصواتها', box, { w: 960, h: 680 });
    render();
  }
  const norm = s => (s || '').toLowerCase().replace(/[ً-ْ]/g, '').replace(/^ال/, '').replace(/[()\s_]+/g, '').replace(/[أإآ]/g, 'ا').replace(/ة$/, 'ه');
  async function bulk(files) {
    let n = 0;
    for (const f of files) {
      const base = f.name.replace(/\.[^.]+$/, ''), isImg = f.type.startsWith('image/'), isAud = f.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac)$/i.test(f.name);
      if (!isImg && !isAud) continue;
      const b = base.toLowerCase(), youngTag = /[-_ ](young|baby|cub|small)$/.test(b), id0 = b.replace(/[-_ ](young|baby|cub|small)$/, '');
      for (const a of animals) {
        const names = [a.name, ...a.name.split(/[()]/)].map(norm).filter(Boolean);
        const youngs = [a.young, ...(a.young || '').split(/[()]/)].map(norm).filter(x => x && x !== '—' && x !== 'فرخ');
        let k = null;
        if (isAud && (id0 === a.id || names.includes(norm(base)) || (a.sound && norm(a.sound.split(' ')[0]) === norm(base)))) k = 'sound';
        else if (isImg && id0 === a.id) k = youngTag ? 'young' : 'adult';
        else if (isImg && names.includes(norm(base))) k = 'adult';
        else if (isImg && youngs.includes(norm(base))) k = 'young';
        if (k) { await DB.put('media', mkey(a.id, k), f); n++; break; }
      }
    }
    UI.toast(n ? `تم حفظ ${n} ملفًا داخل التطبيق` : 'لم تتطابق أسماء الملفات مع الحيوانات — راجع طريقة التسمية');
  }
  async function card(a, rerender) {
    const [ua, uy, us] = await Promise.all([mediaURL(a.id, 'adult'), mediaURL(a.id, 'young'), mediaURL(a.id, 'sound')]);
    const slot = (u, label, k) => {
      const d = el('div', { title: u ? 'عرض مكبر' : 'إضافة صورة' }, u ? el('img', { src: u }) : a.emoji, el('em', {}, label));
      d.onclick = async () => { if (u) big(a); else { const [f] = await UI.pickFile('image/*'); if (f) { await DB.put('media', mkey(a.id, k), f); rerender(); } } };
      return d;
    };
    return el('div', { class: 'animal' },
      el('div', { class: 'ph' }, slot(ua, a.name, 'adult'), slot(uy, 'صغيره: ' + (a.young || '—'), 'young')),
      el('div', { class: 'info' }, el('span', {}, 'الحيوان'), el('b', {}, a.name), el('span', {}, 'صغيره'), el('b', {}, a.young || '—'), el('span', {}, 'صوته'), el('b', {}, a.sound || '—')),
      el('div', { class: 'acts' },
        el('button', { class: us ? 'play' : 'nos', onclick: () => us ? play(a) : addSound(a, rerender) }, us ? '🔊 ' + (a.sound || 'الصوت') : '+ إضافة صوت'),
        el('button', { onclick: () => insertAnimal(a) }, 'إدراج'),
        el('button', { onclick: () => editAnimal(a, rerender) }, 'تعديل')));
  }
  async function addSound(a, rerender) { const [f] = await UI.pickFile('audio/*'); if (f) { await DB.put('media', mkey(a.id, 'sound'), f); rerender(); UI.toast('تم حفظ الصوت'); } }
  async function big(a) {
    const [ua, uy, us] = await Promise.all([mediaURL(a.id, 'adult'), mediaURL(a.id, 'young'), mediaURL(a.id, 'sound')]);
    const ph = (u, t) => el('div', { style: { flex: '1', textAlign: 'center' } }, u ? el('img', { src: u, style: { width: '100%', maxHeight: '55vh', objectFit: 'contain', borderRadius: '14px' } }) : el('div', { style: { fontSize: '120px' } }, a.emoji), el('h2', { style: { color: '#2563eb', margin: '6px' } }, t));
    UI.modal({ title: a.name, wide: true, body: el('div', {}, el('div', { style: { display: 'flex', gap: '16px', flexWrap: 'wrap' } }, ph(ua, a.name), ph(uy, 'صغيره: ' + (a.young || '—'))),
      el('div', { style: { textAlign: 'center', fontSize: '22px' } }, 'صوته: ', el('b', {}, a.sound || '—'))),
      buttons: [...(us ? [{ label: '🔊 تشغيل الصوت', onClick: () => { play(a); return false; } }] : []), { label: 'إدراج في السبورة', cls: 'y', onClick: () => insertAnimal(a) }, { label: 'إغلاق', cls: 'sec' }] });
  }
  function editAnimal(a, rerender) {
    const isNew = !a; a = a || { id: 'a' + DB.uid(), name: '', young: '', sound: '', emoji: '🐾' };
    const f = k => el('input', { value: a[k] || '' });
    const inp = { name: f('name'), young: f('young'), sound: f('sound'), emoji: f('emoji') };
    const body = el('div', {}, ...[['name', 'اسم الحيوان'], ['young', 'اسم صغيره'], ['sound', 'اسم صوته'], ['emoji', 'رمز تعبيري (اختياري)']].map(([k, l]) => el('div', { class: 'field' }, el('label', {}, l), inp[k])),
      el('div', { class: 'rowf' },
        el('button', { class: 'btn sec', onclick: async () => { const [x] = await UI.pickFile('image/*'); if (x) { await DB.put('media', mkey(a.id, 'adult'), x); UI.toast('تم حفظ صورة الحيوان'); } } }, 'صورة الحيوان'),
        el('button', { class: 'btn sec', onclick: async () => { const [x] = await UI.pickFile('image/*'); if (x) { await DB.put('media', mkey(a.id, 'young'), x); UI.toast('تم حفظ صورة الصغير'); } } }, 'صورة الصغير'),
        el('button', { class: 'btn sec', onclick: async () => { const [x] = await UI.pickFile('audio/*'); if (x) { await DB.put('media', mkey(a.id, 'sound'), x); UI.toast('تم حفظ الصوت'); } } }, 'ملف الصوت')));
    UI.modal({ title: isNew ? 'إضافة حيوان' : 'تعديل ' + a.name, body, buttons: [
      { label: 'حفظ', onClick: async () => { Object.keys(inp).forEach(k => a[k] = inp[k].value.trim()); if (!a.name) return false; if (isNew) animals.push(a); await saveAnimals(); rerender(); } },
      ...(isNew ? [] : [{ label: 'حذف', cls: 'warn', onClick: async () => { animals = animals.filter(x => x !== a); await saveAnimals(); rerender(); } }]),
      { label: 'إلغاء', cls: 'sec' }] });
  }
  async function insertAnimal(a) {
    const W = 900, H = 520, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2563eb'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6);
    const slot = async (k, x, label) => {
      const u = await mediaURL(a.id, k); c.save(); c.beginPath(); c.rect(x, 20, 420, 380); c.clip(); c.fillStyle = '#f1f5f9'; c.fillRect(x, 20, 420, 380);
      if (u) { const im = await UI.loadImg(u); const s = Math.max(420 / im.width, 380 / im.height); c.drawImage(im, x + 210 - im.width * s / 2, 210 - im.height * s / 2, im.width * s, im.height * s); }
      else { c.font = '180px "Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(a.emoji, x + 210, 215); }
      c.restore(); c.fillStyle = '#1e293b'; c.font = 'bold 34px Tahoma'; c.textAlign = 'center'; c.direction = 'rtl'; c.fillText(label, x + 210, 445);
    };
    await slot('adult', W - 440, a.name); await slot('young', 20, 'صغيره: ' + (a.young || '—'));
    c.fillStyle = '#2563eb'; c.font = 'bold 30px Tahoma'; c.textAlign = 'center'; c.fillText('صوته: ' + (a.sound || '—'), W / 2, 495);
    App.active.addImage(await UI.canvasBlob(cv), { w: 600 });
  }

  /* ===================== التسجيل (صوت + صورة) ===================== */
  let rec = null;
  function recordDialog() {
    if (rec) return stopRec();
    const src = el('select', {}, el('option', { value: 'board' }, 'السبورة (يعمل على الحاسب والأجهزة اللوحية)'), el('option', { value: 'screen' }, 'الشاشة كاملة أو نافذة (ويندوز)'));
    const mic = el('input', { type: 'checkbox', checked: true }), cam = el('input', { type: 'checkbox' });
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) src.lastChild.disabled = true;
    UI.modal({ title: 'تسجيل الشرح', body: el('div', {},
      el('div', { class: 'field' }, el('label', {}, 'مصدر الصورة'), src),
      el('label', { class: 'rowf' }, mic, 'تسجيل صوت المعلم (الميكروفون)'),
      el('label', { class: 'rowf' }, cam, 'إظهار كاميرا المعلم في دائرة صغيرة'),
      el('div', { class: 'notice' }, 'تسجيل «السبورة» يلتقط كل ما يُكتب ويُرسم مع الصوت. لتسجيل النوافذ العائمة (مثل الآلة الحاسبة) اختر «الشاشة كاملة» على ويندوز.')),
    buttons: [{ label: '● بدء التسجيل', cls: 'warn', onClick: () => startRec(src.value, mic.checked, cam.checked) }, { label: 'إلغاء', cls: 'sec' }] });
  }
  async function startRec(source, withMic, withCam) {
    try {
      const tracks = []; let camStream = null, micStream = null, disp = null, loop = null;
      if (withMic) { micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
      if (withCam) {
        camStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 320 } });
        const b = el('div', { id: 'camBubble' }), v = el('video', { autoplay: true, muted: true, playsinline: true }); v.srcObject = camStream; b.append(v); document.body.append(b);
        UI.drag(b, (dx, dy, s) => { b.style.left = s.l + dx + 'px'; b.style.top = s.t + dy + 'px'; b.style.bottom = 'auto'; }, () => ({ l: b.offsetLeft, t: b.offsetTop }));
      }
      let videoTrack;
      if (source === 'screen') {
        disp = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true });
        videoTrack = disp.getVideoTracks()[0];
        videoTrack.onended = () => stopRec();
      } else {
        const stage = document.getElementById('stage'), r0 = stage.getBoundingClientRect(), sc = Math.min(2, Math.max(1, 1920 / r0.width));
        const cv = document.createElement('canvas'); cv.width = Math.round(r0.width * sc) & ~1; cv.height = Math.round(r0.height * sc) & ~1;
        const c = cv.getContext('2d');
        const camV = document.querySelector('#camBubble video');
        const frame = () => {
          const R = stage.getBoundingClientRect();
          c.fillStyle = '#cbd5e1'; c.fillRect(0, 0, cv.width, cv.height);
          for (const B of App.boards) {
            if (!B.el.isConnected || B.el.offsetParent === null) continue;
            const r = B.el.getBoundingClientRect(), x = (r.left - R.left) * sc, y = (r.top - R.top) * sc;
            c.drawImage(B.main, x, y, r.width * sc, r.height * sc); c.drawImage(B.live, x, y, r.width * sc, r.height * sc);
          }
          const cur = document.getElementById('curtain'); if (cur) { const r = cur.getBoundingClientRect(); c.fillStyle = '#334155'; c.fillRect((r.left - R.left) * sc, 0, r.width * sc, (r.bottom - R.top) * sc); }
          const sp = document.querySelector('#spot canvas'); if (sp) { const r = sp.getBoundingClientRect(); c.drawImage(sp, (r.left - R.left) * sc, (r.top - R.top) * sc, r.width * sc, r.height * sc); }
          const cb = document.getElementById('camBubble');
          if (cb && camV && camV.readyState >= 2) {
            const r = cb.getBoundingClientRect(), cx = (r.left - R.left + r.width / 2) * sc, cy = (r.top - R.top + r.height / 2) * sc, rr = r.width / 2 * sc;
            c.save(); c.beginPath(); c.arc(cx, cy, rr, 0, 7); c.clip(); c.translate(cx * 2, 0); c.scale(-1, 1);
            const s = Math.max(rr * 2 / camV.videoWidth, rr * 2 / camV.videoHeight); c.drawImage(camV, cx - camV.videoWidth * s / 2, cy - camV.videoHeight * s / 2, camV.videoWidth * s, camV.videoHeight * s);
            c.restore(); c.strokeStyle = '#f5c518'; c.lineWidth = 4 * sc; c.beginPath(); c.arc(cx, cy, rr, 0, 7); c.stroke();
          }
          c.globalAlpha = 0.55; if (App.logoImg) c.drawImage(App.logoImg, cv.width - 90 * sc, cv.height - 90 * sc, 80 * sc, 80 * sc); c.globalAlpha = 1;
        };
        loop = setInterval(frame, 1000 / 30); frame();
        videoTrack = cv.captureStream(30).getVideoTracks()[0];
      }
      tracks.push(videoTrack);
      // مزج الأصوات
      const audioIns = [micStream, disp].filter(s => s && s.getAudioTracks().length);
      let actx = null;
      if (audioIns.length === 1) tracks.push(audioIns[0].getAudioTracks()[0]);
      else if (audioIns.length > 1) { actx = new AudioContext(); const dst = actx.createMediaStreamDestination(); audioIns.forEach(s => actx.createMediaStreamSource(s).connect(dst)); tracks.push(dst.stream.getAudioTracks()[0]); }
      const stream = new MediaStream(tracks);
      const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
      const mime = types.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
      const mr = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 4e6 } : undefined);
      const chunks = []; mr.ondataavailable = e => e.data.size && chunks.push(e.data);
      rec = { mr, chunks, stream, micStream, camStream, disp, loop, actx, t0: Date.now(), paused: 0, mime: mr.mimeType || mime };
      mr.onstop = () => finishRec();
      mr.start(1000);
      pill(); App.setRecording(true);
    } catch (e) {
      console.error(e); cleanup(); UI.toast('تعذر بدء التسجيل: يلزم السماح بالوصول للميكروفون/الشاشة');
    }
  }
  function pill() {
    const t = el('b', {}, '00:00'), p = el('div', { id: 'recPill' }, el('span', { class: 'dotr' }), t);
    const pb = el('button', { onclick: () => { if (rec.mr.state === 'recording') { rec.mr.pause(); rec.pauseAt = Date.now(); p.classList.add('paused'); pb.textContent = 'استئناف'; } else { rec.mr.resume(); rec.paused += Date.now() - rec.pauseAt; p.classList.remove('paused'); pb.textContent = 'إيقاف مؤقت'; } } }, 'إيقاف مؤقت');
    p.append(pb, el('button', { class: 'stop', onclick: stopRec }, '■ إنهاء'));
    document.body.append(p);
    rec.timer = setInterval(() => { if (!rec || rec.mr.state === 'paused') return; const s = Math.floor((Date.now() - rec.t0 - rec.paused) / 1000); t.textContent = arNum(`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`); }, 500);
  }
  function stopRec() { if (rec && rec.mr.state !== 'inactive') rec.mr.stop(); }
  function cleanup() {
    if (!rec) { document.getElementById('camBubble')?.remove(); return; }
    clearInterval(rec.loop); clearInterval(rec.timer);
    [rec.stream, rec.micStream, rec.camStream, rec.disp].forEach(s => s && s.getTracks().forEach(t => t.stop()));
    rec.actx && rec.actx.close();
    document.getElementById('recPill')?.remove(); document.getElementById('camBubble')?.remove();
    App.setRecording(false);
  }
  function finishRec() {
    const r = rec; cleanup(); rec = null;
    const type = (r.mime || 'video/webm').split(';')[0], ext = type.includes('mp4') ? 'mp4' : 'webm';
    const blob = new Blob(r.chunks, { type }), name = `شرح-سطور-النجاح_${UI.stamp()}.${ext}`;
    const v = el('video', { controls: true, src: URL.createObjectURL(blob), style: { width: '100%', borderRadius: '12px', background: '#000' } });
    UI.modal({ title: 'تم حفظ التسجيل', body: el('div', {}, v, el('p', { style: { fontSize: '13px', color: '#64748b' } }, `الحجم: ${(blob.size / 1048576).toFixed(1)} ميجابايت — الصيغة: ${ext.toUpperCase()}`)),
      buttons: [{ label: 'تنزيل الفيديو', onClick: () => { UI.download(blob, name); return false; } }, { label: 'مشاركة', cls: 'y', onClick: () => { UI.share(blob, name); return false; } }, { label: 'إغلاق', cls: 'sec' }] });
  }

  /* ===================== لقطات الشاشة ===================== */
  function screenshotMenu() {
    const m = UI.modal({ title: 'لقطة شاشة', body: el('div', { class: 'menu-grid' },
      item('camera', 'تحديد منطقة', 'اسحب مستطيلًا على السبورة', () => { m.close(); App.startRegion(); }),
      item('page', 'الجزء الظاهر', 'لقطة لما يظهر الآن من السبورة', () => { m.close(); const B = App.active; const [a, b] = B.toWorld(0, 0), [c, d] = B.toWorld(B.W, B.H); saveShot(B, [a, b, c, d]); }),
      ...(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia ? [item('full', 'الشاشة كاملة', 'لقطة لأي نافذة على الجهاز', () => { m.close(); fullShot(); })] : []),
      item('library', 'معرض اللقطات', 'عرض اللقطات المحفوظة', () => { m.close(); gallery(); }))
    });
  }
  function item(ic, t, s, fn) { return el('div', { class: 'menu-item', onclick: fn }, el('div', { class: 'ic', html: IC.svg(ic) }), el('b', {}, t), el('small', {}, s)); }
  async function saveShot(B, rect) {
    const sc = Math.min(3, 1800 / Math.max(1, rect[2] - rect[0]));
    const cv = B.renderRegion(rect, Math.max(1, sc)); const blob = await UI.canvasBlob(cv);
    await storeShot(blob);
    const o = await B.addImage(blob, { w: Math.min(rect[2] - rect[0], B.W / B.view.z * 0.5), x: rect[0] + 40, y: rect[1] + 40 });
    UI.toast('تم حفظ اللقطة في المعرض — حرّكها أو غيّر حجمها الآن');
  }
  const storeShot = blob => DB.put('shots', 's' + Date.now(), { blob, t: Date.now() });
  async function fullShot() {
    try {
      const s = await navigator.mediaDevices.getDisplayMedia({ video: true }); const v = el('video', { muted: true }); v.srcObject = s; await v.play();
      await new Promise(r => setTimeout(r, 300));
      const cv = document.createElement('canvas'); cv.width = v.videoWidth; cv.height = v.videoHeight; cv.getContext('2d').drawImage(v, 0, 0); s.getTracks().forEach(t => t.stop());
      const blob = await UI.canvasBlob(cv); await storeShot(blob); await App.active.addImage(blob); UI.toast('تم حفظ اللقطة في المعرض');
    } catch { UI.toast('تم إلغاء اللقطة'); }
  }
  async function gallery() {
    const grid = el('div', { class: 'shot-grid' });
    const load = async () => {
      grid.innerHTML = ''; const all = (await DB.all('shots')).sort((a, b) => b.value.t - a.value.t);
      if (!all.length) grid.append(el('div', { class: 'empty' }, 'لا توجد لقطات محفوظة بعد'));
      all.forEach(({ key, value }) => {
        const u = URL.createObjectURL(value.blob), nm = `لقطة_${UI.stamp()}.png`;
        grid.append(el('div', { class: 'lib-card' }, el('img', { src: u, onclick: () => App.active.addImage(value.blob) }), el('div', { class: 'meta' }, el('small', {}, new Date(value.t).toLocaleString('ar-SA'))),
          el('div', { class: 'acts' }, el('button', { onclick: () => App.active.addImage(value.blob) }, 'إدراج'), el('button', { onclick: () => UI.download(value.blob, nm) }, 'تنزيل'),
            el('button', { onclick: () => UI.share(value.blob, nm) }, 'مشاركة'), el('button', { onclick: async () => { await DB.del('shots', key); load(); } }, 'حذف'))));
      });
    };
    UI.win('shots', 'معرض لقطات الشاشة', grid, { w: 640, h: 520 }); load();
  }

  /* ===================== الاستيراد ===================== */
  let pdfjs = null;
  async function getPdfjs() {
    if (pdfjs) return pdfjs;
    pdfjs = await import(new URL('lib/pdf.min.mjs', document.baseURI).href);
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.mjs', document.baseURI).href;
    return pdfjs;
  }
  function progress(title) {
    const bar = el('div', { style: { height: '10px', background: '#dbeafe', borderRadius: '6px', overflow: 'hidden' } }, el('div', { style: { height: '100%', width: '0%', background: '#2563eb', transition: 'width .2s' } }));
    const txt = el('p', {}, 'جارٍ التحضير...');
    const m = UI.modal({ title, body: el('div', {}, txt, bar) });
    return { set(i, n, t) { bar.firstChild.style.width = (i / n * 100) + '%'; txt.textContent = t || `صفحة ${i} من ${n}`; }, close: m.close };
  }
  async function importFile(file, B = App.active) {
    const n = file.name.toLowerCase();
    if (file.type === 'application/pdf' || n.endsWith('.pdf')) { if (!(await App.prepareImport(B))) return; return importPDF(file, B); }
    if (n.endsWith('.pptx')) { if (!(await App.prepareImport(B))) return; return importPPTX(file, B); }
    if (n.endsWith('.ppt')) { UI.modal({ title: 'صيغة PPT قديمة', body: 'هذه صيغة PowerPoint قديمة (ppt). افتح الملف في PowerPoint واحفظه بصيغة PDF أو PPTX ثم أعد الاستيراد.', buttons: [{ label: 'حسنًا' }] }); return; }
    if (n.endsWith('.sotoor') || n.endsWith('.json')) { if (!(await App.prepareImport(B))) return; return App.openBoardFile(file, B); }
    if (file.type.startsWith('image/')) return B.addImage(file);
    UI.toast('صيغة غير مدعومة: ' + file.name);
  }
  /* تحويل صفحات PDF إلى صور (يستخدمه عارض الكتب أيضًا) */
  async function pdfToBlobs(file, title) {
    const lib = await getPdfjs();
    const data = new Uint8Array(await file.arrayBuffer());
    const doc = await lib.getDocument({ data, cMapUrl: 'lib/cmaps/', cMapPacked: true, standardFontDataUrl: 'lib/standard_fonts/' }).promise;
    const pr = progress(title || ('فتح ' + file.name)); const blobs = [];
    try {
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i), vp0 = page.getViewport({ scale: 1 }), scale = Math.min(3, 1600 / vp0.width), vp = page.getViewport({ scale });
        const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
        const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
        await page.render({ canvasContext: c, viewport: vp }).promise;
        blobs.push(await UI.canvasBlob(cv, 'image/jpeg', 0.88)); pr.set(i, doc.numPages);
      }
    } finally { pr.close(); }
    return blobs;
  }
  async function importPDF(file, B) {
    let pr;
    try {
      const lib = await getPdfjs();
      const data = new Uint8Array(await file.arrayBuffer());
      const doc = await lib.getDocument({ data, cMapUrl: 'lib/cmaps/', cMapPacked: true, standardFontDataUrl: 'lib/standard_fonts/' }).promise;
      pr = progress('استيراد ' + file.name);
      const blobs = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i), vp0 = page.getViewport({ scale: 1 }), scale = Math.min(3, 1700 / vp0.width), vp = page.getViewport({ scale });
        const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
        const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
        await page.render({ canvasContext: c, viewport: vp }).promise;
        blobs.push(await UI.canvasBlob(cv, 'image/jpeg', 0.9)); pr.set(i, doc.numPages);
      }
      pr.set(1, 1, 'جارٍ الإضافة إلى السبورة...');
      await B.addPages(blobs);
      pr.close(); B.docName = file.name.replace(/\.pdf$/i, ''); B.docKind = 'pdf';
      UI.toast(`تم فتح ${doc.numPages} صفحة — اكتب عليها، وعند الانتهاء اضغط «حفظ» إن أردت حفظها`);
    } catch (e) {
      console.error(e); pr && pr.close();
      UI.toast(location.protocol === 'file:' ? 'لفتح PDF شغّل التطبيق بعد تثبيته (وليس بفتح الملف مباشرة)' : 'تعذر فتح ملف PDF');
    }
  }
  /* عارض مبسط لملفات PowerPoint (PPTX) */
  async function importPPTX(file, B) {
    let pr;
    try {
      const zip = await JSZip.loadAsync(file);
      const xml = async p => { const f = zip.file(p); return f ? new DOMParser().parseFromString(await f.async('text'), 'application/xml') : null; };
      const pres = await xml('ppt/presentation.xml'), presRels = await xml('ppt/_rels/presentation.xml.rels');
      const sz = pres.getElementsByTagName('p:sldSz')[0]; const CX = +sz.getAttribute('cx'), CY = +sz.getAttribute('cy');
      const relMap = rels => { const m = {}; if (rels) for (const r of rels.getElementsByTagName('Relationship')) m[r.getAttribute('Id')] = r.getAttribute('Target'); return m; };
      const pr0 = relMap(presRels);
      const ids = [...pres.getElementsByTagName('p:sldId')].map(s => s.getAttribute('r:id'));
      const slides = ids.map(id => 'ppt/' + pr0[id].replace(/^\.?\//, '').replace(/^\/?ppt\//, ''));
      const resolve = (base, t) => { if (t.startsWith('/')) return t.slice(1); const parts = base.split('/'); parts.pop(); for (const s of t.split('/')) { if (s === '..') parts.pop(); else if (s !== '.') parts.push(s); } return parts.join('/'); };
      const relsOf = p => xml(p.replace(/([^/]+)$/, '_rels/$1.rels'));
      const W = 1600, k = W / CX, H = Math.round(CY * k);
      pr = progress('استيراد ' + file.name);
      const blobs = [];
      const theme = await xml('ppt/theme/theme1.xml');
      const themeColor = name => { if (!theme) return null; const n = theme.getElementsByTagName('a:' + name)[0]; if (!n) return null; const s = n.getElementsByTagName('a:srgbClr')[0] || n.getElementsByTagName('a:sysClr')[0]; return s ? '#' + (s.getAttribute('val') === 'windowText' ? '000000' : s.getAttribute('val') === 'window' ? 'FFFFFF' : s.getAttribute('lastClr') || s.getAttribute('val')) : null; };
      const colorOf = node => {
        if (!node) return null; const s = node.getElementsByTagName('a:srgbClr')[0]; if (s) return '#' + s.getAttribute('val');
        const sc = node.getElementsByTagName('a:schemeClr')[0]; if (sc) { const v = sc.getAttribute('val'); return themeColor({ tx1: 'dk1', bg1: 'lt1', tx2: 'dk2', bg2: 'lt2' }[v] || v); }
        return null;
      };
      for (let si = 0; si < slides.length; si++) {
        const path = slides[si], sdoc = await xml(path), srels = relMap(await relsOf(path));
        const layoutP = Object.values(srels).find(t => t.includes('slideLayout')), layoutPath = layoutP && resolve(path, layoutP);
        const ldoc = layoutPath && await xml(layoutPath), lrels = layoutPath ? relMap(await relsOf(layoutPath)) : {};
        const masterP = Object.values(lrels).find(t => t.includes('slideMaster')), masterPath = masterP && resolve(layoutPath, masterP);
        const mdoc = masterPath && await xml(masterPath);
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
        // الخلفية
        let bg = '#ffffff';
        for (const d of [sdoc, ldoc, mdoc]) { const b = d && d.getElementsByTagName('p:bg')[0]; if (b) { const col = colorOf(b); if (col) { bg = col; break; } } }
        c.fillStyle = bg; c.fillRect(0, 0, W, H);
        const phXfrm = sp => {
          const ph = sp.getElementsByTagName('p:ph')[0]; if (!ph) return null;
          const type = ph.getAttribute('type') || 'body', idx = ph.getAttribute('idx');
          for (const d of [ldoc, mdoc]) { if (!d) continue; for (const s of d.getElementsByTagName('p:sp')) { const p2 = s.getElementsByTagName('p:ph')[0]; if (!p2) continue; if ((idx && p2.getAttribute('idx') === idx) || (p2.getAttribute('type') || 'body') === type) { const x = s.getElementsByTagName('a:xfrm')[0]; if (x) return x; } } }
          return null;
        };
        const box = (node, fallbackSp) => {
          let x = node && node.getElementsByTagName('a:off')[0] ? node : null;
          if (!x && fallbackSp) x = phXfrm(fallbackSp); if (!x) return null;
          const off = x.getElementsByTagName('a:off')[0], ext = x.getElementsByTagName('a:ext')[0];
          return [+off.getAttribute('x') * k, +off.getAttribute('y') * k, +ext.getAttribute('cx') * k, +ext.getAttribute('cy') * k];
        };
        // صور القالب الرئيسي والتخطيط (شعارات وخلفيات)
        const drawPics = async (doc, rels, base) => {
          if (!doc) return;
          const tree = doc.getElementsByTagName('p:spTree')[0]; if (!tree) return;
          await drawTree(tree, rels, base, false);
        };
        const drawTree = async (tree, rels, base, withText) => {
          for (const n of tree.children) {
            const tag = n.tagName;
            if (tag === 'p:pic') {
              const bl = n.getElementsByTagName('a:blip')[0]; const rid = bl && (bl.getAttribute('r:embed'));
              const b = box(n.getElementsByTagName('a:xfrm')[0]); if (!rid || !b || !rels[rid]) continue;
              const f = zip.file(resolve(base, rels[rid])); if (!f) continue;
              const ext = rels[rid].split('.').pop().toLowerCase(); if (!['png', 'jpg', 'jpeg', 'gif', 'bmp', 'svg'].includes(ext)) continue;
              const blob = new Blob([await f.async('uint8array')], { type: ext === 'svg' ? 'image/svg+xml' : 'image/' + (ext === 'jpg' ? 'jpeg' : ext) });
              try { const im = await UI.loadImg(URL.createObjectURL(blob)); c.drawImage(im, b[0], b[1], b[2], b[3]); } catch { }
            } else if (tag === 'p:sp' && withText) {
              const sppr = n.getElementsByTagName('p:spPr')[0];
              const b = box(sppr && sppr.getElementsByTagName('a:xfrm')[0], n); if (!b) continue;
              const fill = sppr && [...sppr.children].find(x => x.tagName === 'a:solidFill');
              if (fill) { c.fillStyle = colorOf(fill) || 'transparent'; c.fillRect(...b); }
              const ln = sppr && sppr.getElementsByTagName('a:ln')[0]; if (ln && ln.getElementsByTagName('a:solidFill')[0]) { c.strokeStyle = colorOf(ln) || '#000'; c.lineWidth = 2; c.strokeRect(...b); }
              const tx = n.getElementsByTagName('p:txBody')[0]; if (!tx) continue;
              const isTitle = !!n.querySelector && [...n.getElementsByTagName('p:ph')].some(p => /title/i.test(p.getAttribute('type') || ''));
              let y = b[1] + 8;
              for (const p of tx.getElementsByTagName('a:p')) {
                const runs = [...p.getElementsByTagName('a:r'), ...p.getElementsByTagName('a:fld')];
                const text = runs.map(r => (r.getElementsByTagName('a:t')[0] || {}).textContent || '').join('');
                const rp = p.getElementsByTagName('a:rPr')[0] || p.getElementsByTagName('a:endParaRPr')[0];
                const szv = rp && rp.getAttribute('sz'); const pt = szv ? +szv / 100 : isTitle ? 40 : 22;
                const px = pt * 12700 * k, bold = rp && rp.getAttribute('b') === '1';
                const col = colorOf(rp) || themeColor('dk1') || '#000';
                const algn = (p.getElementsByTagName('a:pPr')[0] || { getAttribute: () => null }).getAttribute('algn');
                const rtl = /[؀-ۿ]/.test(text) || (p.getElementsByTagName('a:pPr')[0] || { getAttribute: () => null }).getAttribute('rtl') === '1';
                const bullet = !isTitle && p.getElementsByTagName('a:buNone').length === 0 && text && n.getElementsByTagName('p:ph').length && !/title|ctrTitle/.test(n.getElementsByTagName('p:ph')[0].getAttribute('type') || '');
                c.font = `${bold ? 'bold ' : ''}${px}px "Segoe UI",Tahoma,sans-serif`; c.fillStyle = col; c.textBaseline = 'top'; c.direction = rtl ? 'rtl' : 'ltr';
                const lines = wrap(c, (bullet ? '• ' : '') + text, b[2] - 16);
                for (const l of lines) {
                  let tx0 = rtl ? b[0] + b[2] - 8 : b[0] + 8; c.textAlign = rtl ? 'right' : 'left';
                  if (algn === 'ctr') { tx0 = b[0] + b[2] / 2; c.textAlign = 'center'; } else if (algn === 'r') { tx0 = b[0] + b[2] - 8; c.textAlign = 'right'; }
                  c.fillText(l, tx0, y); y += px * 1.25;
                }
                if (!text) y += px * 0.6;
              }
            } else if (tag === 'p:grpSp') await drawTree(n, rels, base, withText);
          }
        };
        await drawPics(mdoc, masterPath ? relMap(await relsOf(masterPath)) : {}, masterPath);
        await drawPics(ldoc, lrels, layoutPath);
        await drawTree(sdoc.getElementsByTagName('p:spTree')[0], srels, path, true);
        blobs.push(await UI.canvasBlob(cv, 'image/jpeg', 0.9)); pr.set(si + 1, slides.length, `شريحة ${si + 1} من ${slides.length}`);
      }
      await B.addPages(blobs); pr.close();
      B.docName = file.name.replace(/\.pptx$/i, ''); B.docKind = 'pptx';
      UI.modal({ title: 'تم استيراد العرض التقديمي', body: `<p>تم فتح ${slides.length} شريحة ويمكنك الكتابة عليها الآن.</p><div class="notice">العرض التقديمي يُعرض بصورة مبسطة (النصوص والصور). للحصول على نسخة مطابقة 100% للتصميم الأصلي: افتح الملف في PowerPoint ثم «حفظ باسم» بصيغة PDF واستورد ملف الـ PDF.</div>`, buttons: [{ label: 'حسنًا' }] });
    } catch (e) { console.error(e); pr && pr.close(); UI.toast('تعذر قراءة ملف PowerPoint — جرّب حفظه بصيغة PDF'); }
  }
  function wrap(c, text, maxW) {
    const words = text.split(/\s+/), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur); return lines.length ? lines : [''];
  }

  /* ===================== التصدير والمشاركة ===================== */
  async function buildPDF(B) {
    const pages = B.exportPages(); if (!pages.length) throw new Error('empty');
    const pdf = await PDFLib.PDFDocument.create();
    for (const r of pages) {
      const sc = Math.min(2.5, 1600 / (r[2] - r[0]));
      const cv = B.renderRegion(r, sc); const jpg = await (await UI.canvasBlob(cv, 'image/jpeg', 0.9)).arrayBuffer();
      const img = await pdf.embedJpg(jpg); const pw = 595.28, ph = pw * cv.height / cv.width;
      const pg = pdf.addPage([pw, ph]); pg.drawImage(img, { x: 0, y: 0, width: pw, height: ph });
    }
    pdf.setTitle(B.docName || 'سبورة سطور النجاح'); pdf.setCreator('سطور النجاح');
    return new Blob([await pdf.save()], { type: 'application/pdf' });
  }
  async function pngOf(B, whole) {
    let r;
    if (whole) { const b = B.contentBounds(); if (!b) throw new Error('empty'); r = [b[0] - 30, b[1] - 30, b[2] + 30, b[3] + 30]; }
    else { const [a, b] = B.toWorld(0, 0), [c, d] = B.toWorld(B.W, B.H); r = [a, b, c, d]; }
    const sc = Math.min(3, Math.max(1, 2400 / (r[2] - r[0])), 16000 / (r[3] - r[1]));
    return UI.canvasBlob(B.renderRegion(r, sc));
  }
  function exportDialog(shareMode) {
    const B = App.active, base = (B.docName || 'سبورة') + '_' + UI.stamp();
    const run = async (kind, act) => {
      try {
        UI.toast('جارٍ التجهيز...');
        let blob, name;
        if (kind === 'pdf') { blob = await buildPDF(B); name = base + '.pdf'; }
        else if (kind === 'view') { blob = await pngOf(B, false); name = base + '.png'; }
        else if (kind === 'all') { blob = await pngOf(B, true); name = base + '.png'; }
        else { blob = new Blob([JSON.stringify(await App.packBoard(B))], { type: 'application/json' }); name = base + '.sotoor'; }
        act === 'share' ? UI.share(blob, name) : UI.download(blob, name);
      } catch (e) { console.error(e); UI.toast(e.message === 'empty' ? 'السبورة فارغة' : 'تعذر التصدير'); }
    };
    const row = (ic, t, s, kind) => el('div', { class: 'menu-item', style: { flexDirection: 'row', justifyContent: 'space-between', textAlign: 'right' } },
      el('div', { style: { display: 'flex', gap: '10px', alignItems: 'center' } }, el('div', { class: 'ic', html: IC.svg(ic) }), el('div', {}, el('b', {}, t), el('br'), el('small', {}, s))),
      el('div', { style: { display: 'flex', gap: '6px' } }, el('button', { class: 'btn sec', onclick: () => run(kind, 'dl') }, 'تنزيل'), el('button', { class: 'btn', onclick: () => run(kind, 'share') }, 'مشاركة')));
    UI.modal({ title: shareMode ? 'مشاركة عبر وسائل التواصل' : 'تصدير الملف', body: el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
      row('page', 'ملف PDF', 'كل الصفحات مع الكتابة عليها (مناسب للواتساب والتليجرام)', 'pdf'),
      row('image', 'صورة للجزء الظاهر', 'PNG بجودة عالية', 'view'),
      row('image', 'صورة لكامل السبورة', 'PNG لكل المحتوى', 'all'),
      row('save', 'ملف سبورة قابل للتعديل', 'صيغة .sotoor لفتحه لاحقًا على جهاز آخر', 'board'),
      el('div', { class: 'notice' }, 'زر «مشاركة» يفتح قائمة المشاركة في الجهاز (واتساب، تليجرام، البريد...). إن لم تكن مدعومة يتم تنزيل الملف لإرساله يدويًا.')) });
  }
  return { pdfToBlobs, _bulk: async fs => { await loadAnimals(); return bulk(fs); }, animalsTool, recordDialog, screenshotMenu, saveShot, gallery, importFile, exportDialog, buildPDF, isRecording: () => !!rec };
})();
