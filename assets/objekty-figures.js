/* Векторные иллюстрации (inline SVG) к билетам ЛР2–ЛР4 («Объекты»).
 * Цвета берутся из CSS-переменных темы сайта (assets/style.css и assets/exam.css).
 * Каждая функция принимает { revealed } – в режиме вопроса скрывает подписи-ответы,
 * а после проверки и в разборе показывает полную интерпретацию.
 */
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  let uid = 0;

  const C = {
    ink: "var(--ink)",
    ink2: "var(--ink2)",
    grid: "var(--exam-grid, var(--grid))",
    axis: "var(--exam-axis, var(--axis))",
    surface: "var(--surface)",
    soft: "var(--soft)",
    c1: "var(--c1)",
    c2: "var(--c2)",
    c3: "var(--c3)",
    bad: "var(--bad)",
    good: "var(--good)",
    obj: "var(--exam-tone-1, #d97706)",
    c1soft: "var(--c1soft)",
    c2soft: "var(--c2soft)",
    c3soft: "var(--c3soft)",
    badsoft: "var(--badsoft)",
    goodsoft: "var(--goodsoft)",
  };

  function el(tag, attrs, text) {
    const node = document.createElementNS(NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) node.setAttribute(k, String(v));
      }
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function makeSvg(w, h, label, idSuffix) {
    const n = ++uid;
    const svg = el("svg", {
      viewBox: `0 0 ${w} ${h}`,
      class: "exam-svg",
      role: "img",
      "aria-label": label,
      xmlns: NS,
    });
    svg.append(el("title", null, label));
    const defs = el("defs");
    const markerId = `ex-arr-${idSuffix}-${n}`;
    const mk = el("marker", {
      id: markerId,
      viewBox: "0 0 10 10",
      refX: "8",
      refY: "5",
      markerWidth: "6",
      markerHeight: "6",
      orient: "auto-start-reverse",
    });
    mk.append(el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: C.axis }));
    defs.append(mk);

    const mkAccentId = `ex-arr-a-${idSuffix}-${n}`;
    const mka = el("marker", {
      id: mkAccentId,
      viewBox: "0 0 10 10",
      refX: "8",
      refY: "5",
      markerWidth: "6",
      markerHeight: "6",
      orient: "auto",
    });
    mka.append(el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: C.c1 }));
    defs.append(mka);

    svg.append(defs);
    svg.dataset.arr = markerId;
    svg.dataset.arrA = mkAccentId;
    return svg;
  }

  function pathFrom(pts) {
    return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  }

  function drawGridRect(g, x, y, w, h, nx, ny) {
    g.append(el("rect", { x, y, width: w, height: h, fill: C.soft, "fill-opacity": "0.38", stroke: C.grid, "stroke-width": 1.1 }));
    for (let i = 1; i < nx; i++) {
      const gx = x + (w * i) / nx;
      g.append(el("line", { x1: gx, y1: y, x2: gx, y2: y + h, stroke: C.grid, "stroke-width": 1 }));
    }
    for (let j = 1; j < ny; j++) {
      const gy = y + (h * j) / ny;
      g.append(el("line", { x1: x, y1: gy, x2: x + w, y2: gy, stroke: C.grid, "stroke-width": 1 }));
    }
  }

  function drawAxes(g, x0, y0, x1, y1, ox, oy, arrId, xLbl, yLbl) {
    g.append(el("line", { x1: x0, y1: oy, x2: x1, y2: oy, stroke: C.axis, "stroke-width": 1.8, "marker-end": `url(#${arrId})` }));
    g.append(el("line", { x1: ox, y1: y1, x2: ox, y2: y0, stroke: C.axis, "stroke-width": 1.8, "marker-end": `url(#${arrId})` }));
    if (xLbl) g.append(el("text", { x: x1 - 2, y: oy + 17, "text-anchor": "end", fill: C.ink, "font-size": 12.5, "font-weight": 600 }, xLbl));
    if (yLbl) g.append(el("text", { x: ox + 7, y: y0 + 12, "text-anchor": "start", fill: C.ink, "font-size": 12.5, "font-weight": 600 }, yLbl));
  }

  function drawCross(g, cx, cy, r, color, strokeW) {
    g.append(el("line", { x1: cx - r, y1: cy - r, x2: cx + r, y2: cy + r, stroke: color, "stroke-width": strokeW || 2.4, "stroke-linecap": "round" }));
    g.append(el("line", { x1: cx - r, y1: cy + r, x2: cx + r, y2: cy - r, stroke: color, "stroke-width": strokeW || 2.4, "stroke-linecap": "round" }));
  }

  function txt(g, x, y, str, opts) {
    const o = Object.assign({ x, y, fill: C.ink, "font-size": 12.5 }, opts || {});
    const t = el("text", o, str);
    g.append(t);
    return t;
  }

  function labelBox(g, x, y, text, color, align) {
    const w = Math.max(44, text.length * 7.6 + 14);
    const rx = align === "end" ? x - w : align === "middle" ? x - w / 2 : x;
    g.append(el("rect", { x: rx, y: y - 14, width: w, height: 20, rx: 4, fill: C.surface, stroke: color, "stroke-width": 1.2 }));
    txt(g, rx + w / 2, y, text, { "text-anchor": "middle", fill: color, "font-size": 12, "font-weight": 700 });
  }

  // Точный расчёт годографа Михайлова D(jw) для полинома степени 4:
  // D(s) = (s + 1)(s + 2)(s^2 + 2s + 5) = s^4 + 5s^3 + 13s^2 + 19s + 10
  function evalMikhailov4(w) {
    const w2 = w * w;
    const re = w2 * w2 - 13 * w2 + 10;
    const im = 19 * w - 5 * w2 * w;
    return [re, im];
  }

  function logScalePoint(re, im, ox, oy, scale) {
    const r = Math.hypot(re, im);
    if (r < 1e-9) return [ox, oy];
    const rLog = Math.log1p(r * 0.14) * scale;
    return [ox + (re / r) * rLog, oy - (im / r) * rLog];
  }

  // Точный расчёт АФХ Wp(jw) для модели ЭМУ (0,5; 0,2) + МИ-42 (0,38; 0,02) при заданном усилении K
  function evalEmuLoop(w, kTotal) {
    const fs = [[1, 0.5 * w], [1, 0.2 * w], [1, 0.38 * w], [1, 0.02 * w]];
    let re = kTotal, im = 0;
    for (const [a, b] of fs) {
      const d = a * a + b * b;
      const nr = (re * a + im * b) / d;
      const ni = (im * a - re * b) / d;
      re = nr; im = ni;
    }
    return [re, im];
  }

  const FIGURES = {
    /* 0a. Обзорный график гайда: ЛР2 (читаемый на 375 px) */
    "guide-lr2-overview": function () {
      const svg = makeSvg(420, 220, "Переходные характеристики типовых звеньев: апериодическое, колебательное, интегратор и реальный дифференциатор", "glr2");
      const x0 = 44, y0 = 24, w = 352, h = 160;
      drawGridRect(svg, x0, y0, w, h, 5, 4);
      drawAxes(svg, x0, y0 - 8, x0 + w + 12, y0 + h, x0, y0 + h, svg.dataset.arr, "t", "h(t)");
      const yK = y0 + 52;
      svg.append(el("line", { x1: x0, y1: yK, x2: x0 + w, y2: yK, stroke: C.axis, "stroke-width": 1.2, "stroke-dasharray": "5 4" }));
      txt(svg, x0 - 8, yK + 4, "k", { "text-anchor": "end", "font-size": 13.5, "font-weight": 700 });
      const ap = [], osc = [], intg = [], rd = [];
      for (let i = 0; i <= 80; i++) {
        const t = (i / 80) * 6;
        const px = x0 + (t / 6) * (w - 8);
        ap.push([px, y0 + h - (1 - Math.exp(-t)) * 108]);
        osc.push([px, y0 + h - (1 - Math.exp(-0.5 * t) * (Math.cos(2.1 * t) + 0.24 * Math.sin(2.1 * t))) * 108]);
        if (t <= 4.3) intg.push([px, y0 + h - (t / 4.3) * 145]);
        rd.push([px, y0 + h - Math.exp(-1.1 * t) * 124]);
      }
      svg.append(el("path", { d: pathFrom(ap), fill: "none", stroke: C.c1, "stroke-width": 2.8 }));
      svg.append(el("path", { d: pathFrom(osc), fill: "none", stroke: C.c2, "stroke-width": 2.6 }));
      svg.append(el("path", { d: pathFrom(intg), fill: "none", stroke: C.c3, "stroke-width": 2.5, "stroke-dasharray": "6 4" }));
      svg.append(el("path", { d: `M${x0},${y0 + h} L${x0},${rd[0][1]} ${pathFrom(rd).slice(1)}`, fill: "none", stroke: "var(--exam-tone-4, #7c3aed)", "stroke-width": 2.4, "stroke-dasharray": "4 3" }));
      txt(svg, x0 + 6, y0 + h + 20, "0", { "font-size": 13 });
      txt(svg, x0 + w - 4, y0 + h + 20, "время t →", { "text-anchor": "end", fill: C.ink2, "font-size": 12.5 });
      return svg;
    },

    /* 0b. Обзорный график гайда: ЛР3 (Найквист + Михайлов рядом) */
    "guide-lr3-overview": function () {
      const svg = makeSvg(420, 220, "Годограф Найквиста разомкнутого устойчивого контура с обеими ветвями и годограф Михайлова устойчивого полинома четвёртой степени", "glr3");
      // Левая половина: Найквист
      const ox1 = 136, oy1 = 112, sx1 = 76;
      drawGridRect(svg, 12, 24, 190, 166, 4, 4);
      txt(svg, 107, 17, "Найквист (P = 0)", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.c1 });
      drawAxes(svg, 10, 22, 204, 192, ox1, oy1, svg.dataset.arr, "Re", "Im");
      const nqPos = [], nqNeg = [];
      for (let i = 0; i <= 100; i++) {
        const w = 0.01 * Math.pow(800, i / 100);
        const [re, im] = evalEmuLoop(w, 0.85);
        nqPos.push([ox1 + re * sx1, oy1 - im * sx1]);
        nqNeg.push([ox1 + re * sx1, oy1 + im * sx1]);
      }
      svg.append(el("path", { d: pathFrom(nqNeg), fill: "none", stroke: C.c1, "stroke-width": 1.6, "stroke-dasharray": "4 4", opacity: "0.7" }));
      svg.append(el("path", { d: pathFrom(nqPos), fill: "none", stroke: C.c1, "stroke-width": 2.7 }));
      drawCross(svg, ox1 - sx1, oy1, 5.5, C.bad, 2.5);
      txt(svg, ox1 - sx1, oy1 - 10, "−1", { "text-anchor": "middle", fill: C.bad, "font-size": 13, "font-weight": 700 });
      txt(svg, 107, 209, "ω > 0 (спл.) · ω < 0 (пункт.)", { "text-anchor": "middle", fill: C.ink2, "font-size": 10.5 });

      // Правая половина: Михайлов (D(s) = s^4+5s^3+13s^2+19s+10)
      const ox2 = 315, oy2 = 108;
      drawGridRect(svg, 218, 24, 190, 166, 4, 4);
      txt(svg, 313, 17, "Михайлов (n = 4)", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.c3 });
      drawAxes(svg, 216, 22, 410, 192, ox2, oy2, svg.dataset.arr, "Re", "Im");
      const mPts = [];
      for (let i = 0; i <= 140; i++) {
        const w = 0.01 * Math.pow(700, i / 140);
        const [re, im] = evalMikhailov4(w);
        mPts.push(logScalePoint(re, im, ox2, oy2, 23));
      }
      svg.append(el("path", { d: pathFrom(mPts), fill: "none", stroke: C.c3, "stroke-width": 2.6 }));
      svg.append(el("circle", { cx: mPts[0][0], cy: mPts[0][1], r: 4, fill: C.c3 }));
      txt(svg, 313, 209, "Обход I → II → III → IV", { "text-anchor": "middle", fill: C.ink2, "font-size": 11.5 });
      return svg;
    },

    /* 0c. Обзорный график гайда: ЛР4 (МО и СО на общей лог-оси) */
    "guide-lr4-overview": function () {
      const svg = makeSvg(420, 220, "Асимптотические ЛАЧХ модульного оптимума и симметричного оптимума на общей логарифмической шкале частоты", "glr4");
      const x0 = 48, y0 = 24, w = 350, h = 158;
      drawGridRect(svg, x0, y0, w, h, 4, 4);
      const y0dB = y0 + 78;
      svg.append(el("line", { x1: x0, y1: y0dB, x2: x0 + w, y2: y0dB, stroke: C.axis, "stroke-width": 1.6 }));
      txt(svg, x0 - 6, y0dB + 4, "0 дБ", { "text-anchor": "end", fill: C.ink, "font-size": 12.5, "font-weight": 700 });
      txt(svg, x0 - 6, y0 + 12, "L", { "text-anchor": "end", fill: C.ink2, "font-size": 12.5 });
      // Общая лог-ось: log10(w*T01) от -1.2 до +0.8 (2 декады)
      const logMin = -1.2, logMax = 0.8;
      const toX = (wt) => x0 + ((Math.log10(wt) - logMin) / (logMax - logMin)) * w;
      const toY = (db) => y0dB - db * 2.1;
      // МО: 0 дБ при wt=0.5, наклон -20 до wt=1 (-6 дБ), затем -40
      const mo = [
        [toX(0.063), toY(18)],
        [toX(0.5), toY(0)],
        [toX(1.0), toY(-6)],
        [toX(5.0), toY(-34)],
      ];
      // СО: -40 до wt=0.25 (+6 дБ), -20 до wt=1 (-6 дБ), затем -40
      const so = [
        [toX(0.08), toY(26)],
        [toX(0.25), toY(6)],
        [toX(0.5), toY(0)],
        [toX(1.0), toY(-6)],
        [toX(5.0), toY(-34)],
      ];
      svg.append(el("path", { d: pathFrom(mo), fill: "none", stroke: C.c1, "stroke-width": 3.4 }));
      svg.append(el("path", { d: pathFrom(so), fill: "none", stroke: C.c3, "stroke-width": 2.6, "stroke-dasharray": "7 5" }));
      svg.append(el("circle", { cx: toX(0.5), cy: y0dB, r: 4.5, fill: C.ink }));
      svg.append(el("line", { x1: toX(0.25), y1: y0, x2: toX(0.25), y2: y0 + h, stroke: C.grid, "stroke-width": 1.2, "stroke-dasharray": "4 3" }));
      svg.append(el("line", { x1: toX(1.0), y1: y0, x2: toX(1.0), y2: y0 + h, stroke: C.grid, "stroke-width": 1.2, "stroke-dasharray": "4 3" }));
      txt(svg, toX(0.25), y0 + h + 18, "0,25", { "text-anchor": "middle", fill: C.ink2, "font-size": 12 });
      txt(svg, toX(0.5), y0 + h + 18, "0,5", { "text-anchor": "middle", fill: C.ink, "font-size": 12.5, "font-weight": 700 });
      txt(svg, toX(1.0), y0 + h + 18, "1", { "text-anchor": "middle", fill: C.ink2, "font-size": 12 });
      txt(svg, x0 + w, y0 + h + 18, "ωT₀₁ (асимпт.)", { "text-anchor": "end", fill: C.ink2, "font-size": 12 });
      txt(svg, toX(0.32), toY(13), "−20", { fill: C.c1, "font-size": 11.5, "font-weight": 700 });
      txt(svg, toX(0.11), toY(27), "−40", { fill: C.c3, "font-size": 11.5, "font-weight": 700 });
      return svg;
    },

    /* 1. ЛР2: переходная характеристика апериодического звена 1-го порядка */
    "lb2-step-aperiodic1": function () {
      const svg = makeSvg(560, 265, "Переходная характеристика h(t) с монотонным выходом на уровень k, касательной из нуля и отметкой 0,63 k при t = T", "ap1");
      const x0 = 62, y0 = 30, w = 468, h = 192;
      drawGridRect(svg, x0, y0, w, h, 5, 4);
      drawAxes(svg, x0, y0 - 8, x0 + w + 14, y0 + h, x0, y0 + h, svg.dataset.arr, "t, с", "h(t)");
      const kY = y0 + 34;
      const valH = y0 + h - kY;
      const tScale = (w - 22) / 5;
      const tX = x0 + tScale;
      const y63 = y0 + h - 0.6321 * valH;

      svg.append(el("line", { x1: x0, y1: kY, x2: x0 + w - 10, y2: kY, stroke: C.axis, "stroke-width": 1.3, "stroke-dasharray": "6 4" }));
      txt(svg, x0 - 10, kY + 4, "k", { "text-anchor": "end", "font-size": 14, "font-weight": 700 });
      svg.append(el("line", { x1: x0, y1: y0 + h, x2: tX, y2: kY, stroke: C.c2, "stroke-width": 1.8, "stroke-dasharray": "5 4" }));
      txt(svg, tX + 8, kY + 18, "касательная из 0", { fill: C.c2, "font-size": 12, "font-weight": 600 });

      svg.append(el("line", { x1: tX, y1: y0 + h, x2: tX, y2: y63, stroke: C.c3, "stroke-width": 1.4, "stroke-dasharray": "4 4" }));
      svg.append(el("line", { x1: x0, y1: y63, x2: tX, y2: y63, stroke: C.c3, "stroke-width": 1.4, "stroke-dasharray": "4 4" }));
      txt(svg, x0 - 8, y63 + 4, "0,63 k", { "text-anchor": "end", fill: C.c3, "font-size": 12.5, "font-weight": 700 });

      const pts = [];
      for (let i = 0; i <= 100; i++) {
        const t = (i / 100) * 5;
        pts.push([x0 + t * tScale, y0 + h - (1 - Math.exp(-t)) * valH]);
      }
      svg.append(el("path", { d: pathFrom(pts), fill: "none", stroke: C.c1, "stroke-width": 3, "stroke-linecap": "round" }));
      svg.append(el("circle", { cx: tX, cy: y63, r: 5, fill: C.c3, stroke: C.surface, "stroke-width": 1.8 }));

      for (let i = 0; i <= 5; i++) {
        const px = x0 + i * tScale;
        svg.append(el("line", { x1: px, y1: y0 + h - 3, x2: px, y2: y0 + h + 4, stroke: C.axis, "stroke-width": 1.3 }));
        const lbl = i === 0 ? "0" : i === 1 ? "T" : `${i}T`;
        txt(svg, px, y0 + h + 18, lbl, { "text-anchor": "middle", fill: i === 1 ? C.c3 : C.ink2, "font-size": 12.5, "font-weight": i === 1 ? 700 : 400 });
      }
      return svg;
    },

    /* 2. ЛР2: две кривые А и Б (без спойлера до проверки!) */
    "lb2-step-aperiodic2-vs-osc": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const label = revealed
        ? "Кривая А без перерегулирования (апериодическое 2-го порядка) и кривая Б с выбросом ~18 % (колебательное звено)"
        : "Две переходные характеристики А и Б, обе начинаются с горизонтальной касательной в нуле и стремятся к уровню k";
      const svg = makeSvg(560, 268, label, "ap2osc");
      const x0 = 58, y0 = 28, w = 472, h = 196;
      drawGridRect(svg, x0, y0, w, h, 6, 4);
      drawAxes(svg, x0, y0 - 8, x0 + w + 14, y0 + h, x0, y0 + h, svg.dataset.arr, "t, с", "h(t)");

      const valH = 128;
      const kY = y0 + h - valH;
      const tMax = 10;
      svg.append(el("line", { x1: x0, y1: kY, x2: x0 + w - 8, y2: kY, stroke: C.axis, "stroke-width": 1.3, "stroke-dasharray": "6 4" }));
      txt(svg, x0 - 9, kY + 4, "k", { "text-anchor": "end", "font-size": 14, "font-weight": 700 });

      const ptsA = [], ptsB = [];
      for (let i = 0; i <= 160; i++) {
        const t = (i / 160) * tMax;
        const px = x0 + (t / tMax) * (w - 16);
        const Ta = 1.2, Tb = 0.5;
        const yA = 1 - (Ta * Math.exp(-t / Ta) - Tb * Math.exp(-t / Tb)) / (Ta - Tb);
        ptsA.push([px, y0 + h - yA * valH]);
        const zeta = 0.474, wn = 1.054, wd = wn * Math.sqrt(1 - zeta * zeta);
        const yB = 1 - Math.exp(-zeta * wn * t) * (Math.cos(wd * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * t));
        ptsB.push([px, y0 + h - yB * valH]);
      }

      svg.append(el("path", { d: pathFrom(ptsA), fill: "none", stroke: C.c1, "stroke-width": 3 }));
      svg.append(el("path", { d: pathFrom(ptsB), fill: "none", stroke: C.c2, "stroke-width": 2.8, "stroke-dasharray": "8 4" }));

      const tPeak = Math.PI / (1.054 * Math.sqrt(1 - 0.474 * 0.474));
      const pxPeak = x0 + (tPeak / tMax) * (w - 16);
      const pyPeak = y0 + h - 1.184 * valH;
      svg.append(el("circle", { cx: pxPeak, cy: pyPeak, r: 4.5, fill: C.c2, stroke: C.surface, "stroke-width": 1.5 }));
      labelBox(svg, pxPeak + 14, pyPeak - 2, revealed ? "Б: σ ≈ 18 %" : "Б", C.c2, "start");
      labelBox(svg, x0 + 185, y0 + h - 66, revealed ? "А: без выброса" : "А", C.c1, "start");

      svg.append(el("line", { x1: x0, y1: y0 + h - 1, x2: x0 + 44, y2: y0 + h - 1, stroke: C.ink, "stroke-width": 2 }));
      txt(svg, x0 + 6, y0 + h + 20, "В точке t = 0 обе кривые выходят горизонтально", { fill: C.ink2, "font-size": 12 });
      return svg;
    },

    /* 3. ЛР2: переходная характеристика реального дифференцирующего звена */
    "lb2-step-real-diff": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(560, 260, revealed ? "Реальное дифференцирующее звено: скачок до k/T и спад к нулю" : "График реакции h(t): скачок при t = 0 до значения k/T и монотонный спад до нуля", "rdiff");
      const x0 = 64, y0 = 28, w = 466, h = 190;
      drawGridRect(svg, x0, y0, w, h, 5, 4);
      drawAxes(svg, x0, y0 - 8, x0 + w + 14, y0 + h, x0, y0 + h, svg.dataset.arr, "t, с", "h(t)");

      const topY = y0 + 22;
      const valH = y0 + h - topY;
      const tScale = (w - 20) / 5;
      const tX = x0 + tScale;
      const y37 = y0 + h - 0.3679 * valH;

      svg.append(el("line", { x1: x0, y1: y0 + h, x2: x0, y2: topY, stroke: C.c2, "stroke-width": 3 }));
      svg.append(el("circle", { cx: x0, cy: topY, r: 4.5, fill: C.c2 }));
      txt(svg, x0 - 9, topY + 5, "k/T", { "text-anchor": "end", "font-size": 13.5, "font-weight": 700 });

      const pts = [];
      for (let i = 0; i <= 100; i++) {
        const t = (i / 100) * 5;
        pts.push([x0 + t * tScale, y0 + h - Math.exp(-t) * valH]);
      }
      svg.append(el("path", { d: pathFrom(pts), fill: "none", stroke: C.c2, "stroke-width": 3 }));

      svg.append(el("line", { x1: tX, y1: y0 + h, x2: tX, y2: y37, stroke: C.c1, "stroke-width": 1.3, "stroke-dasharray": "4 4" }));
      svg.append(el("line", { x1: x0, y1: y37, x2: tX, y2: y37, stroke: C.c1, "stroke-width": 1.3, "stroke-dasharray": "4 4" }));
      svg.append(el("circle", { cx: tX, cy: y37, r: 4.5, fill: C.c1, stroke: C.surface, "stroke-width": 1.5 }));
      txt(svg, x0 - 9, y37 + 4, "0,37 k/T", { "text-anchor": "end", fill: C.c1, "font-size": 12, "font-weight": 700 });

      for (let i = 0; i <= 5; i++) {
        const px = x0 + i * tScale;
        txt(svg, px, y0 + h + 18, i === 0 ? "0" : i === 1 ? "T" : `${i}T`, { "text-anchor": "middle", fill: i === 1 ? C.c1 : C.ink2, "font-size": 12, "font-weight": i === 1 ? 700 : 400 });
      }
      txt(svg, x0 + w - 8, y0 + h - 10, "→ 0 при t → ∞", { "text-anchor": "end", fill: C.ink2, "font-size": 12 });
      return svg;
    },

    /* 4. ЛР2: ЛАЧХ и ЛФЧХ колебательного звена (без спойлера "резонансный пик") */
    "lb2-bode-osc": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const label = revealed
        ? "ЛАЧХ и ЛФЧХ колебательного звена (ζ = 0,25): пик на частоте ωr ≈ 0,935 ωn и спад −40 дБ/дек, фаза от 0° до −180°"
        : "Логарифмические амплитудная и фазовая частотные характеристики звена в диапазоне от 0,1 ωn до 10 ωn";
      const svg = makeSvg(580, 315, label, "bodeosc");
      const x0 = 66, w = 484;
      const y1 = 22, h1 = 128;
      const y2 = 172, h2 = 104;
      drawGridRect(svg, x0, y1, w, h1, 6, 4);
      drawGridRect(svg, x0, y2, w, h2, 6, 4);

      txt(svg, x0 - 8, y1 + 14, "L(ω), дБ", { "text-anchor": "end", fill: C.ink, "font-size": 12, "font-weight": 600 });
      txt(svg, x0 + 8, y2 + h2 - 10, "φ(ω), °", { "text-anchor": "start", fill: C.ink, "font-size": 12, "font-weight": 600 });

      const wnX = x0 + w * 0.5;
      svg.append(el("line", { x1: wnX, y1: y1, x2: wnX, y2: y2 + h2, stroke: C.axis, "stroke-width": 1.2, "stroke-dasharray": "4 4" }));

      const dBToY = (db) => y1 + ((15 - db) / 55) * h1;
      const phToY = (ph) => y2 + ((0 - ph) / 180) * h2;
      const ptsL = [], ptsP = [];
      const zeta = 0.25;
      const wr = Math.sqrt(1 - 2 * zeta * zeta); // 0.9354
      const mrDb = 20 * Math.log10(1 / (2 * zeta * Math.sqrt(1 - zeta * zeta))); // ~6.30 dB
      for (let i = 0; i <= 140; i++) {
        const u = Math.pow(10, -1 + (2 * i) / 140);
        const px = x0 + (i / 140) * w;
        const mag = 1 / Math.sqrt((1 - u * u) ** 2 + (2 * zeta * u) ** 2);
        const db = 20 * Math.log10(mag);
        ptsL.push([px, dBToY(Math.max(-39, Math.min(13, db)))]);
        let ph = -Math.atan2(2 * zeta * u, 1 - u * u) * (180 / Math.PI);
        if (ph > 0) ph -= 360;
        ptsP.push([px, phToY(ph)]);
      }
      svg.append(el("line", { x1: x0, y1: dBToY(0), x2: x0 + w, y2: dBToY(0), stroke: C.axis, "stroke-width": 1.1, "stroke-dasharray": "3 3" }));
      txt(svg, x0 - 8, dBToY(0) + 4, "20 lg k", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });

      svg.append(el("path", { d: pathFrom(ptsL), fill: "none", stroke: C.c1, "stroke-width": 2.8 }));
      svg.append(el("path", { d: pathFrom(ptsP), fill: "none", stroke: C.c2, "stroke-width": 2.6 }));

      const wrX = x0 + ((Math.log10(wr) + 1) / 2) * w;
      svg.append(el("circle", { cx: wrX, cy: dBToY(mrDb), r: 4.5, fill: C.c1, stroke: C.surface, "stroke-width": 1.5 }));
      if (revealed) {
        labelBox(svg, wnX + 16, dBToY(8), "резонансный пик (ωr)", C.c1, "start");
        txt(svg, x0 + w - 10, dBToY(-11), "−40 дБ/дек", { "text-anchor": "end", fill: C.c1, "font-size": 12, "font-weight": 700 });
      } else {
        txt(svg, wrX - 10, dBToY(mrDb) - 8, "макс.", { "text-anchor": "end", fill: C.c1, "font-size": 12, "font-weight": 700 });
      }

      txt(svg, x0 - 8, phToY(0) + 4, "0°", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5 });
      txt(svg, x0 - 8, phToY(-90) + 4, "−90°", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5 });
      txt(svg, x0 - 8, phToY(-180) + 4, "−180°", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5 });
      svg.append(el("line", { x1: x0, y1: phToY(-90), x2: x0 + w, y2: phToY(-90), stroke: C.axis, "stroke-width": 1, "stroke-dasharray": "3 3" }));
      svg.append(el("circle", { cx: wnX, cy: phToY(-90), r: 4, fill: C.c2 }));

      txt(svg, x0, y2 + h2 + 20, "0,1 ωn", { "text-anchor": "start", fill: C.ink2, "font-size": 12 });
      txt(svg, wnX, y2 + h2 + 20, "ωn", { "text-anchor": "middle", fill: C.ink, "font-size": 12.5, "font-weight": 700 });
      txt(svg, x0 + w, y2 + h2 + 20, "10 ωn  (лог. ω)", { "text-anchor": "end", fill: C.ink2, "font-size": 12 });
      return svg;
    },

    /* 5. ЛР2: ЛАЧХ и ЛФЧХ реального интегрирующего звена (наклоны открыты только в revealed) */
    "lb2-bode-real-int": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const label = revealed
        ? "ЛАЧХ и ЛФЧХ реального интегрирующего звена: наклон −20 дБ/дек до 1/T, затем −40 дБ/дек; фаза от −90° до −180°"
        : "Логарифмические частотные характеристики неизвестного звена с изломом в точке ω = 1/T";
      const svg = makeSvg(580, 315, label, "boderealint");
      const x0 = 66, w = 484;
      const y1 = 22, h1 = 128;
      const y2 = 172, h2 = 104;
      drawGridRect(svg, x0, y1, w, h1, 6, 4);
      drawGridRect(svg, x0, y2, w, h2, 6, 4);

      txt(svg, x0 - 8, y1 + 14, "L(ω), дБ", { "text-anchor": "end", fill: C.ink, "font-size": 12, "font-weight": 600 });
      txt(svg, x0 + 8, y2 + h2 - 10, "φ(ω), °", { "text-anchor": "start", fill: C.ink, "font-size": 12, "font-weight": 600 });

      const brX = x0 + w * 0.5;
      svg.append(el("line", { x1: brX, y1: y1, x2: brX, y2: y2 + h2, stroke: C.axis, "stroke-width": 1.2, "stroke-dasharray": "4 4" }));

      const dBToY = (db) => y1 + ((24 - db) / 68) * h1;
      const phToY = (ph) => y2 + ((-80 - ph) / 110) * h2;
      const ptsL = [], ptsP = [];
      for (let i = 0; i <= 140; i++) {
        const u = Math.pow(10, -1 + (2 * i) / 140);
        const px = x0 + (i / 140) * w;
        const db = -20 * Math.log10(u * Math.sqrt(1 + u * u));
        ptsL.push([px, dBToY(Math.max(-43, Math.min(22, db)))]);
        const ph = -90 - Math.atan(u) * (180 / Math.PI);
        ptsP.push([px, phToY(ph)]);
      }

      svg.append(el("path", { d: `M${x0},${dBToY(20)} L${brX},${dBToY(0)} L${x0 + w},${dBToY(-40)}`, fill: "none", stroke: C.axis, "stroke-width": 1.5, "stroke-dasharray": "5 4" }));
      svg.append(el("path", { d: pathFrom(ptsL), fill: "none", stroke: C.c3, "stroke-width": 2.8 }));
      svg.append(el("path", { d: pathFrom(ptsP), fill: "none", stroke: C.c2, "stroke-width": 2.6 }));

      if (revealed) {
        txt(svg, x0 + 18, dBToY(-4), "−20 дБ/дек", { fill: C.c3, "font-size": 12, "font-weight": 700 });
        txt(svg, brX + 95, dBToY(-6), "−40 дБ/дек", { fill: C.c3, "font-size": 12, "font-weight": 700 });
      }
      txt(svg, x0 - 8, dBToY(20) + 4, "+20", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });
      txt(svg, x0 - 8, dBToY(0) + 4, "0", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });
      txt(svg, x0 - 8, dBToY(-40) + 4, "−40", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });

      txt(svg, x0 - 8, phToY(-90) + 4, "−90°", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5 });
      txt(svg, x0 - 8, phToY(-135) + 4, "−135°", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5 });
      txt(svg, x0 - 8, phToY(-180) + 4, "−180°", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5 });
      svg.append(el("circle", { cx: brX, cy: phToY(-135), r: 4, fill: C.c2 }));

      txt(svg, x0, y2 + h2 + 20, "0,1 / T", { "text-anchor": "start", fill: C.ink2, "font-size": 12 });
      txt(svg, brX, y2 + h2 + 20, "ω = 1/T", { "text-anchor": "middle", fill: C.ink, "font-size": 12.5, "font-weight": 700 });
      txt(svg, x0 + w, y2 + h2 + 20, "10 / T  (лог. ω)", { "text-anchor": "end", fill: C.ink2, "font-size": 12 });
      return svg;
    },

    /* 6. ЛР2: АФХ полуокружность в IV квадранте */
    "lb2-nyquist-aperiodic1": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const label = revealed
        ? "АФХ апериодического звена 1-го порядка: полуокружность в IV квадранте от (k; 0) до (0; 0)"
        : "Амплитудно-фазовая характеристика неизвестного звена на комплексной плоскости";
      const svg = makeSvg(500, 270, label, "nyqap1");
      const ox = 82, oy = 56;
      const r = 160;
      drawGridRect(svg, 38, 22, 424, 214, 8, 4);
      drawAxes(svg, 34, 16, 472, 240, ox, oy, svg.dataset.arr, "Re W(jω)", "Im W(jω)");

      const pts = [];
      for (let i = 0; i <= 100; i++) {
        const wT = Math.tan((i / 100) * (Math.PI / 2 - 0.001));
        const re = 1 / (1 + wT * wT);
        const im = -wT / (1 + wT * wT);
        pts.push([ox + re * 2 * r, oy - im * 2 * r]);
      }
      svg.append(el("path", { d: pathFrom(pts), fill: "none", stroke: C.c1, "stroke-width": 3 }));

      const pxMid = ox + r, pyMid = oy + r;
      svg.append(el("circle", { cx: ox + 2 * r, cy: oy, r: 5, fill: C.c3, stroke: C.surface, "stroke-width": 1.6 }));
      svg.append(el("circle", { cx: ox, cy: oy, r: 4.5, fill: C.c2, stroke: C.surface, "stroke-width": 1.5 }));
      svg.append(el("circle", { cx: pxMid, cy: pyMid, r: 4.5, fill: C.c1 }));

      txt(svg, ox + 2 * r, oy - 12, "ω = 0  →  (k; 0)", { "text-anchor": "middle", fill: C.c3, "font-size": 12.5, "font-weight": 700 });
      txt(svg, ox + 10, oy - 12, "ω → ∞  (0; 0)", { "text-anchor": "start", fill: C.c2, "font-size": 12, "font-weight": 700 });
      txt(svg, pxMid, pyMid + 22, revealed ? "ω = 1/T, φ = −45°" : "ω = 1/T", { "text-anchor": "middle", fill: C.c1, "font-size": 12.5, "font-weight": 700 });
      txt(svg, ox + r, oy + 52, "IV квадрант", { "text-anchor": "middle", fill: C.ink2, "font-size": 12.5 });
      svg.append(el("line", { x1: ox + r + 35, y1: oy + r - 4, x2: ox + r + 14, y2: oy + r + 1, stroke: C.c1, "stroke-width": 2.2, "marker-end": `url(#${svg.dataset.arrA})` }));
      return svg;
    },

    /* 7. ЛР2: комплексно-сопряжённые полюсы (одинаковый масштаб Re и Im) */
    "lb2-poles-complex": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(500, 260, revealed ? "Комплексно-сопряжённые полюсы слева от мнимой оси: колебательное устойчивое звено" : "Комплексная s-плоскость с двумя отмеченными полюсами (единицы осей: с⁻¹)", "polescpx");
      drawGridRect(svg, 40, 22, 420, 206, 8, 4);
      const ox = 340, oy = 125;
      svg.append(el("rect", { x: 40, y: 22, width: ox - 40, height: 206, fill: C.goodsoft, "fill-opacity": "0.35" }));
      drawAxes(svg, 34, 16, 470, 232, ox, oy, svg.dataset.arr, "Re, с⁻¹", "Im, с⁻¹");

      const px = ox - 110, pyTop = oy - 68, pyBot = oy + 68;
      svg.append(el("line", { x1: ox, y1: oy, x2: px, y2: pyTop, stroke: C.c1, "stroke-width": 1.6, "stroke-dasharray": "5 4" }));
      svg.append(el("line", { x1: px, y1: pyTop, x2: px, y2: pyBot, stroke: C.axis, "stroke-width": 1.1, "stroke-dasharray": "3 3" }));

      drawCross(svg, px, pyTop, 6.5, C.c2, 2.8);
      drawCross(svg, px, pyBot, 6.5, C.c2, 2.8);

      txt(svg, px - 12, pyTop - 4, "p₁ = −α + jωd", { "text-anchor": "end", fill: C.c2, "font-size": 12.5, "font-weight": 700 });
      txt(svg, px - 12, pyBot + 12, "p₂ = −α − jωd", { "text-anchor": "end", fill: C.c2, "font-size": 12.5, "font-weight": 700 });
      if (revealed) {
        txt(svg, ox - 8, 38, "Re < 0: затухающие колебания", { "text-anchor": "end", fill: C.good, "font-size": 12, "font-weight": 700 });
      }
      txt(svg, (ox + px) / 2 + 12, (oy + pyTop) / 2 + 2, "ωn", { fill: C.c1, "font-size": 12.5, "font-weight": 700 });
      txt(svg, ox + 10, oy + 18, "0", { fill: C.ink2, "font-size": 12 });
      return svg;
    },

    /* 8. ЛР3: три случая расположения полюсов (без текстовых спойлеров до проверки!) */
    "lb3-poles-three-cases": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const label = revealed
        ? "Три карты полюсов: А – все слева (устойчива), Б – пара на мнимой оси (граница), В – пара справа (неустойчива)"
        : "Три карты полюсов А, Б и В на комплексной плоскости с одинаковыми осями Re и Im (с⁻¹)";
      const svg = makeSvg(720, 224, label, "p3c");
      const titles = ["Случай А", "Случай Б", "Случай В"];
      const footNotes = ["Все Re p < 0 (устойчива)", "Простая пара ±jω₀ (граница)", "Есть Re p > 0 (неустойчива)"];
      for (let i = 0; i < 3; i++) {
        const sx = 12 + i * 236;
        svg.append(el("rect", { x: sx, y: 10, width: 224, height: 202, rx: 10, fill: C.surface, stroke: C.grid, "stroke-width": 1.3 }));
        txt(svg, sx + 112, 32, titles[i], { "text-anchor": "middle", "font-size": 14, "font-weight": 700 });
        drawGridRect(svg, sx + 18, 44, 188, 134, 4, 4);
        const ox = sx + 132, oy = 111;
        drawAxes(svg, sx + 16, 40, sx + 210, 180, ox, oy, svg.dataset.arr, "Re", "Im");
        const col = i === 0 ? C.c1 : i === 1 ? C.obj : C.bad;
        drawCross(svg, ox - 86, oy, 5, C.c1, 2.3);
        drawCross(svg, ox - 50, oy, 5, C.c1, 2.3);
        if (i === 0) {
          drawCross(svg, ox - 26, oy - 36, 5.2, col, 2.4);
          drawCross(svg, ox - 26, oy + 36, 5.2, col, 2.4);
        } else if (i === 1) {
          drawCross(svg, ox, oy - 38, 5.8, col, 2.7);
          drawCross(svg, ox, oy + 38, 5.8, col, 2.7);
        } else {
          drawCross(svg, ox + 28, oy - 40, 5.8, col, 2.7);
          drawCross(svg, ox + 28, oy + 40, 5.8, col, 2.7);
        }
        txt(svg, sx + 112, 200, revealed ? footNotes[i] : "Единицы осей: с⁻¹", { "text-anchor": "middle", fill: revealed ? col : C.ink2, "font-size": 11.5, "font-weight": revealed ? 700 : 400 });
      }
      return svg;
    },

    /* 9. ЛР3: АФХ Найквиста разомкнутой САУ 4-го порядка (исправлено округление −0,154!) */
    "lb3-nyquist-stable": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const label = revealed
        ? "Годограф Найквиста разомкнутой устойчивой САУ при Kос = 0,09: пересечение −Re в (−0,154; 0), точка (−1; j0) не охвачена"
        : "АФХ разомкнутого контура при Kос = 0,09 (P = 0): старт (+1,23; 0), пересечение отрицательной вещественной оси в (−0,154; 0)";
      const svg = makeSvg(560, 295, label, "nyq3");
      drawGridRect(svg, 40, 22, 490, 232, 10, 6);
      const ox = 258, oy = 82;
      const sx = 175, sy = 158;
      drawAxes(svg, 36, 16, 536, 260, ox, oy, svg.dataset.arr, "Re L(jω)", "Im L(jω)");

      const pts = [];
      for (let i = 0; i <= 200; i++) {
        const w = 0.005 * Math.pow(3000, i / 200);
        const [re, im] = evalEmuLoop(w, 1.2276);
        pts.push([ox + re * sx, oy - im * sy]);
      }
      svg.append(el("path", { d: pathFrom(pts), fill: "none", stroke: C.c1, "stroke-width": 2.9 }));
      // Стрелка роста ω
      svg.append(el("line", { x1: pts[92][0], y1: pts[92][1], x2: pts[96][0], y2: pts[96][1], stroke: C.c1, "stroke-width": 2.4, "marker-end": `url(#${svg.dataset.arrA})` }));

      drawCross(svg, ox - sx, oy, 6.5, C.bad, 2.8);
      labelBox(svg, ox - sx, oy - 16, "(−1; j0)", C.bad, "middle");

      const ix = ox - 0.1542 * sx;
      svg.append(el("circle", { cx: ix, cy: oy, r: 4.5, fill: C.c2, stroke: C.surface, "stroke-width": 1.5 }));
      labelBox(svg, ix - 4, oy + 26, "(−0,154; 0)", C.c2, "end");

      svg.append(el("circle", { cx: ox + 1.228 * sx, cy: oy, r: 4.5, fill: C.c3, stroke: C.surface, "stroke-width": 1.5 }));
      txt(svg, ox + 1.228 * sx - 6, oy - 12, "ω = 0 (+1,23; 0)", { "text-anchor": "end", fill: C.c3, "font-size": 12, "font-weight": 700 });
      txt(svg, ox + 10, oy - 12, "ω → ∞", { fill: C.ink2, "font-size": 11.5 });
      txt(svg, 48, 279, revealed ? "P = 0, точка (−1; j0) не охвачена → замкнутая САУ устойчива; запас 1/0,1542 ≈ 6,48 (16,2 дБ)." : "Разомкнутый контур устойчив (P = 0); показана ветвь ω > 0.", { fill: C.ink2, "font-size": 11.5 });
      return svg;
    },

    /* 10. ЛР3: запасы устойчивости на ЛАЧХ и ЛФЧХ (в вопросе стрелки ① и ② без спойлеров!) */
    "lb3-bode-margins": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const label = revealed
        ? "ЛАЧХ и ЛФЧХ разомкнутого контура: стрелка 1 – запас по фазе γ на частоте среза ωс, стрелка 2 – запас по модулю Lз на частоте ωπ"
        : "ЛАЧХ и ЛФЧХ разомкнутого контура с двумя отмеченными вертикальными отрезками 1 и 2";
      const svg = makeSvg(600, 336, label, "bodem");
      const x0 = 66, w = 502;
      const y1 = 22, h1 = 132;
      const y2 = 178, h2 = 122;
      drawGridRect(svg, x0, y1, w, h1, 6, 4);
      drawGridRect(svg, x0, y2, w, h2, 6, 4);
      txt(svg, x0 - 8, y1 + 14, "L(ω), дБ", { "text-anchor": "end", fill: C.ink, "font-size": 12, "font-weight": 600 });
      txt(svg, x0 + 8, y2 + h2 - 10, "φ(ω), °", { "text-anchor": "start", fill: C.ink, "font-size": 12, "font-weight": 600 });

      const logMin = Math.log10(0.2), logMax = Math.log10(20);
      const wToX = (wVal) => x0 + ((Math.log10(wVal) - logMin) / (logMax - logMin)) * w;
      const dBToY = (db) => y1 + ((15 - db) / 65) * h1;
      const phToY = (ph) => y2 + ((0 - ph) / 260) * h2;

      svg.append(el("line", { x1: x0, y1: dBToY(0), x2: x0 + w, y2: dBToY(0), stroke: C.axis, "stroke-width": 1.5 }));
      svg.append(el("line", { x1: x0, y1: phToY(-180), x2: x0 + w, y2: phToY(-180), stroke: C.axis, "stroke-width": 1.5, "stroke-dasharray": "5 4" }));
      txt(svg, x0 - 8, dBToY(0) + 4, "0 дБ", { "text-anchor": "end", fill: C.ink, "font-size": 11.5, "font-weight": 600 });
      txt(svg, x0 - 8, phToY(-180) + 4, "−180°", { "text-anchor": "end", fill: C.ink, "font-size": 11.5, "font-weight": 600 });
      txt(svg, x0 - 8, phToY(-90) + 4, "−90°", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });

      const ptsL = [], ptsP = [];
      const wCut = 1.017, phCut = -60.74, wPi = 4.927, lPi = -16.24;
      for (let i = 0; i <= 180; i++) {
        const wVal = Math.pow(10, logMin + ((logMax - logMin) * i) / 180);
        const fs = [[1, 0.5 * wVal], [1, 0.2 * wVal], [1, 0.38 * wVal], [1, 0.02 * wVal]];
        let mag = 1.2276, ph = 0;
        for (const [a, b] of fs) {
          mag /= Math.sqrt(a * a + b * b);
          ph -= Math.atan2(b, a) * (180 / Math.PI);
        }
        const db = 20 * Math.log10(mag);
        ptsL.push([wToX(wVal), dBToY(Math.max(-49, Math.min(14, db)))]);
        ptsP.push([wToX(wVal), phToY(Math.max(-258, ph))]);
      }

      const xCut = wToX(wCut), xPi = wToX(wPi);
      svg.append(el("line", { x1: xCut, y1: dBToY(0), x2: xCut, y2: phToY(-180), stroke: C.c3, "stroke-width": 1.3, "stroke-dasharray": "4 3" }));
      svg.append(el("line", { x1: xPi, y1: dBToY(0), x2: xPi, y2: phToY(-180), stroke: C.c2, "stroke-width": 1.3, "stroke-dasharray": "4 3" }));

      svg.append(el("path", { d: pathFrom(ptsL), fill: "none", stroke: C.c1, "stroke-width": 2.8 }));
      svg.append(el("path", { d: pathFrom(ptsP), fill: "none", stroke: C.c1, "stroke-width": 2.6 }));

      svg.append(el("line", { x1: xCut, y1: phToY(phCut) + 2, x2: xCut, y2: phToY(-180) - 2, stroke: C.c3, "stroke-width": 3.2 }));
      labelBox(svg, xCut - 10, phToY(-120), revealed ? "① γ (запас по фазе)" : "①", C.c3, "end");

      svg.append(el("line", { x1: xPi, y1: dBToY(0) + 2, x2: xPi, y2: dBToY(lPi) - 2, stroke: C.c2, "stroke-width": 3.2 }));
      labelBox(svg, xPi + 10, dBToY(-8) + 4, revealed ? "② Lз (запас по модулю)" : "②", C.c2, "start");

      svg.append(el("circle", { cx: xCut, cy: dBToY(0), r: 4.5, fill: C.c3, stroke: C.surface, "stroke-width": 1.4 }));
      svg.append(el("circle", { cx: xPi, cy: phToY(-180), r: 4.5, fill: C.c2, stroke: C.surface, "stroke-width": 1.4 }));
      txt(svg, xCut, y1 + 15, "ωс", { "text-anchor": "middle", fill: C.c3, "font-size": 12.5, "font-weight": 700 });
      txt(svg, xPi, y2 + h2 - 8, "ωπ", { "text-anchor": "middle", fill: C.c2, "font-size": 12.5, "font-weight": 700 });

      txt(svg, x0, y2 + h2 + 20, "0,2", { "text-anchor": "start", fill: C.ink2, "font-size": 11.5 });
      txt(svg, wToX(1), y2 + h2 + 20, "1", { "text-anchor": "middle", fill: C.ink2, "font-size": 11.5 });
      txt(svg, wToX(10), y2 + h2 + 20, "10 рад/с", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5 });
      return svg;
    },

    /* 11. ЛР3: реально рассчитанный годограф Михайлова D(jw) (без спойлера n=4 в aria-label) */
    "lb3-mikhailov-4": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const label = revealed
        ? "Годограф Михайлова D(jω) = (s+1)(s+2)(s²+2s+5): последовательно проходит I, II, III и IV квадранты против часовой стрелки без попадания в (0; 0)"
        : "Годограф характеристического полинома D(jω) в лог-масштабе радиуса при росте ω от 0 до ∞";
      const svg = makeSvg(500, 294, label, "mikh4");
      drawGridRect(svg, 40, 22, 420, 232, 8, 6);
      const ox = 250, oy = 138;
      drawAxes(svg, 34, 16, 468, 258, ox, oy, svg.dataset.arr, "Re D(jω)", "Im D(jω)");

      const pts = [];
      for (let i = 0; i <= 220; i++) {
        const w = 0.02 * Math.pow(600, i / 220);
        const [re, im] = evalMikhailov4(w);
        pts.push(logScalePoint(re, im, ox, oy, 26));
      }
      svg.append(el("path", { d: pathFrom(pts), fill: "none", stroke: C.c1, "stroke-width": 2.9 }));
      svg.append(el("circle", { cx: pts[0][0], cy: pts[0][1], r: 5, fill: C.c3, stroke: C.surface, "stroke-width": 1.6 }));
      txt(svg, pts[0][0] + 8, pts[0][1] - 6, "ω = 0", { fill: C.c3, "font-size": 12, "font-weight": 700 });

      const arrows = [95, 130, 165];
      for (const idx of arrows) {
        svg.append(el("line", { x1: pts[idx][0], y1: pts[idx][1], x2: pts[idx + 2][0], y2: pts[idx + 2][1], stroke: C.c1, "stroke-width": 2.2, "marker-end": `url(#${svg.dataset.arrA})` }));
      }
      txt(svg, ox + 124, oy - 78, "I", { fill: C.ink2, "font-size": 16, "font-weight": 700 });
      txt(svg, ox - 134, oy - 78, "II", { fill: C.ink2, "font-size": 16, "font-weight": 700 });
      txt(svg, ox - 134, oy + 92, "III", { fill: C.ink2, "font-size": 16, "font-weight": 700 });
      txt(svg, ox + 126, oy + 92, "IV", { fill: C.ink2, "font-size": 16, "font-weight": 700 });
      txt(svg, ox + 4, 279, revealed ? "Стартует на +Re, обходит 4 квадранта против часовой без нуля → устойчива" : "Масштаб радиуса логарифмический; углы всех точек точны", { "text-anchor": "middle", fill: C.ink2, "font-size": 11.5 });
      return svg;
    },

    /* 12. ЛР4: сравнение асимптотических ЛАЧХ (нейтральный aria-label!) */
    "lb4-bode-mo-vs-so": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const label = revealed
        ? "Асимптотические ЛАЧХ: схема 1 – модульный оптимум (−20 / −40 дБ/дек), схема 2 – симметричный оптимум (−40 / −20 / −40 дБ/дек)"
        : "Две асимптотические ЛАЧХ разомкнутого контура: схема 1 и схема 2 в координатах L, дБ от ωT₀₁";
      const svg = makeSvg(640, 266, label, "bode4");

      const g1 = el("g");
      g1.append(el("rect", { x: 14, y: 14, width: 298, height: 238, rx: 10, fill: C.surface, stroke: C.grid, "stroke-width": 1.2 }));
      txt(g1, 163, 38, revealed ? "Схема 1 (МО, асимптоты)" : "Схема 1 (асимптоты)", { "text-anchor": "middle", "font-size": 13.5, "font-weight": 700 });
      drawGridRect(g1, 46, 52, 246, 152, 4, 4);
      const y0a = 128;
      g1.append(el("line", { x1: 46, y1: y0a, x2: 292, y2: y0a, stroke: C.axis, "stroke-width": 1.5 }));
      txt(g1, 41, y0a + 4, "0", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5 });
      txt(g1, 41, 64, "L, дБ", { "text-anchor": "end", fill: C.ink2, "font-size": 10.5 });
      const moPath = [[56, 68], [176, y0a], [220, 150], [278, 198]];
      g1.append(el("path", { d: pathFrom(moPath), fill: "none", stroke: C.c1, "stroke-width": 3 }));
      g1.append(el("line", { x1: 220, y1: y0a, x2: 220, y2: 204, stroke: C.axis, "stroke-width": 1, "stroke-dasharray": "4 3" }));
      g1.append(el("circle", { cx: 176, cy: y0a, r: 4.5, fill: C.c1 }));
      txt(g1, 110, 86, "−20 дБ/дек", { fill: C.c1, "font-size": 12, "font-weight": 700 });
      txt(g1, 250, 162, "−40", { fill: C.c1, "font-size": 12, "font-weight": 700 });
      txt(g1, 176, 224, "1/(2T₀₁)", { "text-anchor": "middle", fill: C.ink, "font-size": 11.5, "font-weight": 600 });
      txt(g1, 228, 224, "1/T₀₁", { "text-anchor": "start", fill: C.ink2, "font-size": 11.5 });
      txt(g1, 290, 243, "лог. ω", { "text-anchor": "end", fill: C.ink2, "font-size": 10.5 });
      svg.append(g1);

      const g2 = el("g");
      g2.append(el("rect", { x: 328, y: 14, width: 298, height: 238, rx: 10, fill: C.surface, stroke: C.grid, "stroke-width": 1.2 }));
      txt(g2, 477, 38, revealed ? "Схема 2 (СО, асимптоты)" : "Схема 2 (асимптоты)", { "text-anchor": "middle", "font-size": 13.5, "font-weight": 700 });
      drawGridRect(g2, 360, 52, 246, 152, 4, 4);
      const y0b = 128;
      g2.append(el("line", { x1: 360, y1: y0b, x2: 606, y2: y0b, stroke: C.axis, "stroke-width": 1.5 }));
      txt(g2, 355, y0b + 4, "0", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5 });
      txt(g2, 355, 64, "L, дБ", { "text-anchor": "end", fill: C.ink2, "font-size": 10.5 });
      const soPath = [[374, 58], [428, 102], [482, y0b], [536, 154], [590, 198]];
      g2.append(el("path", { d: pathFrom(soPath), fill: "none", stroke: C.c3, "stroke-width": 3 }));
      g2.append(el("line", { x1: 428, y1: 102, x2: 428, y2: 204, stroke: C.axis, "stroke-width": 1, "stroke-dasharray": "4 3" }));
      g2.append(el("line", { x1: 536, y1: 154, x2: 536, y2: 204, stroke: C.axis, "stroke-width": 1, "stroke-dasharray": "4 3" }));
      g2.append(el("circle", { cx: 482, cy: y0b, r: 4.5, fill: C.c3 }));
      txt(g2, 405, 74, "−40", { fill: C.c3, "font-size": 12, "font-weight": 700 });
      txt(g2, 482, 106, "−20 дБ/дек", { "text-anchor": "middle", fill: C.c3, "font-size": 12, "font-weight": 700 });
      txt(g2, 574, 166, "−40", { fill: C.c3, "font-size": 12, "font-weight": 700 });
      txt(g2, 428, 224, "1/(4T₀₁)", { "text-anchor": "middle", fill: C.ink2, "font-size": 11.5 });
      txt(g2, 482, 224, "1/(2T₀₁)", { "text-anchor": "middle", fill: C.ink, "font-size": 11.5, "font-weight": 600 });
      txt(g2, 536, 224, "1/T₀₁", { "text-anchor": "middle", fill: C.ink2, "font-size": 11.5 });
      txt(g2, 604, 243, "лог. ω", { "text-anchor": "end", fill: C.ink2, "font-size": 10.5 });
      svg.append(g2);
      return svg;
    },

    /* 13. ЛР4: сравнение переходных процессов МО и СО (без спойлеров 4,3 % / 43 % до проверки!) */
    "lb4-step-mo-vs-so": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const label = revealed
        ? "Переходные характеристики на ступенчатое задание (Z = 0): кривая 1 – МО (σ ≈ 4,3 %), кривая 2 – СО (σ ≈ 43 %)"
        : "Две переходные характеристики замкнутых систем на единичное ступенчатое задание при Z = 0 в масштабе t / T₀₁";
      const svg = makeSvg(580, 276, label, "step4");
      const x0 = 58, y0 = 26, w = 492, h = 200;
      drawGridRect(svg, x0, y0, w, h, 6, 4);
      drawAxes(svg, x0, y0 - 8, x0 + w + 14, y0 + h, x0, y0 + h, svg.dataset.arr, "t / T₀₁", "h(t)");

      const unitY = y0 + h - 120;
      const scaleY = 120;
      // Коридор ±5 %
      svg.append(el("rect", { x: x0, y: unitY - 0.05 * scaleY, width: w - 8, height: 0.1 * scaleY, fill: C.goodsoft, "fill-opacity": "0.6" }));
      svg.append(el("line", { x1: x0, y1: unitY, x2: x0 + w - 8, y2: unitY, stroke: C.axis, "stroke-width": 1.3, "stroke-dasharray": "6 4" }));
      txt(svg, x0 - 9, unitY + 4, "1,0", { "text-anchor": "end", "font-size": 12.5, "font-weight": 700 });
      txt(svg, x0 - 9, unitY - 0.434 * scaleY + 4, revealed ? "1,43" : "1,4", { "text-anchor": "end", fill: C.c2, "font-size": 11.5, "font-weight": 700 });

      function simMO(dt, steps) {
        let x1 = 0, x2 = 0;
        const out = [[0, 0]];
        const f = (a, b) => [b, (1 - 2 * b - a) / 2];
        for (let k = 1; k <= steps; k++) {
          const k1 = f(x1, x2);
          const k2 = f(x1 + dt * k1[0] / 2, x2 + dt * k1[1] / 2);
          const k3 = f(x1 + dt * k2[0] / 2, x2 + dt * k2[1] / 2);
          const k4 = f(x1 + dt * k3[0], x2 + dt * k3[1]);
          x1 += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
          x2 += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
          out.push([k * dt, x1]);
        }
        return out;
      }
      function simSO(dt, steps) {
        let x1 = 0, x2 = 0, x3 = 0;
        const out = [[0, 0]];
        const f = (a, b, c) => [b, c, (1 - 8 * c - 4 * b - a) / 8];
        for (let k = 1; k <= steps; k++) {
          const k1 = f(x1, x2, x3);
          const k2 = f(x1 + dt * k1[0] / 2, x2 + dt * k1[1] / 2, x3 + dt * k1[2] / 2);
          const k3 = f(x1 + dt * k2[0] / 2, x2 + dt * k2[1] / 2, x3 + dt * k2[2] / 2);
          const k4 = f(x1 + dt * k3[0], x2 + dt * k3[1], x3 + dt * k3[2]);
          x1 += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
          x2 += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
          x3 += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
          out.push([k * dt, x1 + 4 * x2]);
        }
        return out;
      }

      const tMax = 18;
      const toSvg = ([t, y]) => [x0 + (t / tMax) * (w - 14), y0 + h - y * scaleY];
      const mo = simMO(0.1, 180).map(toSvg);
      const so = simSO(0.1, 180).map(toSvg);
      svg.append(el("path", { d: pathFrom(mo), fill: "none", stroke: C.c1, "stroke-width": 2.9 }));
      svg.append(el("path", { d: pathFrom(so), fill: "none", stroke: C.c2, "stroke-width": 2.8, "stroke-dasharray": "8 4" }));

      labelBox(svg, x0 + 230, unitY - 52, revealed ? "Кривая 2 (СО, σ ≈ 43 %)" : "Кривая 2", C.c2, "start");
      labelBox(svg, x0 + 260, unitY + 29, revealed ? "Кривая 1 (МО, σ ≈ 4,3 %)" : "Кривая 1", C.c1, "start");

      for (let t = 0; t <= 15; t += 3) {
        const px = x0 + (t / tMax) * (w - 14);
        txt(svg, px, y0 + h + 18, String(t), { "text-anchor": "middle", fill: C.ink2, "font-size": 12 });
      }
      txt(svg, x0 + w - 8, unitY - 10, "±5 %", { "text-anchor": "end", fill: C.good, "font-size": 11, "font-weight": 700 });
      return svg;
    },

    /* 14. ЛР2: комплексная плоскость для примера W(s) = 2 / (1 + 0,5s) */
    "lb2-poles-zeros-example": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const label = revealed
        ? "Комплексная плоскость s: левая полуплоскость – затухание, правая – рост; полюс звена W(s) = 2/(1+0,5s) расположен в точке s = −2"
        : "Комплексная плоскость с осями Re и Im (деления от −3 до 3) и крестом в точке s = −2";
      const svg = makeSvg(540, 248, label, "pzex");
      const x0 = 24, y0 = 22, w = 492, h = 196;
      const ox = x0 + w / 2;
      const oy = y0 + h * 0.54;
      const step = 70; // 1 ед. = 70 px

      // Полуплоскости: цветная подсветка только в revealed
      if (revealed) {
        svg.append(el("rect", { x: x0, y: y0, width: ox - x0, height: h, rx: 6, fill: C.goodsoft, "fill-opacity": "0.65" }));
        svg.append(el("rect", { x: ox, y: y0, width: x0 + w - ox, height: h, rx: 6, fill: C.badsoft, "fill-opacity": "0.65" }));
        txt(svg, x0 + (ox - x0) / 2, y0 + 28, "Затухание", { "text-anchor": "middle", fill: C.good, "font-size": 17, "font-weight": 700 });
        txt(svg, ox + (x0 + w - ox) / 2, y0 + 28, "Рост", { "text-anchor": "middle", fill: C.bad, "font-size": 17, "font-weight": 700 });
      } else {
        svg.append(el("rect", { x: x0, y: y0, width: w, height: h, rx: 6, fill: C.soft, "fill-opacity": "0.35", stroke: C.grid, "stroke-width": 1.1 }));
      }

      // Тонкая сетка по целым значениям Re
      for (let k = -3; k <= 3; k++) {
        const gx = ox + k * step;
        if (k !== 0) {
          svg.append(el("line", { x1: gx, y1: y0, x2: gx, y2: y0 + h, stroke: C.grid, "stroke-width": 1, "stroke-opacity": "0.6" }));
        }
      }

      // Оси Re и Im
      drawAxes(svg, x0, y0 - 4, x0 + w + 8, y0 + h + 2, ox, oy, svg.dataset.arr, "Re", "Im");

      // Деления и подписи −3..3
      for (let k = -3; k <= 3; k++) {
        const gx = ox + k * step;
        svg.append(el("line", { x1: gx, y1: oy - 4, x2: gx, y2: oy + 4, stroke: C.axis, "stroke-width": 1.4 }));
        const lbl = k < 0 ? "−" + Math.abs(k) : String(k);
        txt(svg, k === 0 ? gx + 10 : gx, oy + 21, lbl, { "text-anchor": k === 0 ? "start" : "middle", fill: C.ink, "font-size": 13.5, "font-weight": 600 });
      }

      // Крест полюса в точке s = −2
      const px = ox - 2 * step;
      const crossColor = revealed ? C.good : C.c1;
      drawCross(svg, px, oy, 9, crossColor, 3.6);
      if (revealed) {
        txt(svg, px, oy - 24, "Полюс (s = −2)", { "text-anchor": "middle", fill: crossColor, "font-size": 15, "font-weight": 700 });
      }

      if (revealed) {
        txt(svg, x0 + w / 2, y0 + h + 21, "Re p = −2 < 0 → устойчиво; конечных нулей нет", { "text-anchor": "middle", fill: C.ink2, "font-size": 12 });
      } else {
        txt(svg, x0 + w / 2, y0 + h + 21, "Единицы осей: с⁻¹", { "text-anchor": "middle", fill: C.ink2, "font-size": 12 });
      }
      return svg;
    },
  };

  window.OBJEKTY_FIGURES = FIGURES;
})();
