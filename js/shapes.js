/* مكتبة الأشكال الهندسية: ثنائية وثلاثية الأبعاد وأشكال رياضية */
const Shapes = (() => {
  const LIST = [
    // خطوط
    { k: 'line', n: 'خط مستقيم', c: 'lines' }, { k: 'arrow', n: 'سهم', c: 'lines' }, { k: 'darrow', n: 'سهم مزدوج', c: 'lines' },
    { k: 'dline', n: 'خط متقطع', c: 'lines' }, { k: 'segment', n: 'قطعة مستقيمة', c: 'lines' }, { k: 'ray', n: 'شعاع', c: 'lines' },
    // ثنائية الأبعاد
    { k: 'rect', n: 'مستطيل', c: '2d' }, { k: 'square', n: 'مربع', c: '2d', sq: 1 }, { k: 'circle', n: 'دائرة', c: '2d', sq: 1 },
    { k: 'ellipse', n: 'شكل بيضاوي', c: '2d' }, { k: 'triangle', n: 'مثلث متطابق الضلعين', c: '2d' },
    { k: 'eqtri', n: 'مثلث متطابق الأضلاع', c: '2d', eq: 1 }, { k: 'rtri', n: 'مثلث قائم', c: '2d' }, { k: 'scalene', n: 'مثلث مختلف الأضلاع', c: '2d' },
    { k: 'para', n: 'متوازي أضلاع', c: '2d' }, { k: 'trap', n: 'شبه منحرف', c: '2d' }, { k: 'rtrap', n: 'شبه منحرف قائم', c: '2d' },
    { k: 'rhombus', n: 'معين', c: '2d' }, { k: 'kite', n: 'طائرة ورقية', c: '2d' }, { k: 'pent', n: 'خماسي منتظم', c: '2d', sq: 1 },
    { k: 'hex', n: 'سداسي منتظم', c: '2d', sq: 1 }, { k: 'oct', n: 'ثماني منتظم', c: '2d', sq: 1 }, { k: 'polygon', n: 'مضلع منتظم (ن)', c: '2d', sq: 1, param: 'sides' },
    { k: 'star', n: 'نجمة', c: '2d', sq: 1 }, { k: 'semi', n: 'نصف دائرة', c: '2d' }, { k: 'sector', n: 'قطاع دائري', c: '2d', sq: 1 },
    { k: 'ring', n: 'حلقة دائرية', c: '2d', sq: 1 }, { k: 'heart', n: 'قلب', c: '2d' },
    // رياضيات
    { k: 'axes', n: 'مستوى إحداثي', c: 'math' }, { k: 'axes1', n: 'ربع أول', c: 'math' }, { k: 'grid', n: 'شبكة مربعات', c: 'math' },
    { k: 'numline', n: 'خط الأعداد', c: 'math', param: 'range' }, { k: 'angle', n: 'زاوية (بالقياس)', c: 'math' },
    { k: 'rangle', n: 'زاوية قائمة', c: 'math' }, { k: 'circleR', n: 'دائرة بنصف قطرها', c: 'math', sq: 1 },
    { k: 'circleD', n: 'دائرة بقطرها ووتر', c: 'math', sq: 1 }, { k: 'triH', n: 'مثلث بارتفاعه', c: 'math' },
    { k: 'fcircle', n: 'دائرة كسور', c: 'math', sq: 1, param: 'parts' }, { k: 'fbar', n: 'شريط كسور', c: 'math', param: 'parts' },
    { k: 'table', n: 'جدول', c: 'math', param: 'cells' }, { k: 'brace', n: 'قوس معقوف', c: 'math' },
    // ثلاثية الأبعاد
    { k: 'cube', n: 'مكعب', c: '3d', sq: 1 }, { k: 'cuboid', n: 'متوازي مستطيلات', c: '3d' }, { k: 'cylinder', n: 'أسطوانة', c: '3d' },
    { k: 'cone', n: 'مخروط', c: '3d' }, { k: 'sphere', n: 'كرة', c: '3d', sq: 1 }, { k: 'hemisphere', n: 'نصف كرة', c: '3d' },
    { k: 'pyramid', n: 'هرم رباعي', c: '3d' }, { k: 'tpyramid', n: 'هرم ثلاثي', c: '3d' }, { k: 'prism', n: 'منشور ثلاثي', c: '3d' },
    { k: 'hprism', n: 'منشور سداسي', c: '3d' }, { k: 'frustum', n: 'مخروط ناقص', c: '3d' }, { k: 'cuboidNet', n: 'شبكة مكعب', c: '3d' }
  ];
  const BY = Object.fromEntries(LIST.map(s => [s.k, s]));
  const CATS = { lines: 'خطوط وأسهم', '2d': 'أشكال ثنائية الأبعاد', math: 'أدوات رياضية', '3d': 'مجسمات ثلاثية الأبعاد' };

  function poly(ctx, pts, close = true) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (close) ctx.closePath();
  }
  function reg(cx, cy, r, n, rot = -Math.PI / 2) {
    const a = [];
    for (let i = 0; i < n; i++) a.push([cx + r * Math.cos(rot + i * 2 * Math.PI / n), cy + r * Math.sin(rot + i * 2 * Math.PI / n)]);
    return a;
  }
  function head(ctx, x1, y1, x2, y2, s) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.save(); ctx.setLineDash([]); ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - s * Math.cos(a - 0.42), y2 - s * Math.sin(a - 0.42));
    ctx.lineTo(x2 - s * Math.cos(a + 0.42), y2 - s * Math.sin(a + 0.42));
    ctx.closePath(); ctx.fillStyle = ctx.strokeStyle; ctx.fill(); ctx.restore();
  }
  function dashed(ctx, lw, fn) {
    ctx.save(); ctx.setLineDash([Math.max(4, lw * 2.5), Math.max(4, lw * 2.5)]); ctx.globalAlpha *= 0.85;
    ctx.beginPath(); fn(); ctx.stroke(); ctx.restore();
  }
  function solid(ctx, fn) { ctx.beginPath(); fn(); ctx.stroke(); }
  function rightMark(ctx, vx, vy, ax, ay, bx, by, s) {
    const l1 = Math.hypot(ax - vx, ay - vy) || 1, l2 = Math.hypot(bx - vx, by - vy) || 1;
    const u = [(ax - vx) / l1 * s, (ay - vy) / l1 * s], v = [(bx - vx) / l2 * s, (by - vy) / l2 * s];
    ctx.save(); ctx.setLineDash([]); ctx.lineWidth = Math.max(1, ctx.lineWidth * 0.6); ctx.beginPath();
    ctx.moveTo(vx + u[0], vy + u[1]); ctx.lineTo(vx + u[0] + v[0], vy + u[1] + v[1]); ctx.lineTo(vx + v[0], vy + v[1]);
    ctx.stroke(); ctx.restore();
  }
  function label(ctx, txt, x, y, size, color) {
    ctx.save(); ctx.setLineDash([]); ctx.fillStyle = color; ctx.font = `${size}px "Segoe UI",Tahoma,sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.fillText(txt, x, y); ctx.restore();
  }
  /* تسمية تدريج المحاور: أعداد، مضاعفات π، أو درجات */
  function axisLabel(i, tick, fmt) {
    if (fmt === 'pi') {
      const q = Math.round(i * tick / (Math.PI / 2) * 1e6) / 1e6; // بوحدات π/2
      if (Number.isInteger(q)) {
        if (q % 2 === 0) { const m = q / 2; return arNum((m === 1 ? '' : m === -1 ? '−' : String(m).replace('-', '−')) + 'π'); }
        return arNum((q === 1 ? '' : q === -1 ? '−' : String(q).replace('-', '−')) + 'π/2');
      }
      const q4 = Math.round(i * tick / (Math.PI / 4)); return arNum((q4 === 1 ? '' : q4 === -1 ? '−' : String(q4).replace('-', '−')) + 'π/4');
    }
    const v = +(i * tick).toFixed(6);
    return arNum(String(v).replace('-', '−')) + (fmt === 'deg' ? '°' : '');
  }
  function stepFor(w, h) { const m = Math.min(w, h); return Math.max(14, Math.round(m / 12)); }

  /* رسم الشكل: o = {kind,x1,y1,x2,y2,color,width,fill,dash,n} */
  function draw(ctx, o) {
    const { x1, y1, x2, y2 } = o;
    const x = Math.min(x1, x2), y = Math.min(y1, y2), w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
    const cx = x + w / 2, cy = y + h / 2, lw = o.width || 3, col = o.color || '#111';
    ctx.save();
    ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (o.dash) ctx.setLineDash([lw * 3, lw * 2.2]);
    const fs = Math.max(12, Math.min(28, lw * 4 + 8));
    const fillIt = () => { if (o.fill) { ctx.save(); ctx.fillStyle = o.fill; ctx.fill(o.kind === 'ring' ? 'evenodd' : 'nonzero'); ctx.restore(); } };
    const shape = (fn) => { ctx.beginPath(); fn(); fillIt(); ctx.stroke(); };
    const k = o.kind;
    switch (k) {
      case 'line': case 'dline': case 'segment': case 'ray':
        if (k === 'dline') ctx.setLineDash([lw * 3, lw * 2.2]);
        solid(ctx, () => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); });
        if (k === 'segment') { ctx.fillStyle = col; [[x1, y1], [x2, y2]].forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], lw * 1.4 + 2, 0, 7); ctx.fill(); }); }
        if (k === 'ray') { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x1, y1, lw * 1.4 + 2, 0, 7); ctx.fill(); head(ctx, x1, y1, x2, y2, Math.max(12, lw * 4)); }
        break;
      case 'arrow': solid(ctx, () => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }); head(ctx, x1, y1, x2, y2, Math.max(12, lw * 4)); break;
      case 'darrow': solid(ctx, () => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }); head(ctx, x1, y1, x2, y2, Math.max(12, lw * 4)); head(ctx, x2, y2, x1, y1, Math.max(12, lw * 4)); break;
      case 'rect': case 'square': shape(() => ctx.rect(x, y, w, h)); break;
      case 'circle': case 'ellipse': shape(() => ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2)); break;
      case 'triangle': case 'eqtri': shape(() => poly(ctx, [[cx, y], [x + w, y + h], [x, y + h]])); break;
      case 'rtri': shape(() => poly(ctx, [[x1, y1], [x1, y2], [x2, y2]])); rightMark(ctx, x1, y2, x1, y1, x2, y2, Math.min(w, h) * 0.14 + 4); break;
      case 'scalene': shape(() => poly(ctx, [[x + w * 0.3, y], [x + w, y + h], [x, y + h]])); break;
      case 'para': shape(() => poly(ctx, [[x + w * 0.25, y], [x + w, y], [x + w * 0.75, y + h], [x, y + h]])); break;
      case 'trap': shape(() => poly(ctx, [[x + w * 0.25, y], [x + w * 0.75, y], [x + w, y + h], [x, y + h]])); break;
      case 'rtrap': shape(() => poly(ctx, [[x, y], [x + w * 0.6, y], [x + w, y + h], [x, y + h]]));
        rightMark(ctx, x, y + h, x, y, x + w, y + h, Math.min(w, h) * 0.12 + 4); rightMark(ctx, x, y, x, y + h, x + w, y, Math.min(w, h) * 0.12 + 4); break;
      case 'rhombus': shape(() => poly(ctx, [[cx, y], [x + w, cy], [cx, y + h], [x, cy]])); break;
      case 'kite': shape(() => poly(ctx, [[cx, y], [x + w, y + h * 0.33], [cx, y + h], [x, y + h * 0.33]])); break;
      case 'pent': shape(() => poly(ctx, reg(cx, cy, Math.min(w, h) / 2, 5))); break;
      case 'hex': shape(() => poly(ctx, reg(cx, cy, Math.min(w, h) / 2, 6, 0))); break;
      case 'oct': shape(() => poly(ctx, reg(cx, cy, Math.min(w, h) / 2, 8, Math.PI / 8))); break;
      case 'polygon': shape(() => poly(ctx, reg(cx, cy, Math.min(w, h) / 2, Math.max(3, o.n || 7)))); break;
      case 'star': {
        const R = Math.min(w, h) / 2, pts = [];
        for (let i = 0; i < 10; i++) { const r = i % 2 ? R * 0.4 : R, a = -Math.PI / 2 + i * Math.PI / 5; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
        shape(() => poly(ctx, pts)); break;
      }
      case 'semi': shape(() => { ctx.ellipse(cx, y + h, w / 2, h, 0, Math.PI, Math.PI * 2); ctx.closePath(); }); break;
      case 'sector': { const r = Math.min(w, h) / 2; shape(() => { ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 6); ctx.closePath(); }); break; }
      case 'ring': { const r = Math.min(w, h) / 2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.moveTo(cx + r * 0.55, cy); ctx.arc(cx, cy, r * 0.55, 0, 7, true); fillIt(); ctx.stroke(); break; }
      case 'heart': shape(() => {
        ctx.moveTo(cx, y + h * 0.3);
        ctx.bezierCurveTo(cx, y, x, y, x, y + h * 0.32); ctx.bezierCurveTo(x, y + h * 0.62, cx, y + h * 0.8, cx, y + h);
        ctx.bezierCurveTo(cx, y + h * 0.8, x + w, y + h * 0.62, x + w, y + h * 0.32); ctx.bezierCurveTo(x + w, y, cx, y, cx, y + h * 0.3);
      }); break;
      case 'axes': case 'axes1': {
        const stX = o.units ? w / o.units : stepFor(w, h), stY = o.unitsY ? h / o.unitsY : stX;
        const ox = o.units ? x + w * o.fx : k === 'axes1' ? x + stX : cx, oy = o.units ? y + h * o.fy : k === 'axes1' ? y + h - stY : cy;
        ctx.save(); ctx.setLineDash([]); ctx.lineWidth = 1; ctx.strokeStyle = col; ctx.globalAlpha = 0.22; ctx.beginPath();
        for (let gx = ox; gx <= x + w + 0.1; gx += stX) { ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); }
        for (let gx = ox - stX; gx >= x - 0.1; gx -= stX) { ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); }
        for (let gy = oy; gy <= y + h + 0.1; gy += stY) { ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); }
        for (let gy = oy - stY; gy >= y - 0.1; gy -= stY) { ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); }
        ctx.stroke(); ctx.restore();
        ctx.lineWidth = Math.max(1.5, lw * 0.6);
        solid(ctx, () => { ctx.moveTo(k === 'axes1' ? ox : x, oy); ctx.lineTo(x + w, oy); ctx.moveTo(ox, k === 'axes1' ? oy : y + h); ctx.lineTo(ox, y); });
        head(ctx, x, oy, x + w + 2, oy, 10); head(ctx, ox, y + h, ox, y - 2, 10);
        if (k === 'axes') head(ctx, x + w, oy, x - 2, oy, 10), head(ctx, ox, y, ox, y + h + 2, 10);
        const f = Math.max(9, Math.min(16, Math.min(stX, stY) * 0.5));
        const lx = i => axisLabel(i, o.xTick || 1, o.xFmt), ly = i => axisLabel(i, o.yTick || 1, o.yFmt);
        const skipX = Math.max(1, Math.ceil((o.xFmt === 'pi' ? 34 : o.xFmt === 'deg' ? 34 : 18) / stX)), skipY = Math.max(1, Math.ceil(16 / stY));
        ctx.save(); ctx.fillStyle = col; ctx.font = `${f}px Tahoma,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.direction = 'ltr';
        let i = 1; for (let gx = ox + stX; gx < x + w - stX * 0.5; gx += stX, i++) if (i % skipX === 0) ctx.fillText(lx(i), gx, oy + 3);
        i = -1; for (let gx = ox - stX; gx > x + stX * 0.5; gx -= stX, i--) if (i % skipX === 0) ctx.fillText(lx(i), gx, oy + 3);
        ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        i = 1; for (let gy = oy - stY; gy > y + stY * 0.5; gy -= stY, i++) if (i % skipY === 0) ctx.fillText(ly(i), ox - 4, gy);
        i = -1; for (let gy = oy + stY; gy < y + h - stY * 0.5; gy += stY, i--) if (i % skipY === 0) ctx.fillText(ly(i), ox - 4, gy);
        ctx.fillText(arNum('0'), ox - 4, oy + f * 0.7);
        ctx.font = `italic ${f + 3}px "Times New Roman",serif`; ctx.fillText('x', x + w - 2, oy - f); ctx.textAlign = 'left'; ctx.fillText('y', ox + 6, y + f * 0.6);
        ctx.restore(); break;
      }
      case 'grid': {
        const st = stepFor(w, h) * 1.4; ctx.save(); ctx.setLineDash([]); ctx.lineWidth = Math.max(1, lw * 0.4); ctx.beginPath();
        for (let gx = x; gx <= x + w + 0.1; gx += st) { ctx.moveTo(gx, y); ctx.lineTo(gx, y + Math.floor(h / st) * st); }
        for (let gy = y; gy <= y + h + 0.1; gy += st) { ctx.moveTo(x, gy); ctx.lineTo(x + Math.floor(w / st) * st, gy); }
        ctx.stroke(); ctx.restore(); break;
      }
      case 'numline': {
        const n = Math.max(1, o.n || 5), cnt = n * 2, st = w / (cnt + 1.2), sx = cx - st * n;
        solid(ctx, () => { ctx.moveTo(x, cy); ctx.lineTo(x + w, cy); }); head(ctx, x + 2, cy, x + w, cy, 11); head(ctx, x + w - 2, cy, x, cy, 11);
        ctx.save(); ctx.setLineDash([]); ctx.fillStyle = col; ctx.font = `${Math.max(11, Math.min(22, st * 0.45))}px Tahoma`; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.direction = 'ltr';
        for (let i = -n; i <= n; i++) { const tx = sx + (i + n) * st; ctx.beginPath(); ctx.moveTo(tx, cy - 8); ctx.lineTo(tx, cy + 8); ctx.stroke(); ctx.fillText(arNum(String(i).replace('-', '−')), tx, cy + 12); }
        ctx.restore(); break;
      }
      case 'angle': {
        const vx = x1, vy = y2, ax = x2, ay = y2, bx = x2, by = y1;
        const bxr = vx + (bx - vx) * 0.75; // الضلع الثاني مائل
        solid(ctx, () => { ctx.moveTo(ax, ay); ctx.lineTo(vx, vy); ctx.lineTo(bxr, by); });
        const a1 = Math.atan2(ay - vy, ax - vx), a2 = Math.atan2(by - vy, bxr - vx);
        const r = Math.min(w, h) * 0.22 + 8; let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        ctx.save(); ctx.setLineDash([]); ctx.lineWidth = Math.max(1, lw * 0.6); ctx.beginPath(); ctx.arc(vx, vy, r, a1, a2, d < 0); ctx.stroke(); ctx.restore();
        const deg = Math.round(Math.abs(d) * 180 / Math.PI), am = a1 + d / 2;
        label(ctx, arNum(deg) + '°', vx + (r + fs) * Math.cos(am), vy + (r + fs) * Math.sin(am), fs, col); break;
      }
      case 'rangle': solid(ctx, () => { ctx.moveTo(x2, y2); ctx.lineTo(x1, y2); ctx.lineTo(x1, y1); }); rightMark(ctx, x1, y2, x2, y2, x1, y1, Math.min(w, h) * 0.15 + 5); break;
      case 'circleR': case 'circleD': {
        const r = Math.min(w, h) / 2; shape(() => ctx.arc(cx, cy, r, 0, Math.PI * 2));
        ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, lw + 1.5, 0, 7); ctx.fill(); ctx.restore();
        if (k === 'circleR') { solid(ctx, () => { ctx.moveTo(cx, cy); ctx.lineTo(cx + r, cy); }); label(ctx, 'نق', cx + r / 2, cy - fs * 0.8, fs, col); label(ctx, 'م', cx - fs * 0.6, cy + fs * 0.7, fs, col); }
        else {
          solid(ctx, () => { ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); }); label(ctx, 'القطر', cx + r * 0.45, cy - fs * 0.8, fs * 0.85, col);
          const a = 1.1, b = 2.3; solid(ctx, () => { ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); ctx.lineTo(cx + r * Math.cos(b), cy + r * Math.sin(b)); });
          label(ctx, 'وتر', cx, cy + r * Math.sin(1.7) - fs * 0.9, fs * 0.85, col);
        }
        break;
      }
      case 'triH': {
        const ax = x + w * 0.35; shape(() => poly(ctx, [[ax, y], [x + w, y + h], [x, y + h]]));
        dashed(ctx, lw, () => { ctx.moveTo(ax, y); ctx.lineTo(ax, y + h); });
        rightMark(ctx, ax, y + h, ax, y, x + w, y + h, Math.min(w, h) * 0.1 + 4);
        label(ctx, 'ع', ax + fs * 0.7, cy, fs, col); label(ctx, 'ق', cx, y + h + fs * 0.8, fs, col); break;
      }
      case 'fcircle': {
        const r = Math.min(w, h) / 2, n = Math.max(2, o.n || 4); shape(() => ctx.arc(cx, cy, r, 0, Math.PI * 2));
        solid(ctx, () => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; ctx.moveTo(cx, cy); ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } }); break;
      }
      case 'fbar': { const n = Math.max(2, o.n || 4); shape(() => ctx.rect(x, y, w, h)); solid(ctx, () => { for (let i = 1; i < n; i++) { ctx.moveTo(x + w * i / n, y); ctx.lineTo(x + w * i / n, y + h); } }); break; }
      case 'table': {
        const n = Math.max(2, o.n || 4), rows = Math.max(2, Math.round(n * h / Math.max(w, 1)) || 3);
        shape(() => ctx.rect(x, y, w, h));
        solid(ctx, () => { for (let i = 1; i < n; i++) { ctx.moveTo(x + w * i / n, y); ctx.lineTo(x + w * i / n, y + h); } for (let j = 1; j < rows; j++) { ctx.moveTo(x, y + h * j / rows); ctx.lineTo(x + w, y + h * j / rows); } });
        break;
      }
      case 'brace': {
        const m = h * 0.5; solid(ctx, () => {
          ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y + m * 0.5, x + w * 0.25, y + m * 0.5);
          ctx.lineTo(cx - w * 0.06, y + m * 0.5); ctx.quadraticCurveTo(cx, y + m * 0.5, cx, y + h);
          ctx.quadraticCurveTo(cx, y + m * 0.5, cx + w * 0.06, y + m * 0.5); ctx.lineTo(x + w * 0.75, y + m * 0.5);
          ctx.quadraticCurveTo(x + w, y + m * 0.5, x + w, y);
        }); break;
      }
      // ===== مجسمات =====
      case 'cube': case 'cuboid': {
        const d = Math.min(w, h) * (k === 'cube' ? 0.3 : 0.28);
        const fx = x, fy = y + d, fw = w - d, fh = h - d;
        if (o.fill) { ctx.save(); ctx.fillStyle = o.fill; ctx.beginPath(); poly(ctx, [[fx, fy], [fx + d, fy - d], [fx + fw + d, fy - d], [fx + fw + d, fy + fh - d], [fx + fw, fy + fh], [fx, fy + fh]]); ctx.fill(); ctx.restore(); }
        solid(ctx, () => { ctx.rect(fx, fy, fw, fh); ctx.moveTo(fx, fy); ctx.lineTo(fx + d, fy - d); ctx.lineTo(fx + fw + d, fy - d); ctx.lineTo(fx + fw, fy);
          ctx.moveTo(fx + fw + d, fy - d); ctx.lineTo(fx + fw + d, fy + fh - d); ctx.lineTo(fx + fw, fy + fh); });
        dashed(ctx, lw, () => { ctx.moveTo(fx + d, fy - d); ctx.lineTo(fx + d, fy + fh - d); ctx.lineTo(fx + fw + d, fy + fh - d); ctx.moveTo(fx + d, fy + fh - d); ctx.lineTo(fx, fy + fh); });
        break;
      }
      case 'cylinder': {
        const rx = w / 2, ry = Math.min(h * 0.14, w * 0.22);
        if (o.fill) { ctx.save(); ctx.fillStyle = o.fill; ctx.beginPath(); ctx.ellipse(cx, y + ry, rx, ry, 0, Math.PI, 0); ctx.lineTo(x + w, y + h - ry); ctx.ellipse(cx, y + h - ry, rx, ry, 0, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.restore(); }
        solid(ctx, () => { ctx.ellipse(cx, y + ry, rx, ry, 0, 0, Math.PI * 2); });
        solid(ctx, () => { ctx.moveTo(x, y + ry); ctx.lineTo(x, y + h - ry); ctx.moveTo(x + w, y + ry); ctx.lineTo(x + w, y + h - ry); ctx.moveTo(x + w, y + h - ry); ctx.ellipse(cx, y + h - ry, rx, ry, 0, 0, Math.PI); });
        dashed(ctx, lw, () => { ctx.ellipse(cx, y + h - ry, rx, ry, 0, Math.PI, Math.PI * 2); });
        dashed(ctx, lw, () => { ctx.moveTo(cx, y + h - ry); ctx.lineTo(x + w, y + h - ry); });
        break;
      }
      case 'cone': case 'frustum': {
        const rx = w / 2, ry = Math.min(h * 0.14, w * 0.22), by = y + h - ry;
        if (k === 'cone') {
          if (o.fill) { ctx.save(); ctx.fillStyle = o.fill; ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(x + w, by); ctx.ellipse(cx, by, rx, ry, 0, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.restore(); }
          solid(ctx, () => { ctx.moveTo(x, by); ctx.lineTo(cx, y); ctx.lineTo(x + w, by); ctx.ellipse(cx, by, rx, ry, 0, 0, Math.PI); });
          dashed(ctx, lw, () => { ctx.ellipse(cx, by, rx, ry, 0, Math.PI, Math.PI * 2); });
          dashed(ctx, lw, () => { ctx.moveTo(cx, y); ctx.lineTo(cx, by); ctx.lineTo(x + w, by); });
        } else {
          const r2 = rx * 0.55, ty = y + ry * 0.6;
          solid(ctx, () => { ctx.ellipse(cx, ty, r2, ry * 0.6, 0, 0, Math.PI * 2); });
          solid(ctx, () => { ctx.moveTo(cx - r2, ty); ctx.lineTo(x, by); ctx.moveTo(cx + r2, ty); ctx.lineTo(x + w, by); ctx.ellipse(cx, by, rx, ry, 0, 0, Math.PI); });
          dashed(ctx, lw, () => { ctx.ellipse(cx, by, rx, ry, 0, Math.PI, Math.PI * 2); });
        }
        break;
      }
      case 'sphere': {
        const r = Math.min(w, h) / 2, ry = r * 0.28;
        shape(() => ctx.arc(cx, cy, r, 0, Math.PI * 2));
        solid(ctx, () => ctx.ellipse(cx, cy, r, ry, 0, 0, Math.PI));
        dashed(ctx, lw, () => ctx.ellipse(cx, cy, r, ry, 0, Math.PI, Math.PI * 2));
        dashed(ctx, lw, () => { ctx.moveTo(cx, cy); ctx.lineTo(cx + r, cy); });
        ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, lw + 1, 0, 7); ctx.fill(); ctx.restore(); break;
      }
      case 'hemisphere': {
        const rx = w / 2, ry = Math.min(h * 0.22, w * 0.2), by = y + h - ry;
        if (o.fill) { ctx.save(); ctx.fillStyle = o.fill; ctx.beginPath(); ctx.ellipse(cx, by, rx, h - ry, 0, Math.PI, 0); ctx.ellipse(cx, by, rx, ry, 0, 0, Math.PI); ctx.fill(); ctx.restore(); }
        solid(ctx, () => { ctx.ellipse(cx, by, rx, h - ry, 0, Math.PI, Math.PI * 2); });
        solid(ctx, () => { ctx.ellipse(cx, by, rx, ry, 0, 0, Math.PI); });
        dashed(ctx, lw, () => { ctx.ellipse(cx, by, rx, ry, 0, Math.PI, Math.PI * 2); });
        dashed(ctx, lw, () => { ctx.moveTo(cx, by); ctx.lineTo(x + w, by); }); break;
      }
      case 'pyramid': {
        const d = Math.min(w, h) * 0.3, A = [x, y + h], B = [x + w - d, y + h], C = [x + w, y + h - d], D = [x + d, y + h - d], P = [x + w / 2, y];
        if (o.fill) { ctx.save(); ctx.fillStyle = o.fill; ctx.beginPath(); poly(ctx, [A, B, C, P]); ctx.fill(); ctx.restore(); }
        solid(ctx, () => { poly(ctx, [A, B, C], false); ctx.moveTo(...P); ctx.lineTo(...A); ctx.moveTo(...P); ctx.lineTo(...B); ctx.moveTo(...P); ctx.lineTo(...C); });
        dashed(ctx, lw, () => { ctx.moveTo(...C); ctx.lineTo(...D); ctx.lineTo(...A); ctx.moveTo(...P); ctx.lineTo(...D); });
        dashed(ctx, lw, () => { ctx.moveTo(...P); ctx.lineTo(P[0], y + h - d / 2); }); break;
      }
      case 'tpyramid': {
        const d = Math.min(w, h) * 0.3, A = [x, y + h], B = [x + w, y + h], C = [x + w * 0.62, y + h - d], P = [x + w * 0.45, y];
        if (o.fill) { ctx.save(); ctx.fillStyle = o.fill; ctx.beginPath(); poly(ctx, [A, B, P]); ctx.fill(); ctx.restore(); }
        solid(ctx, () => { poly(ctx, [A, B, P]); ctx.moveTo(...P); ctx.lineTo(...C); ctx.moveTo(...B); ctx.lineTo(...C); });
        dashed(ctx, lw, () => { ctx.moveTo(...A); ctx.lineTo(...C); }); break;
      }
      case 'prism': {
        const d = Math.min(w, h) * 0.3, fw = w - d, A = [x, y + h], B = [x + fw, y + h], T = [x + fw / 2, y + d];
        const A2 = [A[0] + d, A[1] - d], B2 = [B[0] + d, B[1] - d], T2 = [T[0] + d, T[1] - d];
        if (o.fill) { ctx.save(); ctx.fillStyle = o.fill; ctx.beginPath(); poly(ctx, [A, B, B2, T2, T]); ctx.fill(); ctx.restore(); }
        solid(ctx, () => { poly(ctx, [A, B, T]); ctx.moveTo(...T); ctx.lineTo(...T2); ctx.lineTo(...B2); ctx.lineTo(...B); });
        dashed(ctx, lw, () => { ctx.moveTo(...A); ctx.lineTo(...A2); ctx.lineTo(...B2); ctx.moveTo(...A2); ctx.lineTo(...T2); }); break;
      }
      case 'hprism': {
        const rx = w / 2, ry = Math.min(h * 0.16, w * 0.24);
        const top = [], bot = [];
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; top.push([cx + rx * Math.cos(a), y + ry + ry * Math.sin(a)]); bot.push([cx + rx * Math.cos(a), y + h - ry + ry * Math.sin(a)]); }
        solid(ctx, () => { poly(ctx, top); [0, 1, 2, 3].forEach(i => { ctx.moveTo(...top[i]); ctx.lineTo(...bot[i]); }); ctx.moveTo(...bot[0]); [1, 2, 3].forEach(i => ctx.lineTo(...bot[i])); });
        dashed(ctx, lw, () => { ctx.moveTo(...bot[3]); [4, 5, 0].forEach(i => ctx.lineTo(...bot[i])); [4, 5].forEach(i => { ctx.moveTo(...top[i]); ctx.lineTo(...bot[i]); }); }); break;
      }
      case 'cuboidNet': {
        const s = Math.min(w / 4, h / 3), ox = cx - 2 * s, oy = cy - 1.5 * s;
        const sq = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];
        shape(() => sq.forEach(([i, j]) => ctx.rect(ox + i * s, oy + j * s, s, s))); break;
      }
    }
    ctx.restore();
  }
  return { LIST, BY, CATS, draw, axisLabel };
})();
