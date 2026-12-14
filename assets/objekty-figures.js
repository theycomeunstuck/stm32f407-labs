/* Векторные иллюстрации (inline SVG) к билетам ЛР2–ЛР4.
 * Все цвета берутся из CSS-переменных темы сайта (assets/style.css),
 * поэтому схемы читаются одинаково чисто в светлой и тёмной темах.
 */
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const C = {
    ink: "var(--ink)",
    ink2: "var(--ink2)",
    grid: "var(--grid)",
    axis: "var(--axis)",
    surface: "var(--surface)",
    soft: "var(--soft)",
    c1: "var(--c1)",
    c2: "var(--c2)",
    c3: "var(--c3)",
    bad: "var(--bad)",
    good: "var(--good)",
    obj: "#d97706",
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
    const svg = el("svg", {
      viewBox: `0 0 ${w} ${h}`,
      class: "exam-svg",
      role: "img",
      "aria-label": label,
      xmlns: NS,
    });
    const defs = el("defs");
    const markerId = "ex-arr-" + idSuffix;
    const mk = el("marker", {
      id: markerId,
      viewBox: "0 0 10 10",
      refX: "8",
      refY: "5",
      markerWidth: "6",
      markerHeight: "6",
      orient: "auto-start-reverse",
    });
    mk.append(el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: C.ink2 }));
    defs.append(mk);

    const mkAccentId = "ex-arr-a-" + idSuffix;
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
    return pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
      .join(" ");
  }

  function drawGridRect(g, x, y, w, h, nx, ny) {
    g.append(el("rect", { x, y, width: w, height: h, fill: C.soft, "fill-opacity": "0.35", stroke: C.grid, "stroke-width": 1 }));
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
    g.append(el("line", { x1: x0, y1: oy, x2: x1, y2: oy, stroke: C.axis, "stroke-width": 1.6, "marker-end": `url(#${arrId})` }));
    g.append(el("line", { x1: ox, y1: y1, x2: ox, y2: y0, stroke: C.axis, "stroke-width": 1.6, "marker-end": `url(#${arrId})` }));
    if (xLbl) g.append(el("text", { x: x1 - 2, y: oy + 16, "text-anchor": "end", fill: C.ink2, "font-size": 12.5, "font-weight": 600 }, xLbl));
    if (yLbl) g.append(el("text", { x: ox + 7, y: y0 + 11, "text-anchor": "start", fill: C.ink2, "font-size": 12.5, "font-weight": 600 }, yLbl));
  }

  function drawCross(g, cx, cy, r, color, strokeW) {
    g.append(el("line", { x1: cx - r, y1: cy - r, x2: cx + r, y2: cy + r, stroke: color, "stroke-width": strokeW || 2.2, "stroke-linecap": "round" }));
    g.append(el("line", { x1: cx - r, y1: cy + r, x2: cx + r, y2: cy - r, stroke: color, "stroke-width": strokeW || 2.2, "stroke-linecap": "round" }));
  }

  function txt(g, x, y, str, opts) {
    const o = Object.assign({ x, y, fill: C.ink, "font-size": 12 }, opts || {});
    const t = el("text", o, str);
    g.append(t);
    return t;
  }

  function labelBox(g, x, y, text, color, align) {
    const w = Math.max(46, text.length * 7.2 + 12);
    const rx = align === "end" ? x - w : align === "middle" ? x - w / 2 : x;
    g.append(el("rect", { x: rx, y: y - 13, width: w, height: 18, rx: 4, fill: C.surface, stroke: color, "stroke-width": 1.1 }));
    txt(g, rx + w / 2, y, text, { "text-anchor": "middle", fill: color, "font-size": 11.5, "font-weight": 700 });
  }

  const FIGURES = {
    /* 0. Обзорная шпаргалка для вводного гайда */
    "guide-overview": function () {
      const svg = makeSvg(760, 235, "Шпаргалка по трём лабораторным работам: кривые h(t) типовых звеньев ЛР2, критерии Найквиста и Михайлова ЛР3, сравнение ЛАЧХ МО и СО ЛР4", "gov");

      // Панель 1: ЛР2
      const p1 = el("g");
      p1.append(el("rect", { x: 10, y: 12, width: 236, height: 211, rx: 10, fill: C.surface, stroke: C.grid, "stroke-width": 1.2 }));
      txt(p1, 24, 34, "ЛР2 · Реакции h(t) на скачок", { "font-size": 13, "font-weight": 700, fill: C.obj });
      drawGridRect(p1, 28, 48, 200, 128, 4, 4);
      drawAxes(p1, 28, 44, 232, 176, 28, 176, svg.dataset.arr, "t", "h");
      const ptsAp = [], ptsOsc = [], ptsInt = [];
      for (let i = 0; i <= 60; i++) {
        const t = (i / 60) * 6;
        const px = 28 + (t / 6) * 194;
        const yAp = 1 - Math.exp(-t / 1.0);
        ptsAp.push([px, 176 - yAp * 86]);
        const yOsc = 1 - Math.exp(-0.55 * t) * (Math.cos(2.1 * t) + 0.26 * Math.sin(2.1 * t));
        ptsOsc.push([px, 176 - yOsc * 86]);
        if (t <= 4.0) {
          ptsInt.push([px, 176 - (t / 4.0) * 112]);
        }
      }
      p1.append(el("line", { x1: 28, y1: 90, x2: 222, y2: 90, stroke: C.ink2, "stroke-width": 1, "stroke-dasharray": "4 4" }));
      p1.append(el("path", { d: pathFrom(ptsAp), fill: "none", stroke: C.c1, "stroke-width": 2.3 }));
      p1.append(el("path", { d: pathFrom(ptsOsc), fill: "none", stroke: C.c2, "stroke-width": 2.2 }));
      p1.append(el("path", { d: pathFrom(ptsInt), fill: "none", stroke: C.c3, "stroke-width": 2.1, "stroke-dasharray": "5 3" }));
      txt(p1, 28, 198, "Синий: апериод.  Оранж.: колеб.", { "font-size": 11, fill: C.ink2 });
      txt(p1, 28, 213, "Пунктир: интегратор (растёт)", { "font-size": 11, fill: C.ink2 });
      svg.append(p1);

      // Панель 2: ЛР3
      const p2 = el("g");
      p2.append(el("rect", { x: 262, y: 12, width: 236, height: 211, rx: 10, fill: C.surface, stroke: C.grid, "stroke-width": 1.2 }));
      txt(p2, 276, 34, "ЛР3 · Найквист и граница (−1; j0)", { "font-size": 13, "font-weight": 700, fill: C.c1 });
      drawGridRect(p2, 280, 48, 200, 128, 4, 4);
      const ox = 398, oy = 84;
      drawAxes(p2, 278, 46, 482, 178, ox, oy, svg.dataset.arr, "Re", "Im");
      // Кривая Найквиста 4-го порядка
      const nq = [];
      for (let i = 0; i <= 120; i++) {
        const w = 0.01 * Math.pow(1000, i / 120);
        // W(jw) = 1.1 / ((1+0.5jw)(1+0.2jw)(1+0.38jw)(1+0.02jw))
        const fs = [[1, 0.5 * w], [1, 0.2 * w], [1, 0.38 * w], [1, 0.02 * w]];
        let re = 1.1, im = 0;
        for (const [a, b] of fs) {
          const d = a * a + b * b;
          const nr = (re * a + im * b) / d;
          const ni = (im * a - re * b) / d;
          re = nr; im = ni;
        }
        nq.push([ox + re * 62, oy - im * 76]);
      }
      p2.append(el("path", { d: pathFrom(nq), fill: "none", stroke: C.c1, "stroke-width": 2.4 }));
      const critX = ox - 62;
      drawCross(p2, critX, oy, 5, C.bad, 2.3);
      txt(p2, critX - 2, oy - 10, "(−1; 0)", { "text-anchor": "middle", fill: C.bad, "font-size": 11, "font-weight": 700 });
      p2.append(el("circle", { cx: ox - 0.15 * 62, cy: oy, r: 3.5, fill: C.c3 }));
      txt(p2, 280, 198, "Не охватывает (−1; j0) → устойчива", { "font-size": 11, fill: C.ink2 });
      txt(p2, 280, 213, "Михайлов: обход n квадрантов", { "font-size": 11, fill: C.ink2 });
      svg.append(p2);

      // Панель 3: ЛР4
      const p3 = el("g");
      p3.append(el("rect", { x: 514, y: 12, width: 236, height: 211, rx: 10, fill: C.surface, stroke: C.grid, "stroke-width": 1.2 }));
      txt(p3, 528, 34, "ЛР4 · Асимптоты ЛАЧХ МО и СО", { "font-size": 13, "font-weight": 700, fill: C.c3 });
      drawGridRect(p3, 532, 48, 200, 128, 4, 4);
      const y0dB = 112;
      p3.append(el("line", { x1: 532, y1: y0dB, x2: 732, y2: y0dB, stroke: C.axis, "stroke-width": 1.4 }));
      txt(p3, 730, y0dB - 5, "0 дБ", { "text-anchor": "end", fill: C.ink2, "font-size": 10.5 });
      // МО: -20 до w=1/T01 (x=668), потом -40
      // w_c (x=632, y=112)
      const moPts = [[540, 66], [632, 112], [668, 130], [724, 174]];
      // СО: -40 до 1/(4T01) (x=596), -20 до 1/T01 (x=668), потом -40
      const soPts = [[560, 58], [596, 94], [632, 112], [668, 130], [718, 174]];
      p3.append(el("path", { d: pathFrom(moPts), fill: "none", stroke: C.c1, "stroke-width": 2.4 }));
      p3.append(el("path", { d: pathFrom(soPts), fill: "none", stroke: C.c3, "stroke-width": 2.4, "stroke-dasharray": "6 3" }));
      p3.append(el("circle", { cx: 632, cy: y0dB, r: 3.5, fill: C.ink }));
      txt(p3, 632, 126, "ωср", { "text-anchor": "middle", fill: C.ink, "font-size": 10.5, "font-weight": 700 });
      txt(p3, 532, 198, "Синий: МО (−20 → −40, σ ≈ 4,3 %)", { "font-size": 11, fill: C.ink2 });
      txt(p3, 532, 213, "Зелёный: СО (−40/−20/−40, σ ≈ 43 %)", { "font-size": 11, fill: C.ink2 });
      svg.append(p3);
      return svg;
    },

    /* 1. ЛР2: переходная характеристика апериодического звена 1-го порядка */
    "lb2-step-aperiodic1": function () {
      const svg = makeSvg(560, 265, "Переходная характеристика h(t) с монотонным выходом на уровень k, касательной в нуле и точкой 0,63 k при t = T", "ap1");
      const x0 = 62, y0 = 30, w = 468, h = 192;
      drawGridRect(svg, x0, y0, w, h, 5, 4);
      drawAxes(svg, x0, y0 - 8, x0 + w + 14, y0 + h, x0, y0 + h, svg.dataset.arr, "t", "h(t)");

      const kY = y0 + 34; // y for value = k
      const valH = y0 + h - kY; // 158px
      const tScale = (w - 22) / 5; // 5T across axis
      const tX = x0 + tScale;
      const y63 = y0 + h - 0.6321 * valH;

      // Горизонтальная асимптота k
      svg.append(el("line", { x1: x0, y1: kY, x2: x0 + w - 10, y2: kY, stroke: C.ink2, "stroke-width": 1.3, "stroke-dasharray": "6 4" }));
      txt(svg, x0 - 10, kY + 4, "k", { "text-anchor": "end", "font-size": 14, "font-weight": 700 });

      // Касательная из нуля (при t = T достигает k)
      svg.append(el("line", { x1: x0, y1: y0 + h, x2: tX, y2: kY, stroke: C.c2, "stroke-width": 1.8, "stroke-dasharray": "5 4" }));
      txt(svg, tX + 8, kY + 18, "касательная из 0", { fill: C.c2, "font-size": 11.5, "font-weight": 600 });

      // Точка (T, 0.63k)
      svg.append(el("line", { x1: tX, y1: y0 + h, x2: tX, y2: y63, stroke: C.c3, "stroke-width": 1.3, "stroke-dasharray": "4 4" }));
      svg.append(el("line", { x1: x0, y1: y63, x2: tX, y2: y63, stroke: C.c3, "stroke-width": 1.3, "stroke-dasharray": "4 4" }));
      txt(svg, x0 - 8, y63 + 4, "0,63 k", { "text-anchor": "end", fill: C.c3, "font-size": 12.5, "font-weight": 700 });

      // Кривая h(t) = k(1 - e^-t/T)
      const pts = [];
      for (let i = 0; i <= 100; i++) {
        const t = (i / 100) * 5;
        pts.push([x0 + t * tScale, y0 + h - (1 - Math.exp(-t)) * valH]);
      }
      svg.append(el("path", { d: pathFrom(pts), fill: "none", stroke: C.c1, "stroke-width": 3, "stroke-linecap": "round" }));
      svg.append(el("circle", { cx: tX, cy: y63, r: 5, fill: C.c3, stroke: C.surface, "stroke-width": 1.8 }));

      // Метки по оси времени
      for (let i = 0; i <= 5; i++) {
        const px = x0 + i * tScale;
        svg.append(el("line", { x1: px, y1: y0 + h - 3, x2: px, y2: y0 + h + 4, stroke: C.axis, "stroke-width": 1.2 }));
        const lbl = i === 0 ? "0" : i === 1 ? "T" : `${i}T`;
        txt(svg, px, y0 + h + 18, lbl, { "text-anchor": "middle", fill: i === 1 ? C.c3 : C.ink2, "font-size": 12, "font-weight": i === 1 ? 700 : 400 });
      }
      return svg;
    },

    /* 2. ЛР2: сравнение апериодического 2-го порядка (А) и колебательного (Б) */
    "lb2-step-aperiodic2-vs-osc": function () {
      const svg = makeSvg(560, 268, "Две переходные характеристики на одних осях: кривая А – плавная S-кривая без перерегулирования, кривая Б – затухающие колебания с выбросом", "ap2osc");
      const x0 = 58, y0 = 28, w = 472, h = 196;
      drawGridRect(svg, x0, y0, w, h, 6, 4);
      drawAxes(svg, x0, y0 - 8, x0 + w + 14, y0 + h, x0, y0 + h, svg.dataset.arr, "t", "h(t)");

      const valH = 128;
      const kY = y0 + h - valH;
      const tMax = 10;
      svg.append(el("line", { x1: x0, y1: kY, x2: x0 + w - 8, y2: kY, stroke: C.ink2, "stroke-width": 1.3, "stroke-dasharray": "6 4" }));
      txt(svg, x0 - 9, kY + 4, "k", { "text-anchor": "end", "font-size": 14, "font-weight": 700 });

      const ptsA = [], ptsB = [];
      for (let i = 0; i <= 160; i++) {
        const t = (i / 160) * tMax;
        const px = x0 + (t / tMax) * (w - 16);
        // А: T_a = 1.1, T_b = 0.25 -> (1 - (Ta e^-t/Ta - Tb e^-t/Tb)/(Ta-Tb))
        const Ta = 1.2, Tb = 0.5;
        const yA = 1 - (Ta * Math.exp(-t / Ta) - Tb * Math.exp(-t / Tb)) / (Ta - Tb);
        ptsA.push([px, y0 + h - yA * valH]);
        // Б: zeta = 0.474, wn = 1.054 (как колебательное звено)
        const zeta = 0.474, wn = 1.054, wd = wn * Math.sqrt(1 - zeta * zeta);
        const yB = 1 - Math.exp(-zeta * wn * t) * (Math.cos(wd * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * t));
        ptsB.push([px, y0 + h - yB * valH]);
      }

      svg.append(el("path", { d: pathFrom(ptsA), fill: "none", stroke: C.c1, "stroke-width": 2.9 }));
      svg.append(el("path", { d: pathFrom(ptsB), fill: "none", stroke: C.c2, "stroke-width": 2.8 }));

      // Маркеры пика (~18%) и горизонтальной касательной
      const tPeak = Math.PI / (1.054 * Math.sqrt(1 - 0.474 * 0.474));
      const pxPeak = x0 + (tPeak / tMax) * (w - 16);
      const pyPeak = y0 + h - 1.184 * valH;
      svg.append(el("circle", { cx: pxPeak, cy: pyPeak, r: 4.5, fill: C.c2, stroke: C.surface, "stroke-width": 1.5 }));
      labelBox(svg, pxPeak + 14, pyPeak - 2, "Б: σ ≈ 18 %", C.c2, "start");
      labelBox(svg, x0 + 185, y0 + h - 68, "А: без выброса", C.c1, "start");

      // Подпись горизонтальной касательной в нуле
      svg.append(el("line", { x1: x0, y1: y0 + h - 1, x2: x0 + 44, y2: y0 + h - 1, stroke: C.ink, "stroke-width": 1.8 }));
      txt(svg, x0 + 6, y0 + h + 19, "У обеих кривых в t = 0 касательная горизонтальна", { fill: C.ink2, "font-size": 11.5 });
      return svg;
    },

    /* 3. ЛР2: переходная характеристика реального дифференцирующего звена */
    "lb2-step-real-diff": function () {
      const svg = makeSvg(560, 260, "Переходная характеристика с мгновенным скачком до k/T при t = 0 и экспоненциальным спадом к нулю", "rdiff");
      const x0 = 64, y0 = 28, w = 466, h = 190;
      drawGridRect(svg, x0, y0, w, h, 5, 4);
      drawAxes(svg, x0, y0 - 8, x0 + w + 14, y0 + h, x0, y0 + h, svg.dataset.arr, "t", "h(t)");

      const topY = y0 + 22;
      const valH = y0 + h - topY;
      const tScale = (w - 20) / 5;
      const tX = x0 + tScale;
      const y37 = y0 + h - 0.3679 * valH;

      // Вертикальный скачок 0 -> k/T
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

    /* 4. ЛР2: ЛАЧХ и ЛФЧХ колебательного звена */
    "lb2-bode-osc": function () {
      const svg = makeSvg(580, 315, "ЛАЧХ с резонансным пиком около ωn и спадом −40 дБ/дек и ЛФЧХ от 0° до −180°", "bodeosc");
      const x0 = 64, w = 486;
      const y1 = 22, h1 = 128;
      const y2 = 172, h2 = 104;
      drawGridRect(svg, x0, y1, w, h1, 6, 4);
      drawGridRect(svg, x0, y2, w, h2, 6, 4);

      txt(svg, x0 - 8, y1 + 14, "L(ω), дБ", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5, "font-weight": 600 });
      txt(svg, x0 + 8, y2 + h2 - 10, "φ(ω), °", { "text-anchor": "start", fill: C.ink2, "font-size": 11.5, "font-weight": 600 });

      // Частота в лог-шкале от 0.1*wn до 10*wn
      const wnX = x0 + w * 0.5;
      svg.append(el("line", { x1: wnX, y1: y1, x2: wnX, y2: y2 + h2, stroke: C.ink2, "stroke-width": 1.1, "stroke-dasharray": "4 4" }));

      // Относительно 20lg(k): диапазон от -40 до +15 дБ
      const dBToY = (db) => y1 + ((15 - db) / 55) * h1;
      const phToY = (ph) => y2 + ((0 - ph) / 180) * h2;
      const ptsL = [], ptsP = [];
      const zeta = 0.25;
      for (let i = 0; i <= 140; i++) {
        const u = Math.pow(10, -1 + (2 * i) / 140); // w/wn in [0.1, 10]
        const px = x0 + (i / 140) * w;
        const mag = 1 / Math.sqrt((1 - u * u) ** 2 + (2 * zeta * u) ** 2);
        const db = 20 * Math.log10(mag);
        const clampedDb = Math.max(-39, Math.min(13, db));
        ptsL.push([px, dBToY(clampedDb)]);
        let ph = -Math.atan2(2 * zeta * u, 1 - u * u) * (180 / Math.PI);
        if (ph > 0) ph -= 360;
        ptsP.push([px, phToY(ph)]);
      }

      // Уровень 20lg(k) (0 дБ отн.)
      svg.append(el("line", { x1: x0, y1: dBToY(0), x2: x0 + w, y2: dBToY(0), stroke: C.axis, "stroke-width": 1.1, "stroke-dasharray": "3 3" }));
      txt(svg, x0 - 8, dBToY(0) + 4, "20 lg k", { "text-anchor": "end", fill: C.ink2, "font-size": 10.5 });

      svg.append(el("path", { d: pathFrom(ptsL), fill: "none", stroke: C.c1, "stroke-width": 2.7 }));
      svg.append(el("path", { d: pathFrom(ptsP), fill: "none", stroke: C.c2, "stroke-width": 2.5 }));

      // Метки
      labelBox(svg, wnX + 18, dBToY(6.5), "резонансный пик", C.c1, "start");
      txt(svg, x0 + w - 10, dBToY(-12), "наклон −40 дБ/дек", { "text-anchor": "end", fill: C.c1, "font-size": 11.5, "font-weight": 600 });

      txt(svg, x0 - 8, phToY(0) + 4, "0°", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });
      txt(svg, x0 - 8, phToY(-90) + 4, "−90°", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });
      txt(svg, x0 - 8, phToY(-180) + 4, "−180°", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });
      svg.append(el("line", { x1: x0, y1: phToY(-90), x2: x0 + w, y2: phToY(-90), stroke: C.axis, "stroke-width": 1, "stroke-dasharray": "3 3" }));
      svg.append(el("circle", { cx: wnX, cy: phToY(-90), r: 4, fill: C.c2 }));

      txt(svg, x0, y2 + h2 + 19, "0,1 ωn", { "text-anchor": "start", fill: C.ink2, "font-size": 11.5 });
      txt(svg, wnX, y2 + h2 + 19, "ωn", { "text-anchor": "middle", fill: C.ink, "font-size": 12.5, "font-weight": 700 });
      txt(svg, x0 + w, y2 + h2 + 19, "10 ωn  (лог. шкала ω)", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5 });
      return svg;
    },

    /* 5. ЛР2: ЛАЧХ и ЛФЧХ реального интегрирующего звена */
    "lb2-bode-real-int": function () {
      const svg = makeSvg(580, 315, "ЛАЧХ с наклоном −20 дБ/дек на низких частотах и −40 дБ/дек после ω = 1/T; ЛФЧХ идёт от −90° к −180°", "boderealint");
      const x0 = 64, w = 486;
      const y1 = 22, h1 = 128;
      const y2 = 172, h2 = 104;
      drawGridRect(svg, x0, y1, w, h1, 6, 4);
      drawGridRect(svg, x0, y2, w, h2, 6, 4);

      txt(svg, x0 - 8, y1 + 14, "L(ω), дБ", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5, "font-weight": 600 });
      txt(svg, x0 + 8, y2 + h2 - 10, "φ(ω), °", { "text-anchor": "start", fill: C.ink2, "font-size": 11.5, "font-weight": 600 });

      const brX = x0 + w * 0.5;
      svg.append(el("line", { x1: brX, y1: y1, x2: brX, y2: y2 + h2, stroke: C.ink2, "stroke-width": 1.1, "stroke-dasharray": "4 4" }));

      // L(u) = -20 lg(u) - 10 lg(1 + u^2), u = w*T in [0.1, 10] -> range roughly [+20, -40]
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

      // Асимптоты
      svg.append(el("path", { d: `M${x0},${dBToY(20)} L${brX},${dBToY(0)} L${x0 + w},${dBToY(-40)}`, fill: "none", stroke: C.axis, "stroke-width": 1.4, "stroke-dasharray": "5 4" }));
      svg.append(el("path", { d: pathFrom(ptsL), fill: "none", stroke: C.c3, "stroke-width": 2.7 }));
      svg.append(el("path", { d: pathFrom(ptsP), fill: "none", stroke: C.c2, "stroke-width": 2.5 }));

      txt(svg, x0 + 18, dBToY(-4), "−20 дБ/дек", { fill: C.c3, "font-size": 12, "font-weight": 700 });
      txt(svg, brX + 95, dBToY(-6), "−40 дБ/дек", { fill: C.c3, "font-size": 12, "font-weight": 700 });

      txt(svg, x0 - 8, phToY(-90) + 4, "−90°", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });
      txt(svg, x0 - 8, phToY(-135) + 4, "−135°", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });
      txt(svg, x0 - 8, phToY(-180) + 4, "−180°", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });
      svg.append(el("circle", { cx: brX, cy: phToY(-135), r: 4, fill: C.c2 }));

      txt(svg, x0, y2 + h2 + 19, "0,1 / T", { "text-anchor": "start", fill: C.ink2, "font-size": 11.5 });
      txt(svg, brX, y2 + h2 + 19, "ω = 1/T", { "text-anchor": "middle", fill: C.ink, "font-size": 12.5, "font-weight": 700 });
      txt(svg, x0 + w, y2 + h2 + 19, "10 / T  (лог. шкала ω)", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5 });
      return svg;
    },

    /* 6. ЛР2: АФХ полуокружность в IV квадранте */
    "lb2-nyquist-aperiodic1": function () {
      const svg = makeSvg(500, 270, "Амплитудно-фазовая характеристика: полуокружность в четвёртом квадранте от (k; 0) при ω = 0 до (0; 0) при ω = ∞", "nyqap1");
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

      // Направление роста частоты
      const pxMid = ox + r, pyMid = oy + r;
      svg.append(el("circle", { cx: ox + 2 * r, cy: oy, r: 5, fill: C.c3, stroke: C.surface, "stroke-width": 1.6 }));
      svg.append(el("circle", { cx: ox, cy: oy, r: 4.5, fill: C.c2, stroke: C.surface, "stroke-width": 1.5 }));
      svg.append(el("circle", { cx: pxMid, cy: pyMid, r: 4.5, fill: C.c1 }));

      txt(svg, ox + 2 * r, oy - 12, "ω = 0  →  (k; 0)", { "text-anchor": "middle", fill: C.c3, "font-size": 12, "font-weight": 700 });
      txt(svg, ox + 10, oy - 12, "ω → ∞  (0; 0)", { "text-anchor": "start", fill: C.c2, "font-size": 11.5, "font-weight": 700 });
      txt(svg, pxMid, pyMid + 22, "ω = 1/T,  φ = −45°", { "text-anchor": "middle", fill: C.c1, "font-size": 12, "font-weight": 700 });
      txt(svg, ox + r, oy + 52, "IV квадрант", { "text-anchor": "middle", fill: C.ink2, "font-size": 12 });
      // Стрелка направления по дуге
      svg.append(el("line", { x1: ox + r + 35, y1: oy + r - 4, x2: ox + r + 14, y2: oy + r + 1, stroke: C.c1, "stroke-width": 2, "marker-end": `url(#${svg.dataset.arrA})` }));
      return svg;
    },

    /* 7. ЛР2: комплексно-сопряжённые полюсы в левой полуплоскости */
    "lb2-poles-complex": function () {
      const svg = makeSvg(500, 260, "Комплексная s-плоскость с парой комплексно-сопряжённых полюсов слева от мнимой оси", "polescpx");
      drawGridRect(svg, 40, 22, 420, 206, 8, 4);
      const ox = 360, oy = 125;
      svg.append(el("rect", { x: 40, y: 22, width: ox - 40, height: 206, fill: C.goodsoft, "fill-opacity": "0.45" }));
      drawAxes(svg, 34, 16, 470, 232, ox, oy, svg.dataset.arr, "Re (σ)", "Im (jω)");

      const px = ox - 135, pyTop = oy - 68, pyBot = oy + 68;
      // Вектор к полюсу
      svg.append(el("line", { x1: ox, y1: oy, x2: px, y2: pyTop, stroke: C.c1, "stroke-width": 1.6, "stroke-dasharray": "5 4" }));
      svg.append(el("line", { x1: px, y1: pyTop, x2: px, y2: pyBot, stroke: C.ink2, "stroke-width": 1.1, "stroke-dasharray": "3 3" }));

      drawCross(svg, px, pyTop, 6.5, C.c2, 2.8);
      drawCross(svg, px, pyBot, 6.5, C.c2, 2.8);

      txt(svg, px - 12, pyTop - 4, "p₁ = −α + jωd", { "text-anchor": "end", fill: C.c2, "font-size": 12.5, "font-weight": 700 });
      txt(svg, px - 12, pyBot + 10, "p₂ = −α − jωd", { "text-anchor": "end", fill: C.c2, "font-size": 12.5, "font-weight": 700 });
      txt(svg, ox - 8, 38, "Левая полуплоскость (α > 0)", { "text-anchor": "end", fill: C.good, "font-size": 11.5, "font-weight": 700 });
      txt(svg, (ox + px) / 2 + 12, (oy + pyTop) / 2 + 2, "ωn", { fill: C.c1, "font-size": 12.5, "font-weight": 700 });
      txt(svg, ox + 10, oy + 18, "0", { fill: C.ink2, "font-size": 12 });
      return svg;
    },

    /* 8. ЛР3: три случая расположения полюсов */
    "lb3-poles-three-cases": function () {
      const svg = makeSvg(720, 218, "Три схемы комплексной s-плоскости: А – все полюсы слева от мнимой оси, Б – пара на мнимой оси, В – пара в правой полуплоскости", "p3c");
      const titles = ["Случай А", "Случай Б", "Случай В"];
      for (let i = 0; i < 3; i++) {
        const sx = 12 + i * 236;
        svg.append(el("rect", { x: sx, y: 12, width: 224, height: 194, rx: 10, fill: C.surface, stroke: C.grid, "stroke-width": 1.3 }));
        txt(svg, sx + 112, 34, titles[i], { "text-anchor": "middle", "font-size": 13.5, "font-weight": 700 });
        drawGridRect(svg, sx + 18, 46, 188, 134, 4, 4);
        const ox = sx + 132, oy = 113;
        drawAxes(svg, sx + 16, 42, sx + 210, 182, ox, oy, svg.dataset.arr, "Re", "Im");
        if (i === 0) {
          drawCross(svg, ox - 86, oy, 5, C.c1, 2.3);
          drawCross(svg, ox - 48, oy, 5, C.c1, 2.3);
          drawCross(svg, ox - 26, oy - 36, 5, C.c1, 2.3);
          drawCross(svg, ox - 26, oy + 36, 5, C.c1, 2.3);
        } else if (i === 1) {
          drawCross(svg, ox - 86, oy, 5, C.c1, 2.3);
          drawCross(svg, ox - 50, oy, 5, C.c1, 2.3);
          drawCross(svg, ox, oy - 38, 5.5, C.obj, 2.6);
          drawCross(svg, ox, oy + 38, 5.5, C.obj, 2.6);
        } else {
          drawCross(svg, ox - 86, oy, 5, C.c1, 2.3);
          drawCross(svg, ox - 50, oy, 5, C.c1, 2.3);
          drawCross(svg, ox + 28, oy - 40, 5.5, C.bad, 2.6);
          drawCross(svg, ox + 28, oy + 40, 5.5, C.bad, 2.6);
        }
        txt(svg, sx + 112, 197, ["Все Re p < 0", "Пара ±jω₀ на оси Im", "Пара с Re p > 0"][i], { "text-anchor": "middle", fill: C.ink2, "font-size": 11.5 });
      }
      return svg;
    },

    /* 9. ЛР3: АФХ Найквиста разомкнутой САУ 4-го порядка */
    "lb3-nyquist-stable": function () {
      const svg = makeSvg(560, 295, "Годограф Найквиста разомкнутой устойчивой САУ 4-го порядка: старт (+1,23; 0), пересечение отрицательной вещественной оси в (−0,15; 0), точка (−1; j0) отмечена крестом", "nyq3");
      drawGridRect(svg, 40, 22, 490, 232, 10, 6);
      const ox = 258, oy = 78;
      const sx = 175, sy = 158;
      drawAxes(svg, 36, 16, 536, 260, ox, oy, svg.dataset.arr, "Re Wр(jω)", "Im Wр(jω)");

      // Wр(s) = 1.2276 / ((1+0.5s)(1+0.2s)(1+0.38s)(1+0.02s)) – из модели ЭМУ + МИ-42 при Kос=0.09
      const pts = [];
      for (let i = 0; i <= 200; i++) {
        const w = 0.005 * Math.pow(3000, i / 200);
        const fs = [[1, 0.5 * w], [1, 0.2 * w], [1, 0.38 * w], [1, 0.02 * w]];
        let re = 1.2276, im = 0;
        for (const [a, b] of fs) {
          const d = a * a + b * b;
          const nr = (re * a + im * b) / d;
          const ni = (im * a - re * b) / d;
          re = nr; im = ni;
        }
        pts.push([ox + re * sx, oy - im * sy]);
      }
      svg.append(el("path", { d: pathFrom(pts), fill: "none", stroke: C.c1, "stroke-width": 2.9 }));

      // Критическая точка (-1; 0)
      drawCross(svg, ox - sx, oy, 6.5, C.bad, 2.8);
      labelBox(svg, ox - sx, oy - 16, "(−1; j0)", C.bad, "middle");

      // Пересечение -Re при w_pi ≈ 4.93
      const ix = ox - 0.154 * sx;
      svg.append(el("circle", { cx: ix, cy: oy, r: 4.5, fill: C.c2, stroke: C.surface, "stroke-width": 1.5 }));
      labelBox(svg, ix - 4, oy + 26, "(−0,15; 0)", C.c2, "end");

      // Старт (1.23; 0)
      svg.append(el("circle", { cx: ox + 1.228 * sx, cy: oy, r: 4.5, fill: C.c3, stroke: C.surface, "stroke-width": 1.5 }));
      txt(svg, ox + 1.228 * sx - 6, oy - 12, "ω = 0  (+1,23; 0)", { "text-anchor": "end", fill: C.c3, "font-size": 11.5, "font-weight": 700 });

      txt(svg, ox + 8, oy - 12, "ω → ∞", { fill: C.ink2, "font-size": 11 });
      txt(svg, 48, 278, "Разомкнутая система устойчива (все полюсы слева). Точка (−1; j0) остаётся слева от годографа.", { fill: C.ink2, "font-size": 11.5 });
      return svg;
    },

    /* 10. ЛР3: запасы устойчивости на ЛАЧХ и ЛФЧХ */
    "lb3-bode-margins": function () {
      const svg = makeSvg(600, 336, "ЛАЧХ и ЛФЧХ разомкнутого контура с отмеченными частотой среза ωс, запасом по фазе γ, частотой ωπ и запасом по модулю Lз", "bodem");
      const x0 = 66, w = 502;
      const y1 = 22, h1 = 132;
      const y2 = 178, h2 = 122;
      drawGridRect(svg, x0, y1, w, h1, 6, 4);
      drawGridRect(svg, x0, y2, w, h2, 6, 4);
      txt(svg, x0 - 8, y1 + 14, "L(ω), дБ", { "text-anchor": "end", fill: C.ink2, "font-size": 11.5, "font-weight": 600 });
      txt(svg, x0 + 8, y2 + h2 - 10, "φ(ω), °", { "text-anchor": "start", fill: C.ink2, "font-size": 11.5, "font-weight": 600 });

      const logMin = Math.log10(0.2), logMax = Math.log10(20);
      const wToX = (wVal) => x0 + ((Math.log10(wVal) - logMin) / (logMax - logMin)) * w;
      const dBToY = (db) => y1 + ((15 - db) / 65) * h1;
      const phToY = (ph) => y2 + ((0 - ph) / 260) * h2;

      svg.append(el("line", { x1: x0, y1: dBToY(0), x2: x0 + w, y2: dBToY(0), stroke: C.axis, "stroke-width": 1.4 }));
      svg.append(el("line", { x1: x0, y1: phToY(-180), x2: x0 + w, y2: phToY(-180), stroke: C.axis, "stroke-width": 1.4, "stroke-dasharray": "5 4" }));
      txt(svg, x0 - 8, dBToY(0) + 4, "0 дБ", { "text-anchor": "end", fill: C.ink, "font-size": 11, "font-weight": 600 });
      txt(svg, x0 - 8, phToY(-180) + 4, "−180°", { "text-anchor": "end", fill: C.ink, "font-size": 11, "font-weight": 600 });
      txt(svg, x0 - 8, phToY(-90) + 4, "−90°", { "text-anchor": "end", fill: C.ink2, "font-size": 10.5 });

      const ptsL = [], ptsP = [];
      let wCut = 1.017, phCut = -60.74, wPi = 4.927, lPi = -16.24;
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

      svg.append(el("path", { d: pathFrom(ptsL), fill: "none", stroke: C.c1, "stroke-width": 2.7 }));
      svg.append(el("path", { d: pathFrom(ptsP), fill: "none", stroke: C.c1, "stroke-width": 2.5, "stroke-dasharray": "none" }));

      // Стрелка запаса по фазе γ
      svg.append(el("line", { x1: xCut, y1: phToY(phCut) + 2, x2: xCut, y2: phToY(-180) - 2, stroke: C.c3, "stroke-width": 3 }));
      labelBox(svg, xCut - 10, phToY(-120), "γ (запас по фазе)", C.c3, "end");

      // Стрелка запаса по модулю Lз
      svg.append(el("line", { x1: xPi, y1: dBToY(0) + 2, x2: xPi, y2: dBToY(lPi) - 2, stroke: C.c2, "stroke-width": 3 }));
      labelBox(svg, xPi + 10, dBToY(-8) + 4, "Lз (запас по модулю)", C.c2, "start");

      svg.append(el("circle", { cx: xCut, cy: dBToY(0), r: 4.5, fill: C.c3, stroke: C.surface, "stroke-width": 1.4 }));
      svg.append(el("circle", { cx: xPi, cy: phToY(-180), r: 4.5, fill: C.c2, stroke: C.surface, "stroke-width": 1.4 }));
      txt(svg, xCut, y1 + 14, "ωс", { "text-anchor": "middle", fill: C.c3, "font-size": 12.5, "font-weight": 700 });
      txt(svg, xPi, y2 + h2 - 8, "ωπ", { "text-anchor": "middle", fill: C.c2, "font-size": 12.5, "font-weight": 700 });

      txt(svg, x0, y2 + h2 + 19, "0,2", { "text-anchor": "start", fill: C.ink2, "font-size": 11 });
      txt(svg, wToX(1), y2 + h2 + 19, "1", { "text-anchor": "middle", fill: C.ink2, "font-size": 11 });
      txt(svg, wToX(10), y2 + h2 + 19, "10 рад/с", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });
      return svg;
    },

    /* 11. ЛР3: годограф Михайлова 4-й степени */
    "lb3-mikhailov-4": function () {
      const svg = makeSvg(500, 290, "Годограф Михайлова D(jω) полинома четвёртой степени: старт на положительной вещественной оси и последовательный обход квадрантов I, II, III и IV против часовой стрелки", "mikh4");
      drawGridRect(svg, 40, 22, 420, 232, 8, 6);
      const ox = 250, oy = 138;
      drawAxes(svg, 34, 16, 468, 258, ox, oy, svg.dataset.arr, "Re D(jω)", "Im D(jω)");

      // Гладкая спираль, качественно и точно изображающая обход I -> II -> III -> IV
      const pts = [];
      for (let i = 0; i <= 180; i++) {
        const th = (i / 180) * (1.92 * Math.PI); // почти 4 квадранта
        const r = 24 + Math.pow(th / (2 * Math.PI), 1.65) * 108;
        const x = ox + r * Math.cos(th);
        const y = oy - r * Math.sin(th);
        pts.push([x, y]);
      }
      svg.append(el("path", { d: pathFrom(pts), fill: "none", stroke: C.c1, "stroke-width": 3 }));
      svg.append(el("circle", { cx: pts[0][0], cy: pts[0][1], r: 5, fill: C.c3, stroke: C.surface, "stroke-width": 1.6 }));
      txt(svg, pts[0][0] + 8, pts[0][1] - 6, "ω = 0", { fill: C.c3, "font-size": 11.5, "font-weight": 700 });

      // Стрелка на середине II квадранта
      const m = 66;
      svg.append(el("line", { x1: pts[m][0], y1: pts[m][1], x2: pts[m + 4][0], y2: pts[m + 4][1], stroke: C.c1, "stroke-width": 2.2, "marker-end": `url(#${svg.dataset.arrA})` }));

      // Метки квадрантов
      txt(svg, ox + 118, oy - 78, "I", { fill: C.ink2, "font-size": 16, "font-weight": 700 });
      txt(svg, ox - 128, oy - 78, "II", { fill: C.ink2, "font-size": 16, "font-weight": 700 });
      txt(svg, ox - 128, oy + 92, "III", { fill: C.ink2, "font-size": 16, "font-weight": 700 });
      txt(svg, ox + 126, oy + 92, "IV", { fill: C.ink2, "font-size": 16, "font-weight": 700 });
      txt(svg, ox + 4, 276, "Обходит 4 квадранта против часовой стрелки, не попадая в (0; 0)", { "text-anchor": "middle", fill: C.ink2, "font-size": 11.5 });
      return svg;
    },

    /* 12. ЛР4: сравнение асимптотических ЛАЧХ МО и СО */
    "lb4-bode-mo-vs-so": function () {
      const svg = makeSvg(640, 260, "Две асимптотические ЛАЧХ рядом: слева схема 1 с наклонами −20 и −40 дБ/дек, справа схема 2 с симметричными наклонами −40, −20 и −40 дБ/дек вокруг ωср", "bode4");

      // Схема 1 (МО)
      const g1 = el("g");
      g1.append(el("rect", { x: 14, y: 14, width: 298, height: 232, rx: 10, fill: C.surface, stroke: C.grid, "stroke-width": 1.2 }));
      txt(g1, 163, 38, "Схема 1", { "text-anchor": "middle", "font-size": 14, "font-weight": 700 });
      drawGridRect(g1, 44, 52, 248, 152, 4, 4);
      const y0a = 128;
      g1.append(el("line", { x1: 44, y1: y0a, x2: 292, y2: y0a, stroke: C.axis, "stroke-width": 1.4 }));
      txt(g1, 40, y0a + 4, "0", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });
      const moPath = [[56, 68], [176, y0a], [220, 150], [278, 198]];
      g1.append(el("path", { d: pathFrom(moPath), fill: "none", stroke: C.c1, "stroke-width": 3 }));
      g1.append(el("line", { x1: 220, y1: y0a, x2: 220, y2: 204, stroke: C.ink2, "stroke-width": 1, "stroke-dasharray": "4 3" }));
      g1.append(el("circle", { cx: 176, cy: y0a, r: 4.5, fill: C.c1 }));
      txt(g1, 110, 86, "−20 дБ/дек", { fill: C.c1, "font-size": 11.5, "font-weight": 700 });
      txt(g1, 252, 162, "−40", { fill: C.c1, "font-size": 11.5, "font-weight": 700 });
      txt(g1, 176, 224, "1/(2T₀₁)", { "text-anchor": "middle", fill: C.ink, "font-size": 11.5, "font-weight": 600 });
      txt(g1, 228, 224, "1/T₀₁", { "text-anchor": "start", fill: C.ink2, "font-size": 11 });
      svg.append(g1);

      // Схема 2 (СО)
      const g2 = el("g");
      g2.append(el("rect", { x: 328, y: 14, width: 298, height: 232, rx: 10, fill: C.surface, stroke: C.grid, "stroke-width": 1.2 }));
      txt(g2, 477, 38, "Схема 2", { "text-anchor": "middle", "font-size": 14, "font-weight": 700 });
      drawGridRect(g2, 358, 52, 248, 152, 4, 4);
      const y0b = 128;
      g2.append(el("line", { x1: 358, y1: y0b, x2: 606, y2: y0b, stroke: C.axis, "stroke-width": 1.4 }));
      txt(g2, 354, y0b + 4, "0", { "text-anchor": "end", fill: C.ink2, "font-size": 11 });
      const soPath = [[374, 58], [428, 102], [482, y0b], [536, 154], [590, 198]];
      g2.append(el("path", { d: pathFrom(soPath), fill: "none", stroke: C.c3, "stroke-width": 3 }));
      g2.append(el("line", { x1: 428, y1: 102, x2: 428, y2: 204, stroke: C.ink2, "stroke-width": 1, "stroke-dasharray": "4 3" }));
      g2.append(el("line", { x1: 536, y1: 154, x2: 536, y2: 204, stroke: C.ink2, "stroke-width": 1, "stroke-dasharray": "4 3" }));
      g2.append(el("circle", { cx: 482, cy: y0b, r: 4.5, fill: C.c3 }));
      txt(g2, 405, 74, "−40", { fill: C.c3, "font-size": 11.5, "font-weight": 700 });
      txt(g2, 482, 108, "−20 дБ/дек", { "text-anchor": "middle", fill: C.c3, "font-size": 11.5, "font-weight": 700 });
      txt(g2, 574, 166, "−40", { fill: C.c3, "font-size": 11.5, "font-weight": 700 });
      txt(g2, 428, 224, "1/(4T₀₁)", { "text-anchor": "middle", fill: C.ink2, "font-size": 11 });
      txt(g2, 482, 224, "1/(2T₀₁)", { "text-anchor": "middle", fill: C.ink, "font-size": 11.5, "font-weight": 600 });
      txt(g2, 536, 224, "1/T₀₁", { "text-anchor": "middle", fill: C.ink2, "font-size": 11 });
      svg.append(g2);
      return svg;
    },

    /* 13. ЛР4: сравнение переходных процессов МО и СО */
    "lb4-step-mo-vs-so": function () {
      const svg = makeSvg(580, 272, "Две переходные характеристики замкнутых систем на задание Z = 0: кривая 1 с перерегулированием около 4,3 %, кривая 2 – быстрый подъём с перерегулированием около 43 %", "step4");
      const x0 = 58, y0 = 26, w = 492, h = 200;
      drawGridRect(svg, x0, y0, w, h, 6, 4);
      drawAxes(svg, x0, y0 - 8, x0 + w + 14, y0 + h, x0, y0 + h, svg.dataset.arr, "t / T₀₁", "h(t)");

      const unitY = y0 + h - 120;
      const scaleY = 120;
      svg.append(el("line", { x1: x0, y1: unitY, x2: x0 + w - 8, y2: unitY, stroke: C.ink2, "stroke-width": 1.3, "stroke-dasharray": "6 4" }));
      txt(svg, x0 - 9, unitY + 4, "1,0", { "text-anchor": "end", "font-size": 12.5, "font-weight": 700 });
      txt(svg, x0 - 9, unitY - 0.434 * scaleY + 4, "1,43", { "text-anchor": "end", fill: C.c2, "font-size": 11.5, "font-weight": 700 });

      // Вычисление точных кривых через RK4 по безразмерному времени tau = t / T01
      // МО: Wz(s) = 1 / (2 s^2 + 2 s + 1)
      function simMO(dt, steps) {
        let x1 = 0, x2 = 0; // y, y'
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
      // СО: Wz(s) = (4s + 1) / (8s^3 + 8s^2 + 4s + 1)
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
      svg.append(el("path", { d: pathFrom(so), fill: "none", stroke: C.c2, "stroke-width": 2.8 }));

      labelBox(svg, x0 + 230, unitY - 52, "Кривая 2: σ ≈ 43 %", C.c2, "start");
      labelBox(svg, x0 + 260, unitY + 28, "Кривая 1: σ ≈ 4,3 %", C.c1, "start");

      for (let t = 0; t <= 15; t += 3) {
        const px = x0 + (t / tMax) * (w - 14);
        txt(svg, px, y0 + h + 18, String(t), { "text-anchor": "middle", fill: C.ink2, "font-size": 11.5 });
      }
      return svg;
    },
  };

  window.OBJEKTY_FIGURES = FIGURES;
})();
