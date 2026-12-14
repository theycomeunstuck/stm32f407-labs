/* Векторные иллюстрации (inline SVG) к билетам и быстрому гайду ТАУ (ЛР1–ЛР6, ПР3).
 * Цвета берутся из CSS-переменных темы сайта (assets/style.css и assets/exam.css).
 * Каждая функция принимает opts = { revealed: false } – в режиме вопроса скрывает
 * подписи-ответы, а после проверки и в разборе показывает полную расшифровку.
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
    good: "var(--good)",
    bad: "var(--bad)",
    accent: "var(--exam-accent, var(--c1))",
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

    const addMarker = (id, color, orient, size) => {
      const s = size || 6;
      const mk = el("marker", {
        id,
        viewBox: "0 0 10 10",
        refX: "8.2",
        refY: "5",
        markerWidth: String(s),
        markerHeight: String(s),
        orient: orient || "auto",
      });
      mk.append(el("path", { d: "M 0 1.2 L 10 5 L 0 8.8 z", fill: color }));
      defs.append(mk);
      return id;
    };

    svg.dataset.arr = addMarker(`tau-arr-${idSuffix}-${n}`, C.axis, "auto", 6);
    svg.dataset.arrStart = addMarker(`tau-arrs-${idSuffix}-${n}`, C.axis, "auto-start-reverse", 5.5);
    svg.dataset.arrC1 = addMarker(`tau-arrc1-${idSuffix}-${n}`, C.c1, "auto", 5.8);
    svg.dataset.arrC2 = addMarker(`tau-arrc2-${idSuffix}-${n}`, C.c2, "auto", 5.8);
    svg.dataset.arrC2s = addMarker(`tau-arrc2s-${idSuffix}-${n}`, C.c2, "auto-start-reverse", 5.2);
    svg.dataset.arrC3 = addMarker(`tau-arrc3-${idSuffix}-${n}`, C.c3, "auto-start-reverse", 5.2);
    svg.dataset.arrGood = addMarker(`tau-arrg-${idSuffix}-${n}`, C.good, "auto-start-reverse", 5.2);
    svg.dataset.arrBad = addMarker(`tau-arrb-${idSuffix}-${n}`, C.bad, "auto-start-reverse", 5.2);
    svg.dataset.arrInk = addMarker(`tau-arri-${idSuffix}-${n}`, C.ink, "auto", 5.5);

    svg.append(defs);
    return svg;
  }

  function pathFrom(pts) {
    return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  }

  function txt(g, x, y, str, opts) {
    const o = Object.assign(
      { x, y, fill: C.ink, "font-size": 11.5, "font-family": "inherit" },
      opts || {}
    );
    const t = el("text", o, str);
    g.append(t);
    return t;
  }

  function drawGrid(g, x, y, w, h, nx, ny) {
    g.append(el("rect", {
      x, y, width: w, height: h,
      fill: C.soft, "fill-opacity": "0.35",
      stroke: C.grid, "stroke-width": 1,
    }));
    for (let i = 1; i < nx; i++) {
      const gx = x + (w * i) / nx;
      g.append(el("line", { x1: gx, y1: y, x2: gx, y2: y + h, stroke: C.grid, "stroke-width": 0.9 }));
    }
    for (let j = 1; j < ny; j++) {
      const gy = y + (h * j) / ny;
      g.append(el("line", { x1: x, y1: gy, x2: x + w, y2: gy, stroke: C.grid, "stroke-width": 0.9 }));
    }
  }

  function drawAxes(g, x0, y0, x1, y1, ox, oy, arrId, xLbl, yLbl) {
    g.append(el("line", {
      x1: x0, y1: oy, x2: x1, y2: oy,
      stroke: C.axis, "stroke-width": 1.6, "marker-end": `url(#${arrId})`,
    }));
    g.append(el("line", {
      x1: ox, y1: y1, x2: ox, y2: y0,
      stroke: C.axis, "stroke-width": 1.6, "marker-end": `url(#${arrId})`,
    }));
    if (xLbl) txt(g, x1 + 2, oy + 4, xLbl, { "text-anchor": "start", "font-size": 11.5, "font-weight": 600 });
    if (yLbl) txt(g, ox - 5, y0 - 5, yLbl, { "text-anchor": "end", "font-size": 11.5, "font-weight": 600 });
  }

  function drawCross(g, cx, cy, r, color, sw) {
    const w = sw || 2.3;
    g.append(el("line", { x1: cx - r, y1: cy - r, x2: cx + r, y2: cy + r, stroke: color, "stroke-width": w, "stroke-linecap": "round" }));
    g.append(el("line", { x1: cx - r, y1: cy + r, x2: cx + r, y2: cy - r, stroke: color, "stroke-width": w, "stroke-linecap": "round" }));
  }

  function pill(g, x, y, text, color, align, fontSize) {
    const fs = fontSize || 11;
    const w = Math.max(28, text.length * (fs * 0.62) + 12);
    const rx = align === "end" ? x - w : align === "middle" ? x - w / 2 : x;
    g.append(el("rect", {
      x: rx, y: y - fs - 2, width: w, height: fs + 7, rx: 4,
      fill: C.surface, "fill-opacity": "0.94",
      stroke: color, "stroke-width": 1.15,
    }));
    txt(g, rx + w / 2, y + 1, text, {
      "text-anchor": "middle", fill: color, "font-size": fs, "font-weight": 700,
    });
  }

  function circleBadge(g, cx, cy, numStr, color) {
    g.append(el("circle", {
      cx, cy, r: 9.5,
      fill: C.surface, stroke: color, "stroke-width": 1.6,
    }));
    txt(g, cx, cy + 3.8, numStr, {
      "text-anchor": "middle", fill: color, "font-size": 11, "font-weight": 700,
    });
  }

  function drawBlock(g, x, y, w, h, label, strokeColor, dashed) {
    g.append(el("rect", {
      x, y, width: w, height: h, rx: 4,
      fill: C.surface,
      stroke: strokeColor || C.ink,
      "stroke-width": dashed ? 1.8 : 1.5,
      "stroke-dasharray": dashed ? "5 3" : null,
    }));
    txt(g, x + w / 2, y + h / 2 + 4.5, label, {
      "text-anchor": "middle",
      fill: strokeColor || C.ink,
      "font-size": 12.5,
      "font-weight": 700,
    });
  }

  function drawSummer(g, cx, cy, r, signs) {
    g.append(el("circle", {
      cx, cy, r, fill: C.surface, stroke: C.ink, "stroke-width": 1.5,
    }));
    const d = r * 0.62;
    g.append(el("line", { x1: cx - d, y1: cy - d, x2: cx + d, y2: cy + d, stroke: C.axis, "stroke-width": 1 }));
    g.append(el("line", { x1: cx - d, y1: cy + d, x2: cx + d, y2: cy - d, stroke: C.axis, "stroke-width": 1 }));
    if (signs && signs.left) txt(g, cx - r * 0.52, cy + 3.2, signs.left, { "text-anchor": "middle", "font-size": 9.5, "font-weight": 700 });
    if (signs && signs.bottom) txt(g, cx, cy + r * 0.78, signs.bottom, { "text-anchor": "middle", "font-size": 10.5, "font-weight": 700 });
    if (signs && signs.top) txt(g, cx, cy - r * 0.34, signs.top, { "text-anchor": "middle", "font-size": 9.5, "font-weight": 700 });
  }

  function oscStep(t, K, T, xi) {
    if (t <= 0) return 0;
    const wn = 1 / T;
    if (xi < 1) {
      const sq = Math.sqrt(1 - xi * xi);
      const wd = wn * sq;
      return K * (1 - Math.exp(-xi * wn * t) * (Math.cos(wd * t) + (xi / sq) * Math.sin(wd * t)));
    }
    if (Math.abs(xi - 1) < 1e-9) {
      return K * (1 - Math.exp(-wn * t) * (1 + wn * t));
    }
    const r = Math.sqrt(xi * xi - 1);
    const s1 = wn * (-xi + r);
    const s2 = wn * (-xi - r);
    return K * (1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2));
  }

  function logScalePoint(re, im, ox, oy, kComp, scale) {
    const r = Math.hypot(re, im);
    if (r < 1e-9) return [ox, oy];
    const rLog = Math.log1p(r * kComp) * scale;
    return [ox + (re / r) * rLog, oy - (im / r) * rLog];
  }

  const FIGURES = {
    /* 1. Сводка h(t) пяти типовых звеньев ЛР1 */
    "tau-guide-links": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(600, 266, "Сводка переходных характеристик пяти типовых динамических звеньев ЛР1", "tgl");

      const panels = [
        { x: 16, y: 14, w: 176, h: 112, title: revealed ? "Пропорциональное (K)" : "Звено А", kind: "prop" },
        { x: 212, y: 14, w: 176, h: 112, title: revealed ? "Интегрирующее (K/s)" : "Звено Б", kind: "int" },
        { x: 408, y: 14, w: 176, h: 112, title: revealed ? "Апериодическое 1-го" : "Звено В", kind: "ap1" },
        { x: 114, y: 142, w: 176, h: 112, title: revealed ? "Колебательное (ξ = 0,3)" : "Звено Г", kind: "osc" },
        { x: 310, y: 142, w: 176, h: 112, title: revealed ? "Дифференцирующее (Ks)" : "Звено Д", kind: "diff" },
      ];

      panels.forEach((p) => {
        const g = el("g");
        g.append(el("rect", {
          x: p.x, y: p.y, width: p.w, height: p.h, rx: 8,
          fill: C.surface, stroke: C.grid, "stroke-width": 1.1,
        }));
        txt(g, p.x + p.w / 2, p.y + 18, p.title, {
          "text-anchor": "middle", fill: C.ink, "font-size": 11.2, "font-weight": 700,
        });
        const gx = p.x + 26, gy = p.y + 30, gw = p.w - 42, gh = p.h - 46;
        drawGrid(g, gx, gy, gw, gh, 4, 3);
        drawAxes(g, gx, gy, gx + gw + 8, gy + gh, gx, gy + gh, svg.dataset.arr, "t", "");
        txt(g, gx - 4, gy + 8, "h", { "text-anchor": "end", fill: C.ink2, "font-size": 10.5, "font-weight": 600 });

        if (p.kind === "prop") {
          const yK = gy + gh * 0.36;
          g.append(el("path", {
            d: `M${gx},${gy + gh} L${gx},${yK} L${gx + gw},${yK}`,
            fill: "none", stroke: C.c1, "stroke-width": 2.4,
          }));
          if (revealed) txt(g, gx - 4, yK + 3.5, "K", { "text-anchor": "end", fill: C.c1, "font-size": 10.5, "font-weight": 700 });
        } else if (p.kind === "int") {
          g.append(el("line", {
            x1: gx, y1: gy + gh, x2: gx + gw * 0.92, y2: gy + gh * 0.14,
            stroke: C.c2, "stroke-width": 2.4,
          }));
          if (revealed) txt(g, gx + gw * 0.56, gy + gh * 0.33, "K·t", { fill: C.c2, "font-size": 10.5, "font-weight": 700 });
        } else if (p.kind === "ap1") {
          const yK = gy + gh * 0.28;
          g.append(el("line", {
            x1: gx, y1: yK, x2: gx + gw, y2: yK,
            stroke: C.axis, "stroke-width": 1, "stroke-dasharray": "4 3",
          }));
          const pts = [];
          for (let i = 0; i <= 50; i++) {
            const u = (i / 50) * 5;
            pts.push([gx + (u / 5) * gw, gy + gh - (1 - Math.exp(-u)) * (gh * 0.72)]);
          }
          g.append(el("path", { d: pathFrom(pts), fill: "none", stroke: C.c3, "stroke-width": 2.4 }));
          if (revealed) {
            const tx = gx + gw / 5, ty = gy + gh - 0.6321 * (gh * 0.72);
            g.append(el("line", { x1: tx, y1: gy + gh, x2: tx, y2: ty, stroke: C.c3, "stroke-width": 1, "stroke-dasharray": "2 2" }));
            g.append(el("circle", { cx: tx, cy: ty, r: 3, fill: C.c3 }));
            txt(g, tx + 4, gy + gh - 4, "T", { fill: C.c3, "font-size": 9.8, "font-weight": 700 });
            txt(g, gx - 4, yK + 3.5, "K", { "text-anchor": "end", fill: C.c3, "font-size": 10.5, "font-weight": 700 });
          }
        } else if (p.kind === "osc") {
          const yK = gy + gh * 0.42;
          g.append(el("line", {
            x1: gx, y1: yK, x2: gx + gw, y2: yK,
            stroke: C.axis, "stroke-width": 1, "stroke-dasharray": "4 3",
          }));
          const pts = [];
          for (let i = 0; i <= 90; i++) {
            const t = (i / 90) * 14;
            const y = oscStep(t, 1, 1, 0.3);
            pts.push([gx + (t / 14) * gw, gy + gh - y * (gh * 0.58)]);
          }
          g.append(el("path", { d: pathFrom(pts), fill: "none", stroke: C.c1, "stroke-width": 2.3 }));
          if (revealed) txt(g, gx - 4, yK + 3.5, "K", { "text-anchor": "end", fill: C.c1, "font-size": 10.5, "font-weight": 700 });
        } else if (p.kind === "diff") {
          g.append(el("line", {
            x1: gx, y1: gy + gh, x2: gx + gw, y2: gy + gh,
            stroke: C.bad, "stroke-width": 2,
          }));
          g.append(el("line", {
            x1: gx + 10, y1: gy + gh, x2: gx + 10, y2: gy + 8,
            stroke: C.bad, "stroke-width": 2.5,
          }));
          g.append(el("path", {
            d: `M${gx + 5.5},${gy + 16} L${gx + 10},${gy + 6} L${gx + 14.5},${gy + 16}`,
            fill: "none", stroke: C.bad, "stroke-width": 2.2, "stroke-linejoin": "round",
          }));
          if (revealed) {
            txt(g, gx + 19, gy + 18, "K·δ(t)", { fill: C.bad, "font-size": 10.5, "font-weight": 700 });
            txt(g, gx + 19, gy + 32, "импульс", { fill: C.ink2, "font-size": 9.8 });
          }
        }
        svg.append(g);
      });

      return svg;
    },

    /* 2. Прямые показатели качества переходного процесса (ЛР4) */
    "tau-guide-quality": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(580, 272, "Прямые показатели качества переходного процесса ЛР4", "tgq");

      const x0 = 56, y0 = 26, w = 486, h = 200;
      const tMax = 12, yMax = 1.25;
      const hInf = 0.85, xi = 0.35, T = 1 / 1.25;
      const tx = (t) => x0 + (t / tMax) * w;
      const ty = (y) => y0 + h - (y / yMax) * h;

      drawGrid(svg, x0, y0, w, h, 12, 5);

      // Коридор ±5 %
      const lo = hInf * 0.95, hi = hInf * 1.05;
      svg.append(el("rect", {
        x: x0, y: ty(hi), width: w, height: ty(lo) - ty(hi),
        fill: C.good, "fill-opacity": "0.14",
      }));
      svg.append(el("line", { x1: x0, y1: ty(hi), x2: x0 + w, y2: ty(hi), stroke: C.good, "stroke-width": 1, "stroke-dasharray": "4 3" }));
      svg.append(el("line", { x1: x0, y1: ty(lo), x2: x0 + w, y2: ty(lo), stroke: C.good, "stroke-width": 1, "stroke-dasharray": "4 3" }));

      // Уставка 1(t) и установившееся h_уст
      svg.append(el("line", { x1: x0, y1: ty(1), x2: x0 + w, y2: ty(1), stroke: C.axis, "stroke-width": 1.1, "stroke-dasharray": "6 4" }));
      svg.append(el("line", { x1: x0, y1: ty(hInf), x2: x0 + w, y2: ty(hInf), stroke: C.c2, "stroke-width": 1.1, "stroke-dasharray": "5 3" }));

      drawAxes(svg, x0, y0 - 4, x0 + w + 14, y0 + h, x0, y0 + h, svg.dataset.arr, "t, с", "h(t)");

      // Точная кривая + поиск t_н, h_max, t_рег
      const pts = [];
      let tN = 0, tM = 0, hMax = 0, tReg = 0;
      const dt = 0.01;
      for (let i = 0; i <= tMax / dt; i++) {
        const t = i * dt;
        const y = oscStep(t, hInf, T, xi);
        if (i % 5 === 0) pts.push([tx(t), ty(y)]);
        if (tN === 0 && y >= hInf) tN = t;
        if (y > hMax) { hMax = y; tM = t; }
        if (Math.abs(y - hInf) > hInf * 0.05) tReg = t + dt;
      }
      svg.append(el("path", { d: pathFrom(pts), fill: "none", stroke: C.c1, "stroke-width": 2.6 }));

      // Y-метки
      [0, 0.5, 1.0].forEach((val) => {
        txt(svg, x0 - 7, ty(val) + 4, String(val).replace(".", ","), { "text-anchor": "end", fill: C.ink2, "font-size": 10.5 });
      });
      txt(svg, x0 - 7, ty(hInf) + 4, revealed ? "hуст" : "y₀", { "text-anchor": "end", fill: C.c2, "font-size": 10.5, "font-weight": 700 });
      for (let t = 0; t <= 12; t += 2) {
        txt(svg, tx(t), y0 + h + 16, String(t), { "text-anchor": "middle", fill: C.ink2, "font-size": 10.5 });
      }

      // Перерегулирование σ
      svg.append(el("line", {
        x1: tx(tM), y1: ty(hInf), x2: tx(tM), y2: ty(hMax),
        stroke: C.bad, "stroke-width": 1.8,
        "marker-start": `url(#${svg.dataset.arrBad})`, "marker-end": `url(#${svg.dataset.arrBad})`,
      }));
      svg.append(el("circle", { cx: tx(tM), cy: ty(hMax), r: 3.4, fill: C.bad }));
      pill(svg, tx(tM) + 12, ty((hMax + hInf) / 2) + 3, revealed ? "hmax, σ = (hmax − hуст)/hуст" : "?", C.bad, "start", 10.5);

      // Статическая ошибка e_ст
      const ex = tx(10.8);
      svg.append(el("line", {
        x1: ex, y1: ty(hInf), x2: ex, y2: ty(1),
        stroke: C.c2, "stroke-width": 1.8,
        "marker-start": `url(#${svg.dataset.arrC2s})`, "marker-end": `url(#${svg.dataset.arrC2})`,
      }));
      pill(svg, ex - 8, ty(1.07), revealed ? "eст = 1 − hуст" : "?", C.c2, "end", 10.5);

      // Коридор ±5 %
      if (revealed) txt(svg, x0 + w - 4, ty(lo) + 12, "зона ±5 %", { "text-anchor": "end", fill: C.good, "font-size": 10, "font-weight": 700 });

      // t_н
      svg.append(el("line", { x1: tx(tN), y1: ty(hInf), x2: tx(tN), y2: y0 + h, stroke: C.c1, "stroke-width": 1.2, "stroke-dasharray": "3 3" }));
      svg.append(el("circle", { cx: tx(tN), cy: ty(hInf), r: 3.2, fill: C.c1 }));
      pill(svg, tx(tN), y0 + h + 34, revealed ? "tн" : "?", C.c1, "middle", 10.8);

      // t_рег
      svg.append(el("line", { x1: tx(tReg), y1: ty(hi), x2: tx(tReg), y2: y0 + h, stroke: C.good, "stroke-width": 1.4, "stroke-dasharray": "3 3" }));
      pill(svg, tx(tReg), y0 + h + 34, revealed ? "tрег (последний вход)" : "?", C.good, "middle", 10.8);

      return svg;
    },

    /* 3. Колебательное звено K=1, T=1 при ξ = 0,2; 0,5; 0,9 */
    "tau-lr1-damping": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(560, 268, "Переходные характеристики колебательного звена K=1, T=1 при трёх коэффициентах демпфирования", "lr1d");

      const x0 = 50, y0 = 24, w = 472, h = 202;
      const tMax = 12, yMax = 1.75;
      const tx = (t) => x0 + (t / tMax) * w;
      const ty = (y) => y0 + h - (y / yMax) * h;

      drawGrid(svg, x0, y0, w, h, 12, 7);
      svg.append(el("line", { x1: x0, y1: ty(1), x2: x0 + w, y2: ty(1), stroke: C.axis, "stroke-width": 1.1, "stroke-dasharray": "5 4" }));
      drawAxes(svg, x0, y0 - 4, x0 + w + 14, y0 + h, x0, y0 + h, svg.dataset.arr, "t, с", "h(t)");

      [0, 0.5, 1.0, 1.5].forEach((val) => {
        txt(svg, x0 - 7, ty(val) + 4, String(val).replace(".", ","), { "text-anchor": "end", fill: C.ink2, "font-size": 10.8 });
      });
      for (let t = 0; t <= 12; t += 2) {
        txt(svg, tx(t), y0 + h + 17, String(t), { "text-anchor": "middle", fill: C.ink2, "font-size": 10.8 });
      }
      txt(svg, x0 + w - 4, ty(1) - 6, "K = 1", { "text-anchor": "end", fill: C.ink2, "font-size": 10.5 });

      const curves = [
        { code: "А", xi: 0.2, color: C.c1, dash: null, lx: 3.35, ly: 1.63, rev: "А: ξ = 0,2 (σ ≈ 52,7 %)" },
        { code: "Б", xi: 0.5, color: C.c2, dash: "7 3.5", lx: 5.0, ly: 1.24, rev: "Б: ξ = 0,5 (σ ≈ 16,3 %)" },
        { code: "В", xi: 0.9, color: C.c3, dash: "2.5 3", lx: 3.8, ly: 0.69, rev: "В: ξ = 0,9 (σ ≈ 0,15 %)" },
      ];

      curves.forEach((c) => {
        const pts = [];
        for (let i = 0; i <= 240; i++) {
          const t = (i / 240) * tMax;
          pts.push([tx(t), ty(oscStep(t, 1, 1, c.xi))]);
        }
        svg.append(el("path", {
          d: pathFrom(pts), fill: "none", stroke: c.color,
          "stroke-width": 2.4, "stroke-dasharray": c.dash,
        }));
      });

      // Подписи без перекрытия
      pill(svg, tx(3.75), ty(1.58), revealed ? curves[0].rev : "А", curves[0].color, "start", 11);
      pill(svg, tx(6.0), ty(1.21), revealed ? curves[1].rev : "Б", curves[1].color, "start", 11);
      pill(svg, tx(4.2), ty(0.62), revealed ? curves[2].rev : "В", curves[2].color, "start", 11);

      // Отметка параметров
      txt(svg, x0 + w, y0 - 8, "K = 1, T = 1 с", { "text-anchor": "end", fill: C.ink2, "font-size": 10.5, "font-weight": 600 });
      return svg;
    },

    /* 4. Две принципиальные схемы ПР3: активный интегратор на ОУ (А) и диффер. RC-цепь (Б) */
    "tau-lr1-rc-circuits": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(600, 224, "Две электронные схемы ПР3: А и Б", "rc");

      // Рамки двух схем
      svg.append(el("rect", { x: 14, y: 14, width: 278, height: 196, rx: 8, fill: C.soft, "fill-opacity": "0.28", stroke: C.grid, "stroke-width": 1.1 }));
      svg.append(el("rect", { x: 308, y: 14, width: 278, height: 196, rx: 8, fill: C.soft, "fill-opacity": "0.28", stroke: C.grid, "stroke-width": 1.1 }));

      txt(svg, 153, 36, revealed ? "Схема А – активный интегратор на ОУ" : "Схема А", { "text-anchor": "middle", fill: C.ink, "font-size": 12.2, "font-weight": 700 });
      txt(svg, 447, 36, revealed ? "Схема Б – пассивная RC-цепь" : "Схема Б", { "text-anchor": "middle", fill: C.ink, "font-size": 12.2, "font-weight": 700 });

      const gnd = (cx, cy) => {
        svg.append(el("line", { x1: cx, y1: cy, x2: cx, y2: cy + 10, stroke: C.ink, "stroke-width": 1.6 }));
        svg.append(el("line", { x1: cx - 10, y1: cy + 10, x2: cx + 10, y2: cy + 10, stroke: C.ink, "stroke-width": 1.7 }));
        svg.append(el("line", { x1: cx - 6, y1: cy + 14.5, x2: cx + 6, y2: cy + 14.5, stroke: C.ink, "stroke-width": 1.5 }));
        svg.append(el("line", { x1: cx - 2.5, y1: cy + 19, x2: cx + 2.5, y2: cy + 19, stroke: C.ink, "stroke-width": 1.3 }));
      };

      const capH = (cx, cy, lbl) => {
        svg.append(el("line", { x1: cx - 5, y1: cy - 12, x2: cx - 5, y2: cy + 12, stroke: C.c2, "stroke-width": 2.4 }));
        svg.append(el("line", { x1: cx + 5, y1: cy - 12, x2: cx + 5, y2: cy + 12, stroke: C.c2, "stroke-width": 2.4 }));
        txt(svg, cx, cy - 17, lbl, { "text-anchor": "middle", fill: C.c2, "font-size": 11.8, "font-weight": 700 });
      };

      const resH = (x, y, w, h, lbl) => {
        svg.append(el("rect", { x, y, width: w, height: h, fill: C.surface, stroke: C.c1, "stroke-width": 1.8 }));
        txt(svg, x + w / 2, y - 6, lbl, { "text-anchor": "middle", fill: C.c1, "font-size": 11.8, "font-weight": 700 });
      };

      // --- Схема А: Интегратор на ОУ ---
      const ay = 122;
      svg.append(el("circle", { cx: 34, cy: ay, r: 3.5, fill: C.surface, stroke: C.ink, "stroke-width": 1.6 }));
      txt(svg, 34, ay - 9, "uвх", { "text-anchor": "middle", fill: C.ink, "font-size": 11, "font-weight": 600 });
      svg.append(el("line", { x1: 37.5, y1: ay, x2: 64, y2: ay, stroke: C.ink, "stroke-width": 1.6 }));
      resH(64, ay - 9, 44, 18, "R");
      svg.append(el("line", { x1: 108, y1: ay, x2: 152, y2: ay, stroke: C.ink, "stroke-width": 1.6 }));
      svg.append(el("circle", { cx: 130, cy: ay, r: 3.2, fill: C.ink }));

      // ОУ
      svg.append(el("polygon", {
        points: `152,${ay - 22} 152,${ay + 42} 218,${ay + 10}`,
        fill: C.surface, stroke: C.ink, "stroke-width": 1.8,
      }));
      txt(svg, 160, ay + 4, "−", { fill: C.ink, "font-size": 13, "font-weight": 700 });
      txt(svg, 160, ay + 28, "+", { fill: C.ink, "font-size": 12.5, "font-weight": 700 });
      txt(svg, 182, ay + 14, "ОУ", { "text-anchor": "middle", fill: C.ink2, "font-size": 10.5, "font-weight": 700 });

      // Неинверт. вход на землю
      svg.append(el("path", { d: `M152,${ay + 24} L134,${ay + 24} L134,${ay + 42}`, fill: "none", stroke: C.ink, "stroke-width": 1.6 }));
      gnd(134, ay + 42);

      // Выход ОУ
      svg.append(el("line", { x1: 218, y1: ay + 10, x2: 266, y2: ay + 10, stroke: C.ink, "stroke-width": 1.6 }));
      svg.append(el("circle", { cx: 238, cy: ay + 10, r: 3.2, fill: C.ink }));
      svg.append(el("circle", { cx: 269.5, cy: ay + 10, r: 3.5, fill: C.surface, stroke: C.ink, "stroke-width": 1.6 }));
      txt(svg, 269, ay - 2, "uвых", { "text-anchor": "middle", fill: C.ink, "font-size": 11, "font-weight": 600 });

      // Конденсатор C в обратной связи
      const fby = 76;
      svg.append(el("path", { d: `M130,${ay} L130,${fby} L179,${fby}`, fill: "none", stroke: C.ink, "stroke-width": 1.6 }));
      capH(184, fby, "C");
      svg.append(el("path", { d: `M189,${fby} L238,${fby} L238,${ay + 10}`, fill: "none", stroke: C.ink, "stroke-width": 1.6 }));

      if (revealed) {
        txt(svg, 153, 196, "K = 1/(RC)  ·  W(s) = −1/(RCs)", { "text-anchor": "middle", fill: C.c3, "font-size": 11.2, "font-weight": 700 });
      } else {
        txt(svg, 153, 196, "Реакция на скачок 1 В: ?", { "text-anchor": "middle", fill: C.ink2, "font-size": 11 });
      }

      // --- Схема Б: Пассивная дифференцирующая RC-цепь ---
      const by = 98;
      svg.append(el("circle", { cx: 344, cy: by, r: 3.5, fill: C.surface, stroke: C.ink, "stroke-width": 1.6 }));
      txt(svg, 344, by - 11, "uвх", { "text-anchor": "middle", fill: C.ink, "font-size": 11, "font-weight": 600 });
      svg.append(el("line", { x1: 347.5, y1: by, x2: 403, y2: by, stroke: C.ink, "stroke-width": 1.6 }));
      capH(408, by, "C");
      svg.append(el("line", { x1: 413, y1: by, x2: 534, y2: by, stroke: C.ink, "stroke-width": 1.6 }));
      svg.append(el("circle", { cx: 472, cy: by, r: 3.2, fill: C.ink }));

      // Резистор R вертикально на землю
      svg.append(el("line", { x1: 472, y1: by, x2: 472, y2: by + 18, stroke: C.ink, "stroke-width": 1.6 }));
      svg.append(el("rect", { x: 463, y: by + 18, width: 18, height: 42, fill: C.surface, stroke: C.c1, "stroke-width": 1.8 }));
      txt(svg, 490, by + 43, "R", { fill: C.c1, "font-size": 11.8, "font-weight": 700 });
      svg.append(el("line", { x1: 472, y1: by + 60, x2: 472, y2: by + 70, stroke: C.ink, "stroke-width": 1.6 }));
      gnd(472, by + 70);

      // Общий провод снизу
      svg.append(el("circle", { cx: 344, cy: by + 80, r: 3.5, fill: C.surface, stroke: C.ink, "stroke-width": 1.6 }));
      svg.append(el("line", { x1: 347.5, y1: by + 80, x2: 534, y2: by + 80, stroke: C.ink, "stroke-width": 1.6 }));
      svg.append(el("circle", { cx: 537.5, cy: by, r: 3.5, fill: C.surface, stroke: C.ink, "stroke-width": 1.6 }));
      svg.append(el("circle", { cx: 537.5, cy: by + 80, r: 3.5, fill: C.surface, stroke: C.ink, "stroke-width": 1.6 }));
      txt(svg, 538, by - 11, "uвых", { "text-anchor": "middle", fill: C.ink, "font-size": 11, "font-weight": 600 });

      if (revealed) {
        txt(svg, 447, 196, "Диффер. звено: T = RC", { "text-anchor": "middle", fill: C.c3, "font-size": 11.2, "font-weight": 700 });
      } else {
        txt(svg, 447, 196, "Реакция на фронты импульса: ?", { "text-anchor": "middle", fill: C.ink2, "font-size": 11 });
      }

      return svg;
    },

    /* 5. Точная диаграмма Боде W(s) = 1 / (4s² + s + 1), ω_n = 0,5, ξ = 0,25 */
    "tau-lr2-bode-osc": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(580, 344, "Диаграмма Боде колебательного звена W(s) = 1 / (4s² + s + 1)", "bode2");

      const x0 = 58, w = 486;
      const y1 = 22, h1 = 136; // ЛАЧХ
      const y2 = 186, h2 = 122; // ФЧХ
      const wMin = 0.05, wMax = 5;
      const logMin = Math.log10(wMin), logMax = Math.log10(wMax);
      const lx = (om) => x0 + ((Math.log10(om) - logMin) / (logMax - logMin)) * w;
      const lyDb = (db) => y1 + ((12 - db) / 56) * h1; // [+12, -44] dB
      const lyPh = (deg) => y2 + ((0 - deg) / 180) * h2; // [0, -180] deg

      drawGrid(svg, x0, y1, w, h1, 1, 7);
      drawGrid(svg, x0, y2, w, h2, 1, 6);

      const ticks = [0.05, 0.1, 0.2, 0.5, 1, 2, 5];
      ticks.forEach((om) => {
        const px = lx(om);
        svg.append(el("line", { x1: px, y1: y1, x2: px, y2: y1 + h1, stroke: C.grid, "stroke-width": 0.9 }));
        svg.append(el("line", { x1: px, y1: y2, x2: px, y2: y2 + h2, stroke: C.grid, "stroke-width": 0.9 }));
        txt(svg, px, y2 + h2 + 16, String(om).replace(".", ","), { "text-anchor": "middle", fill: C.ink2, "font-size": 10.5 });
      });

      [10, 0, -10, -20, -30, -40].forEach((db) => {
        const py = lyDb(db);
        svg.append(el("line", { x1: x0, y1: py, x2: x0 + w, y2: py, stroke: db === 0 ? C.axis : C.grid, "stroke-width": db === 0 ? 1.15 : 0.9 }));
        txt(svg, x0 - 7, py + 4, db > 0 ? `+${db}` : String(db), { "text-anchor": "end", fill: C.ink2, "font-size": 10.2 });
      });

      [0, -45, -90, -135, -180].forEach((deg) => {
        const py = lyPh(deg);
        svg.append(el("line", { x1: x0, y1: py, x2: x0 + w, y2: py, stroke: deg === -90 ? C.axis : C.grid, "stroke-width": deg === -90 ? 1.1 : 0.9, "stroke-dasharray": deg === -90 ? "4 3" : null }));
        txt(svg, x0 - 7, py + 4, `${deg}°`, { "text-anchor": "end", fill: C.ink2, "font-size": 10.2 });
      });

      txt(svg, x0 - 8, y1 - 6, "L(ω), дБ", { "text-anchor": "end", fill: C.ink, "font-size": 11, "font-weight": 700 });
      txt(svg, x0 - 8, y2 - 6, "φ(ω), град", { "text-anchor": "end", fill: C.ink, "font-size": 11, "font-weight": 700 });
      txt(svg, x0 + w / 2, y2 + h2 + 31, "Частота ω, рад/с (логарифмическая шкала)", { "text-anchor": "middle", fill: C.ink2, "font-size": 11 });

      // Асимптота ЛАЧХ
      svg.append(el("path", {
        d: `M${lx(0.05).toFixed(1)},${lyDb(0).toFixed(1)} L${lx(0.5).toFixed(1)},${lyDb(0).toFixed(1)} L${lx(5).toFixed(1)},${lyDb(-40).toFixed(1)}`,
        fill: "none", stroke: C.c2, "stroke-width": 1.6, "stroke-dasharray": "6 4",
      }));

      // Точные кривые для W(s) = 1 / (4s² + s + 1): T = 2, ξ = 0,25
      const magPts = [], phPts = [];
      for (let i = 0; i <= 220; i++) {
        const lg = logMin + (i / 220) * (logMax - logMin);
        const om = Math.pow(10, lg);
        const q = 2 * om;
        const re = 1 - q * q;
        const im = 2 * 0.25 * q;
        const mod = 1 / Math.hypot(re, im);
        const db = 20 * Math.log10(mod);
        const ph = -Math.atan2(im, re) * (180 / Math.PI);
        magPts.push([lx(om), lyDb(db)]);
        phPts.push([lx(om), lyPh(ph)]);
      }
      svg.append(el("path", { d: pathFrom(magPts), fill: "none", stroke: C.c1, "stroke-width": 2.4 }));
      svg.append(el("path", { d: pathFrom(phPts), fill: "none", stroke: C.c3, "stroke-width": 2.3 }));

      // Ось ω_n в revealed
      if (revealed) {
        svg.append(el("line", { x1: lx(0.5), y1: y1, x2: lx(0.5), y2: y2 + h2, stroke: C.bad, "stroke-width": 1.1, "stroke-dasharray": "3 3" }));
        txt(svg, lx(0.5) + 4, y2 + 13, "ωn = 0,5", { fill: C.bad, "font-size": 10.2, "font-weight": 700 });
      }

      // Маркер ① около ω_r ≈ 0,468 рад/с (+6,30 дБ)
      const wr = 0.5 * Math.sqrt(1 - 2 * 0.25 * 0.25);
      const lMax = 20 * Math.log10(1 / (2 * 0.25 * Math.sqrt(1 - 0.25 * 0.25)));
      svg.append(el("circle", { cx: lx(wr), cy: lyDb(lMax), r: 3.5, fill: C.bad }));
      if (revealed) {
        pill(svg, lx(wr) - 10, lyDb(lMax) - 6, "① ωr ≈ 0,468 рад/с (+6,3 дБ)", C.bad, "end", 10.2);
      } else {
        circleBadge(svg, lx(wr), lyDb(lMax) - 15, "1", C.bad);
      }

      // Маркер ② на высокочастотном спаде −40 дБ/дек
      const w2 = 1.9;
      const db2 = -40 * Math.log10(w2 / 0.5);
      if (revealed) {
        pill(svg, lx(w2) + 14, lyDb(db2) + 1, "② спад −40 дБ/дек", C.c2, "start", 10.2);
      } else {
        circleBadge(svg, lx(w2) + 22, lyDb(db2) - 4, "2", C.c2);
      }

      // Легенда
      if (revealed) {
        txt(svg, x0 + w - 4, y1 + 14, "сплошная – точная ЛАЧХ, пунктир – асимптота", { "text-anchor": "end", fill: C.ink2, "font-size": 10 });
      }
      return svg;
    },

    /* 6. Перенос узла ветвления слева от W вправо за W */
    "tau-lr3-block-move": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(580, 186, "Перенос узла ветвления слева от звена W за звено W", "bmv");
      const yMain = 76;

      svg.append(el("rect", { x: 12, y: 12, width: 256, height: 162, rx: 8, fill: C.soft, "fill-opacity": "0.26", stroke: C.grid, "stroke-width": 1.1 }));
      svg.append(el("rect", { x: 312, y: 12, width: 256, height: 162, rx: 8, fill: C.soft, "fill-opacity": "0.26", stroke: C.grid, "stroke-width": 1.1 }));
      txt(svg, 140, 34, "Исходная схема", { "text-anchor": "middle", fill: C.ink, "font-size": 12, "font-weight": 700 });
      txt(svg, 440, 34, "Эквивалентная схема", { "text-anchor": "middle", fill: C.ink, "font-size": 12, "font-weight": 700 });
      svg.append(el("line", { x1: 276, y1: 92, x2: 303, y2: 92, stroke: C.c1, "stroke-width": 2.4, "marker-end": `url(#${svg.dataset.arrC1})` }));

      // Исходная: X -> узел -> W -> Y; вниз -> Z = X
      txt(svg, 26, yMain - 7, "X", { fill: C.ink, "font-size": 12, "font-weight": 700 });
      svg.append(el("line", { x1: 26, y1: yMain, x2: 112, y2: yMain, stroke: C.ink, "stroke-width": 1.7, "marker-end": `url(#${svg.dataset.arrInk})` }));
      svg.append(el("circle", { cx: 70, cy: yMain, r: 3.6, fill: C.c1 }));
      drawBlock(svg, 114, yMain - 21, 78, 42, "W", C.c1, false);
      svg.append(el("line", { x1: 192, y1: yMain, x2: 242, y2: yMain, stroke: C.ink, "stroke-width": 1.7, "marker-end": `url(#${svg.dataset.arrInk})` }));
      txt(svg, 248, yMain + 4, "Y", { fill: C.ink, "font-size": 12, "font-weight": 700 });
      svg.append(el("path", { d: `M70,${yMain} L70,138 L242,138`, fill: "none", stroke: C.c1, "stroke-width": 1.7, "marker-end": `url(#${svg.dataset.arrC1})` }));
      txt(svg, 248, 142, "Z", { fill: C.c1, "font-size": 12, "font-weight": 700 });
      txt(svg, 152, 131, "Z = X", { "text-anchor": "middle", fill: C.ink2, "font-size": 10.8 });

      // Эквивалентная: X -> W -> узел -> Y; вниз -> [?] -> Z
      txt(svg, 324, yMain - 7, "X", { fill: C.ink, "font-size": 12, "font-weight": 700 });
      svg.append(el("line", { x1: 324, y1: yMain, x2: 356, y2: yMain, stroke: C.ink, "stroke-width": 1.7, "marker-end": `url(#${svg.dataset.arrInk})` }));
      drawBlock(svg, 358, yMain - 21, 68, 42, "W", C.c1, false);
      svg.append(el("line", { x1: 426, y1: yMain, x2: 540, y2: yMain, stroke: C.ink, "stroke-width": 1.7, "marker-end": `url(#${svg.dataset.arrInk})` }));
      svg.append(el("circle", { cx: 446, cy: yMain, r: 3.6, fill: C.c2 }));
      txt(svg, 546, yMain + 4, "Y", { fill: C.ink, "font-size": 12, "font-weight": 700 });

      svg.append(el("path", { d: `M446,${yMain} L446,138 L466,138`, fill: "none", stroke: C.c2, "stroke-width": 1.7 }));
      drawBlock(svg, 466, 119, 54, 38, revealed ? "1/W" : "?", revealed ? C.good : C.c2, !revealed);
      svg.append(el("line", { x1: 520, y1: 138, x2: 540, y2: 138, stroke: C.c2, "stroke-width": 1.7, "marker-end": `url(#${svg.dataset.arrC2})` }));
      txt(svg, 546, 142, "Z", { fill: C.c2, "font-size": 12, "font-weight": 700 });

      txt(
        svg, 382, 142,
        revealed ? "Z = (1/W)·W·X = X" : "Z = ? · Y",
        { "text-anchor": "middle", fill: revealed ? C.good : C.ink2, "font-size": 10.6, "font-weight": revealed ? 700 : 400 }
      );
      return svg;
    },

    /* 7. Вложенная структурная схема ЛР3 */
    "tau-lr3-nested-loop": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(600, 232, "Вложенная структурная схема ЛР3 с внутренней ОС H1, параллельной парой W2 и W3 и внешней ОС H2", "nl3");

      const yM = 96;
      // Внутренняя рамка и параллельная рамка (только при revealed)
      if (revealed) {
        svg.append(el("rect", { x: 112, y: 66, width: 170, height: 108, rx: 8, fill: C.c1, "fill-opacity": "0.08", stroke: C.c1, "stroke-width": 1.1, "stroke-dasharray": "4 3" }));
        txt(svg, 197, 61, "Wвн = W₁/(1 + W₁H₁)", { "text-anchor": "middle", fill: C.c1, "font-size": 10, "font-weight": 700 });

        svg.append(el("rect", { x: 306, y: 18, width: 192, height: 106, rx: 8, fill: C.c3, "fill-opacity": "0.08", stroke: C.c3, "stroke-width": 1.1, "stroke-dasharray": "4 3" }));
        txt(svg, 402, 13, "Wпар = W₂ + W₃", { "text-anchor": "middle", fill: C.c3, "font-size": 10, "font-weight": 700 });
      }

      // Вход X -> Σ1 -> Σ2 -> W1 -> узел -> (W2 || W3) -> Σ3 -> Y
      txt(svg, 22, yM - 7, "X", { fill: C.ink, "font-size": 12, "font-weight": 700 });
      svg.append(el("line", { x1: 20, y1: yM, x2: 59, y2: yM, stroke: C.ink, "stroke-width": 1.7, "marker-end": `url(#${svg.dataset.arrInk})` }));
      drawSummer(svg, 74, yM, 13, { left: "+", bottom: "−" });
      txt(svg, 74, yM - 18, "Σ₁", { "text-anchor": "middle", fill: C.ink2, "font-size": 10 });

      svg.append(el("line", { x1: 87, y1: yM, x2: 121, y2: yM, stroke: C.ink, "stroke-width": 1.7, "marker-end": `url(#${svg.dataset.arrInk})` }));
      drawSummer(svg, 136, yM, 13, { left: "+", bottom: "−" });
      txt(svg, 136, yM - 18, "Σ₂", { "text-anchor": "middle", fill: C.ink2, "font-size": 10 });

      svg.append(el("line", { x1: 149, y1: yM, x2: 178, y2: yM, stroke: C.ink, "stroke-width": 1.7, "marker-end": `url(#${svg.dataset.arrInk})` }));
      drawBlock(svg, 180, yM - 20, 68, 40, "W₁", C.c1, false);

      // Линия от W1 к разветвлению
      svg.append(el("line", { x1: 248, y1: yM, x2: 334, y2: yM, stroke: C.ink, "stroke-width": 1.7, "marker-end": `url(#${svg.dataset.arrInk})` }));
      svg.append(el("circle", { cx: 266, cy: yM, r: 3.4, fill: C.c1 })); // отбор на H1
      svg.append(el("circle", { cx: 316, cy: yM, r: 3.4, fill: C.c3 })); // разветвление на W3

      // Параллельные блоки W2 и W3
      drawBlock(svg, 336, yM - 20, 68, 40, "W₂", C.c3, false);
      svg.append(el("path", { d: `M316,${yM} L316,44 L334,44`, fill: "none", stroke: C.ink, "stroke-width": 1.6, "marker-end": `url(#${svg.dataset.arrInk})` }));
      drawBlock(svg, 336, 24, 68, 40, "W₃", C.c3, false);

      // Сведение к Σ3
      svg.append(el("line", { x1: 404, y1: yM, x2: 452, y2: yM, stroke: C.ink, "stroke-width": 1.7, "marker-end": `url(#${svg.dataset.arrInk})` }));
      svg.append(el("path", { d: `M404,44 L467,44 L467,${yM - 15}`, fill: "none", stroke: C.ink, "stroke-width": 1.6, "marker-end": `url(#${svg.dataset.arrInk})` }));
      drawSummer(svg, 467, yM, 13, { left: "+", top: "+" });
      txt(svg, 484, yM - 16, "Σ₃", { fill: C.ink2, "font-size": 10 });

      // Выход Y
      svg.append(el("line", { x1: 480, y1: yM, x2: 562, y2: yM, stroke: C.ink, "stroke-width": 1.7, "marker-end": `url(#${svg.dataset.arrInk})` }));
      svg.append(el("circle", { cx: 526, cy: yM, r: 3.4, fill: C.c2 }));
      txt(svg, 570, yM + 4, "Y", { fill: C.ink, "font-size": 12, "font-weight": 700 });

      // Внутренняя ОС H1
      svg.append(el("path", { d: `M266,${yM} L266,150 L248,150`, fill: "none", stroke: C.c1, "stroke-width": 1.6 }));
      drawBlock(svg, 182, 133, 64, 34, "H₁", C.c1, false);
      svg.append(el("path", { d: `M182,150 L136,150 L136,${yM + 15}`, fill: "none", stroke: C.c1, "stroke-width": 1.6, "marker-end": `url(#${svg.dataset.arrC1})` }));

      // Внешняя ОС H2
      svg.append(el("path", { d: `M526,${yM} L526,196 L354,196`, fill: "none", stroke: C.c2, "stroke-width": 1.6 }));
      drawBlock(svg, 288, 179, 64, 34, "H₂", C.c2, false);
      svg.append(el("path", { d: `M288,196 L74,196 L74,${yM + 15}`, fill: "none", stroke: C.c2, "stroke-width": 1.6, "marker-end": `url(#${svg.dataset.arrC2})` }));

      if (revealed) {
        txt(svg, 300, 226, "Wэ(s) = Wвн·Wпар / (1 + Wвн·Wпар·H₂)", { "text-anchor": "middle", fill: C.ink, "font-size": 10.6, "font-weight": 700 });
      }
      return svg;
    },

    /* 8. Задача на чтение показателей качества ЛР4: h_уст = 0,80, h_max = 1,00 (σ = 25 %, e_ст = 0,20) */
    "tau-lr4-quality-q": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(580, 302, "График переходного процесса для чтения прямых показателей качества ЛР4", "lr4q");

      const x0 = 58, y0 = 24, w = 486, h = 212;
      const tMax = 12, yMax = 1.15;
      const tx = (t) => x0 + (t / tMax) * w;
      const ty = (y) => y0 + h - (y / yMax) * h;

      // Точные параметры для σ = 25 %, h_уст = 0,80, ω_n = 1
      const hInf = 0.80;
      const ln4 = Math.log(4);
      const xi = ln4 / Math.sqrt(Math.PI * Math.PI + ln4 * ln4); // ≈ 0.403713

      drawGrid(svg, x0, y0, w, h, 12, 5);

      // Зона ±5 % = [0,76; 0,84]
      svg.append(el("rect", {
        x: x0, y: ty(0.84), width: w, height: ty(0.76) - ty(0.84),
        fill: C.good, "fill-opacity": "0.16",
      }));
      svg.append(el("line", { x1: x0, y1: ty(0.84), x2: x0 + w, y2: ty(0.84), stroke: C.good, "stroke-width": 1, "stroke-dasharray": "4 3" }));
      svg.append(el("line", { x1: x0, y1: ty(0.76), x2: x0 + w, y2: ty(0.76), stroke: C.good, "stroke-width": 1, "stroke-dasharray": "4 3" }));

      // Опорные уровни 1,00 и 0,80
      svg.append(el("line", { x1: x0, y1: ty(1.0), x2: x0 + w, y2: ty(1.0), stroke: C.axis, "stroke-width": 1.1, "stroke-dasharray": "6 4" }));
      svg.append(el("line", { x1: x0, y1: ty(hInf), x2: x0 + w, y2: ty(hInf), stroke: C.c2, "stroke-width": 1.1, "stroke-dasharray": "4 3" }));

      drawAxes(svg, x0, y0 - 4, x0 + w + 14, y0 + h, x0, y0 + h, svg.dataset.arr, "t, с", "h(t)");

      // Построение кривой и точных точек
      const pts = [];
      let tN = 0, tM = 0, hMax = 0, tReg = 0;
      const dt = 0.005;
      for (let i = 0; i <= tMax / dt; i++) {
        const t = i * dt;
        const y = oscStep(t, hInf, 1.0, xi);
        if (i % 10 === 0) pts.push([tx(t), ty(y)]);
        if (tN === 0 && y >= hInf) tN = t;
        if (y > hMax) { hMax = y; tM = t; }
        if (Math.abs(y - hInf) > 0.04) tReg = t + dt;
      }
      svg.append(el("path", { d: pathFrom(pts), fill: "none", stroke: C.c1, "stroke-width": 2.6 }));

      // Числовые подписи осей
      [0, 0.4, 0.8, 1.0].forEach((v) => {
        txt(svg, x0 - 7, ty(v) + 3.5, v.toFixed(2).replace(".", ","), { "text-anchor": "end", fill: C.ink2, "font-size": 10 });
      });
      txt(svg, x0 + w + 4, ty(0.84) + 3, "0,84", { fill: C.good, "font-size": 9.5, "font-weight": 600 });
      txt(svg, x0 + w + 4, ty(0.76) + 4, "0,76", { fill: C.good, "font-size": 9.5, "font-weight": 600 });
      for (let t = 0; t <= 12; t += 2) {
        txt(svg, tx(t), y0 + h + 15, String(t), { "text-anchor": "middle", fill: C.ink2, "font-size": 10.5 });
      }
      txt(svg, x0 + 6, ty(1.0) - 5, "вход 1(t) = 1,00", { fill: C.ink2, "font-size": 9.8 });

      // Отрезок ①: от h_уст (0,80) до h_max (1,00)
      svg.append(el("line", {
        x1: tx(tM), y1: ty(0.80), x2: tx(tM), y2: ty(hMax),
        stroke: C.bad, "stroke-width": 2,
        "marker-start": `url(#${svg.dataset.arrBad})`, "marker-end": `url(#${svg.dataset.arrBad})`,
      }));
      svg.append(el("circle", { cx: tx(tM), cy: ty(hMax), r: 3.4, fill: C.bad }));
      circleBadge(svg, tx(tM) + 17, ty(0.91), "1", C.bad);
      if (revealed) pill(svg, tx(tM) + 32, ty(0.91) + 4, "σ = 25 %", C.bad, "start", 10.3);

      // Отрезок ②: от h_уст (0,80) до 1,00 справа
      const ex = tx(10.6);
      svg.append(el("line", {
        x1: ex, y1: ty(0.80), x2: ex, y2: ty(1.0),
        stroke: C.c2, "stroke-width": 2,
        "marker-start": `url(#${svg.dataset.arrC2s})`, "marker-end": `url(#${svg.dataset.arrC2})`,
      }));
      circleBadge(svg, ex - 18, ty(0.91), "2", C.c2);
      if (revealed) pill(svg, ex - 32, ty(0.91) + 4, "eст = 0,20", C.c2, "end", 10.3);

      // Отрезок ③: от 0 до t_н
      svg.append(el("line", { x1: tx(tN), y1: ty(0.80), x2: tx(tN), y2: y0 + h, stroke: C.c1, "stroke-width": 1.2, "stroke-dasharray": "3 3" }));
      svg.append(el("circle", { cx: tx(tN), cy: ty(0.80), r: 3.4, fill: C.c1 }));
      const y3 = y0 + h + 27;
      svg.append(el("line", {
        x1: tx(0), y1: y3, x2: tx(tN), y2: y3,
        stroke: C.c1, "stroke-width": 1.9,
        "marker-start": `url(#${svg.dataset.arrStart})`, "marker-end": `url(#${svg.dataset.arrC1})`,
      }));
      circleBadge(svg, tx(tN / 2), y3, "3", C.c1);
      if (revealed) txt(svg, tx(tN) + 5, y3 + 4, `tн ≈ ${tN.toFixed(2).replace(".", ",")} с`, { fill: C.c1, "font-size": 10.2, "font-weight": 700 });

      // Отрезок ④: от 0 до t_рег
      svg.append(el("line", { x1: tx(tReg), y1: ty(0.76), x2: tx(tReg), y2: y0 + h + 46, stroke: C.good, "stroke-width": 1.3, "stroke-dasharray": "3 3" }));
      const y4 = y0 + h + 47;
      svg.append(el("line", {
        x1: tx(0), y1: y4, x2: tx(tReg), y2: y4,
        stroke: C.good, "stroke-width": 1.9,
        "marker-start": `url(#${svg.dataset.arrGood})`, "marker-end": `url(#${svg.dataset.arrGood})`,
      }));
      circleBadge(svg, tx(tReg * 0.56), y4, "4", C.good);
      if (revealed) txt(svg, tx(tReg) + 6, y4 + 4, `tрег ≈ ${tReg.toFixed(2).replace(".", ",")} с`, { fill: C.good, "font-size": 10.2, "font-weight": 700 });

      return svg;
    },

    /* 9. Три карты полюсов 3-го порядка (ЛР5) */
    "tau-lr5-poles-3rd": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(600, 214, "Три карты полюсов системы третьего порядка на s-плоскости", "p3");

      const cases = [
        {
          cx: 102, title: "Случай А",
          poles: [[-1.9, 0], [-0.65, 1.35], [-0.65, -1.35]],
          revColor: C.good, revText: "Устойчива (все Re < 0)",
        },
        {
          cx: 300, title: "Случай Б",
          poles: [[-1.6, 0], [0, 1.35], [0, -1.35]],
          revColor: C.c2, revText: "На границе (±jω₀)",
        },
        {
          cx: 498, title: "Случай В",
          poles: [[-1.6, 0], [0.65, 1.35], [0.65, -1.35]],
          revColor: C.bad, revText: "Неустойчива (Re > 0)",
        },
      ];

      cases.forEach((c) => {
        const pw = 176, ph = 152;
        const px = c.cx - pw / 2, py = 32;
        svg.append(el("rect", {
          x: px, y: py, width: pw, height: ph, rx: 8,
          fill: C.surface, stroke: C.grid, "stroke-width": 1.1,
        }));
        txt(svg, c.cx, 24, c.title, { "text-anchor": "middle", fill: C.ink, "font-size": 12, "font-weight": 700 });

        const ox = c.cx + 12, oy = py + ph / 2;
        const sx = 32, sy = 36;

        // Левая полуплоскость (показываем мягкой заливкой только в revealed)
        if (revealed) {
          svg.append(el("rect", { x: px + 2, y: py + 2, width: ox - px - 2, height: ph - 4, rx: 6, fill: C.good, "fill-opacity": "0.08" }));
          svg.append(el("rect", { x: ox, y: py + 2, width: px + pw - ox - 2, height: ph - 4, rx: 6, fill: C.bad, "fill-opacity": "0.06" }));
        }

        // Оси
        svg.append(el("line", { x1: px + 10, y1: oy, x2: px + pw - 10, y2: oy, stroke: C.axis, "stroke-width": 1.4, "marker-end": `url(#${svg.dataset.arr})` }));
        svg.append(el("line", { x1: ox, y1: py + ph - 10, x2: ox, y2: py + 12, stroke: C.axis, "stroke-width": 1.4, "marker-end": `url(#${svg.dataset.arr})` }));
        txt(svg, px + pw - 11, oy + 13, "Re", { "text-anchor": "end", fill: C.ink2, "font-size": 10 });
        txt(svg, ox + 5, py + 17, "Im", { fill: C.ink2, "font-size": 10 });

        // Полюсы
        const col = revealed ? c.revColor : C.c1;
        c.poles.forEach(([re, im]) => {
          drawCross(svg, ox + re * sx, oy - im * sy, 5.2, col, 2.3);
        });

        if (revealed) {
          pill(svg, c.cx, py + ph + 19, c.revText, c.revColor, "middle", 10.1);
        } else {
          txt(svg, c.cx, py + ph + 17, "Характер: ?", { "text-anchor": "middle", fill: C.ink2, "font-size": 10.5 });
        }
      });

      return svg;
    },

    /* 10. Два реально вычисленных годографа Михайлова 3-й степени (ЛР6) */
    "tau-lr6-mikhailov-3": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(600, 284, "Два годографа Михайлова для полиномов третьей степени А и Б", "mikh3");

      const panels = [
        {
          id: "А", cx: 152,
          evalD: (w) => [2 - 3 * w * w, 4 * w - w * w * w], // s³ + 3s² + 4s + 2
          roots: [
            { w: Math.sqrt(2 / 3), lbl: "ω₁≈0,82", dx: -4, dy: -8, anchor: "end" },
            { w: 2, lbl: "ω₂=2", dx: -6, dy: 14, anchor: "end" },
          ],
          rev: "А: I → II → III (устойчив)",
          revColor: C.good,
          dirW: 0.45,
          arrowPos: 1.25,
          wMax: 2.85,
        },
        {
          id: "Б", cx: 448,
          evalD: (w) => [4 - w * w, 2 * w - w * w * w], // s³ + s² + 2s + 4
          roots: [
            { w: Math.SQRT2, lbl: "ω₁≈1,41", dx: 6, dy: -7, anchor: "start" },
            { w: 2, lbl: "ω₂=2", dx: 8, dy: 10, anchor: "start" },
          ],
          rev: "Б: I → IV → III (неустойчив, Δ₂ = −2)",
          revColor: C.bad,
          dirW: 0.85,
          arrowPos: 1.68,
          wMax: 2.7,
        },
      ];

      panels.forEach((p) => {
        const pw = 272, ph = 216;
        const px = p.cx - pw / 2, py = 32;
        const ox = p.cx + 12, oy = py + ph / 2 - 4;
        const scale = 44, kComp = 0.36;

        svg.append(el("rect", { x: px, y: py, width: pw, height: ph, rx: 8, fill: C.surface, stroke: C.grid, "stroke-width": 1.1 }));
        txt(svg, p.cx, 22, p.id === "А" ? "Годограф А" : "Годограф Б", { "text-anchor": "middle", fill: C.ink, "font-size": 12.2, "font-weight": 700 });

        // Римские номера квадрантов
        txt(svg, px + pw - 22, py + 20, "I", { "text-anchor": "middle", fill: C.ink2, "font-size": 10.5, "font-weight": 600 });
        txt(svg, px + 22, py + 20, "II", { "text-anchor": "middle", fill: C.ink2, "font-size": 10.5, "font-weight": 600 });
        txt(svg, px + 22, py + ph - 12, "III", { "text-anchor": "middle", fill: C.ink2, "font-size": 10.5, "font-weight": 600 });
        txt(svg, px + pw - 22, py + ph - 12, "IV", { "text-anchor": "middle", fill: C.ink2, "font-size": 10.5, "font-weight": 600 });

        // Оси
        svg.append(el("line", { x1: px + 14, y1: oy, x2: px + pw - 14, y2: oy, stroke: C.axis, "stroke-width": 1.4, "marker-end": `url(#${svg.dataset.arr})` }));
        svg.append(el("line", { x1: ox, y1: py + ph - 12, x2: ox, y2: py + 14, stroke: C.axis, "stroke-width": 1.4, "marker-end": `url(#${svg.dataset.arr})` }));
        txt(svg, px + pw - 14, oy - 6, "Re D", { "text-anchor": "end", fill: C.ink2, "font-size": 10 });
        txt(svg, ox + 5, py + 20, "Im D", { fill: C.ink2, "font-size": 10 });

        // Годограф
        const pts = [];
        for (let i = 0; i <= 260; i++) {
          const w = (i / 260) * p.wMax;
          const [re, im] = p.evalD(w);
          pts.push(logScalePoint(re, im, ox, oy, kComp, scale));
        }
        const curveColor = revealed ? p.revColor : C.c1;
        svg.append(el("path", { d: pathFrom(pts), fill: "none", stroke: curveColor, "stroke-width": 2.5, "stroke-linecap": "round" }));

        // Направление роста ω (стрелка на касательной)
        const [r1, i1] = p.evalD(p.arrowPos);
        const [r2, i2] = p.evalD(p.arrowPos + 0.04);
        const q1 = logScalePoint(r1, i1, ox, oy, kComp, scale);
        const q2 = logScalePoint(r2, i2, ox, oy, kComp, scale);
        const mkArr = revealed ? (p.revColor === C.good ? svg.dataset.arrGood : svg.dataset.arrBad) : svg.dataset.arrC1;
        svg.append(el("line", {
          x1: q1[0].toFixed(1), y1: q1[1].toFixed(1), x2: q2[0].toFixed(1), y2: q2[1].toFixed(1),
          stroke: curveColor, "stroke-width": 2.4, "marker-end": `url(#${mkArr})`,
        }));

        // Начальная точка ω = 0
        const [r0, i0] = p.evalD(0);
        const sPt = logScalePoint(r0, i0, ox, oy, kComp, scale);
        svg.append(el("circle", { cx: sPt[0], cy: sPt[1], r: 3.8, fill: curveColor }));
        txt(svg, sPt[0] + 6, sPt[1] - 6, "ω=0", { fill: curveColor, "font-size": 9.8, "font-weight": 700 });

        // Пересечения осей (с подписями частот только в revealed)
        p.roots.forEach((rt) => {
          const [rr, ri] = p.evalD(rt.w);
          const qp = logScalePoint(rr, ri, ox, oy, kComp, scale);
          svg.append(el("circle", { cx: qp[0], cy: qp[1], r: 3.2, fill: C.surface, stroke: curveColor, "stroke-width": 1.6 }));
          if (revealed) {
            txt(svg, qp[0] + rt.dx, qp[1] + rt.dy, rt.lbl, { "text-anchor": rt.anchor, fill: curveColor, "font-size": 9.6, "font-weight": 700 });
          }
        });

        if (revealed) {
          pill(svg, p.cx, py + ph + 23, p.rev, p.revColor, "middle", 10.3);
        } else {
          txt(svg, p.cx, py + ph + 21, "Степень n = 3 · рост ω по стрелке", { "text-anchor": "middle", fill: C.ink2, "font-size": 10.3 });
        }
      });

      return svg;
    },
  };

  window.TAU_FIGURES = FIGURES;
})();
