/* أدوات المعلم: قوانين المساحة، الخرائط، المؤقت، الاختيار العشوائي، راسم الدوال، الأدوات الهندسية، الستارة والكشاف */
const Tools = (() => {
  const { el } = UI;
  const K = '#1e293b', BL = '#2563eb', FL = '#dbeafe';
  const svg = (body, w = 260, h = 200) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Tahoma" fill="none" stroke="${K}" stroke-width="2.5" stroke-linejoin="round">${body}</svg>`;
  const t = (x, y, s, c = BL, sz = 16) => `<text x="${x}" y="${y}" fill="${c}" stroke="none" font-size="${sz}" font-weight="bold" text-anchor="middle">${s}</text>`;
  const dash = 'stroke-dasharray="6 5"';
  const rm = (x, y, dx, dy) => `<path d="M${x + dx} ${y}v${dy}h${-dx}" stroke-width="1.5"/>`;
  /* ===== قوانين المساحة والحجوم ===== */
  const AREA = [
    { n: 'المربع', fig: svg(`<rect x="70" y="40" width="120" height="120" fill="${FL}"/>${t(130, 180, 'ل')}${t(205, 105, 'ل')}`),
      p: [['l', 'طول الضلع ل']], laws: [['المساحة', 'ل × ل = ل²', v => v.l ** 2], ['المحيط', '4 × ل', v => 4 * v.l], ['القطر', 'ل √2', v => v.l * Math.SQRT2]] },
    { n: 'المستطيل', fig: svg(`<rect x="40" y="50" width="180" height="100" fill="${FL}"/>${t(130, 172, 'ل (الطول)')}${t(236, 105, 'ض')}`),
      p: [['l', 'الطول ل'], ['w', 'العرض ض']], laws: [['المساحة', 'الطول × العرض = ل × ض', v => v.l * v.w], ['المحيط', '2 × (ل + ض)', v => 2 * (v.l + v.w)], ['القطر', '√(ل² + ض²)', v => Math.hypot(v.l, v.w)]] },
    { n: 'المثلث', fig: svg(`<path d="M90 30L230 170H30z" fill="${FL}"/><path d="M90 30v140" ${dash}/>${rm(90, 170, 12, -12)}${t(130, 192, 'ق (القاعدة)')}${t(103, 110, 'ع')}`),
      p: [['b', 'القاعدة ق'], ['h', 'الارتفاع ع']], laws: [['المساحة', '½ × القاعدة × الارتفاع = ½ ق × ع', v => v.b * v.h / 2], ['المحيط', 'مجموع أطوال الأضلاع الثلاثة', null]] },
    { n: 'المثلث القائم', fig: svg(`<path d="M50 30v140h170z" fill="${FL}"/>${rm(50, 170, 14, -14)}${t(135, 192, 'أ')}${t(34, 105, 'ب')}${t(150, 92, 'جـ (الوتر)')}`),
      p: [['a', 'الضلع أ'], ['b', 'الضلع ب']], laws: [['المساحة', '½ × أ × ب', v => v.a * v.b / 2], ['الوتر (فيثاغورس)', 'جـ² = أ² + ب²', v => Math.hypot(v.a, v.b)], ['المحيط', 'أ + ب + جـ', v => v.a + v.b + Math.hypot(v.a, v.b)]] },
    { n: 'المثلث المتطابق الأضلاع', fig: svg(`<path d="M130 25L220 175H40z" fill="${FL}"/><path d="M130 25v150" ${dash}/>${t(130, 194, 'ل')}${t(190, 95, 'ل')}${t(70, 95, 'ل')}`),
      p: [['l', 'طول الضلع ل']], laws: [['المساحة', '(√3 ÷ 4) × ل²', v => Math.sqrt(3) / 4 * v.l ** 2], ['الارتفاع', '(√3 ÷ 2) × ل', v => Math.sqrt(3) / 2 * v.l], ['المحيط', '3 × ل', v => 3 * v.l]] },
    { n: 'متوازي الأضلاع', fig: svg(`<path d="M80 40h150l-50 120H30z" fill="${FL}"/><path d="M80 40v120" ${dash}/>${rm(80, 160, 12, -12)}${t(105, 182, 'ق')}${t(93, 105, 'ع')}`),
      p: [['b', 'القاعدة ق'], ['h', 'الارتفاع ع']], laws: [['المساحة', 'القاعدة × الارتفاع = ق × ع', v => v.b * v.h], ['المحيط', '2 × (مجموع ضلعين متجاورين)', null]] },
    { n: 'المعين', fig: svg(`<path d="M130 20L220 100 130 180 40 100z" fill="${FL}"/><path d="M130 20v160M40 100h180" ${dash}/>${t(150, 70, 'ق١')}${t(180, 92, 'ق٢')}`),
      p: [['d1', 'القطر الأول ق١'], ['d2', 'القطر الثاني ق٢']], laws: [['المساحة', '½ × ق١ × ق٢', v => v.d1 * v.d2 / 2], ['طول الضلع', '√((ق١÷2)² + (ق٢÷2)²)', v => Math.hypot(v.d1 / 2, v.d2 / 2)], ['المحيط', '4 × طول الضلع', v => 4 * Math.hypot(v.d1 / 2, v.d2 / 2)]] },
    { n: 'شبه المنحرف', fig: svg(`<path d="M80 40h100l50 120H30z" fill="${FL}"/><path d="M80 40v120" ${dash}/>${rm(80, 160, 12, -12)}${t(130, 32, 'ق١')}${t(130, 182, 'ق٢')}${t(93, 105, 'ع')}`),
      p: [['a', 'القاعدة الأولى ق١'], ['b', 'القاعدة الثانية ق٢'], ['h', 'الارتفاع ع']], laws: [['المساحة', '½ × (ق١ + ق٢) × ع', v => (v.a + v.b) / 2 * v.h], ['القاعدة المتوسطة', '½ × (ق١ + ق٢)', v => (v.a + v.b) / 2]] },
    { n: 'الدائرة', fig: svg(`<circle cx="130" cy="100" r="80" fill="${FL}"/><circle cx="130" cy="100" r="3" fill="${K}"/><path d="M130 100h80"/>${t(170, 92, 'نق')}${t(122, 118, 'م', K, 14)}`),
      p: [['r', 'نصف القطر نق']], laws: [['المساحة', 'π × نق²', v => Math.PI * v.r ** 2], ['المحيط', '2 × π × نق = π × القطر', v => 2 * Math.PI * v.r], ['القطر', '2 × نق', v => 2 * v.r]] },
    { n: 'نصف الدائرة', fig: svg(`<path d="M40 150a90 90 0 01180 0z" fill="${FL}"/><path d="M130 150l64-64"/>${t(175, 130, 'نق')}`),
      p: [['r', 'نصف القطر نق']], laws: [['المساحة', '½ × π × نق²', v => Math.PI * v.r ** 2 / 2], ['المحيط', 'π × نق + 2 نق', v => Math.PI * v.r + 2 * v.r]] },
    { n: 'القطاع الدائري', fig: svg(`<path d="M130 160L50 60a110 110 0 01160 0z" fill="${FL}"/>${t(80, 120, 'نق')}${t(130, 135, 'هـ°')}<path d="M110 135a25 25 0 0140 0" stroke-width="1.5"/>`),
      p: [['r', 'نصف القطر نق'], ['a', 'الزاوية المركزية هـ (بالدرجات)']], laws: [['المساحة', '(هـ ÷ 360) × π × نق²', v => v.a / 360 * Math.PI * v.r ** 2], ['طول القوس', '(هـ ÷ 360) × 2π نق', v => v.a / 360 * 2 * Math.PI * v.r]] },
    { n: 'الحلقة الدائرية', fig: svg(`<circle cx="130" cy="100" r="85" fill="${FL}"/><circle cx="130" cy="100" r="45" fill="#fff"/><path d="M130 100h85M130 100l-32-32"/>${t(185, 92, 'نق١')}${t(103, 96, 'نق٢', BL, 13)}`),
      p: [['R', 'نصف القطر الأكبر نق١'], ['r', 'نصف القطر الأصغر نق٢']], laws: [['المساحة', 'π × (نق١² − نق٢²)', v => Math.PI * (v.R ** 2 - v.r ** 2)]] },
    { n: 'الطائرة الورقية', fig: svg(`<path d="M130 20L200 70 130 180 60 70z" fill="${FL}"/><path d="M130 20v160M60 70h140" ${dash}/>${t(146, 130, 'ق١')}${t(175, 62, 'ق٢')}`),
      p: [['d1', 'القطر الأول ق١'], ['d2', 'القطر الثاني ق٢']], laws: [['المساحة', '½ × ق١ × ق٢', v => v.d1 * v.d2 / 2]] },
    { n: 'السداسي المنتظم', fig: svg(`<path d="M210 100l-40 69H90l-40-69 40-69h80z" fill="${FL}"/><path d="M130 100V169" ${dash}/>${t(130, 188, 'ل')}${t(143, 140, 'ع', BL, 13)}`),
      p: [['l', 'طول الضلع ل']], laws: [['المساحة', '(3√3 ÷ 2) × ل²', v => 3 * Math.sqrt(3) / 2 * v.l ** 2], ['المحيط', '6 × ل', v => 6 * v.l]] },
    { n: 'المضلع المنتظم', fig: svg(`<path d="M130 25l71 52-27 83h-88l-27-83z" fill="${FL}"/><path d="M130 105v55" ${dash}/>${t(144, 140, 'ع')}${t(130, 180, 'ل')}`),
      p: [['n', 'عدد الأضلاع ن'], ['l', 'طول الضلع ل']], laws: [['المساحة', '½ × المحيط × العامد (ع)', v => v.n * v.l ** 2 / (4 * Math.tan(Math.PI / v.n))], ['المحيط', 'ن × ل', v => v.n * v.l], ['مجموع الزوايا الداخلية', '(ن − 2) × 180°', v => (v.n - 2) * 180]] },
    // مجسمات
    { n: 'المكعب', d3: 1, fig: svg(`<path d="M50 70h100v100H50z" fill="${FL}"/><path d="M50 70l40-40h100l-40 40M150 170l40-40V30" /><path d="M90 30v100h100M90 130l-40 40" ${dash}/>${t(100, 190, 'ل')}`),
      p: [['l', 'طول الحرف ل']], laws: [['الحجم', 'ل³', v => v.l ** 3], ['المساحة الجانبية', '4 ل²', v => 4 * v.l ** 2], ['المساحة الكلية', '6 ل²', v => 6 * v.l ** 2]] },
    { n: 'متوازي المستطيلات', d3: 1, fig: svg(`<path d="M30 80h150v90H30z" fill="${FL}"/><path d="M30 80l45-45h150l-45 45M180 170l45-45V35"/><path d="M75 35v90h150M75 125l-45 45" ${dash}/>${t(105, 190, 'ل')}${t(220, 160, 'ض')}${t(15, 128, 'ع')}`),
      p: [['l', 'الطول ل'], ['w', 'العرض ض'], ['h', 'الارتفاع ع']], laws: [['الحجم', 'ل × ض × ع', v => v.l * v.w * v.h], ['المساحة الجانبية', '2(ل + ض) × ع', v => 2 * (v.l + v.w) * v.h], ['المساحة الكلية', '2(ل ض + ل ع + ض ع)', v => 2 * (v.l * v.w + v.l * v.h + v.w * v.h)]] },
    { n: 'الأسطوانة', d3: 1, fig: svg(`<path d="M60 40v120a70 18 0 00140 0V40" fill="${FL}"/><ellipse cx="130" cy="40" rx="70" ry="18" fill="${FL}"/><path d="M60 160a70 18 0 01140 0" ${dash}/><path d="M130 40h70"/>${t(165, 34, 'نق')}${t(215, 105, 'ع')}`),
      p: [['r', 'نصف القطر نق'], ['h', 'الارتفاع ع']], laws: [['الحجم', 'π نق² ع', v => Math.PI * v.r ** 2 * v.h], ['المساحة الجانبية', '2π نق ع', v => 2 * Math.PI * v.r * v.h], ['المساحة الكلية', '2π نق ع + 2π نق²', v => 2 * Math.PI * v.r * (v.h + v.r)]] },
    { n: 'المخروط', d3: 1, fig: svg(`<path d="M130 20L60 160a70 18 0 00140 0z" fill="${FL}"/><path d="M60 160a70 18 0 01140 0" ${dash}/><path d="M130 20v140h70" ${dash}/>${t(165, 152, 'نق')}${t(118, 100, 'ع')}${t(182, 90, 'ل')}`),
      p: [['r', 'نصف القطر نق'], ['h', 'الارتفاع ع']], laws: [['الحجم', '⅓ π نق² ع', v => Math.PI * v.r ** 2 * v.h / 3], ['الراسم (ل)', '√(نق² + ع²)', v => Math.hypot(v.r, v.h)], ['المساحة الجانبية', 'π نق ل', v => Math.PI * v.r * Math.hypot(v.r, v.h)], ['المساحة الكلية', 'π نق ل + π نق²', v => Math.PI * v.r * (Math.hypot(v.r, v.h) + v.r)]] },
    { n: 'الكرة', d3: 1, fig: svg(`<circle cx="130" cy="100" r="80" fill="${FL}"/><path d="M50 100a80 22 0 00160 0"/><path d="M50 100a80 22 0 01160 0" ${dash}/><path d="M130 100h80"/>${t(170, 92, 'نق')}`),
      p: [['r', 'نصف القطر نق']], laws: [['الحجم', '(4 ÷ 3) π نق³', v => 4 / 3 * Math.PI * v.r ** 3], ['المساحة السطحية', '4 π نق²', v => 4 * Math.PI * v.r ** 2]] },
    { n: 'نصف الكرة', d3: 1, fig: svg(`<path d="M50 140a80 80 0 01160 0" fill="${FL}"/><path d="M50 140a80 22 0 00160 0" fill="${FL}"/><path d="M50 140a80 22 0 01160 0" ${dash}/><path d="M130 140h80"/>${t(170, 132, 'نق')}`),
      p: [['r', 'نصف القطر نق']], laws: [['الحجم', '(2 ÷ 3) π نق³', v => 2 / 3 * Math.PI * v.r ** 3], ['المساحة المنحنية', '2 π نق²', v => 2 * Math.PI * v.r ** 2], ['المساحة الكلية', '3 π نق²', v => 3 * Math.PI * v.r ** 2]] },
    { n: 'الهرم الرباعي', d3: 1, fig: svg(`<path d="M30 170h140l50-40L125 20z" fill="${FL}"/><path d="M30 170h140l50-40M125 20L30 170M125 20l45 150M125 20l95 110"/><path d="M220 130H80L30 170M125 20l-45 110M125 20v130" ${dash}/>${t(100, 190, 'ل')}${t(112, 110, 'ع')}`),
      p: [['l', 'طول ضلع القاعدة ل'], ['h', 'الارتفاع ع']], laws: [['الحجم', '⅓ × مساحة القاعدة × ع = ⅓ ل² ع', v => v.l ** 2 * v.h / 3], ['الارتفاع الجانبي', '√(ع² + (ل÷2)²)', v => Math.hypot(v.h, v.l / 2)], ['المساحة الجانبية', '½ × محيط القاعدة × الارتفاع الجانبي', v => 2 * v.l * Math.hypot(v.h, v.l / 2)], ['المساحة الكلية', 'الجانبية + ل²', v => 2 * v.l * Math.hypot(v.h, v.l / 2) + v.l ** 2]] },
    { n: 'المنشور الثلاثي', d3: 1, fig: svg(`<path d="M30 170h130l-65-110z" fill="${FL}"/><path d="M95 60l60-40 65 110-60 40M155 20"/><path d="M30 170l60-40h130M90 130l65-110" ${dash}/>${t(95, 190, 'ق')}${t(210, 160, 'ع')}`),
      p: [['b', 'قاعدة المثلث ق'], ['a', 'ارتفاع المثلث'], ['h', 'طول المنشور ع']], laws: [['الحجم', 'مساحة القاعدة × ع = ½ ق × ارتفاع المثلث × ع', v => v.b * v.a / 2 * v.h], ['المساحة الكلية', 'محيط القاعدة × ع + 2 × مساحة القاعدة', null]] }
  ];
  const fmt = x => arNum(Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : +x.toFixed(3));
  function areaLaws() {
    const box = el('div'); const tabs = el('div', { class: 'tabs' }); const cards = el('div', { class: 'cards' }); const det = el('div');
    const show3d = d => {
      tabs.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === +d));
      cards.innerHTML = ''; det.innerHTML = '';
      AREA.filter(a => !!a.d3 === d).forEach(a => {
        const c = el('div', { class: 'card', html: a.fig.replace(/width="260" height="200"/, '') + `<b>${a.n}</b>` });
        c.onclick = () => { cards.querySelectorAll('.card').forEach(x => x.classList.remove('on')); c.classList.add('on'); detail(a); };
        cards.append(c);
      });
    };
    function detail(a) {
      det.innerHTML = '';
      const vals = {}; const ins = a.p.map(([k, n]) => { const i = el('input', { type: 'number', min: 0, step: 'any', placeholder: n, style: { width: '120px' } }); i.oninput = calc; return el('div', { class: 'field' }, el('label', {}, n), i); });
      const res = el('div');
      function calc() {
        a.p.forEach(([k], i) => vals[k] = parseFloat(ins[i].querySelector('input').value));
        const ok = a.p.every(([k]) => isFinite(vals[k]));
        res.innerHTML = a.laws.map(([n, f, fn]) => `<div style="margin:6px 0;font-size:15px"><b style="color:${BL}">${n}:</b> ${arNum(f)}${ok && fn ? ` = <b style="background:#fff7d1;padding:2px 8px;border-radius:6px">${fmt(fn(vals))}</b>` : ''}</div>`).join('');
      }
      const figBox = el('div', { html: a.fig.replace('<svg ', '<svg class="fig" ') });
      det.append(el('div', { class: 'detail' }, figBox,
        el('div', { style: { flex: '1', minWidth: '240px' } }, el('h3', { style: { margin: '0 0 6px', color: BL } }, a.n), res,
          el('div', { class: 'rowf' }, ...ins),
          el('button', { class: 'btn', onclick: () => insertCard(a, vals) }, 'إدراج الشكل والقانون في السبورة'))));
      calc();
    }
    tabs.append(el('button', { onclick: () => show3d(false) }, 'الأشكال المستوية (المساحة والمحيط)'), el('button', { onclick: () => show3d(true) }, 'المجسمات (الحجم والمساحة السطحية)'));
    box.append(tabs, cards, det); show3d(false);
    UI.win('area', 'قوانين المساحة والحجوم', box, { w: 760, h: 660 });
  }
  function insertCard(a, vals) {
    const ok = a.p.every(([k]) => isFinite(vals[k]));
    const lines = a.laws.map(([n, f, fn]) => `${n}: ${arNum(f)}${ok && fn ? ' = ' + fmt(fn(vals)) : ''}`);
    const W = 560, H = 230 + lines.length * 34;
    const inner = a.fig.replace(/<svg[^>]*>/, '').replace('</svg>', '');
    const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Tahoma"><rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="16" fill="#fff" stroke="${BL}" stroke-width="3"/>
      <rect x="2" y="2" width="${W - 4}" height="44" rx="16" fill="${BL}"/><text x="${W / 2}" y="32" fill="#fff" font-size="22" font-weight="bold" text-anchor="middle">${a.n}</text>
      <g transform="translate(150 40)" fill="none" stroke="${K}" stroke-width="2.5">${inner}</g>
      ${lines.map((l, i) => `<text x="${W - 24}" y="${270 + i * 34}" font-size="19" text-anchor="end" direction="rtl" fill="${K}">${l}</text>`).join('')}</svg>`;
    App.insertSVG(s, 460);
  }

  /* ===== الخرائط ===== */
  const ARAB = [
    ['SAU', 'المملكة العربية السعودية', 'الرياض', 'آسيا'], ['ARE', 'الإمارات العربية المتحدة', 'أبوظبي', 'آسيا'], ['KWT', 'الكويت', 'مدينة الكويت', 'آسيا'],
    ['QAT', 'قطر', 'الدوحة', 'آسيا'], ['BHR', 'البحرين', 'المنامة', 'آسيا'], ['OMN', 'عُمان', 'مسقط', 'آسيا'], ['YEM', 'اليمن', 'صنعاء', 'آسيا'],
    ['IRQ', 'العراق', 'بغداد', 'آسيا'], ['SYR', 'سوريا', 'دمشق', 'آسيا'], ['JOR', 'الأردن', 'عمّان', 'آسيا'], ['LBN', 'لبنان', 'بيروت', 'آسيا'],
    ['PSE', 'فلسطين', 'القدس', 'آسيا'], ['EGY', 'مصر', 'القاهرة', 'أفريقيا'], ['SDN', 'السودان', 'الخرطوم', 'أفريقيا'], ['LBY', 'ليبيا', 'طرابلس', 'أفريقيا'],
    ['TUN', 'تونس', 'تونس', 'أفريقيا'], ['DZA', 'الجزائر', 'الجزائر', 'أفريقيا'], ['MAR', 'المغرب', 'الرباط', 'أفريقيا'], ['MRT', 'موريتانيا', 'نواكشوط', 'أفريقيا'],
    ['SOM', 'الصومال', 'مقديشو', 'أفريقيا'], ['DJI', 'جيبوتي', 'جيبوتي', 'أفريقيا'], ['COM', 'جزر القمر', 'موروني', 'أفريقيا']
  ];
  const KSA = [['الرياض', 'الرياض'], ['مكة المكرمة', 'مكة المكرمة'], ['المدينة المنورة', 'المدينة المنورة'], ['القصيم', 'بريدة'], ['المنطقة الشرقية', 'الدمام'],
    ['عسير', 'أبها'], ['تبوك', 'تبوك'], ['حائل', 'حائل'], ['الحدود الشمالية', 'عرعر'], ['جازان', 'جازان'], ['نجران', 'نجران'], ['الباحة', 'الباحة'], ['الجوف', 'سكاكا']];
  function maps() {
    const box = el('div'); const tabs = el('div', { class: 'tabs' }); const content = el('div');
    const pages = { 'الخريطة التفاعلية': mapPage, 'الدول العربية': arabPage, 'مناطق المملكة': ksaPage, 'خرائط مصورة': imgPage };
    const show = n => { tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.textContent === n)); content.innerHTML = ''; pages[n](content); };
    Object.keys(pages).forEach(n => tabs.append(el('button', { onclick: () => show(n) }, n)));
    box.append(tabs, content);
    UI.win('maps', 'خرائط الدول', box, { w: 900, h: 660 }); show('الخريطة التفاعلية');
  }
  function arabPage(c) {
    const t = el('table', { class: 'lawt' }); t.innerHTML = '<tr><th>#</th><th>الدولة</th><th>العاصمة</th><th>القارة</th></tr>' + ARAB.map((a, i) => `<tr><td>${i + 1}</td><td>${a[1]}</td><td>${a[2]}</td><td>${a[3]}</td></tr>`).join('');
    c.append(el('p', {}, 'جامعة الدول العربية: 22 دولة.'), t, el('button', { class: 'btn', style: { marginTop: '10px' }, onclick: () => App.insertHTMLCard('الدول العربية وعواصمها', t.outerHTML) }, 'إدراج الجدول في السبورة'));
  }
  function ksaPage(c) {
    const t = el('table', { class: 'lawt' }); t.innerHTML = '<tr><th>#</th><th>المنطقة الإدارية</th><th>المقر (العاصمة الإدارية)</th></tr>' + KSA.map((a, i) => `<tr><td>${i + 1}</td><td>${a[0]}</td><td>${a[1]}</td></tr>`).join('');
    c.append(el('p', {}, 'المناطق الإدارية في المملكة العربية السعودية: 13 منطقة.'), t, el('button', { class: 'btn', style: { marginTop: '10px' }, onclick: () => App.insertHTMLCard('مناطق المملكة العربية السعودية', t.outerHTML) }, 'إدراج الجدول في السبورة'));
  }
  async function imgPage(c) {
    c.append(el('div', { class: 'notice' }, 'أضف صور خرائط (JPG/PNG/SVG) من جهازك مرة واحدة، وستبقى محفوظة داخل التطبيق للعمل بدون إنترنت.'));
    const grid = el('div', { class: 'shot-grid' });
    const load = async () => {
      grid.innerHTML = ''; const all = (await DB.all('maps')).filter(x => x.value.kind === 'image');
      if (!all.length) grid.append(el('div', { class: 'empty' }, 'لا توجد خرائط مصورة بعد'));
      all.forEach(({ key, value }) => {
        const url = URL.createObjectURL(value.blob);
        grid.append(el('div', { class: 'lib-card' }, el('img', { src: url, onclick: () => App.active.addImage(value.blob) }), el('div', { class: 'meta' }, el('b', {}, value.name)),
          el('div', { class: 'acts' }, el('button', { onclick: () => App.active.addImage(value.blob) }, 'إدراج'), el('button', { onclick: async () => { await DB.del('maps', key); load(); } }, 'حذف'))));
      });
    };
    c.append(el('button', { class: 'btn', style: { marginBottom: '10px' }, onclick: async () => { const fs = await UI.pickFile('image/*', true); for (const f of fs) await DB.put('maps', 'img-' + DB.uid(), { kind: 'image', name: f.name.replace(/\.[^.]+$/, ''), blob: f }); load(); } }, 'إضافة صور خرائط'), grid);
    load();
  }
  async function mapPage(c) {
    const rec = await DB.get('maps', 'geo-world');
    const info = el('div', { class: 'notice', html: `لعرض خريطة العالم التفاعلية (الضغط على أي دولة يظهر اسمها بالعربية، مع عزلها وتكبيرها وإدراجها في السبورة) يلزم ملف حدود الدول بصيغة <b>GeoJSON</b> مرة واحدة فقط، ثم يُحفظ داخل التطبيق ويعمل بدون إنترنت.<br>
      الملف المقترح (مجاني): <b class="ltr">ne_50m_admin_0_countries.geojson</b> من مشروع Natural Earth، وهو يحتوي على أسماء الدول بالعربية. يوجد في: <span class="ltr">github.com/nvkelso/natural-earth-vector</span> داخل مجلد <span class="ltr">geojson</span>.<br>ويمكن بالطريقة نفسها تحميل ملف المناطق الإدارية (admin_1) لعرض مناطق المملكة.` });
    const btns = el('div', { class: 'rowf' },
      el('button', { class: 'btn', onclick: async () => { const [f] = await UI.pickFile('.geojson,.json,application/geo+json,application/json'); if (!f) return; try { const g = JSON.parse(await f.text()); if (!g.features) throw 0; await DB.put('maps', 'geo-world', { kind: 'geo', name: f.name, geo: g }); UI.toast('تم حفظ الخريطة في التطبيق'); c.innerHTML = ''; mapPage(c); } catch { UI.toast('الملف ليس GeoJSON صالحًا'); } } }, rec ? 'استبدال ملف الخريطة' : 'تحميل ملف الخريطة (GeoJSON)'));
    c.append(info, btns);
    if (!rec) return;
    info.remove();
    const g = rec.geo;
    const nameOf = f => { const p = f.properties || {}; return p.NAME_AR || p.name_ar || p.NAME_ARA || p.ADMIN || p.NAME || p.name || '؟'; };
    const iso = f => { const p = f.properties || {}; return p.ADM0_A3 || p.ISO_A3 || p.iso_a3 || ''; };
    const search = el('input', { placeholder: 'ابحث عن دولة...', style: { minWidth: '220px' } });
    const list = el('datalist', { id: 'countryList' }); g.features.forEach(f => list.append(el('option', { value: nameOf(f) })));
    search.setAttribute('list', 'countryList');
    const wrap = el('div', { class: 'mapwrap' }); const cv = el('canvas'); const tip = el('div', { class: 'maptip hidden' }); wrap.append(cv, tip);
    const sel = el('div', { style: { margin: '8px 0', fontSize: '15px' } });
    const fillMode = el('select', {}, el('option', { value: 'color' }, 'ملونة'), el('option', { value: 'blank' }, 'صامتة (حدود فقط)'));
    btns.append(search, list, fillMode,
      el('button', { class: 'btn y', onclick: () => insertMap(false) }, 'إدراج الخريطة المعروضة'),
      el('button', { class: 'btn sec', onclick: () => { selected = null; fit(null); } }, 'العالم كاملًا'));
    c.append(wrap, sel, list);
    // تحويل الإحداثيات
    let view = { x: 0, y: 0, s: 1 }, selected = null;
    const proj = ([lon, lat]) => [lon, -lat];
    const bboxOf = feats => { let b = [1e9, 1e9, -1e9, -1e9]; feats.forEach(f => eachRing(f, r => r.forEach(p => { const [x, y] = proj(p); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }))); return b; };
    function eachRing(f, fn) { const gm = f.geometry; if (!gm) return; const polys = gm.type === 'Polygon' ? [gm.coordinates] : gm.type === 'MultiPolygon' ? gm.coordinates : []; polys.forEach(p => p.forEach(fn)); }
    const W = () => wrap.clientWidth || 800, H = () => Math.round(W() * 0.52);
    function fit(f) {
      const b = bboxOf(f ? [f] : g.features), w = W(), h = H(), pad = f ? 0.15 : 0.02;
      const s = Math.min(w / ((b[2] - b[0]) * (1 + pad * 2)), h / ((b[3] - b[1]) * (1 + pad * 2)));
      view = { s, x: (b[0] + b[2]) / 2 - w / 2 / s, y: (b[1] + b[3]) / 2 - h / 2 / s }; draw();
    }
    const palette = ['#fde68a', '#bbf7d0', '#bfdbfe', '#fecaca', '#ddd6fe', '#fed7aa', '#a7f3d0', '#fbcfe8'];
    function drawTo(ctx, w, h, v, dpr, onlySel) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = fillMode.value === 'blank' ? '#fff' : '#cfe8ff'; ctx.fillRect(0, 0, w, h);
      ctx.lineJoin = 'round';
      g.features.forEach((f, i) => {
        if (onlySel && f !== selected) return;
        ctx.beginPath();
        eachRing(f, r => r.forEach((p, j) => { const [x, y] = proj(p); const X = (x - v.x) * v.s, Y = (y - v.y) * v.s; j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }));
        ctx.fillStyle = f === selected ? '#f59e0b' : fillMode.value === 'blank' ? '#fff' : palette[i % palette.length];
        ctx.fill('evenodd'); ctx.strokeStyle = '#334155'; ctx.lineWidth = f === selected ? 2 : 0.6; ctx.stroke();
      });
      if (selected) {
        const b = bboxOf([selected]), cx = ((b[0] + b[2]) / 2 - v.x) * v.s, cy = ((b[1] + b[3]) / 2 - v.y) * v.s;
        ctx.font = 'bold 18px Tahoma'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.fillStyle = '#1e293b'; ctx.direction = 'rtl';
        ctx.strokeText(nameOf(selected), cx, cy); ctx.fillText(nameOf(selected), cx, cy);
      }
    }
    function draw() { const w = W(), h = H(), d = devicePixelRatio || 1; cv.width = w * d; cv.height = h * d; cv.style.height = h + 'px'; drawTo(cv.getContext('2d'), w, h, view, d); }
    function pick(px, py) {
      const x = px / view.s + view.x, y = py / view.s + view.y; const c2 = document.createElement('canvas').getContext('2d');
      for (let i = g.features.length - 1; i >= 0; i--) {
        const f = g.features[i]; const p = new Path2D(); let any = false;
        eachRing(f, r => r.forEach((q, j) => { const [a, b] = proj(q); j ? p.lineTo(a, b) : p.moveTo(a, b); any = true; }));
        if (any && c2.isPointInPath(p, x, y, 'evenodd')) return f;
      }
      return null;
    }
    function choose(f) {
      selected = f; if (!f) { sel.innerHTML = ''; draw(); return; }
      const a = ARAB.find(r => r[0] === iso(f));
      sel.innerHTML = `<b style="color:#2563eb;font-size:18px">${nameOf(f)}</b>${a ? ` — العاصمة: <b>${a[2]}</b> — ${a[3]}` : ''} `;
      sel.append(el('button', { class: 'btn sec', style: { padding: '5px 10px', marginInlineStart: '8px' }, onclick: () => fit(f) }, 'تكبير الدولة'),
        el('button', { class: 'btn', style: { padding: '5px 10px', marginInlineStart: '6px' }, onclick: () => insertMap(true) }, 'إدراج الدولة وحدها'));
      draw();
    }
    // سحب وتكبير
    let dragSt = null;
    cv.addEventListener('pointerdown', e => { dragSt = { x: e.clientX, y: e.clientY, v: { ...view }, moved: false }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => {
      if (dragSt) { const dx = e.clientX - dragSt.x, dy = e.clientY - dragSt.y; if (Math.abs(dx) + Math.abs(dy) > 4) dragSt.moved = true; view.x = dragSt.v.x - dx / view.s; view.y = dragSt.v.y - dy / view.s; draw(); return; }
      const r = cv.getBoundingClientRect(), f = pick(e.clientX - r.left, e.clientY - r.top);
      if (f) { tip.classList.remove('hidden'); tip.textContent = nameOf(f); tip.style.left = (e.clientX - r.left + 12) + 'px'; tip.style.top = (e.clientY - r.top + 12) + 'px'; } else tip.classList.add('hidden');
    });
    cv.addEventListener('pointerup', e => { if (dragSt && !dragSt.moved) { const r = cv.getBoundingClientRect(); choose(pick(e.clientX - r.left, e.clientY - r.top)); } dragSt = null; });
    cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, wx = px / view.s + view.x, wy = py / view.s + view.y; view.s *= Math.exp(-e.deltaY * 0.002); view.x = wx - px / view.s; view.y = wy - py / view.s; draw(); }, { passive: false });
    search.addEventListener('change', () => { const f = g.features.find(f => nameOf(f) === search.value); if (f) { choose(f); fit(f); } });
    fillMode.onchange = draw;
    async function insertMap(onlySel) {
      if (onlySel && !selected) return;
      const w = 1600, h = 832, k = w / W(); const cvs = document.createElement('canvas'); cvs.width = w; cvs.height = h;
      let v = { ...view, s: view.s * k };
      if (onlySel) { const b = bboxOf([selected]), s = Math.min(w / ((b[2] - b[0]) * 1.2), h / ((b[3] - b[1]) * 1.2)); v = { s, x: (b[0] + b[2]) / 2 - w / 2 / s, y: (b[1] + b[3]) / 2 - h / 2 / s }; }
      drawTo(cvs.getContext('2d'), w, h, v, 1, onlySel);
      App.active.addImage(await UI.canvasBlob(cvs), { w: 800 });
    }
    new ResizeObserver(() => draw()).observe(wrap);
    fit(null);
  }

  /* ===== المؤقت وساعة الإيقاف ===== */
  function timer() {
    const disp = el('div', { class: 'timer-big' }, '05:00');
    let total = 300, left = 300, run = false, mode = 'down', last = 0, tmr = null;
    const show = () => { const s = Math.max(0, Math.round(left)); disp.textContent = arNum(`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`); disp.classList.toggle('done', mode === 'down' && left <= 0); };
    const beep = () => { try { const ac = new (window.AudioContext || window.webkitAudioContext)(); [0, 0.35, 0.7].forEach(d => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(0.3, ac.currentTime + d); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d + 0.3); o.start(ac.currentTime + d); o.stop(ac.currentTime + d + 0.3); }); } catch { } };
    const tick = () => { const now = performance.now(), dt = (now - last) / 1000; last = now; left += mode === 'down' ? -dt : dt; if (mode === 'down' && left <= 0) { left = 0; stop(); beep(); } show(); };
    const start = () => { if (run) return; run = true; last = performance.now(); tmr = setInterval(tick, 200); sb.textContent = 'إيقاف مؤقت'; };
    const stop = () => { run = false; clearInterval(tmr); sb.textContent = 'تشغيل'; };
    const sb = el('button', { class: 'btn', onclick: () => run ? stop() : start() }, 'تشغيل');
    const set = s => { stop(); mode = 'down'; total = left = s; show(); };
    const mins = el('input', { type: 'number', value: 5, min: 0, style: { width: '70px' } }), secs = el('input', { type: 'number', value: 0, min: 0, max: 59, style: { width: '70px' } });
    const box = el('div', {}, disp,
      el('div', { class: 'chips', style: { justifyContent: 'center', margin: '8px 0' } }, ...[1, 2, 3, 5, 10, 15, 20, 30].map(m => el('span', { class: 'chip', onclick: () => set(m * 60) }, m + ' د'))),
      el('div', { class: 'rowf', style: { justifyContent: 'center' } }, mins, el('span', {}, 'دقيقة'), secs, el('span', {}, 'ثانية'), el('button', { class: 'btn sec', onclick: () => set((+mins.value || 0) * 60 + (+secs.value || 0)) }, 'ضبط')),
      el('div', { class: 'rowf', style: { justifyContent: 'center' } }, sb, el('button', { class: 'btn sec', onclick: () => { stop(); left = mode === 'down' ? total : 0; show(); } }, 'إعادة'),
        el('button', { class: 'btn y', onclick: () => { stop(); mode = 'up'; left = 0; show(); start(); } }, 'ساعة إيقاف')));
    UI.win('timer', 'المؤقت', box, { w: 420, h: 360, onClose: () => stop() }); show();
  }

  /* ===== الاختيار العشوائي ===== */
  function picker() {
    const ta = el('textarea', { rows: 7, placeholder: 'اكتب أسماء الطلاب، كل اسم في سطر', style: { width: '100%' } });
    ta.value = localStorage.getItem('sotoor-names') || '';
    ta.oninput = () => localStorage.setItem('sotoor-names', ta.value);
    const out = el('div', { class: 'picked' }, '—'); const rm = el('input', { type: 'checkbox' });
    const grpN = el('input', { type: 'number', value: 4, min: 2, style: { width: '70px' } }); const grpOut = el('div');
    const names = () => ta.value.split('\n').map(s => s.trim()).filter(Boolean);
    const pick = () => {
      const n = names(); if (!n.length) return UI.toast('أضف الأسماء أولًا'); let i = 0;
      const sp = setInterval(() => { out.textContent = n[Math.floor(Math.random() * n.length)]; if (++i > 18) { clearInterval(sp); const w = n[Math.floor(Math.random() * n.length)]; out.textContent = '🎉 ' + w; if (rm.checked) { ta.value = n.filter(x => x !== w).join('\n'); ta.oninput(); } } }, 70);
    };
    const groups = () => { const n = names().sort(() => Math.random() - 0.5), k = Math.max(2, +grpN.value || 2), gs = Array.from({ length: k }, () => []); n.forEach((x, i) => gs[i % k].push(x)); grpOut.innerHTML = gs.map((g, i) => `<div style="margin:5px 0"><b style="color:#2563eb">المجموعة ${i + 1}:</b> ${g.join('، ')}</div>`).join(''); };
    const numOut = el('div', { class: 'picked', style: { fontSize: '34px' } }, '🎲'); const nMin = el('input', { type: 'number', value: 1, style: { width: '70px' } }), nMax = el('input', { type: 'number', value: 30, style: { width: '70px' } });
    const box = el('div', {}, ta, el('div', { class: 'rowf' }, el('button', { class: 'btn', onclick: pick }, 'اختر طالبًا عشوائيًا'), el('label', {}, rm, ' احذف الاسم بعد اختياره')), out,
      el('div', { class: 'rowf' }, el('span', {}, 'عدد المجموعات'), grpN, el('button', { class: 'btn sec', onclick: groups }, 'قسّم إلى مجموعات')), grpOut,
      el('div', { class: 'rowf' }, el('span', {}, 'رقم عشوائي من'), nMin, el('span', {}, 'إلى'), nMax, el('button', { class: 'btn sec', onclick: () => { const a = +nMin.value, b = +nMax.value; numOut.textContent = arNum(Math.floor(a + Math.random() * (b - a + 1))); } }, 'اسحب رقمًا'),
        el('button', { class: 'btn sec', onclick: () => { numOut.textContent = '⚀⚁⚂⚃⚄⚅'[Math.floor(Math.random() * 6)] + ' ' + '⚀⚁⚂⚃⚄⚅'[Math.floor(Math.random() * 6)]; } }, 'ارمِ نردين')), numOut);
    UI.win('picker', 'الاختيار العشوائي والمجموعات', box, { w: 480, h: 640 });
  }

  /* ===== المستوى الإحداثي وراسم الدوال (ومنها الدوال المثلثية) ===== */
  const niceTick = (range, target = 12) => { const raw = range / target, p = Math.pow(10, Math.floor(Math.log10(raw))); for (const m of [1, 2, 5, 10]) if (m * p >= raw) return m * p; return 10 * p; };
  const evNum = str => { const v = Calc.evalString(String(str).replace(/π/g, 'pi'), 0); if (!isFinite(v)) throw 0; return v; };
  function grapher(mode) {
    const trig = mode === 'trig';
    const colors = ['#2563eb', '#dc2626', '#16a34a', '#9333ea'];
    const defs = trig ? ['sin(x)', 'cos(x)', '', ''] : ['x^2-4', '2x+1', '', ''];
    const fns = colors.map((c, i) => el('input', { dir: 'ltr', placeholder: 'اكتب الدالة هنا', value: defs[i], style: { borderColor: c, flex: '1', borderWidth: '2px', fontSize: '18px', padding: '4px 8px' } }));
    const unit = el('select', {}, el('option', { value: 'rad' }, 'الزاوية بالراديان (π)'), el('option', { value: 'deg' }, 'الزاوية بالدرجات (°)'));
    const xmin = el('input', { value: trig ? '-2π' : '-6', dir: 'ltr', style: { width: '76px' } }), xmax = el('input', { value: trig ? '2π' : '6', dir: 'ltr', style: { width: '76px' } });
    const ymin = el('input', { value: trig ? '-2' : '-6', dir: 'ltr', style: { width: '64px' } }), ymax = el('input', { value: trig ? '2' : '6', dir: 'ltr', style: { width: '64px' } });
    const piAxis = el('input', { type: 'checkbox', checked: trig || null });
    const cv = el('canvas', { style: { width: '100%', border: '1px solid #e2e8f0', borderRadius: '10px', background: '#fff', touchAction: 'none' } });
    const err = el('div', { style: { color: '#dc2626', fontSize: '13px', minHeight: '18px' } });
    const info = el('div', { style: { fontSize: '13.5px', color: '#334155', minHeight: '18px' } });
    let active = 0; fns.forEach((f, i) => f.addEventListener('focus', () => active = i));
    const presetsTrig = ['sin(x)', 'cos(x)', 'tan(x)', '2sin(x)', 'sin(2x)', 'sin(x)+1', '-cos(x)', 'sin(x-π/2)', '3cos(x/2)', 'sin(x)^2'];
    const presetsAlg = ['x', 'x^2', 'x^3', '2x+1', '-x+3', 'x^2-4x+3', 'sqrt(x)', '1/x', 'abs(x)', '2^x', 'log(x)', '(x-1)^2-2'];
    const chips = list => el('div', { class: 'chips', style: { margin: '6px 0' } }, ...list.map(t => el('span', { class: 'chip', dir: 'ltr', onclick: () => { fns[active].value = t; draw(); } }, t)));
    const deg = () => unit.value === 'deg';
    const getRange = () => { let a = evNum(xmin.value), b = evNum(xmax.value), ya = evNum(ymin.value), yb = evNum(ymax.value); if (!(b > a) || !(yb > ya)) throw 0; return { a, b, ya, yb }; };
    const xFmt = () => deg() ? 'deg' : piAxis.checked ? 'pi' : null;
    const xTickFor = (a, b) => deg() ? niceTick(b - a, 10) < 45 ? 30 : niceTick(b - a, 10) < 90 ? 45 : 90 * Math.max(1, Math.round(niceTick(b - a, 10) / 90)) : piAxis.checked ? ((b - a) / (Math.PI / 2) > 24 ? Math.PI : (b - a) / (Math.PI / 2) < 6 ? Math.PI / 4 : Math.PI / 2) : niceTick(b - a);
    const sample = (expr, a, b, n = 700) => {
      const old = Calc.state.deg; Calc.state.deg = deg(); const pts = [];
      try { for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; let y; try { y = Calc.evalString(expr.replace(/π/g, 'pi'), x); } catch { y = NaN; } pts.push([x, y]); } } finally { Calc.state.deg = old; }
      return pts;
    };
    function trigInfo(f) {
      const m = f.replace(/\s/g, '').match(/^(-?[\d.]*)\*?(sin|cos|tan)\((-?[\d.]*)\*?x(?:([+-][\d.π/]+))?\)([+-][\d.]+)?$/);
      if (!m) return '';
      const A = m[1] === '' ? 1 : m[1] === '-' ? -1 : +m[1], B = m[3] === '' ? 1 : m[3] === '-' ? -1 : +m[3], D = m[5] ? +m[5] : 0;
      const per = (m[2] === 'tan' ? (deg() ? 180 : Math.PI) : (deg() ? 360 : 2 * Math.PI)) / Math.abs(B);
      const perTxt = deg() ? arNum(per) + '°' : Shapes.axisLabel(1, per, 'pi').replace(/^1π$/, 'π');
      return `الدالة ${m[2]}: ${m[2] !== 'tan' ? `السعة = ${arNum(Math.abs(A))} ، ` : ''}الدورة = <span class="ltr">${perTxt}</span>${D ? ` ، الإزاحة الرأسية = ${arNum(D)}` : ''}${m[2] !== 'tan' ? ` ، المدى = <span class="ltr">[${arNum(D - Math.abs(A))} , ${arNum(D + Math.abs(A))}]</span>` : ''}`;
    };
    function draw() {
      const W = cv.clientWidth || 480, H = Math.round(W * 0.66), d = devicePixelRatio || 1; cv.width = W * d; cv.height = H * d; cv.style.height = H + 'px';
      const c = cv.getContext('2d'); c.scale(d, d); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
      let r; try { r = getRange(); err.textContent = ''; } catch { err.textContent = 'تحقق من حدود المحورين'; return; }
      const { a, b, ya, yb } = r, X = x => (x - a) / (b - a) * W, Y = y => H - (y - ya) / (yb - ya) * H;
      const tx = xTickFor(a, b), ty = niceTick(yb - ya, 10), fmt = xFmt();
      c.strokeStyle = '#e2e8f0'; c.lineWidth = 1; c.beginPath();
      for (let i = Math.ceil(a / tx); i * tx <= b; i++) { c.moveTo(X(i * tx), 0); c.lineTo(X(i * tx), H); }
      for (let j = Math.ceil(ya / ty); j * ty <= yb; j++) { c.moveTo(0, Y(j * ty)); c.lineTo(W, Y(j * ty)); }
      c.stroke();
      const x0 = Math.min(W, Math.max(0, X(0))), y0 = Math.min(H, Math.max(0, Y(0)));
      c.strokeStyle = '#334155'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, y0); c.lineTo(W, y0); c.moveTo(x0, 0); c.lineTo(x0, H); c.stroke();
      c.fillStyle = '#475569'; c.font = '11px Tahoma'; c.textAlign = 'center'; c.direction = 'ltr';
      const sk = Math.max(1, Math.ceil(36 / (W * tx / (b - a))));
      for (let i = Math.ceil(a / tx); i * tx <= b; i++) if (i && i % sk === 0) c.fillText(Shapes.axisLabel(i, tx, fmt), X(i * tx), y0 + 13);
      c.textAlign = 'right'; for (let j = Math.ceil(ya / ty); j * ty <= yb; j++) if (j) c.fillText(Shapes.axisLabel(j, ty), x0 - 4, Y(j * ty) + 4);
      let msgs = [], infos = [];
      fns.forEach((f, i) => {
        if (!f.value.trim()) return; const pts = sample(f.value, a, b);
        if (pts.every(p => !isFinite(p[1]))) { msgs.push('تعذر فهم: ' + f.value); return; }
        c.strokeStyle = colors[i]; c.lineWidth = 2.6; c.beginPath(); let pen = false, prev = null;
        pts.forEach(([x, y]) => { if (!isFinite(y) || (prev != null && Math.abs(y - prev) > (yb - ya) * 1.5)) { pen = false; prev = isFinite(y) ? y : null; return; } const py = Y(y); pen ? c.lineTo(X(x), py) : c.moveTo(X(x), py); pen = true; prev = y; });
        c.stroke();
        const ti = trigInfo(f.value); if (ti) infos.push(`<span style="color:${colors[i]}">●</span> ${ti}`);
      });
      err.textContent = msgs.join(' — '); info.innerHTML = infos.join('<br>');
    }
    [...fns, xmin, xmax, ymin, ymax].forEach(e => e.oninput = draw);
    unit.onchange = () => {
      const conv = deg() ? v => Math.round(v * 180 / Math.PI) : v => v * Math.PI / 180;
      try { const r = getRange(); xmin.value = deg() ? conv(r.a) : Shapes.axisLabel(1, conv(r.a), 'pi').replace('−', '-'); xmax.value = deg() ? conv(r.b) : Shapes.axisLabel(1, conv(r.b), 'pi').replace('−', '-'); } catch { }
      piAxis.checked = !deg(); draw();
    };
    piAxis.onchange = draw;
    // سحب المعاينة لتحريك النطاق
    let dg = null;
    cv.addEventListener('pointerdown', e => { try { dg = { x: e.clientX, y: e.clientY, r: getRange() }; cv.setPointerCapture(e.pointerId); } catch { } });
    cv.addEventListener('pointermove', e => {
      if (!dg) return; const W = cv.clientWidth, H = cv.clientHeight, { a, b, ya, yb } = dg.r;
      const dx = (e.clientX - dg.x) / W * (b - a), dy = (e.clientY - dg.y) / H * (yb - ya), f = v => +v.toFixed(3);
      xmin.value = f(a - dx); xmax.value = f(b - dx); ymin.value = f(ya + dy); ymax.value = f(yb + dy); draw();
    });
    cv.addEventListener('pointerup', () => dg = null);
    const insert = () => {
      let r; try { r = getRange(); } catch { return UI.toast('تحقق من حدود المحورين'); }
      const B = App.active, [cx, cy] = B.viewCenter(), { a, b, ya, yb } = r;
      const tx = xTickFor(a, b), ty = niceTick(yb - ya, 10), ux = 60 / tx, uy = 45 / ty; // بكسل لكل وحدة
      const W = (b - a) * ux, H = (yb - ya) * uy, left = cx - W / 2, top = cy - H / 2;
      const X = x => left + (x - a) * ux, Y = y => top + (yb - y) * uy;
      const ink = B.inkDefault, objs = [];
      objs.push({ id: DB.uid(), type: 'shape', kind: 'axes', x1: left, y1: top, x2: left + W, y2: top + H, color: ink, width: 2, units: (b - a) / tx, unitsY: (yb - ya) / ty, fx: -a / (b - a), fy: yb / (yb - ya), xTick: tx, yTick: ty, xFmt: xFmt() });
      fns.forEach((f, i) => {
        if (!f.value.trim()) return; let seg = [], prev = null;
        const flush = () => { if (seg.length > 1) objs.push({ id: DB.uid(), type: 'stroke', pen: 'pen', color: colors[i], width: 3, nop: 1, pts: seg }); seg = []; };
        sample(f.value, a, b, 900).forEach(([x, y]) => { if (!isFinite(y) || y < ya - 0.02 * (yb - ya) || y > yb + 0.02 * (yb - ya) || (prev != null && Math.abs(y - prev) > (yb - ya))) { flush(); prev = isFinite(y) ? y : null; return; } seg.push([X(x), Y(y), 0.5]); prev = y; });
        flush();
        objs.push({ id: DB.uid(), type: 'text', x: left + W + 12, y: top + i * 34, text: 'y = ' + f.value, size: 24, color: colors[i], bold: true });
      });
      B.objects.push(...objs); B.snapshot(); B.render(); UI.toast('تم التمثيل على السبورة — يمكن تحريكه وتكبيره بأداة التحديد');
    };
    const box = el('div', {},
      el('div', { class: 'notice' }, 'اكتب الدالة بدلالة x فتُمثَّل فورًا، مثل: ', el('span', { class: 'ltr' }, 'sin(x) ، 2cos(2x) ، tan(x) ، x^2-3x+2 ، sqrt(x) ، 1/x'), '. يمكن كتابة π في الحدود مثل -2π. اسحب الرسم لتحريك النطاق.'),
      ...fns.map((f, i) => el('div', { class: 'rowf', style: { margin: '4px 0' } }, el('b', { style: { color: colors[i], direction: 'ltr' } }, `y${i + 1} =`), f)),
      err, cv, info,
      el('button', { class: 'btn', style: { margin: '8px 0' }, onclick: insert }, 'تمثيل على السبورة (قابل للتعديل والمسح)'),
      el('div', { class: 'sub-title' }, 'دوال مثلثية جاهزة (تُكتب في الخانة المحددة)'), chips(presetsTrig),
      el('div', { class: 'sub-title' }, 'دوال أخرى'), chips(presetsAlg),
      el('div', { class: 'rowf' }, unit, el('label', {}, piAxis, ' تدريج المحور x بمضاعفات π')),
      el('div', { class: 'rowf' }, el('span', {}, 'x من'), xmin, el('span', {}, 'إلى'), xmax, el('span', {}, 'y من'), ymin, el('span', {}, 'إلى'), ymax,
        el('button', { class: 'btn sec', style: { padding: '6px 10px' }, onclick: () => { if (deg()) { xmin.value = -360; xmax.value = 360; } else { xmin.value = '-2π'; xmax.value = '2π'; } ymin.value = -2; ymax.value = 2; draw(); } }, 'نطاق مثلثي'),
        el('button', { class: 'btn sec', style: { padding: '6px 10px' }, onclick: () => { unit.value = 'rad'; piAxis.checked = false; xmin.value = -10; xmax.value = 10; ymin.value = -10; ymax.value = 10; draw(); } }, '−10 إلى 10')),
      el('div'));
    UI.win(trig ? 'trig' : 'graph', trig ? 'المستوى الإحداثي والدوال المثلثية' : 'المستوى الإحداثي وراسم الدوال', box, { w: 600, h: 760, onResize: draw });
    setTimeout(draw, 60);
  }

  /* ===== أدوات الأعداد: خط الأعداد، لوحة المئة، الأعداد الأولية، المربعة ===== */
  const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const PRIMES = Array.from({ length: 100 }, (_, i) => i + 1).filter(isPrime);
  const SQUARES = []; for (let n = 1; n * n <= 300; n++) SQUARES.push([n, n * n]);
  function numberLine() {
    const B = App.active, [cx, cy] = B.viewCenter(), w = Math.min(1100, B.W / B.view.z * 0.9);
    const o = { id: DB.uid(), type: 'shape', kind: 'numline', x1: cx - w / 2, y1: cy - 30, x2: cx + w / 2, y2: cy + 30, color: B.inkDefault, width: 3, n: 10 };
    B.objects.push(o); B.sel = new Set([o]); B.snapshot(); B.render(); App.setTool('select'); App.updateSelBar();
    UI.toast(arNum('تم إدراج خط الأعداد من −10 إلى 10'));
  }
  function hundredSVG(mark, title, legend) {
    const S = 64, P = 14, W = S * 10 + P * 2, TH = title ? 54 : 0, LH = legend ? 40 : 0, H = S * 10 + P * 2 + TH + LH;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Tahoma"><rect width="${W}" height="${H}" rx="14" fill="#fff"/>`;
    if (title) s += `<rect width="${W}" height="${TH}" rx="14" fill="#2563eb"/><text x="${W / 2}" y="36" font-size="26" font-weight="bold" fill="#fff" text-anchor="middle">${title}</text>`;
    for (let n = 1; n <= 100; n++) {
      const r = Math.floor((n - 1) / 10), c = (n - 1) % 10, x = W - P - (c + 1) * S, y = TH + P + r * S, m = mark(n);
      s += `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${m || '#fff'}" stroke="#94a3b8"/><text x="${x + S / 2}" y="${y + S / 2 + 9}" font-size="25" ${m ? 'font-weight="bold"' : ''} fill="#1e293b" text-anchor="middle">${arNum(n)}</text>`;
    }
    if (legend) s += `<text x="${W / 2}" y="${H - 14}" font-size="19" fill="#334155" text-anchor="middle" direction="rtl">${legend}</text>`;
    return s + '</svg>';
  }
  const PG_HUNDRED = arNum('لوحة المئة (1 - 100)'), PG_SQ = arNum('الأعداد المربعة حتى 300');
  function numberBoards(tab) {
    const box = el('div'), tabs = el('div', { class: 'tabs' }), content = el('div');
    const pages = {
      [PG_HUNDRED]: c => {
        const marked = new Set(); let mult = el('input', { type: 'number', min: 2, max: 50, placeholder: 'ن', style: { width: '70px' } });
        const grid = el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(10,1fr)', gap: '3px', maxWidth: '560px', margin: '8px auto' } });
        const cells = [];
        for (let n = 1; n <= 100; n++) { const d = el('div', { style: { border: '1px solid #cbd5e1', borderRadius: '6px', textAlign: 'center', padding: '9px 0', fontSize: '17px', cursor: 'pointer', background: '#fff' } }, arNum(n)); d.onclick = () => { marked.has(n) ? marked.delete(n) : marked.add(n); paint(); }; cells.push(d); grid.append(d); }
        let color = '#fde68a';
        const paint = () => cells.forEach((d, i) => { d.style.background = marked.has(i + 1) ? color : '#fff'; d.style.fontWeight = marked.has(i + 1) ? 'bold' : 'normal'; });
        const sel = fn => { marked.clear(); for (let n = 1; n <= 100; n++) if (fn(n)) marked.add(n); paint(); };
        c.append(el('div', { class: 'notice' }, 'اضغط على أي عدد لتلوينه، أو اختر نمطًا جاهزًا، ثم أدرج اللوحة في السبورة.'),
          el('div', { class: 'chips' },
            el('span', { class: 'chip', onclick: () => sel(n => n % 2 === 0) }, 'الزوجية'), el('span', { class: 'chip', onclick: () => sel(n => n % 2) }, 'الفردية'),
            el('span', { class: 'chip', onclick: () => sel(isPrime) }, 'الأولية'), el('span', { class: 'chip', onclick: () => sel(n => Number.isInteger(Math.sqrt(n))) }, 'المربعة'),
            el('span', { class: 'chip', onclick: () => sel(n => n > 1 && !isPrime(n)) }, 'غير الأولية'), el('span', { class: 'chip', onclick: () => sel(() => false) }, 'مسح التلوين')),
          el('div', { class: 'rowf' }, el('span', {}, 'مضاعفات العدد'), mult, el('button', { class: 'btn sec', style: { padding: '6px 12px' }, onclick: () => { const k = +mult.value; if (k > 0) sel(n => n % k === 0); } }, 'لوّن'),
            el('span', {}, 'لون التظليل'), el('input', { type: 'color', value: color, oninput: e => { color = e.target.value; paint(); } })),
          grid, el('button', { class: 'btn', onclick: () => App.insertSVG(hundredSVG(n => marked.has(n) ? color : null, arNum('لوحة الأعداد من 1 إلى 100')), 520) }, 'إدراج اللوحة في السبورة'));
      },
      'الأعداد الأولية': c => {
        c.append(el('div', { class: 'notice' }, arNum(`الأعداد الأولية من 1 إلى 100 عددها ${PRIMES.length} عددًا. العدد الأولي له قاسمان فقط: 1 ونفسه (العدد 1 ليس أوليًا).`)),
          el('div', { class: 'picked', style: { fontSize: '22px', lineHeight: '1.8' } }, arNum(PRIMES.join(' ، '))),
          el('div', { html: hundredSVG(n => isPrime(n) ? '#bbf7d0' : null).replace('<svg ', '<svg style="width:100%;max-width:520px;height:auto;display:block;margin:auto" ') }),
          el('div', { class: 'rowf' },
            el('button', { class: 'btn', onclick: () => App.insertSVG(hundredSVG(n => isPrime(n) ? '#bbf7d0' : null, arNum('الأعداد الأولية من 1 إلى 100'), 'الخلايا الملونة أعداد أولية'), 520) }, 'إدراج لوحة الأعداد الأولية'),
            el('button', { class: 'btn y', onclick: () => listCard(arNum('الأعداد الأولية من 1 إلى 100'), PRIMES.map(String), '#bbf7d0') }, 'إدراج قائمة الأعداد فقط')));
      },
      [PG_SQ]: c => {
        const t = el('table', { class: 'lawt' }); t.innerHTML = '<tr><th>العدد ن</th><th>مربعه ن²</th><th>العدد ن</th><th>مربعه ن²</th></tr>';
        const half = Math.ceil(SQUARES.length / 2);
        for (let i = 0; i < half; i++) { const a = SQUARES[i], b = SQUARES[i + half]; t.innerHTML += `<tr><td>${arNum(a[0])}</td><td><b>${arNum(a[1])}</b></td><td>${b ? arNum(b[0]) : ''}</td><td><b>${b ? arNum(b[1]) : ''}</b></td></tr>`; }
        c.append(el('div', { class: 'notice' }, arNum(`الأعداد المربعة الكاملة حتى 300 عددها ${SQUARES.length}: من 1² = 1 إلى 17² = 289.`)), t,
          el('div', { class: 'rowf', style: { marginTop: '10px' } },
            el('button', { class: 'btn', onclick: () => squaresCard() }, 'إدراج جدول المربعات'),
            el('button', { class: 'btn y', onclick: () => listCard(arNum('الأعداد المربعة حتى 300'), SQUARES.map(q => String(q[1])), '#bfdbfe') }, 'إدراج قائمة الأعداد فقط')));
      },
      'خط الأعداد': c => {
        c.append(el('div', { class: 'notice' }, 'خط أعداد من −10 إلى 10 يُدرج كشكل يمكن تحريكه وتكبيره والكتابة فوقه. ولخط بمدى آخر: أداة «أشكال» ← «خط الأعداد» وغيّر المدى.'),
          el('div', { html: (() => { const W = 640, H = 90, cxx = W / 2, st = (W - 40) / 21; let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%" font-family="Tahoma"><line x1="10" y1="40" x2="${W - 10}" y2="40" stroke="#1e293b" stroke-width="2.5"/>`; for (let i = -10; i <= 10; i++) { const x = cxx + i * st; s += `<line x1="${x}" y1="32" x2="${x}" y2="48" stroke="#1e293b" stroke-width="2"/><text x="${x}" y="70" font-size="13" text-anchor="middle">${arNum(String(i).replace('-', '−'))}</text>`; } return s + '</svg>'; })() }),
          el('button', { class: 'btn', onclick: numberLine }, 'إدراج خط الأعداد (−10 إلى 10)'));
      }
    };
    const show = n => { tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.textContent === n)); content.innerHTML = ''; pages[n](content); };
    Object.keys(pages).forEach(n => tabs.append(el('button', { onclick: () => show(n) }, n)));
    box.append(tabs, content);
    UI.win('numbers', 'لوحات الأعداد', box, { w: 640, h: 720 });
    show(tab || Object.keys(pages)[0]);
  }
  function listCard(title, items, color) {
    const per = 10, S = 64, W = per * S + 40, rows = Math.ceil(items.length / per), H = 70 + rows * S + 20;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Tahoma"><rect width="${W}" height="${H}" rx="14" fill="#fff" stroke="#2563eb" stroke-width="3"/><rect width="${W}" height="54" rx="14" fill="#2563eb"/><text x="${W / 2}" y="36" font-size="25" font-weight="bold" fill="#fff" text-anchor="middle">${title}</text>`;
    items.forEach((t, i) => { const r = Math.floor(i / per), c = i % per, x = W - 20 - (c + 1) * S, y = 68 + r * S; s += `<rect x="${x + 3}" y="${y + 3}" width="${S - 6}" height="${S - 6}" rx="10" fill="${color}"/><text x="${x + S / 2}" y="${y + S / 2 + 9}" font-size="24" font-weight="bold" fill="#1e293b" text-anchor="middle">${arNum(t)}</text>`; });
    App.insertSVG(s + '</svg>', 520);
  }
  function squaresCard() {
    const S = 56, W = 9 * 2 * 0 + 560, rows = SQUARES.length, half = Math.ceil(rows / 2), H = 70 + (half + 1) * 46 + 16;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Tahoma"><rect width="${W}" height="${H}" rx="14" fill="#fff" stroke="#2563eb" stroke-width="3"/><rect width="${W}" height="54" rx="14" fill="#2563eb"/><text x="${W / 2}" y="36" font-size="24" font-weight="bold" fill="#fff" text-anchor="middle">${arNum('الأعداد المربعة حتى 300')}</text>`;
    const cols = [W - 70, W - 200, 200, 70];
    ['ن', 'ن²', 'ن', 'ن²'].forEach((t, i) => s += `<text x="${cols[i]}" y="96" font-size="22" font-weight="bold" fill="#2563eb" text-anchor="middle">${t}</text>`);
    for (let i = 0; i < half; i++) {
      const y = 140 + i * 46; s += `<line x1="20" y1="${y - 32}" x2="${W - 20}" y2="${y - 32}" stroke="#e2e8f0"/>`;
      [SQUARES[i], SQUARES[i + half]].forEach((q, j) => { if (!q) return; s += `<text x="${cols[j * 2]}" y="${y}" font-size="22" fill="#1e293b" text-anchor="middle">${arNum(q[0])}</text><text x="${cols[j * 2 + 1]}" y="${y}" font-size="22" font-weight="bold" fill="#1e293b" text-anchor="middle">${arNum(q[1])}</text>`; });
    }
    s += `<line x1="${W / 2}" y1="70" x2="${W / 2}" y2="${H - 16}" stroke="#94a3b8"/>`;
    App.insertSVG(s + '</svg>', 420);
  }


  /* ===== عواصم دول العالم ===== */
  const CONT = { as: 'آسيا', af: 'أفريقيا', eu: 'أوروبا', na: 'أمريكا الشمالية', sa: 'أمريكا الجنوبية', oc: 'أوقيانوسيا' };
  const ARAB_SET = new Set('السعودية الإمارات الكويت قطر البحرين عُمان اليمن العراق سوريا الأردن لبنان فلسطين مصر السودان ليبيا تونس الجزائر المغرب موريتانيا الصومال جيبوتي جزر_القمر'.split(' ').map(x => x.replace('_', ' ')));
  const CAPS = `as|السعودية|الرياض;as|الإمارات|أبوظبي;as|الكويت|مدينة الكويت;as|قطر|الدوحة;as|البحرين|المنامة;as|عُمان|مسقط;as|اليمن|صنعاء;as|العراق|بغداد;as|سوريا|دمشق;as|الأردن|عمّان;as|لبنان|بيروت;as|فلسطين|القدس;as|تركيا|أنقرة;as|إيران|طهران;as|أفغانستان|كابل;as|باكستان|إسلام آباد;as|الهند|نيودلهي;as|بنغلاديش|دكا;as|سريلانكا|كولومبو;as|نيبال|كاتماندو;as|بوتان|تيمفو;as|جزر المالديف|ماليه;as|الصين|بكين;as|اليابان|طوكيو;as|كوريا الجنوبية|سول;as|كوريا الشمالية|بيونغ يانغ;as|منغوليا|أولان باتور;as|كازاخستان|أستانا;as|أوزبكستان|طشقند;as|تركمانستان|عشق آباد;as|قيرغيزستان|بيشكك;as|طاجيكستان|دوشنبه;as|أذربيجان|باكو;as|أرمينيا|يريفان;as|جورجيا|تبليسي;as|ميانمار|نايبيداو;as|تايلاند|بانكوك;as|لاوس|فيينتيان;as|كمبوديا|بنوم بنه;as|فيتنام|هانوي;as|ماليزيا|كوالالمبور;as|سنغافورة|سنغافورة;as|إندونيسيا|جاكرتا;as|بروناي|بندر سري بكاوان;as|الفلبين|مانيلا;as|تيمور الشرقية|ديلي;as|قبرص|نيقوسيا;` +
    `af|مصر|القاهرة;af|السودان|الخرطوم;af|جنوب السودان|جوبا;af|ليبيا|طرابلس;af|تونس|تونس;af|الجزائر|الجزائر;af|المغرب|الرباط;af|موريتانيا|نواكشوط;af|الصومال|مقديشو;af|جيبوتي|جيبوتي;af|جزر القمر|موروني;af|إثيوبيا|أديس أبابا;af|إريتريا|أسمرة;af|كينيا|نيروبي;af|أوغندا|كمبالا;af|تنزانيا|دودوما;af|رواندا|كيغالي;af|بوروندي|جيتيغا;af|الكونغو الديمقراطية|كينشاسا;af|الكونغو|برازافيل;af|الغابون|ليبرفيل;af|غينيا الاستوائية|مالابو;af|الكاميرون|ياوندي;af|تشاد|نجامينا;af|النيجر|نيامي;af|نيجيريا|أبوجا;af|بنين|بورتو نوفو;af|توغو|لومي;af|غانا|أكرا;af|ساحل العاج|ياموسوكرو;af|بوركينا فاسو|واغادوغو;af|مالي|باماكو;af|السنغال|داكار;af|غامبيا|بانجول;af|غينيا بيساو|بيساو;af|غينيا|كوناكري;af|سيراليون|فريتاون;af|ليبيريا|مونروفيا;af|الرأس الأخضر|برايا;af|أفريقيا الوسطى|بانغي;af|أنغولا|لواندا;af|زامبيا|لوساكا;af|ملاوي|ليلونغوي;af|موزمبيق|مابوتو;af|زيمبابوي|هراري;af|بوتسوانا|غابورون;af|ناميبيا|ويندهوك;af|جنوب أفريقيا|بريتوريا;af|ليسوتو|ماسيرو;af|إسواتيني|مباباني;af|مدغشقر|أنتاناناريفو;af|موريشيوس|بورت لويس;af|سيشل|فيكتوريا;af|ساو تومي وبرينسيب|ساو تومي;` +
    `eu|المملكة المتحدة|لندن;eu|أيرلندا|دبلن;eu|فرنسا|باريس;eu|إسبانيا|مدريد;eu|البرتغال|لشبونة;eu|إيطاليا|روما;eu|ألمانيا|برلين;eu|هولندا|أمستردام;eu|بلجيكا|بروكسل;eu|لوكسمبورغ|لوكسمبورغ;eu|سويسرا|برن;eu|النمسا|فيينا;eu|الدنمارك|كوبنهاغن;eu|النرويج|أوسلو;eu|السويد|ستوكهولم;eu|فنلندا|هلسنكي;eu|آيسلندا|ريكيافيك;eu|بولندا|وارسو;eu|التشيك|براغ;eu|سلوفاكيا|براتيسلافا;eu|المجر|بودابست;eu|رومانيا|بوخارست;eu|بلغاريا|صوفيا;eu|اليونان|أثينا;eu|ألبانيا|تيرانا;eu|صربيا|بلغراد;eu|كرواتيا|زغرب;eu|سلوفينيا|ليوبليانا;eu|البوسنة والهرسك|سراييفو;eu|الجبل الأسود|بودغوريتسا;eu|مقدونيا الشمالية|سكوبيه;eu|كوسوفو|بريشتينا;eu|روسيا|موسكو;eu|أوكرانيا|كييف;eu|بيلاروسيا|مينسك;eu|مولدوفا|كيشيناو;eu|ليتوانيا|فيلنيوس;eu|لاتفيا|ريغا;eu|إستونيا|تالين;eu|مالطا|فاليتا;eu|موناكو|موناكو;eu|أندورا|أندورا لا فيلا;eu|سان مارينو|سان مارينو;eu|ليختنشتاين|فادوتس;eu|الفاتيكان|الفاتيكان;` +
    `na|الولايات المتحدة|واشنطن;na|كندا|أوتاوا;na|المكسيك|مكسيكو سيتي;na|غواتيمالا|غواتيمالا سيتي;na|بليز|بلموبان;na|هندوراس|تيغوسيغالبا;na|السلفادور|سان سلفادور;na|نيكاراغوا|ماناغوا;na|كوستاريكا|سان خوسيه;na|بنما|بنما سيتي;na|كوبا|هافانا;na|جامايكا|كينغستون;na|هايتي|بورت أو برنس;na|جمهورية الدومينيكان|سانتو دومينغو;na|جزر البهاما|ناسو;na|ترينيداد وتوباغو|بورت أوف سبين;na|باربادوس|بريدج تاون;na|دومينيكا|روزو;na|غرينادا|سانت جورجز;na|سانت لوسيا|كاستريس;na|سانت فينسنت والغرينادين|كينغستاون;na|سانت كيتس ونيفيس|باستير;na|أنتيغوا وباربودا|سانت جونز;` +
    `sa|البرازيل|برازيليا;sa|الأرجنتين|بوينس آيرس;sa|تشيلي|سانتياغو;sa|بيرو|ليما;sa|كولومبيا|بوغوتا;sa|فنزويلا|كاراكاس;sa|الإكوادور|كيتو;sa|بوليفيا|سوكري (ومقر الحكومة لاباز);sa|باراغواي|أسونسيون;sa|الأوروغواي|مونتيفيديو;sa|غيانا|جورجتاون;sa|سورينام|باراماريبو;` +
    `oc|أستراليا|كانبرا;oc|نيوزيلندا|ولنغتون;oc|بابوا غينيا الجديدة|بورت مورسبي;oc|فيجي|سوفا;oc|جزر سليمان|هونيارا;oc|فانواتو|بورت فيلا;oc|ساموا|أبيا;oc|تونغا|نوكوالوفا;oc|كيريباتي|تاراوا;oc|توفالو|فونافوتي;oc|ناورو|يارين;oc|بالاو|نجيرولمود;oc|جزر مارشال|ماجورو;oc|ميكرونيزيا|باليكير`;
  const CAPITALS = CAPS.split(';').map(r => { const [c, n, k] = r.split('|'); return { c, n, k }; });
  function capitals() {
    const box = el('div'), tabs = el('div', { class: 'tabs' }), q = el('input', { placeholder: 'ابحث عن دولة أو عاصمة...', style: { flex: '1', minWidth: '180px' } });
    const list = el('div'), count = el('span', { style: { color: '#64748b', fontSize: '13px' } });
    let cur = 'all';
    const filt = () => CAPITALS.filter(x => (cur === 'all' || (cur === 'arab' ? ARAB_SET.has(x.n) : x.c === cur)) && (!q.value.trim() || x.n.includes(q.value.trim()) || x.k.includes(q.value.trim())));
    const render = () => {
      const rows = filt(); count.textContent = arNum(`${rows.length} دولة`);
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === cur));
      const t = el('table', { class: 'lawt' }); t.innerHTML = '<tr><th>#</th><th>الدولة</th><th>العاصمة</th><th>القارة</th><th></th></tr>';
      rows.forEach((x, i) => { const tr = el('tr', {}, el('td', {}, arNum(i + 1)), el('td', {}, el('b', {}, x.n)), el('td', {}, x.k), el('td', {}, CONT[x.c]),
        el('td', {}, el('button', { class: 'btn sec', style: { padding: '4px 10px' }, onclick: () => capCard(x) }, 'إدراج'))); t.append(tr); });
      list.innerHTML = ''; list.append(t);
    };
    [['all', 'كل الدول'], ['arab', 'الدول العربية'], ...Object.entries(CONT)].forEach(([k, n]) => tabs.append(el('button', { 'data-k': k, onclick: () => { cur = k; render(); } }, n)));
    q.oninput = render;
    // اختبر نفسك
    const quiz = el('div', { class: 'picked', style: { fontSize: '24px' } }, 'اضغط «سؤال جديد»');
    let qa = null;
    const newQ = () => { const r = filt(); if (!r.length) return; qa = r[Math.floor(Math.random() * r.length)]; quiz.innerHTML = `ما عاصمة <b style="color:#2563eb">${qa.n}</b>؟`; };
    box.append(tabs, el('div', { class: 'rowf' }, q, count,
      el('button', { class: 'btn y', onclick: () => App.insertHTMLCard(arNum(`عواصم ${cur === 'all' ? 'دول العالم' : cur === 'arab' ? 'الدول العربية' : 'دول ' + CONT[cur]}`), (() => { const t = el('table'); t.innerHTML = '<tr><th>الدولة</th><th>العاصمة</th></tr>' + filt().map(x => `<tr><td>${x.n}</td><td>${x.k}</td></tr>`).join(''); return t.outerHTML; })()) }, 'إدراج الجدول في السبورة')),
      el('div', { class: 'section-t' }, 'اختبر طلابك'), quiz,
      el('div', { class: 'rowf', style: { justifyContent: 'center' } }, el('button', { class: 'btn', onclick: newQ }, 'سؤال جديد'),
        el('button', { class: 'btn sec', onclick: () => { if (qa) quiz.innerHTML = `عاصمة <b>${qa.n}</b> هي <b style="color:#16a34a">${qa.k}</b>`; } }, 'إظهار الإجابة'),
        el('button', { class: 'btn sec', onclick: () => qa && App.insertFormula('ما عاصمة ' + qa.n + '؟', '…………') }, 'إدراج السؤال في السبورة')),
      el('div', { class: 'section-t' }, 'قائمة الدول وعواصمها'), list);
    UI.win('capitals', 'عواصم دول العالم', box, { w: 720, h: 700 }); render();
  }
  async function capCard(x) {
    const W = 620, H = 220;
    const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Tahoma"><rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="18" fill="#fff" stroke="#2563eb" stroke-width="4"/>
      <rect x="3" y="3" width="${W - 6}" height="64" rx="18" fill="#2563eb"/><text x="${W / 2}" y="46" font-size="32" font-weight="bold" fill="#fff" text-anchor="middle">${x.n}</text>
      <text x="${W / 2}" y="130" font-size="22" fill="#64748b" text-anchor="middle">العاصمة</text><text x="${W / 2}" y="176" font-size="40" font-weight="bold" fill="#16a34a" text-anchor="middle">${x.k}</text>
      <text x="${W - 22}" y="${H - 16}" font-size="16" fill="#94a3b8" text-anchor="end">${CONT[x.c]}</text></svg>`;
    App.insertSVG(s, 420);
  }

  /* ===== العملات الورقية السعودية (رسوم تعليمية + صور يضيفها المعلم) ===== */
  const NOTES = [[1, '#2f8f83'], [5, '#7b4fa0'], [10, '#8a5a3c'], [50, '#4f7a3a'], [100, '#b23a48'], [200, '#b8742a'], [500, '#2f5fa8']];
  const WORDS = { 1: 'ريال واحد', 5: 'خمسة ريالات', 10: 'عشرة ريالات', 50: 'خمسون ريالًا', 100: 'مائة ريال', 200: 'مائتا ريال', 500: 'خمسمائة ريال' };
  function noteSVG(v, col) {
    const W = 360, H = 170;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Tahoma">
      <defs><linearGradient id="g${v}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".95"/><stop offset="1" stop-color="${col}" stop-opacity=".7"/></linearGradient>
      <pattern id="p${v}" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="5.5" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.2"/></pattern></defs>
      <rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="10" fill="url(#g${v})" stroke="#1e293b" stroke-width="2"/>
      <rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="10" fill="url(#p${v})"/>
      <rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-dasharray="6 4"/>
      <circle cx="96" cy="85" r="46" fill="#fff" fill-opacity=".88"/><text x="96" y="104" font-size="${v >= 100 ? 40 : 50}" font-weight="bold" fill="${col}" text-anchor="middle">${arNum(v)}</text>
      <text x="${W - 30}" y="52" font-size="22" font-weight="bold" fill="#fff" text-anchor="end">ريال سعودي</text>
      <text x="${W - 30}" y="88" font-size="19" fill="#fff" text-anchor="end">${WORDS[v]}</text>
      <text x="${W - 30}" y="140" font-size="44" font-weight="bold" fill="#fff" text-anchor="end">${arNum(v)}</text>
      <text x="40" y="154" font-size="12" fill="#fff" fill-opacity=".85">نموذج تعليمي</text></svg>`;
    return s;
  }
  async function noteBlob(v, col) {
    const ph = await DB.get('media', 'note:' + v);
    if (ph) return ph;
    const img = await UI.svgToImg(noteSVG(v, col)); const cv = document.createElement('canvas'); cv.width = 720; cv.height = 340; cv.getContext('2d').drawImage(img, 0, 0, 720, 340);
    return UI.canvasBlob(cv);
  }
  async function currency() {
    const box = el('div'), grid = el('div', { class: 'stamp-grid', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(170px,1fr))' } });
    const counts = {}; const total = el('div', { class: 'picked', style: { fontSize: '26px' } }, '');
    const upd = () => { const t = NOTES.reduce((a, [v]) => a + v * (counts[v] || 0), 0); total.textContent = arNum(`المجموع = ${t} ريال`); };
    const render = async () => {
      grid.innerHTML = '';
      for (const [v, col] of NOTES) {
        const ph = await DB.get('media', 'note:' + v);
        const src = ph ? URL.createObjectURL(ph) : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(noteSVG(v, col));
        const n = el('input', { type: 'number', min: 0, value: counts[v] || 0, style: { width: '64px' }, oninput: e => { counts[v] = Math.max(0, +e.target.value || 0); upd(); } });
        grid.append(el('div', { class: 'stamp' },
          el('img', { src, style: { height: '84px' }, onclick: async () => App.active.addImage(await noteBlob(v, col), { w: 260 }), title: 'اضغط للإدراج في السبورة' }),
          el('b', {}, WORDS[v]),
          el('div', { class: 'rowf', style: { justifyContent: 'center', margin: '4px 0' } }, el('span', { style: { fontSize: '12px' } }, 'العدد'), n),
          el('div', { style: { display: 'flex', gap: '4px', justifyContent: 'center' } },
            el('button', { class: 'btn sec', style: { padding: '4px 8px', fontSize: '12px' }, onclick: async () => { const [f] = await UI.pickFile('image/*'); if (f) { await DB.put('media', 'note:' + v, f); render(); UI.toast('تم حفظ صورة الورقة داخل التطبيق'); } } }, ph ? 'تغيير الصورة' : 'إضافة صورة حقيقية'),
            ph ? el('button', { class: 'btn sec', style: { padding: '4px 8px', fontSize: '12px' }, onclick: async () => { await DB.del('media', 'note:' + v); render(); } }, 'حذف') : null)));
      }
    };
    const insertSet = async () => {
      const B = App.active, [cx, cy] = B.viewCenter(); let x = cx - 420, y = cy - 120, n = 0;
      for (const [v, col] of NOTES) for (let i = 0; i < (counts[v] || 0); i++) {
        const blob = await noteBlob(v, col); await B.addImage(blob, { w: 200, x: x + (n % 4) * 215, y: y + Math.floor(n / 4) * 110 }); n++;
      }
      if (!n) return UI.toast('حدد عدد الأوراق أولًا');
      upd(); App.insertFormula('المجموع', total.textContent.replace('المجموع = ', ''));
    };
    box.append(el('div', { class: 'notice', html: 'الأوراق المعروضة <b>رسوم تعليمية مبسطة</b> بقيم العملة السعودية (وليست صورًا مطابقة للعملة). يمكنك إضافة <b>صورة حقيقية</b> لكل ورقة مرة واحدة من جهازك (تصويرها بالجوال مثلًا) وستُحفظ داخل التطبيق وتُستخدم بدل الرسم.' }),
      grid, el('div', { class: 'section-t' }, 'عدّ النقود (لمسائل الرياضيات)'), total,
      el('div', { class: 'rowf', style: { justifyContent: 'center' } }, el('button', { class: 'btn', onclick: insertSet }, 'إدراج الأوراق المحددة مع المجموع'),
        el('button', { class: 'btn sec', onclick: () => { Object.keys(counts).forEach(k => counts[k] = 0); render(); upd(); } }, 'تصفير')));
    UI.win('currency', 'العملات الورقية السعودية', box, { w: 760, h: 700 }); await render(); upd();
  }


  /* ===== ساعة العقارب التعليمية ===== */
  const HOURS_AR = ['الثانية عشرة', 'الواحدة', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة', 'الحادية عشرة'];
  function timeWords(h, m) {
    const H = n => HOURS_AR[((n % 12) + 12) % 12];
    if (m === 0) return `الساعة ${H(h)} تمامًا`;
    if (m === 15) return `الساعة ${H(h)} والربع`;
    if (m === 30) return `الساعة ${H(h)} والنصف`;
    if (m === 20) return `الساعة ${H(h)} والثلث`;
    if (m === 40) return `الساعة ${H(h + 1)} إلا ثلثًا`;
    if (m === 45) return `الساعة ${H(h + 1)} إلا ربعًا`;
    if (m === 5) return `الساعة ${H(h)} وخمس دقائق`;
    if (m === 10) return `الساعة ${H(h)} وعشر دقائق`;
    if (m === 50) return `الساعة ${H(h + 1)} إلا عشر دقائق`;
    if (m === 55) return `الساعة ${H(h + 1)} إلا خمس دقائق`;
    return `الساعة ${H(h)} و${arNum(m)} ${m >= 3 && m <= 10 ? 'دقائق' : 'دقيقة'}`;
  }
  function clockSVG(t, sec, opt = {}) {
    const C = 200, R = 182, hA = (t / 60) % 12 * 30, mA = (t % 60) * 6, sA = sec * 6;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${opt.size || 400}" height="${opt.size || 400}" font-family="Tahoma" style="touch-action:none;user-select:none;display:block;margin:auto;max-width:100%;height:auto">
      <defs><linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d4ed8"/><stop offset=".5" stop-color="#0ea5a4"/><stop offset="1" stop-color="#10b981"/></linearGradient>
      <radialGradient id="face" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eef6ff"/></radialGradient>
      <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-opacity=".28"/></filter></defs>
      <circle cx="${C}" cy="${C}" r="${R + 14}" fill="url(#ring)" filter="url(#sh)"/>
      <circle cx="${C}" cy="${C}" r="${R}" fill="url(#face)" stroke="#f5c518" stroke-width="4"/>`;
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = R - (big ? 22 : 11), r2 = R - 5;
      s += `<line x1="${C + r1 * Math.sin(a)}" y1="${C - r1 * Math.cos(a)}" x2="${C + r2 * Math.sin(a)}" y2="${C - r2 * Math.cos(a)}" stroke="${big ? '#1e293b' : '#94a3b8'}" stroke-width="${big ? 4 : 1.6}" stroke-linecap="round"/>`;
      if (opt.minutes && big) { const rr = R - 34; s += `<text x="${C + rr * Math.sin(a)}" y="${C - rr * Math.cos(a) + 5}" font-size="13" fill="#0ea5a4" text-anchor="middle">${arNum(i)}</text>`; }
    }
    for (let h = 1; h <= 12; h++) {
      const a = h * 30 * Math.PI / 180, rr = R - (opt.minutes ? 58 : 46);
      s += `<text x="${C + rr * Math.sin(a)}" y="${C - rr * Math.cos(a) + 12}" font-size="${opt.minutes ? 30 : 36}" font-weight="bold" fill="#1d4ed8" text-anchor="middle">${arNum(h)}</text>`;
    }
    s += `<text x="${C}" y="${C + 78}" font-size="15" fill="#94a3b8" text-anchor="middle">سطور النجاح</text>`;
    const hand = (ang, len, back, w, col, id) => `<g transform="rotate(${ang} ${C} ${C})" ${id ? `data-hand="${id}" style="cursor:grab"` : ''}><path d="M${C - w / 2} ${C + back} L${C - w * 0.32} ${C - len + w} L${C} ${C - len} L${C + w * 0.32} ${C - len + w} L${C + w / 2} ${C + back} Z" fill="${col}" stroke="#0f172a" stroke-width="1.5" stroke-linejoin="round" filter="url(#sh)"/>${id ? `<line x1="${C}" y1="${C}" x2="${C}" y2="${C - len}" stroke="transparent" stroke-width="34"/>` : ''}</g>`;
    s += hand(hA, 105, 22, 16, '#1d4ed8', 'h') + hand(mA, 158, 26, 11, '#10b981', 'm');
    if (opt.showSec) s += `<g transform="rotate(${sA} ${C} ${C})"><line x1="${C}" y1="${C + 34}" x2="${C}" y2="${C - 168}" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/><circle cx="${C}" cy="${C - 140}" r="6" fill="#dc2626"/></g>`;
    s += `<circle cx="${C}" cy="${C}" r="13" fill="#f5c518" stroke="#0f172a" stroke-width="2"/><circle cx="${C}" cy="${C}" r="4" fill="#0f172a"/></svg>`;
    return s;
  }
  function analogClock() {
    let t = 3 * 60 + 15, hourFree = 3, sec = 0, live = null;
    const st = { geared: true, snap: 1, showDigital: true, showWords: true, minutes: false };
    const face = el('div', { style: { touchAction: 'none' } });
    const dig = el('div', { style: { textAlign: 'center', fontSize: '46px', fontWeight: '800', color: '#1d4ed8', fontFamily: 'Segoe UI,Tahoma', direction: 'ltr', lineHeight: '1.1' } });
    const words = el('div', { style: { textAlign: 'center', fontSize: '24px', fontWeight: '700', color: '#0f766e', minHeight: '32px' } });
    const H = () => st.geared ? Math.floor(t / 60) % 12 : hourFree;
    const M = () => Math.round(t % 60) % 60;
    function draw() {
      const tt = st.geared ? t : hourFree * 60 + (t % 60) * 0 + 0;
      face.innerHTML = clockSVG(st.geared ? t : hourFree * 60 + 0, sec, { showSec: !!live, minutes: st.minutes })
        .replace(/rotate\(([\d.]+) 200 200\)" data-hand="m"/, `rotate(${(t % 60) * 6} 200 200)" data-hand="m"`);
      const h = H() || 12, m = M();
      dig.textContent = arNum(`${h}:${String(m).padStart(2, '0')}`); dig.style.visibility = st.showDigital ? 'visible' : 'hidden';
      words.textContent = st.showWords ? timeWords(H(), m) : ''; 
    }
    // السحب بالمؤشر أو القلم أو الإصبع
    let drag = null;
    const angleOf = e => { const svg = face.querySelector('svg'), r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 400 - 200, y = (e.clientY - r.top) / r.height * 400 - 200; return { a: (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, d: Math.hypot(x, y) }; };
    face.addEventListener('pointerdown', e => {
      const g = e.target.closest('[data-hand]'); const { a, d } = angleOf(e);
      if (d > 215) return;
      let which = g ? g.dataset.hand : null;
      if (!which) { // أقرب عقرب لزاوية الضغط
        const ma = (t % 60) * 6, ha = st.geared ? (t / 60 % 12) * 30 : hourFree * 30;
        const diff = x => Math.abs(((a - x) + 540) % 360 - 180);
        which = d < 115 && diff(ha) < diff(ma) + 25 ? 'h' : 'm';
      }
      stopLive(); drag = { which, lastA: a }; face.setPointerCapture(e.pointerId); e.preventDefault(); move(e);
    });
    const move = e => {
      if (!drag) return; const { a } = angleOf(e);
      if (drag.which === 'm') {
        let m = a / 6; if (st.snap > 1) m = Math.round(m / st.snap) * st.snap; else m = Math.round(m);
        m %= 60; let delta = m - (t % 60); if (delta > 30) delta -= 60; if (delta < -30) delta += 60;
        t = st.geared ? (t + delta + 720) % 720 : Math.floor(t / 60) * 60 + m;
      } else {
        if (st.geared) { const tot = a / 30 * 60; let mm = Math.round(tot % 60); if (st.snap > 1) mm = Math.round(mm / st.snap) * st.snap; t = (Math.floor(a / 30) * 60 + mm) % 720; }
        else hourFree = Math.round(a / 30) % 12;
      }
      draw();
    };
    face.addEventListener('pointermove', move);
    face.addEventListener('pointerup', () => drag = null); face.addEventListener('pointercancel', () => drag = null);
    const setNow = () => { const d = new Date(); t = (d.getHours() % 12) * 60 + d.getMinutes(); hourFree = d.getHours() % 12; sec = d.getSeconds(); draw(); };
    const stopLive = () => { if (live) { clearInterval(live); live = null; liveBtn.textContent = '▶ تشغيل الساعة'; draw(); } };
    const liveBtn = el('button', { class: 'btn sec', onclick: () => { if (live) return stopLive(); st.geared = true; gear.checked = true; setNow(); live = setInterval(setNow, 1000); liveBtn.textContent = '⏸ إيقاف'; } }, '▶ تشغيل الساعة');
    const chk = (k, label, fn) => { const i = el('input', { type: 'checkbox', checked: st[k] || null, onchange: e => { st[k] = e.target.checked; fn && fn(); draw(); } }); return [i, el('label', { class: 'rowf', style: { margin: '2px 6px' } }, i, label)]; };
    const [gear, gearL] = chk('geared', 'العقربان مترابطان (حركة حقيقية)', () => { hourFree = Math.floor(t / 60) % 12; });
    const [, digL] = chk('showDigital', 'إظهار الوقت بالأرقام');
    const [, wordsL] = chk('showWords', 'إظهار الوقت بالكلمات');
    const [, minL] = chk('minutes', 'إظهار أرقام الدقائق (٥، ١٠، ...)');
    const snapSel = el('select', { onchange: e => { st.snap = +e.target.value; } }, el('option', { value: 1 }, 'كل دقيقة'), el('option', { value: 5 }, 'كل ٥ دقائق'), el('option', { value: 15 }, 'كل ربع ساعة'));
    const box = el('div', {},
      el('div', { class: 'notice', style: { marginBottom: '6px' } }, 'اسحب العقرب الأخضر الطويل (الدقائق) أو الأزرق القصير (الساعات) بالفأرة أو القلم أو الإصبع.'),
      face, dig, words,
      el('div', { class: 'rowf', style: { justifyContent: 'center' } },
        el('button', { class: 'btn', onclick: () => { stopLive(); setNow(); } }, 'الوقت الحالي'), liveBtn,
        el('button', { class: 'btn y', onclick: () => { stopLive(); const steps = st.snap > 1 ? st.snap : 5; t = Math.floor(Math.random() * 12) * 60 + Math.floor(Math.random() * (60 / steps)) * steps; hourFree = Math.floor(t / 60); draw(); } }, '🎲 وقت عشوائي (سؤال)'),
        el('button', { class: 'btn sec', onclick: async () => { const img = await UI.svgToImg(clockSVG(st.geared ? t : hourFree * 60, sec, { minutes: st.minutes, size: 800 }).replace(/rotate\(([\d.]+) 200 200\)" data-hand="m"/, `rotate(${(t % 60) * 6} 200 200)" data-hand="m"`)); const cv = document.createElement('canvas'); cv.width = 800; cv.height = 800; cv.getContext('2d').drawImage(img, 0, 0, 800, 800); App.active.addImage(await UI.canvasBlob(cv), { w: 360 }); } }, 'إدراج الساعة في السبورة')),
      el('div', { class: 'rowf', style: { justifyContent: 'center', flexWrap: 'wrap' } }, gearL, digL, wordsL, minL, el('span', {}, 'تحريك الدقائق:'), snapSel));
    UI.win('aclock', 'ساعة العقارب', box, { w: 560, h: 820, onClose: () => stopLive() });
    draw();
  }

  /* ===== الأدوات الهندسية (مسطرة، منقلة، مثلث) ===== */
  const PXCM = 37.8;
  const instr = {
    list: [],
    layer: null,
    ensure() { if (!this.layer) { this.layer = el('div', { style: { position: 'absolute', inset: '0', zIndex: 20, pointerEvents: 'none' } }); document.getElementById('stage').append(this.layer); } },
    add(kind) {
      this.ensure();
      const st = document.getElementById('stage').getBoundingClientRect();
      const o = { kind, x: st.width / 2 - 200, y: st.height / 2 - 40, a: 0 };
      const w = kind === 'ruler' ? 15 * PXCM : kind === 'protractor' ? 300 : 280, h = kind === 'ruler' ? 70 : kind === 'protractor' ? 155 : kind === 'setsquare45' ? 280 : 240;
      o.w = w; o.h = h;
      const d = el('div', { class: 'instr', style: { pointerEvents: 'auto', width: w + 'px', height: h + 'px' } });
      d.innerHTML = this.svg(kind, w, h);
      const rot = el('div', { class: 'rot', title: 'تدوير', html: '⟳', style: { left: w + 6 + 'px', top: h / 2 - 15 + 'px' } });
      const del = el('div', { class: 'del', title: 'إغلاق', html: '✕', style: { left: '-36px', top: '-6px' } });
      const angle = el('div', { style: { position: 'absolute', left: w / 2 - 30 + 'px', top: '-30px', background: '#1e293b', color: '#fff', borderRadius: '8px', padding: '2px 8px', fontSize: '13px', display: 'none' } });
      d.append(rot, del, angle);
      this.layer.append(d); o.el = d; this.list.push(o);
      const place = () => { d.style.transform = `translate(${o.x}px,${o.y}px) rotate(${o.a}deg)`; };
      place();
      UI.drag(d, (dx, dy, s) => { o.x = s.x + dx; o.y = s.y + dy; place(); }, () => ({ x: o.x, y: o.y }), e => e.target === rot || e.target === del);
      UI.drag(rot, (dx, dy, s, ev) => {
        const r = st, cx = r.left + o.x, cy = r.top + o.y;
        let a = Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI - Math.atan2(h / 2, w + 21) * 180 / Math.PI;
        a = Math.round(a); if (Math.abs(a % 15) < 2 || Math.abs(a % 15) > 13) a = Math.round(a / 15) * 15;
        o.a = a; place(); angle.style.display = 'block'; angle.textContent = arNum(((a % 360) + 360) % 360) + '°';
      }, () => ({}));
      rot.addEventListener('pointerup', () => setTimeout(() => angle.style.display = 'none', 800));
      del.onclick = () => { d.remove(); this.list = this.list.filter(x => x !== o); };
      UI.toast(kind === 'protractor' ? 'اسحب المنقلة لتحريكها واستخدم ⟳ لتدويرها' : 'ابدأ الرسم بالقلم بجوار الحافة ليُرسم خط مستقيم عليها');
    },
    svg(kind, w, h) {
      const f = 'font-family="Tahoma" font-size="11" fill="#1e293b"';
      if (kind === 'ruler') {
        let s = `<svg width="${w}" height="${h}"><rect x="0" y="0" width="${w}" height="${h}" rx="6" fill="rgba(254,243,199,.88)" stroke="#b45309"/>`;
        for (let i = 0; i <= 150; i++) { const x = i * PXCM / 10 + 0.5, L = i % 10 === 0 ? 22 : i % 5 === 0 ? 15 : 9; s += `<line x1="${x}" y1="0" x2="${x}" y2="${L}" stroke="#78350f" stroke-width="${i % 10 ? 1 : 1.5}"/>`; if (i % 10 === 0) s += `<text x="${x}" y="36" text-anchor="middle" ${f}>${arNum(i / 10)}</text>`; }
        return s + `<text x="${w / 2}" y="58" text-anchor="middle" ${f} font-size="12">سطور النجاح — cm</text></svg>`;
      }
      if (kind === 'protractor') {
        const R = 145, cx = w / 2, cy = h - 5;
        let s = `<svg width="${w}" height="${h}"><path d="M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}Z" fill="rgba(219,234,254,.85)" stroke="#1d4ed8"/>`;
        for (let a = 0; a <= 180; a++) { const r = a * Math.PI / 180, L = a % 10 === 0 ? 16 : a % 5 === 0 ? 11 : 6; s += `<line x1="${cx + R * Math.cos(r)}" y1="${cy - R * Math.sin(r)}" x2="${cx + (R - L) * Math.cos(r)}" y2="${cy - (R - L) * Math.sin(r)}" stroke="#1e3a8a" stroke-width="${a % 10 ? .8 : 1.3}"/>`; if (a % 10 === 0) { s += `<text x="${cx + (R - 26) * Math.cos(r)}" y="${cy - (R - 26) * Math.sin(r) + 4}" text-anchor="middle" ${f} font-size="10">${arNum(a)}</text><text x="${cx + (R - 42) * Math.cos(r)}" y="${cy - (R - 42) * Math.sin(r) + 4}" text-anchor="middle" ${f} font-size="8.5" fill="#dc2626">${arNum(180 - a)}</text>`; } }
        return s + `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 60}" stroke="#1e3a8a"/><circle cx="${cx}" cy="${cy}" r="4" fill="#dc2626"/></svg>`;
      }
      if (kind === 'setsquare45') return `<svg width="${w}" height="${h}"><path d="M2 2V${h - 2}H${w - 2}Z" fill="rgba(220,252,231,.85)" stroke="#15803d" stroke-width="1.5"/><path d="M40 ${h - 40}V${h * 0.4}L${w * 0.6} ${h - 40}Z" fill="rgba(255,255,255,.7)" stroke="#15803d"/><text x="14" y="${h - 10}" ${f}>90°</text><text x="${w - 48}" y="${h - 10}" ${f}>45°</text><text x="8" y="26" ${f}>45°</text></svg>`;
      return `<svg width="${w}" height="${h}"><path d="M2 2V${h - 2}H${w - 2}Z" fill="rgba(237,233,254,.85)" stroke="#6d28d9" stroke-width="1.5"/><path d="M40 ${h - 36}V${h * 0.45}L${w * 0.55} ${h - 36}Z" fill="rgba(255,255,255,.7)" stroke="#6d28d9"/><text x="14" y="${h - 10}" ${f}>90°</text><text x="${w - 48}" y="${h - 10}" ${f}>30°</text><text x="8" y="26" ${f}>60°</text></svg>`;
    },
    /* حواف قابلة للالتصاق بإحداثيات الشاشة */
    edges(o) {
      const st = document.getElementById('stage').getBoundingClientRect(), a = o.a * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      const T = (x, y) => [st.left + o.x + x * c - y * s, st.top + o.y + x * s + y * c];
      if (o.kind === 'ruler') return [[...T(0, 0), ...T(o.w, 0)], [...T(0, o.h), ...T(o.w, o.h)]];
      if (o.kind === 'protractor') return [[...T(0, o.h - 5), ...T(o.w, o.h - 5)]];
      return [[...T(2, 2), ...T(2, o.h - 2)], [...T(2, o.h - 2), ...T(o.w - 2, o.h - 2)], [...T(2, 2), ...T(o.w - 2, o.h - 2)]];
    },
    snapLine(x, y) {
      let best = null, bd = 26;
      for (const o of this.list) for (const e of this.edges(o)) { const d = Math.sqrt(segDist2(x, y, [e[0], e[1]], [e[2], e[3]])); if (d < bd) { bd = d; best = e; } }
      return best;
    }
  };

  /* ===== الستارة والكشاف ===== */
  function curtain() {
    let c = document.getElementById('curtain'); if (c) { c.remove(); return; }
    c = el('div', { id: 'curtain', style: { height: '45%' } });
    const h = el('div', { class: 'handle' }, '⇕ اسحب الستارة');
    const x = el('button', { class: 'btn sec x', onclick: () => c.remove() }, 'إزالة');
    c.append(h, x); document.body.append(c);
    UI.drag(h, (dx, dy, s) => { c.style.height = Math.max(30, Math.min(innerHeight - 70, s.h + dy)) + 'px'; }, () => ({ h: c.offsetHeight }));
  }
  function spotlight() {
    let s = document.getElementById('spot'); if (s) { s.remove(); document.querySelector('.hint.spot')?.remove(); return; }
    s = el('div', { id: 'spot' }); const cv = el('canvas'); s.append(cv); document.body.append(s);
    let r = 130, mx = innerWidth / 2, my = innerHeight / 2;
    const draw = () => {
      const b = s.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = b.width * d; cv.height = b.height * d; const c = cv.getContext('2d'); c.scale(d, d);
      c.fillStyle = 'rgba(0,0,0,.78)'; c.fillRect(0, 0, b.width, b.height); c.globalCompositeOperation = 'destination-out';
      const g = c.createRadialGradient(mx - b.left, my - b.top, r * 0.85, mx - b.left, my - b.top, r); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(mx - b.left, my - b.top, r, 0, 7); c.fill();
    };
    const mv = e => { mx = e.clientX; my = e.clientY; draw(); };
    window.addEventListener('pointermove', mv);
    const hint = el('div', { class: 'hint spot' }, 'الكشاف: حرّك المؤشر أو القلم', el('button', { onclick: () => { r = Math.min(400, r + 30); draw(); } }, '+'), el('button', { onclick: () => { r = Math.max(50, r - 30); draw(); } }, '−'),
      el('button', { onclick: () => { s.remove(); hint.remove(); window.removeEventListener('pointermove', mv); } }, 'إغلاق'));
    document.body.append(hint); draw();
  }
  return { analogClock, timeWords, capitals, currency, CAPITALS, PG_HUNDRED, PG_SQ, areaLaws, maps, timer, picker, grapher, numberBoards, numberLine, instr, curtain, spotlight, AREA };
})();
