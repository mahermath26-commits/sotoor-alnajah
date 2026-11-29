/* أدوات المواد العلمية (منهج المرحلة الثانوية - السعودية): كيمياء، فيزياء، أحياء */
const Science = (() => {
  const { el } = UI;
  /* ===== بيانات الجدول الدوري ===== */
  const SYM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
  const AR = 'هيدروجين هيليوم ليثيوم بيريليوم بورون كربون نيتروجين أكسجين فلور نيون صوديوم مغنيسيوم ألومنيوم سيليكون فوسفور كبريت كلور أرجون بوتاسيوم كالسيوم سكانديوم تيتانيوم فاناديوم كروم منجنيز حديد كوبلت نيكل نحاس خارصين جاليوم جرمانيوم زرنيخ سيلينيوم بروم كريبتون روبيديوم سترانشيوم إتريوم زركونيوم نيوبيوم موليبدنوم تكنيشيوم روثينيوم روديوم بلاديوم فضة كادميوم إنديوم قصدير أنتيمون تيلوريوم يود زينون سيزيوم باريوم لانثانوم سيريوم براسيوديميوم نيوديميوم بروميثيوم ساماريوم يوروبيوم جادولينيوم تيربيوم ديسبروسيوم هولميوم إربيوم ثوليوم إتربيوم لوتيشيوم هافنيوم تنتالوم تنجستن رينيوم أوزميوم إريديوم بلاتين ذهب زئبق ثاليوم رصاص بزموت بولونيوم أستاتين رادون فرانسيوم راديوم أكتينيوم ثوريوم بروتكتينيوم يورانيوم نبتونيوم بلوتونيوم أمريسيوم كوريوم بركيليوم كاليفورنيوم أينشتاينيوم فرميوم مندليفيوم نوبليوم لورنسيوم رذرفورديوم دبنيوم سيبورجيوم بوريوم هاسيوم مايتنريوم دارمشتاتيوم رونتجينيوم كوبرنيسيوم نيهونيوم فليروفيوم موسكوفيوم ليفرموريوم تينيسين أوجانيسون'.split(' ');
  const MASS = [1.008, 4.0026, 6.94, 9.0122, 10.81, 12.011, 14.007, 15.999, 18.998, 20.180, 22.990, 24.305, 26.982, 28.085, 30.974, 32.06, 35.45, 39.948, 39.098, 40.078, 44.956, 47.867, 50.942, 51.996, 54.938, 55.845, 58.933, 58.693, 63.546, 65.38, 69.723, 72.630, 74.922, 78.971, 79.904, 83.798, 85.468, 87.62, 88.906, 91.224, 92.906, 95.95, 98, 101.07, 102.91, 106.42, 107.87, 112.41, 114.82, 118.71, 121.76, 127.60, 126.90, 131.29, 132.91, 137.33, 138.91, 140.12, 140.91, 144.24, 145, 150.36, 151.96, 157.25, 158.93, 162.50, 164.93, 167.26, 168.93, 173.05, 174.97, 178.49, 180.95, 183.84, 186.21, 190.23, 192.22, 195.08, 196.97, 200.59, 204.38, 207.2, 208.98, 209, 210, 222, 223, 226, 227, 232.04, 231.04, 238.03, 237, 244, 243, 247, 247, 251, 252, 257, 258, 259, 266, 267, 268, 269, 270, 277, 278, 281, 282, 285, 286, 289, 290, 293, 294, 294];
  const RADIO = new Set([43, 61, ...Array.from({ length: 34 }, (_, i) => 84 + i), 118]);
  const CAT = {
    alkali: { n: 'فلزات قلوية', c: '#ffb4a2', z: [3, 11, 19, 37, 55, 87] },
    earth: { n: 'فلزات قلوية أرضية', c: '#ffd6a5', z: [4, 12, 20, 38, 56, 88] },
    trans: { n: 'فلزات انتقالية', c: '#fdffb6', z: [...r(21, 30), ...r(39, 48), ...r(72, 80), ...r(104, 112)] },
    lanth: { n: 'لانثانيدات', c: '#caffbf', z: r(57, 71) },
    actin: { n: 'أكتينيدات', c: '#b9fbc0', z: r(89, 103) },
    post: { n: 'فلزات أخرى', c: '#d0d1ff', z: [13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116] },
    metalloid: { n: 'أشباه فلزات', c: '#a0c4ff', z: [5, 14, 32, 33, 51, 52] },
    nonmetal: { n: 'لا فلزات', c: '#9bf6ff', z: [1, 6, 7, 8, 15, 16, 34] },
    halogen: { n: 'هالوجينات', c: '#bde0fe', z: [9, 17, 35, 53, 85, 117] },
    noble: { n: 'غازات نبيلة', c: '#ffc6ff', z: [2, 10, 18, 36, 54, 86, 118] }
  };
  function r(a, b) { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; }
  const catOf = z => Object.keys(CAT).find(k => CAT[k].z.includes(z));
  const STATE = z => [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86].includes(z) ? 'غاز' : [35, 80].includes(z) ? 'سائل' : z > 103 ? 'غير معروف' : 'صلب';
  function pos(z) {
    if (z >= 57 && z <= 71) return [z - 57 + 3, 9];
    if (z >= 89 && z <= 103) return [z - 89 + 3, 10];
    const ends = [2, 10, 18, 36, 54, 86, 118]; let p = 0; while (z > ends[p]) p++;
    const start = p ? ends[p - 1] + 1 : 1, i = z - start;
    if (p === 0) return [z === 1 ? 1 : 18, 1];
    if (p <= 2) return [i < 2 ? i + 1 : i + 11, p + 1];
    if (p <= 4) return [i + 1, p + 1];
    if (i < 2) return [i + 1, p + 1];
    return [z - (p === 5 ? 72 : 104) + 4, p + 1];
  }
  /* التوزيع الإلكتروني */
  const ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
  const CAP = { s: 2, p: 6, d: 10, f: 14 };
  const EXC = { 24: '4s1 3d5', 29: '4s1 3d10', 41: '5s1 4d4', 42: '5s1 4d5', 44: '5s1 4d7', 45: '5s1 4d8', 46: '4d10', 47: '5s1 4d10', 57: '6s2 5d1', 58: '6s2 4f1 5d1', 64: '6s2 4f7 5d1', 78: '6s1 4f14 5d9', 79: '6s1 4f14 5d10', 89: '7s2 6d1', 90: '7s2 6d2', 91: '7s2 5f2 6d1', 92: '7s2 5f3 6d1', 93: '7s2 5f4 6d1', 96: '7s2 5f7 6d1' };
  const SUP = s => String(s).replace(/[0-9]/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  function config(z) {
    const nob = [2, 10, 18, 36, 54, 86].filter(n => n < z).pop();
    if (EXC[z]) return `[${SYM[nob - 1]}] ` + EXC[z].split(' ').map(s => s.slice(0, 2) + SUP(s.slice(2))).join(' ');
    let left = z, out = [];
    for (const o of ORDER) { if (!left) break; const n = Math.min(left, CAP[o[1]]); out.push([o, n]); left -= n; }
    const full = out.map(([o, n]) => o + SUP(n)).join(' ');
    if (!nob) return full;
    let cnt = nob, i = 0; while (cnt > 0) cnt -= out[i++][1];
    return `[${SYM[nob - 1]}] ` + out.slice(i).map(([o, n]) => o + SUP(n)).join(' ');
  }
  function valence(z) { const [g] = pos(z); return g <= 2 ? g : g >= 13 ? g - 10 : null; }

  function periodicTable() {
    const box = el('div');
    const legend = el('div', { class: 'plegend' });
    const grid = el('div', { class: 'ptable' });
    const card = el('div', { class: 'pcard' }, el('div', { class: 'empty', style: { padding: '6px' } }, 'اضغط على أي عنصر لعرض بطاقته'));
    let filter = null;
    Object.entries(CAT).forEach(([k, v]) => legend.append(el('span', { style: { background: v.c }, onclick: () => { filter = filter === k ? null : k; grid.querySelectorAll('.pel').forEach(e => e.classList.toggle('dim', !!filter && e.dataset.c !== filter)); } }, v.n)));
    const cells = [];
    for (let z = 1; z <= 118; z++) { const [g, p] = pos(z); cells.push({ z, g, p }); }
    cells.push({ ph: '57-71', g: 3, p: 6, c: 'lanth' }, { ph: '89-103', g: 3, p: 7, c: 'actin' });
    for (const ce of cells) {
      const c = ce.c || catOf(ce.z);
      const e = el('div', { class: 'pel', 'data-c': c, style: { gridColumn: ce.g, gridRow: ce.p + (ce.p >= 9 ? 0 : 0), background: CAT[c].c, marginTop: ce.p === 9 ? '10px' : null } });
      if (ce.ph) e.innerHTML = `<small>${arNum(ce.ph)}</small>`;
      else { e.innerHTML = `<small>${arNum(ce.z)}</small><b>${SYM[ce.z - 1]}</b><small>${AR[ce.z - 1]}</small>`; e.onclick = () => show(ce.z); }
      grid.append(e);
    }
    function show(z) {
      const c = catOf(z), [g, p] = pos(z);
      card.innerHTML = '';
      const big = el('div', { class: 'big', style: { background: CAT[c].c } }, el('small', {}, z), el('b', {}, SYM[z - 1]), el('span', {}, AR[z - 1]), el('small', {}, MASS[z - 1]));
      const kv = el('div', { class: 'kv' });
      const add = (k, v) => kv.append(el('span', {}, k), el('span', { html: v }));
      add('الاسم', AR[z - 1]); add('الرمز', `<span class="ltr">${SYM[z - 1]}</span>`); add('العدد الذري', arNum(z));
      add('الكتلة الذرية', `<span class="ltr">${MASS[z - 1]}${RADIO.has(z) ? ' (أطول نظائره عمرًا)' : ''} u</span>`);
      add('عدد البروتونات / الإلكترونات', arNum(`${z} / ${z}`)); add('عدد النيوترونات (للنظير الأشيع)', arNum(Math.round(MASS[z - 1]) - z));
      add('الدورة / المجموعة', `${p > 7 ? (p === 9 ? 6 : 7) : p} / ${p > 7 ? '3 (ف)' : g}`); add('التصنيف', CAT[c].n); add('الحالة عند 25°س', STATE(z));
      add('التوزيع الإلكتروني', `<span class="ltr" style="font-size:15px">${config(z)}</span>`);
      const v = valence(z); if (v != null) add('إلكترونات التكافؤ', v);
      card.append(big, kv, el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } },
        el('button', { class: 'btn', onclick: () => insertElementCard(z) }, 'إدراج بطاقة العنصر'),
        el('button', { class: 'btn y', onclick: () => insertTable() }, 'إدراج الجدول كاملًا')));
    }
    box.append(legend, el('div', { style: { overflowX: 'auto' } }, grid), card);
    UI.win('ptable', 'الجدول الدوري للعناصر', box, { w: 980, h: 640 });
  }
  async function insertElementCard(z) {
    const c = CAT[catOf(z)].c;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="300" viewBox="0 0 260 300"><rect x="4" y="4" width="252" height="292" rx="18" fill="${c}" stroke="#1e293b" stroke-width="3"/>
      <text x="20" y="44" font-size="30" font-family="Tahoma" fill="#1e293b">${z}</text><text x="240" y="44" font-size="20" font-family="Tahoma" text-anchor="end" fill="#1e293b">${MASS[z - 1]}</text>
      <text x="130" y="165" font-size="100" font-weight="bold" font-family="Tahoma" text-anchor="middle" fill="#1e293b">${SYM[z - 1]}</text>
      <text x="130" y="220" font-size="30" font-family="Tahoma" text-anchor="middle" fill="#1e293b">${AR[z - 1]}</text>
      <text x="130" y="268" font-size="17" font-family="Tahoma" text-anchor="middle" fill="#334155" direction="ltr">${config(z)}</text></svg>`;
    App.insertSVG(svg, 220);
  }
  async function insertTable() {
    const W = 18 * 64 + 20, H = 10 * 70 + 60;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>`;
    for (let z = 1; z <= 118; z++) {
      const [g, p] = pos(z), x = 10 + (g - 1) * 64, y = 10 + (p - 1) * 70 + (p >= 9 ? 20 : 0);
      s += `<rect x="${x}" y="${y}" width="62" height="68" rx="5" fill="${CAT[catOf(z)].c}" stroke="#475569"/><text x="${x + 5}" y="${y + 14}" font-size="11" font-family="Tahoma">${z}</text><text x="${x + 31}" y="${y + 42}" font-size="22" font-weight="bold" text-anchor="middle" font-family="Tahoma">${SYM[z - 1]}</text><text x="${x + 31}" y="${y + 61}" font-size="9.5" text-anchor="middle" font-family="Tahoma">${AR[z - 1]}</text>`;
    }
    s += '</svg>';
    App.insertSVG(s, 1000);
  }

  /* ===== حاسبة الكتلة المولية ===== */
  function parseFormula(f) {
    f = f.replace(/\s/g, '').replace(/[·.*•]/g, '·');
    const parts = f.split('·'); const total = {};
    for (let part of parts) {
      let mult = 1; const m = part.match(/^(\d+)(.*)$/); if (m) { mult = +m[1]; part = m[2]; }
      let i = 0;
      const group = () => {
        const counts = {};
        while (i < part.length) {
          const c = part[i];
          if (c === '(' || c === '[') { i++; const inner = group(); i++; const n = num(); for (const [k, v] of Object.entries(inner)) counts[k] = (counts[k] || 0) + v * n; }
          else if (c === ')' || c === ']') return counts;
          else if (/[A-Z]/.test(c)) { let s = c; i++; while (i < part.length && /[a-z]/.test(part[i])) s += part[i++]; if (!SYM.includes(s)) throw new Error('رمز غير معروف: ' + s); const n = num(); counts[s] = (counts[s] || 0) + n; }
          else throw new Error('حرف غير متوقع: ' + c);
        }
        return counts;
      };
      const num = () => { let s = ''; while (i < part.length && /\d/.test(part[i])) s += part[i++]; return s ? +s : 1; };
      const g = group();
      for (const [k, v] of Object.entries(g)) total[k] = (total[k] || 0) + v * mult;
    }
    return total;
  }
  function molarMass() {
    const inp = el('input', { value: 'H2SO4', dir: 'ltr', style: { fontSize: '20px' } });
    const out = el('div', { style: { marginTop: '10px' } });
    const mIn = el('input', { type: 'number', value: '', placeholder: 'الكتلة (g)' });
    const conv = el('div', { style: { marginTop: '8px', fontSize: '15px' } });
    let MM = 0;
    const calc = () => {
      try {
        const t = parseFormula(inp.value); MM = 0;
        let rows = '';
        for (const [s, n] of Object.entries(t)) { const m = MASS[SYM.indexOf(s)]; MM += m * n; rows += `<tr><td>${AR[SYM.indexOf(s)]} (<span class="ltr">${s}</span>)</td><td>${n}</td><td class="ltr">${m}</td><td class="ltr">${(m * n).toFixed(3)}</td></tr>`; }
        const pct = Object.entries(t).map(([s, n]) => `${s}: ${(MASS[SYM.indexOf(s)] * n / MM * 100).toFixed(2)}%`).join(' ، ');
        out.innerHTML = `<table class="lawt"><tr><th>العنصر</th><th>عدد الذرات</th><th>الكتلة الذرية</th><th>المجموع</th></tr>${rows}<tr><th colspan="3">الكتلة المولية</th><th class="ltr" style="font-size:18px;color:#2563eb">${MM.toFixed(3)} g/mol</th></tr></table><p style="font-size:13px;direction:ltr;text-align:left">النسبة المئوية بالكتلة: ${pct}</p>`;
        upd();
      } catch (e) { out.innerHTML = `<div class="notice">${e.message}</div>`; }
    };
    const upd = () => { const m = parseFloat(mIn.value); conv.innerHTML = m && MM ? `عدد المولات n = m ÷ M = <b class="ltr">${m} ÷ ${MM.toFixed(3)} = ${(m / MM).toFixed(4)} mol</b><br>عدد الجسيمات = n × 6.02×10²³ = <b class="ltr">${((m / MM) * 6.022e23).toExponential(3)}</b>` : ''; };
    inp.oninput = calc; mIn.oninput = upd;
    const box = el('div', {}, el('div', { class: 'notice' }, 'اكتب الصيغة الكيميائية مثل: H2O ، Ca(OH)2 ، Fe2(SO4)3 ، CuSO4·5H2O (حالة الأحرف مهمة)'),
      el('div', { class: 'field' }, el('label', {}, 'الصيغة الكيميائية'), inp), out,
      el('div', { class: 'field', style: { marginTop: '10px' } }, el('label', {}, 'تحويل الكتلة إلى مولات'), mIn), conv,
      el('button', { class: 'btn', style: { marginTop: '10px' }, onclick: () => App.insertHTMLCard('الكتلة المولية لـ ' + inp.value, out.innerHTML) }, 'إدراج النتيجة في السبورة'));
    UI.win('molar', 'حاسبة الكتلة المولية', box, { w: 520, h: 600 }); calc();
  }

  /* ===== القوانين ===== */
  const LAWS = {
    'الحركة (فيزياء)': [
      ['السرعة المتوسطة', 'v̄ = Δd / Δt'], ['التسارع', 'a = Δv / Δt'], ['معادلة الحركة الأولى', 'v = v₀ + a t'],
      ['معادلة الحركة الثانية', 'd = v₀ t + ½ a t²'], ['معادلة الحركة الثالثة', 'v² = v₀² + 2 a d'], ['السقوط الحر', 'v = g t ، d = ½ g t²'],
      ['المقذوفات: المدى الأفقي', 'R = v₀² sin2θ / g'], ['الحركة الدائرية: التسارع المركزي', 'a꜀ = v² / r'], ['القوة المركزية', 'F꜀ = m v² / r']],
    'القوى ونيوتن': [
      ['قانون نيوتن الثاني', 'ΣF = m a'], ['الوزن', 'W = m g'], ['قوة الاحتكاك', 'f = μ F_N'], ['قانون هوك', 'F = − k x'],
      ['الجذب العام', 'F = G m₁ m₂ / r²'], ['الزخم', 'p = m v'], ['الدفع', 'F Δt = Δp'], ['حفظ الزخم', 'm₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′'], ['العزم', 'τ = F r sinθ']],
    'الشغل والطاقة': [
      ['الشغل', 'W = F d cosθ'], ['طاقة الحركة', 'KE = ½ m v²'], ['طاقة الوضع', 'PE = m g h'], ['طاقة النابض', 'PE = ½ k x²'],
      ['القدرة', 'P = W / t'], ['الكفاءة', 'e = (W_out / W_in) × 100%'], ['الفائدة الآلية', 'MA = F_r / F_e'], ['كمية الحرارة', 'Q = m c ΔT'], ['الضغط', 'P = F / A'],
      ['الكثافة', 'ρ = m / V'], ['قوة الطفو (أرخميدس)', 'F_b = ρ V g'], ['مبدأ باسكال', 'F₁/A₁ = F₂/A₂']],
    'الموجات والضوء': [
      ['سرعة الموجة', 'v = f λ'], ['الزمن الدوري', 'T = 1 / f'], ['البندول البسيط', 'T = 2π √(L / g)'], ['معامل الانكسار', 'n = c / v'],
      ['قانون سنل', 'n₁ sinθ₁ = n₂ sinθ₂'], ['معادلة العدسات والمرايا', '1/f = 1/dₒ + 1/dᵢ'], ['التكبير', 'm = hᵢ / hₒ = − dᵢ / dₒ'], ['طاقة الفوتون', 'E = h f'],
      ['طول موجة دي برولي', 'λ = h / (m v)'], ['تكافؤ الكتلة والطاقة', 'E = m c²']],
    'الكهرباء والمغناطيسية': [
      ['قانون كولوم', 'F = k q₁ q₂ / r²'], ['المجال الكهربائي', 'E = F / q'], ['فرق الجهد', 'ΔV = W / q'], ['السعة الكهربائية', 'C = q / ΔV'],
      ['التيار', 'I = q / t'], ['قانون أوم', 'V = I R'], ['القدرة الكهربائية', 'P = I V = I² R = V² / R'], ['الطاقة الكهربائية', 'E = P t'],
      ['مقاومات على التوالي', 'R = R₁ + R₂ + R₃'], ['مقاومات على التوازي', '1/R = 1/R₁ + 1/R₂ + 1/R₃'], ['القوة المغناطيسية على سلك', 'F = B I L'],
      ['القوة على شحنة متحركة', 'F = q v B'], ['القوة الدافعة الحثية', 'EMF = B L v'], ['المحول الكهربائي', 'Vs / Vp = Ns / Np']],
    'الكيمياء': [
      ['عدد المولات', 'n = m / M'], ['عدد الجسيمات', 'N = n × Nₐ'], ['المولارية', 'M = n / V(L)'], ['المولالية', 'm = n / kg(مذيب)'],
      ['التخفيف', 'M₁V₁ = M₂V₂'], ['قانون بويل', 'P₁V₁ = P₂V₂'], ['قانون شارل', 'V₁/T₁ = V₂/T₂'], ['قانون جاي-لوساك', 'P₁/T₁ = P₂/T₂'],
      ['القانون العام للغازات', 'P₁V₁/T₁ = P₂V₂/T₂'], ['قانون الغاز المثالي', 'PV = nRT'], ['المردود المئوي', '(الناتج الفعلي ÷ النظري) × 100%'],
      ['الرقم الهيدروجيني', 'pH = − log[H⁺]'], ['الرقم الهيدروكسيلي', 'pOH = − log[OH⁻]'], ['العلاقة بينهما', 'pH + pOH = 14'], ['ثابت تأين الماء', 'K_w = [H⁺][OH⁻] = 1×10⁻¹⁴'],
      ['كمية الحرارة', 'q = m c ΔT'], ['التغير في المحتوى الحراري', 'ΔH°rxn = ΣΔH°f(نواتج) − ΣΔH°f(متفاعلات)'], ['الطاقة الحرة', 'ΔG = ΔH − TΔS'],
      ['الارتفاع في درجة الغليان', 'ΔT_b = K_b m'], ['الانخفاض في درجة التجمد', 'ΔT_f = K_f m'], ['النسبة المئوية بالكتلة', '(كتلة المذاب ÷ كتلة المحلول) × 100%']]
  };
  const CONSTS = [
    ['تسارع الجاذبية الأرضية', 'g', '9.8 m/s²'], ['ثابت الجذب العام', 'G', '6.67×10⁻¹¹ N·m²/kg²'], ['سرعة الضوء في الفراغ', 'c', '3.00×10⁸ m/s'],
    ['ثابت بلانك', 'h', '6.63×10⁻³⁴ J·s'], ['شحنة الإلكترون', 'e', '1.60×10⁻¹⁹ C'], ['ثابت كولوم', 'k', '9.0×10⁹ N·m²/C²'],
    ['كتلة الإلكترون', 'mₑ', '9.11×10⁻³¹ kg'], ['كتلة البروتون', 'mₚ', '1.67×10⁻²⁷ kg'], ['عدد أفوجادرو', 'Nₐ', '6.02×10²³ mol⁻¹'],
    ['ثابت الغازات', 'R', '8.314 J/(mol·K) = 0.0821 L·atm/(mol·K)'], ['الضغط الجوي المعياري', 'atm', '101.3 kPa = 760 mmHg'], ['الحجم المولاري (STP)', 'Vₘ', '22.4 L/mol'],
    ['الحرارة النوعية للماء', 'c', '4.18 J/(g·°C)'], ['سرعة الصوت في الهواء (20°س)', 'v', '343 m/s'], ['وحدة الكتل الذرية', 'u', '1.66×10⁻²⁷ kg']
  ];
  function laws() {
    const box = el('div');
    const tabs = el('div', { class: 'tabs' }); const content = el('div');
    const names = [...Object.keys(LAWS), 'الثوابت'];
    const show = name => {
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.textContent === name));
      const rows = name === 'الثوابت' ? CONSTS.map(c => [c[0] + ` (<span class="ltr">${c[1]}</span>)`, c[2]]) : LAWS[name];
      const t = el('table', { class: 'lawt' }); t.innerHTML = `<tr><th>${name === 'الثوابت' ? 'الثابت' : 'القانون'}</th><th>${name === 'الثوابت' ? 'القيمة' : 'الصيغة'}</th><th></th></tr>`;
      rows.forEach(([n, f]) => { const tr = el('tr', {}, el('td', { html: n }), el('td', {}, el('span', { class: 'formula' }, f)), el('td', {}, el('button', { class: 'btn sec', style: { padding: '5px 10px' }, onclick: () => App.insertFormula(n.replace(/<[^>]+>/g, ''), f) }, 'إدراج'))); t.append(tr); });
      content.innerHTML = ''; content.append(t,
        el('button', { class: 'btn y', style: { marginTop: '10px' }, onclick: () => App.insertHTMLCard(name, t.outerHTML.replace(/<button[^>]*>.*?<\/button>/g, '')) }, 'إدراج الجدول كاملًا في السبورة'));
    };
    names.forEach(n => tabs.append(el('button', { onclick: () => show(n) }, n)));
    box.append(tabs, content); show(names[0]);
    UI.win('laws', 'القوانين والثوابت العلمية', box, { w: 640, h: 620 });
  }

  /* ===== محول الوحدات ===== */
  const UNITS = {
    'الطول': { m: 1, km: 1000, cm: 0.01, mm: 0.001, 'µm': 1e-6, nm: 1e-9, in: 0.0254, ft: 0.3048, mi: 1609.344 },
    'الكتلة': { kg: 1, g: 0.001, mg: 1e-6, t: 1000, lb: 0.45359237, u: 1.66054e-27 },
    'الزمن': { s: 1, ms: 0.001, min: 60, h: 3600, 'يوم': 86400 },
    'المساحة': { 'm²': 1, 'cm²': 1e-4, 'km²': 1e6, 'mm²': 1e-6, 'هكتار': 1e4 },
    'الحجم': { 'm³': 1, L: 0.001, mL: 1e-6, 'cm³': 1e-6, 'dm³': 0.001 },
    'السرعة': { 'm/s': 1, 'km/h': 1 / 3.6, 'mi/h': 0.44704 },
    'الضغط': { Pa: 1, kPa: 1000, atm: 101325, mmHg: 133.322, bar: 1e5 },
    'الطاقة': { J: 1, kJ: 1000, cal: 4.184, kcal: 4184, kWh: 3.6e6, eV: 1.602e-19 },
    'درجة الحرارة': { '°C': 'C', K: 'K', '°F': 'F' }
  };
  function converter() {
    const cat = el('select'), a = el('input', { type: 'number', value: 1 }), ua = el('select'), ub = el('select'), out = el('div', { class: 'picked', style: { fontSize: '26px' } });
    Object.keys(UNITS).forEach(k => cat.append(el('option', {}, k)));
    const fill = () => { ua.innerHTML = ub.innerHTML = ''; Object.keys(UNITS[cat.value]).forEach((u, i) => { ua.append(el('option', {}, u)); ub.append(el('option', { selected: i === 1 || null }, u)); }); calc(); };
    const calc = () => {
      const v = parseFloat(a.value); if (isNaN(v)) return out.textContent = '';
      let r;
      if (cat.value === 'درجة الحرارة') { const toC = { '°C': x => x, K: x => x - 273.15, '°F': x => (x - 32) * 5 / 9 }, fromC = { '°C': x => x, K: x => x + 273.15, '°F': x => x * 9 / 5 + 32 }; r = fromC[ub.value](toC[ua.value](v)); }
      else r = v * UNITS[cat.value][ua.value] / UNITS[cat.value][ub.value];
      const s = Math.abs(r) >= 1e7 || (Math.abs(r) < 1e-4 && r) ? r.toExponential(4).replace(/e([+-]?\d+)/, (m, e) => '×10' + SUP(+e).replace('-', '⁻')) : +r.toPrecision(8);
      out.innerHTML = `<span class="ltr">${v} ${ua.value} = ${s} ${ub.value}</span>`;
    };
    [cat].forEach(e => e.onchange = fill);[a, ua, ub].forEach(e => e.oninput = calc);
    const box = el('div', {}, el('div', { class: 'field' }, el('label', {}, 'الكمية'), cat),
      el('div', { class: 'rowf' }, el('div', { class: 'field' }, el('label', {}, 'القيمة'), a), el('div', { class: 'field' }, el('label', {}, 'من'), ua), el('div', { class: 'field' }, el('label', {}, 'إلى'), ub)), out,
      el('button', { class: 'btn', onclick: () => App.insertFormula('تحويل وحدات', out.textContent) }, 'إدراج في السبورة'));
    UI.win('units', 'محول الوحدات', box, { w: 460, h: 400 }); fill();
  }

  /* ===== مربع بانيت (الوراثة) ===== */
  function punnett() {
    const p1 = el('input', { value: 'Aa', dir: 'ltr' }), p2 = el('input', { value: 'Aa', dir: 'ltr' }), out = el('div');
    const gametes = g => { const pairs = g.match(/[A-Za-z]{2}/g) || []; let res = ['']; pairs.forEach(p => { res = res.flatMap(r => [r + p[0], r + p[1]]); }); return res; };
    const sortG = s => (s.match(/[A-Za-z]{2}/g) || []).map(p => p[0] < p[1] ? p : p[1] + p[0]).join('');
    const combine = (a, b) => sortG([...a].map((ch, i) => ch + b[i]).join(''));
    let lastSVG = '';
    const calc = () => {
      const g1 = gametes(p1.value.trim()), g2 = gametes(p2.value.trim());
      if (!g1[0] || g1[0].length !== g2[0].length) { out.innerHTML = '<div class="notice">اكتب الطرز الجينية بنفس عدد الأزواج مثل: Aa × Aa أو AaBb × AaBb</div>'; return; }
      const cnt = {};
      const S = 70, n1 = g1.length, n2 = g2.length, W = (n1 + 1) * S + 2, H = (n2 + 1) * S + 2;
      let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Tahoma"><rect width="${W}" height="${H}" fill="#fff"/>`;
      g1.forEach((g, i) => svg += `<rect x="${(i + 1) * S + 1}" y="1" width="${S}" height="${S}" fill="#dbeafe" stroke="#1e293b"/><text x="${(i + 1.5) * S + 1}" y="${S / 2 + 8}" font-size="20" text-anchor="middle">${g}</text>`);
      g2.forEach((g, j) => svg += `<rect x="1" y="${(j + 1) * S + 1}" width="${S}" height="${S}" fill="#fef3c7" stroke="#1e293b"/><text x="${S / 2 + 1}" y="${(j + 1.5) * S + 8}" font-size="20" text-anchor="middle">${g}</text>`);
      g2.forEach((b, j) => g1.forEach((a, i) => { const z = combine(a, b); cnt[z] = (cnt[z] || 0) + 1; svg += `<rect x="${(i + 1) * S + 1}" y="${(j + 1) * S + 1}" width="${S}" height="${S}" fill="#fff" stroke="#1e293b"/><text x="${(i + 1.5) * S + 1}" y="${(j + 1.5) * S + 7}" font-size="${z.length > 4 ? 14 : 19}" text-anchor="middle">${z}</text>`; }));
      svg += `<rect x="1" y="1" width="${S}" height="${S}" fill="#f1f5f9" stroke="#1e293b"/></svg>`;
      lastSVG = svg;
      const total = n1 * n2;
      // الطرز الشكلية: سائد إذا وجد حرف كبير في كل زوج
      const ph = {}; Object.entries(cnt).forEach(([z, c]) => { const k = (z.match(/../g)).map(p => p[0] === p[0].toUpperCase() ? p[0].toUpperCase() + '_' : p).join(''); ph[k] = (ph[k] || 0) + c; });
      out.innerHTML = `<div style="direction:ltr;overflow:auto">${svg}</div>
        <p><b>نسبة الطرز الجينية:</b> <span class="ltr">${Object.entries(cnt).map(([z, c]) => `${z} : ${c}/${total}`).join(' ، ')}</span></p>
        <p><b>نسبة الطرز الشكلية:</b> <span class="ltr">${Object.entries(ph).sort((a, b) => b[1] - a[1]).map(([z, c]) => `${z} = ${c}`).join(' : ')}</span> (الشرطة _ تعني أي أليل)</p>`;
    };
    p1.oninput = p2.oninput = calc;
    const box = el('div', {}, el('div', { class: 'rowf' }, el('div', { class: 'field' }, el('label', {}, 'الأب الأول'), p1), el('b', {}, '×'), el('div', { class: 'field' }, el('label', {}, 'الأب الثاني'), p2)), out,
      el('button', { class: 'btn', onclick: () => lastSVG && App.insertSVG(lastSVG, 420) }, 'إدراج المربع في السبورة'));
    UI.win('punnett', 'مربع بانيت - الوراثة', box, { w: 560, h: 620 }); calc();
  }

  /* ===== الأيونات الشائعة ===== */
  function ions() {
    const list = [['أمونيوم', 'NH₄⁺'], ['هيدرونيوم', 'H₃O⁺'], ['هيدروكسيد', 'OH⁻'], ['نترات', 'NO₃⁻'], ['نتريت', 'NO₂⁻'], ['بيكربونات', 'HCO₃⁻'], ['خلات (أسيتات)', 'CH₃COO⁻'],
      ['بيرمنجنات', 'MnO₄⁻'], ['كلورات', 'ClO₃⁻'], ['هيبوكلوريت', 'ClO⁻'], ['سيانيد', 'CN⁻'], ['كربونات', 'CO₃²⁻'], ['كبريتات', 'SO₄²⁻'], ['كبريتيت', 'SO₃²⁻'],
      ['كرومات', 'CrO₄²⁻'], ['ثنائي كرومات', 'Cr₂O₇²⁻'], ['أكسالات', 'C₂O₄²⁻'], ['فوسفات', 'PO₄³⁻'], ['هيدروجين فوسفات', 'HPO₄²⁻'], ['ثنائي هيدروجين فوسفات', 'H₂PO₄⁻']];
    const t = el('table', { class: 'lawt' }); t.innerHTML = '<tr><th>الأيون</th><th>الصيغة</th></tr>' + list.map(([a, b]) => `<tr><td>${a}</td><td><span class="formula">${b}</span></td></tr>`).join('');
    UI.win('ions', 'الأيونات متعددة الذرات', el('div', {}, t, el('button', { class: 'btn', style: { marginTop: '10px' }, onclick: () => App.insertHTMLCard('الأيونات متعددة الذرات', t.outerHTML) }, 'إدراج في السبورة')), { w: 420, h: 560 });
  }

  /* ===== رسومات علمية جاهزة (SVG) ===== */
  const S = '#1e293b';
  const sv = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="${S}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" font-family="Tahoma">${body}</svg>`;
  const T = (x, y, t, s = 13) => `<text x="${x}" y="${y}" font-size="${s}" fill="${S}" stroke="none" text-anchor="middle">${t}</text>`;
  const STAMPS = {
    'أدوات المختبر (كيمياء)': {
      'كأس زجاجية': sv(120, 140, `<path d="M20 15h80M25 15v105a10 10 0 0010 10h50a10 10 0 0010-10V15"/><path d="M27 70h66v50a8 8 0 01-8 8H35a8 8 0 01-8-8z" fill="#bfdbfe" stroke="none"/><path d="M80 40h15M85 60h10M80 80h15M85 100h10" stroke-width="2"/>`),
      'دورق مخروطي': sv(120, 150, `<path d="M45 10h30M48 10v45L12 132a6 6 0 005 9h86a6 6 0 005-9L72 55V10"/><path d="M30 100h60l17 32H13z" fill="#bbf7d0" stroke="none"/>`),
      'دورق دائري': sv(120, 150, `<path d="M48 10h24M50 10v50a45 45 0 1020 0V10"/><path d="M18 100a42 42 0 0084 0z" fill="#fde68a" stroke="none"/>`),
      'أنبوب اختبار': sv(50, 150, `<path d="M10 10h30M14 10v115a11 11 0 0022 0V10"/><path d="M15 80h20v45a10 10 0 01-20 0z" fill="#fecaca" stroke="none"/>`),
      'مخبار مدرج': sv(70, 170, `<path d="M15 10h40M20 10v145M50 10v145M8 158h54"/><path d="M21 80h28v74H21z" fill="#bfdbfe" stroke="none"/><path d="M20 30h12M20 50h18M20 70h12M20 90h18M20 110h12M20 130h18" stroke-width="2"/>`),
      'سحاحة': sv(60, 200, `<path d="M22 5v150M38 5v150M22 155l6 12h4l6-12M30 167v25M18 162h24"/><path d="M23 40h14v114H23z" fill="#c7d2fe" stroke="none"/><path d="M22 30h8M22 50h8M22 70h8M22 90h8M22 110h8M22 130h8" stroke-width="2"/>`),
      'ماصة': sv(40, 200, `<path d="M20 5v55M12 60a8 8 0 0016 0v-0M12 60v40h16V60M20 100v95"/><path d="M14 75h12v24H14z" fill="#bae6fd" stroke="none"/>`),
      'قمع': sv(120, 150, `<path d="M10 15h100L68 75v65H52V75z"/><path d="M28 30h64L65 60H55z" fill="#e9d5ff" stroke="none"/>`),
      'موقد بنزن': sv(110, 170, `<path d="M45 60h20v90H45zM20 150h70v12H20z"/><path d="M55 58c-14-12-8-30 0-48 8 18 14 36 0 48z" fill="#fdba74"/><path d="M55 52c-6-6-3-14 0-22 3 8 6 16 0 22z" fill="#60a5fa" stroke="none"/><path d="M45 120h-20"/>`),
      'ميزان حرارة': sv(40, 180, `<path d="M14 10a6 6 0 0112 0v125a14 14 0 11-12 0z"/><circle cx="20" cy="148" r="9" fill="#ef4444" stroke="none"/><path d="M20 140V60" stroke="#ef4444" stroke-width="5"/><path d="M26 30h6M26 50h6M26 70h6M26 90h6M26 110h6" stroke-width="2"/>`),
      'قطارة': sv(40, 150, `<path d="M12 10a8 8 0 0116 0v35H12zM14 45h12l-3 85h-6zM20 130v10"/><path d="M12 10a8 8 0 0116 0v35H12z" fill="#f87171"/>`),
      'طبق بتري': sv(150, 70, `<ellipse cx="75" cy="30" rx="65" ry="18"/><path d="M10 30v15c0 10 29 18 65 18s65-8 65-18V30"/><ellipse cx="75" cy="40" rx="55" ry="13" fill="#fef9c3" stroke="none"/>`),
      'حامل ثلاثي وشبكة': sv(140, 140, `<path d="M15 30h110M30 30l-15 100M110 30l15 100M70 30v100" /><path d="M20 22h100" stroke-dasharray="4 4"/>`),
      'ميزان إلكتروني': sv(150, 100, `<rect x="10" y="40" width="130" height="50" rx="8"/><rect x="40" y="55" width="70" height="22" rx="3" fill="#dcfce7"/>${T(75, 71, '0.00 g')}<path d="M35 40v-12h80v12M30 28h90"/>`)
    },
    'الكهرباء والفيزياء': {
      'خلية/بطارية': sv(120, 60, `<path d="M5 30h45M70 30h45M50 10v40M62 20v20" stroke-width="4"/>${T(42, 10, '+', 16)}${T(75, 15, '−', 16)}`),
      'مقاومة': sv(140, 50, `<path d="M5 25h30M105 25h30"/><rect x="35" y="12" width="70" height="26"/>`),
      'مقاومة متغيرة': sv(140, 70, `<path d="M5 35h30M105 35h30"/><rect x="35" y="22" width="70" height="26"/><path d="M40 62L100 10"/><path d="M100 10l-12 2 6 8z" fill="${S}"/>`),
      'مصباح': sv(120, 80, `<path d="M5 40h30M85 40h30"/><circle cx="60" cy="40" r="25"/><path d="M42 22l36 36M78 22L42 58"/>`),
      'مفتاح مفتوح': sv(140, 60, `<path d="M5 40h35M100 40h35M40 40l55-25"/><circle cx="40" cy="40" r="4" fill="${S}"/><circle cx="100" cy="40" r="4" fill="${S}"/>`),
      'مفتاح مغلق': sv(140, 60, `<path d="M5 40h130"/><circle cx="40" cy="40" r="4" fill="${S}"/><circle cx="100" cy="40" r="4" fill="${S}"/>`),
      'أميتر': sv(120, 80, `<path d="M5 40h30M85 40h30"/><circle cx="60" cy="40" r="25"/>${T(60, 48, 'A', 24)}`),
      'فولتميتر': sv(120, 80, `<path d="M5 40h30M85 40h30"/><circle cx="60" cy="40" r="25"/>${T(60, 48, 'V', 24)}`),
      'جلفانوميتر': sv(120, 80, `<path d="M5 40h30M85 40h30"/><circle cx="60" cy="40" r="25"/>${T(60, 48, 'G', 24)}`),
      'مكثف': sv(120, 60, `<path d="M5 30h48M67 30h48M53 8v44M67 8v44" stroke-width="4"/>`),
      'ملف (محث)': sv(150, 50, `<path d="M5 30h20c0-25 20-25 20 0 0-25 20-25 20 0 0-25 20-25 20 0 0-25 20-25 20 0h40"/>`),
      'تأريض': sv(70, 80, `<path d="M35 5v40M10 45h50M18 55h34M26 65h18"/>`),
      'عدسة محدبة': sv(80, 160, `<path d="M40 10c25 35 25 105 0 140-25-35-25-105 0-140z" fill="#dbeafe"/><path d="M5 80h70" stroke-dasharray="6 5" stroke-width="1.5"/>`),
      'عدسة مقعرة': sv(80, 160, `<path d="M20 10h40c-15 35-15 105 0 140H20c15-35 15-105 0-140z" fill="#dbeafe"/><path d="M0 80h80" stroke-dasharray="6 5" stroke-width="1.5"/>`),
      'مرآة مستوية': sv(60, 160, `<path d="M30 10v140" stroke-width="5"/><path d="M33 20l12-10M33 40l12-10M33 60l12-10M33 80l12-10M33 100l12-10M33 120l12-10M33 140l12-10" stroke-width="2"/>`),
      'مرآة مقعرة': sv(80, 160, `<path d="M55 10c-30 35-30 105 0 140" stroke-width="5"/><path d="M5 80h70" stroke-dasharray="6 5" stroke-width="1.5"/>`),
      'مستوى مائل': sv(220, 130, `<path d="M10 120h200L10 30z" fill="#f1f5f9"/><rect x="70" y="44" width="40" height="30" transform="rotate(24 90 59)" fill="#fde68a"/><path d="M40 120a30 30 0 00-6-18" stroke-width="2"/>${T(55, 112, 'θ', 15)}`),
      'بكرة': sv(120, 170, `<path d="M20 10h80M60 10v20"/><circle cx="60" cy="50" r="20"/><circle cx="60" cy="50" r="4" fill="${S}"/><path d="M40 50v70M80 50v90"/><rect x="25" y="120" width="30" height="30" fill="#fde68a"/><rect x="65" y="140" width="30" height="24" fill="#bbf7d0"/>`),
      'نابض وكتلة': sv(100, 190, `<path d="M10 8h80M50 8v12l-15 8 30 12-30 12 30 12-30 12 30 12-15 8v12"/><rect x="28" y="118" width="44" height="44" fill="#bfdbfe"/>${T(50, 145, 'm', 18)}`),
      'مغناطيس': sv(180, 60, `<rect x="10" y="10" width="80" height="40" fill="#ef4444"/><rect x="90" y="10" width="80" height="40" fill="#3b82f6"/>${T(50, 37, 'N', 20)}${T(130, 37, 'S', 20)}`),
      'بندول بسيط': sv(140, 170, `<path d="M20 10h100M70 10l35 120" /><path d="M70 10v130" stroke-dasharray="5 5" stroke-width="1.5"/><circle cx="105" cy="138" r="14" fill="#fde68a"/>${T(80, 60, 'L', 15)}`)
    },
    'الأحياء': {
      'خلية حيوانية': sv(260, 200, `<ellipse cx="130" cy="100" rx="120" ry="88" fill="#fde2e4"/><circle cx="125" cy="95" r="32" fill="#c4b5fd"/><circle cx="120" cy="92" r="10" fill="#7c3aed" stroke="none"/>
        <ellipse cx="60" cy="70" rx="22" ry="11" fill="#fdba74" transform="rotate(-20 60 70)"/><path d="M44 72c6-6 10 6 16-2s10 6 16 0" stroke-width="1.5"/><ellipse cx="190" cy="140" rx="22" ry="11" fill="#fdba74" transform="rotate(25 190 140)"/>
        <path d="M175 60c10 6 20 6 30 0M172 70c13 6 26 6 38 0M175 80c10 5 20 5 30 0" stroke-width="2"/><circle cx="80" cy="140" r="4" fill="${S}"/><circle cx="95" cy="150" r="4" fill="${S}"/><circle cx="160" cy="50" r="7" fill="#86efac"/>
        ${T(125, 140, 'النواة', 12)}${T(60, 100, 'ميتوكوندريا', 11)}${T(190, 100, 'جهاز جولجي', 11)}${T(85, 168, 'رايبوسومات', 11)}${T(160, 38, 'جسم حال', 10)}`),
      'خلية نباتية': sv(260, 200, `<rect x="8" y="8" width="244" height="184" rx="14" fill="#dcfce7" stroke-width="5"/><rect x="18" y="18" width="224" height="164" rx="10" fill="#f0fdf4"/>
        <rect x="70" y="60" width="110" height="80" rx="30" fill="#bae6fd"/><circle cx="200" cy="55" r="22" fill="#c4b5fd"/><circle cx="198" cy="53" r="7" fill="#7c3aed" stroke="none"/>
        <ellipse cx="45" cy="50" rx="18" ry="10" fill="#22c55e"/><ellipse cx="45" cy="150" rx="18" ry="10" fill="#22c55e"/><ellipse cx="210" cy="150" rx="18" ry="10" fill="#22c55e"/>
        ${T(125, 105, 'فجوة عصارية', 13)}${T(200, 92, 'النواة', 11)}${T(45, 78, 'بلاستيدات', 11)}${T(130, 198, 'جدار خلوي', 11)}`),
      'جزيء DNA': sv(140, 260, `<path d="M30 10c0 40 80 40 80 80s-80 40-80 80 80 40 80 80" stroke="#2563eb" stroke-width="5"/><path d="M110 10c0 40-80 40-80 80s80 40 80 80-80 40-80 80" stroke="#dc2626" stroke-width="5"/>
        <path d="M42 30h56M60 50h20M42 110h56M60 130h20M42 190h56M60 210h20M38 70h64M38 150h64M38 230h64" stroke-width="3" stroke="#475569"/>`),
      'خلية بكتيرية': sv(260, 140, `<rect x="20" y="25" width="200" height="90" rx="45" fill="#fef3c7"/><rect x="28" y="33" width="184" height="74" rx="37" fill="#fff7ed" stroke-width="1.5"/><path d="M60 70c20-30 40 30 60 0s40 30 60 0" stroke="#7c3aed"/><path d="M220 70c15 0 15-20 30-20" stroke-width="2"/><circle cx="90" cy="55" r="3" fill="${S}"/><circle cx="150" cy="90" r="3" fill="${S}"/>${T(120, 128, 'خلية بدائية النواة', 12)}`),
      'خلية عصبية': sv(300, 120, `<circle cx="50" cy="60" r="26" fill="#fbcfe8"/><circle cx="50" cy="60" r="8" fill="#9d174d" stroke="none"/><path d="M30 42L10 20M28 75L8 98M50 34V8M70 42l15-25"/><path d="M76 60h170" stroke-width="5"/><path d="M100 54v12M130 54v12M160 54v12M190 54v12M220 54v12" stroke="#f59e0b" stroke-width="8"/><path d="M246 60l30-25M246 60l35 0M246 60l30 25"/>`),
      'ورقة نبات': sv(180, 220, `<path d="M90 210V40M90 10c60 40 70 120 0 170C20 130 30 50 90 10z" fill="#bbf7d0"/><path d="M90 60l35-20M90 90l40-20M90 120l35-20M90 60L55 40M90 90L50 70M90 120L55 100" stroke-width="2"/>`)
    }
  };
  function stamps() {
    const box = el('div'); const tabs = el('div', { class: 'tabs' }); const grid = el('div', { class: 'stamp-grid' });
    const show = cat => {
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.textContent === cat)); grid.innerHTML = '';
      Object.entries(STAMPS[cat]).forEach(([n, s]) => grid.append(el('div', { class: 'stamp', onclick: () => { const w = +s.match(/width="(\d+)"/)[1]; App.insertSVG(s, Math.max(110, w * 1.1)); } }, el('img', { src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) }), el('div', {}, n))));
    };
    Object.keys(STAMPS).forEach(k => tabs.append(el('button', { onclick: () => show(k) }, k)));
    box.append(el('div', { class: 'notice' }, 'اضغط على أي رسمة لإدراجها في السبورة، ثم حرّكها وغيّر حجمها بأداة التحديد. يمكن الكتابة فوقها بالقلم.'), tabs, grid);
    UI.win('stamps', 'رسومات علمية جاهزة', box, { w: 640, h: 600 }); show(Object.keys(STAMPS)[0]);
  }
  return { periodicTable, molarMass, laws, converter, punnett, ions, stamps, SYM, AR, MASS, config, parseFormula };
})();
