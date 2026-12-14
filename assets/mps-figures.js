/* Векторные иллюстрации (inline SVG) к тренажёру МПС (STM32F407G-DISC1, ЛР1–ЛР5).
 * Цвета берутся из CSS-переменных темы сайта (assets/style.css и assets/exam.css).
 * Каждая функция принимает opts = { revealed: false } – в режиме вопроса скрывает
 * подписи-ответы, а при revealed: true показывает полную расшифровку.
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

    const addMarker = (key, fill, orient) => {
      const id = `mps-${key}-${idSuffix}-${n}`;
      const mk = el("marker", {
        id,
        viewBox: "0 0 10 10",
        refX: "8.2",
        refY: "5",
        markerWidth: "6",
        markerHeight: "6",
        orient: orient || "auto",
      });
      mk.append(el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill }));
      defs.append(mk);
      return id;
    };

    svg.dataset.arr = addMarker("arr", C.axis, "auto-start-reverse");
    svg.dataset.arrC1 = addMarker("ac1", C.c1, "auto");
    svg.dataset.arrC2 = addMarker("ac2", C.c2, "auto");
    svg.dataset.arrGood = addMarker("agd", C.good, "auto");
    svg.dataset.arrBad = addMarker("abd", C.bad, "auto");
    svg.append(defs);
    return svg;
  }

  function txt(g, x, y, str, opts) {
    const o = Object.assign({ x, y, fill: C.ink, "font-size": 12 }, opts || {});
    const t = el("text", o, str);
    g.append(t);
    return t;
  }

  function box(g, x, y, w, h, stroke, fill, rx, strokeW, dash) {
    const attrs = {
      x,
      y,
      width: w,
      height: h,
      rx: rx !== undefined ? rx : 8,
      fill: fill || C.surface,
      stroke: stroke || C.axis,
      "stroke-width": strokeW !== undefined ? strokeW : 1.6,
    };
    if (dash) attrs["stroke-dasharray"] = dash;
    const r = el("rect", attrs);
    g.append(r);
    return r;
  }

  function pill(g, cx, cy, w, h, text, color, filled) {
    g.append(
      el("rect", {
        x: cx - w / 2,
        y: cy - h / 2,
        width: w,
        height: h,
        rx: h / 2,
        fill: filled ? color : C.surface,
        "fill-opacity": filled ? "0.14" : "1",
        stroke: color,
        "stroke-width": 1.3,
      })
    );
    txt(g, cx, cy + 4, text, {
      "text-anchor": "middle",
      fill: color,
      "font-size": 11,
      "font-weight": 700,
    });
  }

  function arrow(g, x1, y1, x2, y2, markerId, color, strokeW, dash) {
    const attrs = {
      x1,
      y1,
      x2,
      y2,
      stroke: color || C.axis,
      "stroke-width": strokeW || 1.7,
      "marker-end": `url(#${markerId})`,
    };
    if (dash) attrs["stroke-dasharray"] = dash;
    g.append(el("line", attrs));
  }

  function pathArrow(g, d, markerId, color, strokeW, dash) {
    const attrs = {
      d,
      fill: "none",
      stroke: color || C.axis,
      "stroke-width": strokeW || 1.7,
      "marker-end": `url(#${markerId})`,
      "stroke-linejoin": "round",
    };
    if (dash) attrs["stroke-dasharray"] = dash;
    g.append(el("path", attrs));
  }

  function wavePath(pts) {
    return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  }

  const FIGURES = {
    /* 1. Обзорное дерево тактирования STM32F407 */
    "mps-guide-clocks": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(
        640,
        248,
        "Дерево тактирования STM32F407: HSE 8 МГц, PLL (M=4, N=168, P=2), HCLK 168 МГц, APB1 /4 и APB2 /2",
        "gclk"
      );

      box(svg, 8, 8, 624, 232, C.grid, C.soft, 10, 1);
      svg.lastChild.setAttribute("fill-opacity", "0.28");
      txt(svg, 22, 29, "Дерево тактирования STM32F407G-DISC1", {
        fill: C.ink2,
        "font-size": 11.5,
        "font-weight": 700,
      });

      // HSE
      box(svg, 20, 82, 86, 58, C.c3, C.surface, 8, 1.8);
      txt(svg, 63, 105, "HSE кварц", { "text-anchor": "middle", "font-size": 11.5, "font-weight": 700, fill: C.c3 });
      txt(svg, 63, 123, "8 МГц (X2)", { "text-anchor": "middle", "font-size": 11, fill: C.ink2 });

      arrow(svg, 106, 111, 130, 111, svg.dataset.arr, C.axis, 1.8);

      // PLL
      box(svg, 132, 74, 130, 74, C.c1, C.surface, 8, 1.8);
      txt(svg, 197, 96, "PLL", { "text-anchor": "middle", "font-size": 12.5, "font-weight": 700, fill: C.c1 });
      txt(svg, 197, 114, "M = 4 · N = 168", { "text-anchor": "middle", "font-size": 11, fill: C.ink });
      txt(svg, 197, 131, "P = 2  (VCO 336)", { "text-anchor": "middle", "font-size": 10.5, fill: C.ink2 });

      arrow(svg, 262, 111, 286, 111, svg.dataset.arrC1, C.c1, 1.8);

      // HCLK
      box(svg, 288, 82, 92, 58, C.c1, C.surface, 8, 2);
      txt(svg, 334, 104, "HCLK", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.c1 });
      txt(svg, 334, 123, revealed ? "168 МГц" : "? МГц", {
        "text-anchor": "middle",
        "font-size": 11.5,
        "font-weight": 700,
        fill: revealed ? C.ink : C.bad,
      });

      // Branch APB1
      pathArrow(svg, "M380,99 L400,99 L400,72 L416,72", svg.dataset.arr, C.axis, 1.7);
      box(svg, 418, 44, 92, 56, C.c2, C.surface, 8, 1.6);
      txt(svg, 464, 65, "APB1 /4", { "text-anchor": "middle", "font-size": 11.5, "font-weight": 700, fill: C.c2 });
      txt(svg, 464, 83, revealed ? "42 МГц" : "? МГц", { "text-anchor": "middle", "font-size": 11, fill: revealed ? C.ink2 : C.bad });

      arrow(svg, 510, 72, 530, 72, svg.dataset.arrC2, C.c2, 1.7);
      box(svg, 532, 42, 86, 60, C.good, C.surface, 8, 1.8);
      txt(svg, 575, 62, "TIM ×2", { "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: C.good });
      txt(svg, 575, 79, revealed ? "84 МГц" : "? МГц", {
        "text-anchor": "middle",
        "font-size": 11.5,
        "font-weight": 700,
        fill: revealed ? C.ink : C.bad,
      });
      txt(svg, 575, 94, "TIM4/6/7", { "text-anchor": "middle", "font-size": 9.8, fill: C.ink2 });

      // Branch APB2
      pathArrow(svg, "M380,123 L400,123 L400,152 L416,152", svg.dataset.arr, C.axis, 1.7);
      box(svg, 418, 124, 92, 56, C.c3, C.surface, 8, 1.6);
      txt(svg, 464, 145, "APB2 /2", { "text-anchor": "middle", "font-size": 11.5, "font-weight": 700, fill: C.c3 });
      txt(svg, 464, 163, revealed ? "84 МГц" : "? МГц", { "text-anchor": "middle", "font-size": 11, fill: revealed ? C.ink2 : C.bad });

      arrow(svg, 510, 152, 530, 152, svg.dataset.arrC1, C.c1, 1.7);
      box(svg, 532, 122, 86, 60, C.bad, C.surface, 8, 1.8);
      txt(svg, 575, 142, "TIM ×2", { "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: C.bad });
      txt(svg, 575, 159, revealed ? "168 МГц" : "? МГц", {
        "text-anchor": "middle",
        "font-size": 11.5,
        "font-weight": 700,
        fill: revealed ? C.ink : C.bad,
      });
      txt(svg, 575, 174, "TIM10", { "text-anchor": "middle", "font-size": 9.8, fill: C.ink2 });

      // Bottom rule note
      txt(
        svg,
        22,
        204,
        revealed
          ? "Формула: 8 / 4 × 168 / 2 = 168 МГц (эквивалентно M=8, N=336, P=2)."
          : "В CubeMX задайте Input Frequency = 8 МГц (не 25 МГц).",
        { fill: C.ink2, "font-size": 11 }
      );
      txt(
        svg,
        22,
        222,
        revealed
          ? "При делителе APB ≠ 1 таймеры удваивают частоту; ADC1 = PCLK2 / 4 = 21 МГц."
          : "Определите частоты шин и таймеров на APB1 и APB2.",
        { fill: C.ink2, "font-size": 11 }
      );
      return svg;
    },

    /* 2. Карта ключевых выводов STM32F407G-DISC1 */
    "mps-guide-pins": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(
        640,
        312,
        "Карта ключевых выводов платы STM32F407G-DISC1: CN1, гребёнки P1 и P2, встроенные светодиоды PD12–PD15 и кнопка B1",
        "gpins"
      );

      box(svg, 8, 8, 624, 296, C.grid, C.soft, 10, 1);
      svg.lastChild.setAttribute("fill-opacity", "0.24");

      // Board silhouette
      box(svg, 212, 34, 216, 250, C.c1, C.surface, 12, 2);
      svg.lastChild.setAttribute("fill-opacity", "0.96");
      // CN1 Mini-USB on top
      box(svg, 286, 20, 68, 26, C.axis, C.soft, 4, 1.6);
      txt(svg, 320, 37, "CN1 USB", { "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: C.ink });

      txt(svg, 320, 62, "STM32F407G-DISC1", { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.c1 });
      txt(svg, 320, 76, "ST-LINK / SWD (PA13, PA14)", { "text-anchor": "middle", "font-size": 9.8, fill: C.ink2 });

      // Header bars P1 (left) and P2 (right)
      box(svg, 224, 86, 22, 166, C.axis, C.soft, 4, 1.2);
      txt(svg, 235, 266, "P1", { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.ink });
      box(svg, 394, 86, 22, 166, C.axis, C.soft, 4, 1.2);
      txt(svg, 405, 266, "P2", { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.ink });

      // MCU chip
      box(svg, 284, 102, 72, 62, C.ink2, C.soft, 5, 1.5);
      txt(svg, 320, 130, "STM32", { "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: C.ink });
      txt(svg, 320, 144, "F407VG", { "text-anchor": "middle", "font-size": 10, fill: C.ink2 });

      // 4 LEDs diamond (PD12 green left, PD13 orange top, PD14 red right, PD15 blue bottom)
      const leds = [
        { x: 298, y: 204, col: "#16a34a", lbl: "PD12", lx: 287, ly: 208, anchor: "end" },
        { x: 320, y: 185, col: "#d97706", lbl: "PD13", lx: 320, ly: 175, anchor: "middle" },
        { x: 342, y: 204, col: "#dc2626", lbl: "PD14", lx: 353, ly: 208, anchor: "start" },
        { x: 320, y: 223, col: "#2563eb", lbl: "PD15", lx: 320, ly: 239, anchor: "middle" },
      ];
      for (const l of leds) {
        svg.append(el("circle", { cx: l.x, cy: l.y, r: 6.5, fill: l.col, stroke: C.ink, "stroke-width": 1 }));
        txt(svg, l.lx, l.ly, l.lbl, { "text-anchor": l.anchor, "font-size": 9.8, "font-weight": 700, fill: C.ink });
      }

      // Buttons B1 (blue) and B2 (black)
      box(svg, 276, 250, 34, 20, C.c1, C.surface, 5, 1.8);
      txt(svg, 293, 264, "B1", { "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: C.c1 });
      box(svg, 330, 250, 34, 20, C.ink2, C.soft, 5, 1.5);
      txt(svg, 347, 264, "B2", { "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: C.ink });
      txt(svg, 320, 281, revealed ? "B1=PA0 · B2=RESET" : "B1 · B2", {
        "text-anchor": "middle",
        "font-size": 9.2,
        fill: C.ink2,
      });

      // Left callouts P1 (6 pins spaced vertically without overlap)
      const p1Pins = [
        { py: 98, lx: 20, ly: 66, dotX: 230, title: "GND (1-й ряд)", sub: "Общий 0 В", col: C.ink2 },
        { py: 132, lx: 20, ly: 108, dotX: 240, title: "PA0 (6-й, внутр.)", sub: "ADC1_IN0 / B1", col: C.c1 },
        { py: 146, lx: 20, ly: 150, dotX: 229, title: "PA1 (6-й, внешн.)", sub: "ADC1_IN1 (ЛР4/5)", col: C.c3 },
        { py: 196, lx: 20, ly: 194, dotX: 240, title: "PB0 (11-й, внутр.)", sub: "Сброс / START", col: C.c2 },
        { py: 212, lx: 20, ly: 238, dotX: 229, title: "PB1 (11-й, внешн.)", sub: "Зуммер / MODE", col: C.bad },
        { py: 236, lx: 20, ly: 278, dotX: 229, title: "GND (12-й ряд)", sub: "Под PB1", col: C.ink2 },
      ];
      for (const p of p1Pins) {
        svg.append(el("circle", { cx: p.dotX, cy: p.py, r: 3.4, fill: p.col }));
        pathArrow(svg, `M${192},${p.ly} L${210},${p.ly} L${210},${p.py} L${p.dotX - 5},${p.py}`, svg.dataset.arr, p.col, 1.2);
        txt(svg, p.lx, p.ly - 1, p.title, { "font-size": 11, "font-weight": 700, fill: p.col });
        if (revealed) {
          txt(svg, p.lx, p.ly + 12, p.sub, { "font-size": 10, fill: C.ink2 });
        }
      }

      // Right callouts P2
      const p2Pins = [
        { py: 98, ly: 86, dotX: 405, title: "GND (1-й ряд)", sub: "Общий 0 В", col: C.ink2 },
        { py: 124, ly: 136, dotX: 405, title: "5V (2-й ряд)", sub: "Только вход 1:5!", col: C.bad },
        { py: 150, ly: 186, dotX: 405, title: "3V (3-й ряд)", sub: "Потенц. / ИК", col: C.good },
      ];
      for (const p of p2Pins) {
        svg.append(el("circle", { cx: p.dotX, cy: p.py, r: 3.4, fill: p.col }));
        pathArrow(svg, `M${448},${p.ly} L${432},${p.ly} L${432},${p.py} L${p.dotX + 5},${p.py}`, svg.dataset.arr, p.col, 1.2);
        txt(svg, 454, p.ly - 1, p.title, { "font-size": 11.2, "font-weight": 700, fill: p.col });
        if (revealed) {
          txt(svg, 454, p.ly + 12, p.sub, { "font-size": 10.2, fill: C.ink2 });
        }
      }

      // LED legend right bottom
      box(svg, 452, 218, 166, 66, C.grid, C.surface, 7, 1.2);
      txt(svg, 462, 235, "Встроенные LED:", { "font-size": 10.5, "font-weight": 700, fill: C.ink });
      txt(svg, 462, 250, revealed ? "PD12 зел. (TIM4_CH1)" : "PD12 – зелёный", { "font-size": 10, fill: "#16a34a" });
      txt(svg, 462, 263, "PD13 оранж. · PD14 красн.", { "font-size": 10, fill: C.ink2 });
      txt(svg, 462, 276, "PD15 синий (без проводов)", { "font-size": 10, fill: C.ink2 });

      return svg;
    },

    /* 3. Схема шин для вопроса про частоты таймеров */
    "mps-clock-tree-q": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(
        620,
        232,
        "Схема делителей APB1 /4 и APB2 /2 с определением частот TIM6, TIM7 и TIM10",
        "clkq"
      );

      box(svg, 8, 8, 604, 216, C.grid, C.soft, 10, 1);
      svg.lastChild.setAttribute("fill-opacity", "0.26");
      txt(svg, 22, 29, "Определите тактовые частоты таймеров на шинах APB1 и APB2", {
        "font-size": 11.5,
        "font-weight": 700,
        fill: C.ink2,
      });

      // HCLK
      box(svg, 22, 82, 108, 66, C.c1, C.surface, 8, 2);
      txt(svg, 76, 108, "HCLK", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.c1 });
      txt(svg, 76, 129, "168 МГц", { "text-anchor": "middle", "font-size": 12.5, "font-weight": 700, fill: C.ink });

      // Upper branch APB1
      pathArrow(svg, "M130,101 L160,101 L160,72 L182,72", svg.dataset.arr, C.axis, 1.8);
      box(svg, 184, 44, 126, 56, C.c2, C.surface, 8, 1.7);
      txt(svg, 247, 67, "APB1 (/4)", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.c2 });
      txt(svg, 247, 86, "PCLK1 = 42 МГц", { "text-anchor": "middle", "font-size": 11, fill: C.ink2 });

      arrow(svg, 310, 72, 344, 72, svg.dataset.arr, C.axis, 1.7);
      pill(svg, 376, 72, 58, 26, revealed ? "× 2" : "× ?", revealed ? C.good : C.bad, true);
      arrow(svg, 405, 72, 434, 72, revealed ? svg.dataset.arrGood : svg.dataset.arr, revealed ? C.good : C.axis, 1.7);

      box(svg, 436, 42, 158, 60, revealed ? C.good : C.bad, C.surface, 8, 2, revealed ? null : "5 3");
      txt(svg, 515, 65, "TIM6 / TIM7", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.ink });
      txt(svg, 515, 86, revealed ? "84 МГц" : "f = ?", {
        "text-anchor": "middle",
        "font-size": 13.5,
        "font-weight": 700,
        fill: revealed ? C.good : C.bad,
      });

      // Lower branch APB2
      pathArrow(svg, "M130,129 L160,129 L160,156 L182,156", svg.dataset.arr, C.axis, 1.8);
      box(svg, 184, 128, 126, 56, C.c3, C.surface, 8, 1.7);
      txt(svg, 247, 151, "APB2 (/2)", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.c3 });
      txt(svg, 247, 170, "PCLK2 = 84 МГц", { "text-anchor": "middle", "font-size": 11, fill: C.ink2 });

      arrow(svg, 310, 156, 344, 156, svg.dataset.arr, C.axis, 1.7);
      pill(svg, 376, 156, 58, 26, revealed ? "× 2" : "× ?", revealed ? C.good : C.bad, true);
      arrow(svg, 405, 156, 434, 156, revealed ? svg.dataset.arrGood : svg.dataset.arr, revealed ? C.good : C.axis, 1.7);

      box(svg, 436, 126, 158, 60, revealed ? C.good : C.bad, C.surface, 8, 2, revealed ? null : "5 3");
      txt(svg, 515, 149, "TIM10", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.ink });
      txt(svg, 515, 170, revealed ? "168 МГц" : "f = ?", {
        "text-anchor": "middle",
        "font-size": 13.5,
        "font-weight": 700,
        fill: revealed ? C.good : C.bad,
      });

      txt(
        svg,
        310,
        208,
        revealed
          ? "Правило STM32F4: при делителе шины APB ≠ 1 частота таймеров удваивается (f_TIM = 2 × PCLK)."
          : "Подсказка: проверьте делители обеих шин APB (/4 и /2).",
        { "text-anchor": "middle", "font-size": 11, fill: revealed ? C.good : C.ink2, "font-weight": revealed ? 700 : 400 }
      );
      return svg;
    },

    /* 4. Дребезг на PA0, окно 20 мс, короткое и длинное нажатия */
    "mps-fsm-debounce": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(
        640,
        252,
        "Временная диаграмма дребезга кнопки PA0, окна антидребезга 20 мс, короткого и длинного нажатий",
        "fsm"
      );

      box(svg, 8, 8, 624, 236, C.grid, C.soft, 10, 1);
      svg.lastChild.setAttribute("fill-opacity", "0.24");
      txt(svg, 22, 28, "Диаграмма кнопки B1 на PA0 (Pull-down) и окна антидребезга 20 мс", {
        "font-size": 11.5,
        "font-weight": 700,
        fill: C.ink2,
      });

      const yRawHi = 56, yRawLo = 98;
      const yStHi = 132, yStLo = 172;
      const xStart = 68, xEnd = 608;

      // Baseline guides
      svg.append(el("line", { x1: xStart, y1: yRawLo, x2: xEnd, y2: yRawLo, stroke: C.grid, "stroke-width": 1 }));
      svg.append(el("line", { x1: xStart, y1: yStLo, x2: xEnd, y2: yStLo, stroke: C.grid, "stroke-width": 1 }));

      txt(svg, 60, yRawHi + 4, "1", { "text-anchor": "end", "font-size": 10.5, fill: C.ink2 });
      txt(svg, 60, yRawLo + 3, "0", { "text-anchor": "end", "font-size": 10.5, fill: C.ink2 });
      txt(svg, 18, 80, "PA0", { "font-size": 11, "font-weight": 700, fill: C.ink });
      txt(svg, 18, 93, "сырой", { "font-size": 9.8, fill: C.ink2 });

      txt(svg, 60, yStHi + 4, "1", { "text-anchor": "end", "font-size": 10.5, fill: C.ink2 });
      txt(svg, 60, yStLo + 3, "0", { "text-anchor": "end", "font-size": 10.5, fill: C.ink2 });
      txt(svg, 18, 152, "stable", { "font-size": 10.5, "font-weight": 700, fill: C.c1 });
      txt(svg, 18, 165, "автомат", { "font-size": 9.8, fill: C.ink2 });

      // Shaded 20 ms debounce windows
      const winRects = [
        { x: 108, w: 32 },
        { x: 228, w: 32 },
        { x: 358, w: 32 },
        { x: 528, w: 32 },
      ];
      for (const wr of winRects) {
        svg.append(
          el("rect", {
            x: wr.x,
            y: yRawHi - 6,
            width: wr.w,
            height: yStLo - yRawHi + 14,
            fill: C.c2,
            "fill-opacity": "0.14",
            stroke: C.c2,
            "stroke-width": 1,
            "stroke-dasharray": "3 2",
          })
        );
      }
      txt(svg, 124, 46, "20 мс", { "text-anchor": "middle", "font-size": 10, "font-weight": 700, fill: C.c2 });
      txt(svg, 244, 46, "20 мс", { "text-anchor": "middle", "font-size": 10, "font-weight": 700, fill: C.c2 });
      txt(svg, 374, 46, "20 мс", { "text-anchor": "middle", "font-size": 10, "font-weight": 700, fill: C.c2 });
      txt(svg, 544, 46, "20 мс", { "text-anchor": "middle", "font-size": 10, "font-weight": 700, fill: C.c2 });

      // Raw PA0 waveform with bounces
      const rawPts = [
        [xStart, yRawLo], [92, yRawLo],
        [92, yRawHi], [96, yRawHi], [96, yRawLo], [100, yRawLo], [100, yRawHi], [104, yRawHi], [104, yRawLo], [108, yRawLo],
        [108, yRawHi], [216, yRawHi],
        [216, yRawLo], [220, yRawLo], [220, yRawHi], [224, yRawHi], [224, yRawLo], [228, yRawLo],
        [228, yRawLo], [342, yRawLo],
        [342, yRawHi], [346, yRawHi], [346, yRawLo], [350, yRawLo], [350, yRawHi], [354, yRawHi], [354, yRawLo], [358, yRawLo],
        [358, yRawHi], [516, yRawHi],
        [516, yRawLo], [520, yRawLo], [520, yRawHi], [524, yRawHi], [524, yRawLo], [528, yRawLo],
        [528, yRawLo], [xEnd, yRawLo],
      ];
      svg.append(el("path", { d: wavePath(rawPts), fill: "none", stroke: C.ink, "stroke-width": 2 }));

      // Clean debounced waveform
      const stPts = [
        [xStart, yStLo], [140, yStLo], [140, yStHi], [260, yStHi], [260, yStLo],
        [390, yStLo], [390, yStHi], [560, yStHi], [560, yStLo], [xEnd, yStLo],
      ];
      svg.append(el("path", { d: wavePath(stPts), fill: "none", stroke: C.c1, "stroke-width": 2.4 }));

      // Break mark inside long pulse
      svg.append(el("rect", { x: 452, y: yRawHi - 4, width: 14, height: yStLo - yRawHi + 10, fill: C.surface }));
      svg.append(el("line", { x1: 454, y1: yRawHi - 4, x2: 458, y2: yStLo + 6, stroke: C.axis, "stroke-width": 1.2, "stroke-dasharray": "2 2" }));
      svg.append(el("line", { x1: 460, y1: yRawHi - 4, x2: 464, y2: yStLo + 6, stroke: C.axis, "stroke-width": 1.2, "stroke-dasharray": "2 2" }));

      // Duration brackets
      arrow(svg, 142, 189, 258, 189, svg.dataset.arr, C.axis, 1.3);
      txt(svg, 200, 204, "≤ 500 мс", { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.ink });

      arrow(svg, 392, 189, 558, 189, svg.dataset.arr, C.axis, 1.3);
      txt(svg, 475, 204, "> 500 мс", { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.ink });

      // Release action dots + pills
      svg.append(el("circle", { cx: 260, cy: yStLo, r: 4, fill: C.good }));
      svg.append(el("circle", { cx: 560, cy: yStLo, r: 4, fill: C.bad }));
      pill(svg, 260, 224, 150, 22, revealed ? "Короткое: +1 LED" : "Отпускание: ?", revealed ? C.good : C.c2, true);
      pill(svg, 515, 224, 158, 22, revealed ? "Длинное: −1 LED" : "Отпускание: ?", revealed ? C.bad : C.c2, true);

      return svg;
    },

    /* 5. Входная цепь АЦП: потенциометр 0..5 В -> Voltage Sensor 1:5 -> PA0 */
    "mps-adc-divider": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(
        640,
        244,
        "Схема подключения потенциометра 0…5 В через делитель Voltage Sensor 1:5 к входу PA0 (ADC1_IN0)",
        "adcd"
      );

      box(svg, 8, 8, 624, 228, C.grid, C.soft, 10, 1);
      svg.lastChild.setAttribute("fill-opacity", "0.24");
      txt(svg, 22, 29, "Входной тракт ЛР2: потенциометр + модуль Voltage Sensor 1:5 → PA0", {
        "font-size": 11.5,
        "font-weight": 700,
        fill: C.ink2,
      });

      // +5V rail label
      txt(svg, 68, 56, "+5V (P2)", { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.bad });
      svg.append(el("line", { x1: 68, y1: 62, x2: 68, y2: 78, stroke: C.bad, "stroke-width": 2 }));

      // Potentiometer body
      box(svg, 50, 78, 36, 94, C.ink, C.surface, 5, 1.8);
      txt(svg, 68, 130, "R", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.ink2 });
      // Wiper arrow to right
      arrow(svg, 86, 125, 198, 125, svg.dataset.arrC1, C.c1, 2);
      txt(svg, 140, 114, "движок: 0…5 В", { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.c1 });

      // Pot bottom to GND rail
      svg.append(el("line", { x1: 68, y1: 172, x2: 68, y2: 202, stroke: C.ink2, "stroke-width": 2 }));

      // Voltage Sensor 1:5 module
      box(svg, 200, 66, 196, 118, C.c2, C.surface, 10, 2);
      txt(svg, 298, 86, "Voltage Sensor", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.c2 });
      txt(svg, 298, 102, revealed ? "Делитель 1:5" : "Делитель 1:?", {
        "text-anchor": "middle",
        "font-size": 11,
        "font-weight": 700,
        fill: revealed ? C.good : C.bad,
      });

      // Left screw terminals inside module
      txt(svg, 208, 129, "VCC", { "font-size": 10, "font-weight": 700, fill: C.ink });
      txt(svg, 208, 166, "GND", { "font-size": 10, "font-weight": 700, fill: C.ink2 });
      svg.append(el("line", { x1: 200, y1: 162, x2: 184, y2: 162, stroke: C.ink2, "stroke-width": 2 }));
      svg.append(el("line", { x1: 184, y1: 162, x2: 184, y2: 202, stroke: C.ink2, "stroke-width": 2 }));

      // Simplified divider symbol inside
      box(svg, 272, 114, 48, 18, C.axis, C.soft, 3, 1.2);
      box(svg, 272, 142, 48, 18, C.axis, C.soft, 3, 1.2);
      svg.append(el("line", { x1: 296, y1: 132, x2: 296, y2: 142, stroke: C.axis, "stroke-width": 1.4 }));
      svg.append(el("line", { x1: 242, y1: 123, x2: 272, y2: 123, stroke: C.axis, "stroke-width": 1.4 }));
      svg.append(el("line", { x1: 296, y1: 137, x2: 344, y2: 137, stroke: C.c2, "stroke-width": 1.6 }));
      svg.append(el("line", { x1: 296, y1: 160, x2: 296, y2: 170, stroke: C.ink2, "stroke-width": 1.4 }));
      svg.append(el("line", { x1: 296, y1: 170, x2: 344, y2: 170, stroke: C.ink2, "stroke-width": 1.4 }));

      // Right 3-pin header: S, + (NC), -
      svg.append(el("circle", { cx: 396, cy: 96, r: 4.5, fill: C.surface, stroke: C.good, "stroke-width": 2 }));
      txt(svg, 384, 100, "S", { "text-anchor": "end", "font-size": 10.5, "font-weight": 700, fill: C.good });

      svg.append(el("circle", { cx: 396, cy: 132, r: 4.5, fill: C.surface, stroke: C.bad, "stroke-width": 2 }));
      txt(svg, 384, 136, "+", { "text-anchor": "end", "font-size": 10.5, "font-weight": 700, fill: C.bad });
      // Empty NC pin tag
      txt(svg, 410, 136, revealed ? "NC (пустой!)" : "штырь +", {
        "font-size": 10.5,
        "font-weight": 700,
        fill: C.bad,
      });

      svg.append(el("circle", { cx: 396, cy: 168, r: 4.5, fill: C.surface, stroke: C.ink2, "stroke-width": 2 }));
      txt(svg, 384, 172, "−", { "text-anchor": "end", "font-size": 10.5, "font-weight": 700, fill: C.ink2 });
      svg.append(el("line", { x1: 400.5, y1: 168, x2: 422, y2: 168, stroke: C.ink2, "stroke-width": 2 }));
      svg.append(el("line", { x1: 422, y1: 168, x2: 422, y2: 202, stroke: C.ink2, "stroke-width": 2 }));

      // S -> PA0 line
      arrow(svg, 400.5, 96, 496, 96, svg.dataset.arrGood, C.good, 2);
      txt(svg, 448, 84, revealed ? "0…1,0 В" : "U на PA0 = ?", {
        "text-anchor": "middle",
        "font-size": 11.5,
        "font-weight": 700,
        fill: revealed ? C.good : C.bad,
      });

      // STM32 PA0 box
      box(svg, 498, 66, 118, 118, C.c1, C.surface, 10, 2);
      txt(svg, 557, 94, "STM32F407", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.c1 });
      txt(svg, 557, 114, "PA0 (P1-12)", { "text-anchor": "middle", "font-size": 11.5, "font-weight": 700, fill: C.ink });
      txt(svg, 557, 132, "ADC1_IN0", { "text-anchor": "middle", "font-size": 11, fill: C.ink2 });
      pill(svg, 557, 160, 96, 22, "B1 не жать!", C.bad, true);
      svg.append(el("line", { x1: 557, y1: 184, x2: 557, y2: 202, stroke: C.ink2, "stroke-width": 2 }));

      // Common GND rail
      svg.append(el("line", { x1: 52, y1: 202, x2: 572, y2: 202, stroke: C.ink2, "stroke-width": 2.4 }));
      txt(svg, 312, 222, "Общая земля GND (без неё АЦП покажет 0 или 4095)", {
        "text-anchor": "middle",
        "font-size": 10.8,
        fill: C.ink2,
      });

      return svg;
    },

    /* 6. Ступенька порогов ЛР2 с точкой ровно на 600 мВ */
    "mps-adc-thresholds": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(
        620,
        270,
        "Ступенчатая диаграмма включения LED PD12–PD15 при порогах 200, 400, 600 и 800 мВ с отметкой ровно 600 мВ",
        "adct"
      );

      box(svg, 8, 8, 604, 254, C.grid, C.soft, 10, 1);
      svg.lastChild.setAttribute("fill-opacity", "0.22");
      txt(svg, 22, 29, "Пороговая шкала ЛР2 (четыре независимых if со строгим знаком >)", {
        "font-size": 11.5,
        "font-weight": 700,
        fill: C.ink2,
      });

      const x0 = 64, y0 = 212, w = 382, h = 152;
      const sx = (mv) => x0 + (mv / 1000) * w;
      const sy = (cnt) => y0 - (cnt / 4) * h;

      // Grid
      for (let mv = 0; mv <= 1000; mv += 200) {
        svg.append(el("line", { x1: sx(mv), y1: y0 - h - 8, x2: sx(mv), y2: y0, stroke: C.grid, "stroke-width": 1 }));
        txt(svg, sx(mv), y0 + 18, String(mv), { "text-anchor": "middle", "font-size": 11, fill: C.ink2 });
      }
      for (let k = 0; k <= 4; k++) {
        svg.append(el("line", { x1: x0, y1: sy(k), x2: x0 + w + 10, y2: sy(k), stroke: C.grid, "stroke-width": 1 }));
        txt(svg, x0 - 12, sy(k) + 4, String(k), { "text-anchor": "end", "font-size": 11, fill: C.ink2 });
      }

      // Axes
      arrow(svg, x0, y0, x0 + w + 20, y0, svg.dataset.arr, C.axis, 1.8);
      arrow(svg, x0, y0, x0, y0 - h - 18, svg.dataset.arr, C.axis, 1.8);
      txt(svg, x0 + w + 18, y0 + 34, "U на PA0, мВ", { "text-anchor": "end", "font-size": 11, "font-weight": 700, fill: C.ink });
      txt(svg, x0 - 10, y0 - h - 14, "LED", { "text-anchor": "end", "font-size": 11, "font-weight": 700, fill: C.ink });

      // Step segments (strict > threshold: right endpoint closed, left endpoint open)
      const segs = [
        [0, 200, 0],
        [200, 400, 1],
        [400, 600, 2],
        [600, 800, 3],
        [800, 1000, 4],
      ];
      for (const [a, b, lvl] of segs) {
        svg.append(el("line", { x1: sx(a), y1: sy(lvl), x2: sx(b), y2: sy(lvl), stroke: C.c1, "stroke-width": 3 }));
        if (b < 1000) {
          svg.append(el("line", { x1: sx(b), y1: sy(lvl), x2: sx(b), y2: sy(lvl + 1), stroke: C.c1, "stroke-width": 1.2, "stroke-dasharray": "3 3" }));
          svg.append(el("circle", { cx: sx(b), cy: sy(lvl), r: 4.2, fill: C.c1, stroke: C.surface, "stroke-width": 1.2 }));
          svg.append(el("circle", { cx: sx(b), cy: sy(lvl + 1), r: 4.2, fill: C.surface, stroke: C.c1, "stroke-width": 2 }));
        }
      }

      // Highlight vertical line at exactly 600 mV
      svg.append(
        el("line", {
          x1: sx(600),
          y1: y0 - h - 10,
          x2: sx(600),
          y2: y0,
          stroke: C.bad,
          "stroke-width": 2,
          "stroke-dasharray": "5 3",
        })
      );
      svg.append(el("circle", { cx: sx(600), cy: sy(2), r: 6.5, fill: revealed ? C.good : C.bad, stroke: C.surface, "stroke-width": 1.8 }));
      pill(svg, sx(600), 48, 126, 22, revealed ? "600 мВ → 2 LED" : "Ровно 600 мВ: ?", revealed ? C.good : C.bad, true);

      // LED status panel on the right
      box(svg, 480, 56, 118, 174, C.grid, C.surface, 8, 1.4);
      txt(svg, 539, 76, "При 600 мВ:", { "text-anchor": "middle", "font-size": 11.5, "font-weight": 700, fill: C.ink });

      const panelLeds = [
        { y: 104, lbl: "PD12 (>200)", col: "#16a34a", on: true },
        { y: 134, lbl: "PD13 (>400)", col: "#d97706", on: true },
        { y: 164, lbl: "PD14 (>600)", col: "#dc2626", on: false },
        { y: 194, lbl: "PD15 (>800)", col: "#2563eb", on: false },
      ];
      for (const pl of panelLeds) {
        const fill = revealed ? (pl.on ? pl.col : C.soft) : C.soft;
        const stroke = revealed && pl.on ? pl.col : C.axis;
        svg.append(el("circle", { cx: 498, cy: pl.y, r: 8, fill, stroke, "stroke-width": 1.6 }));
        if (!revealed) {
          txt(svg, 498, pl.y + 4, "?", { "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: C.ink2 });
        }
        txt(svg, 513, pl.y + 4, pl.lbl, {
          "font-size": 10.5,
          "font-weight": revealed && pl.on ? 700 : 400,
          fill: revealed ? (pl.on ? C.ink : C.ink2) : C.ink2,
        });
      }
      txt(svg, 539, 219, revealed ? "Условие >600 ложно" : "Какие горят?", {
        "text-anchor": "middle",
        "font-size": 9.8,
        "font-weight": 700,
        fill: revealed ? C.good : C.bad,
      });

      return svg;
    },

    /* 7. Временная диаграмма ЛР3: ИК < 2000, стоп TIM7, 6 переключений TIM10, сброс PB0 */
    "mps-ir-buzzer-timing": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(
        640,
        278,
        "Временная диаграмма ЛР3: ИК-датчик ниже 2000, останов конвейера TIM7, 6 переключений TIM10 и сброс кнопкой PB0",
        "irbz"
      );

      box(svg, 8, 8, 624, 262, C.grid, C.soft, 10, 1);
      svg.lastChild.setAttribute("fill-opacity", "0.22");
      txt(svg, 22, 28, "Диаграмма аварии ЛР3: TIM6 (10 мс), TIM7 (LED), TIM10 (зуммер) и PB0", {
        "font-size": 11.5,
        "font-weight": 700,
        fill: C.ink2,
      });

      const x0 = 92, xEnd = 612;
      const xDrop = 160, xAlarm = 216, xRise = 278, xBtn = 468, xReset = 548;

      // Vertical phase markers
      svg.append(el("line", { x1: xAlarm, y1: 38, x2: xAlarm, y2: 242, stroke: C.bad, "stroke-width": 1.4, "stroke-dasharray": "4 3" }));
      svg.append(el("line", { x1: xReset, y1: 38, x2: xReset, y2: 242, stroke: C.good, "stroke-width": 1.4, "stroke-dasharray": "4 3" }));
      txt(svg, xAlarm, 256, "Авария!", { "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: C.bad });
      txt(svg, xReset, 256, "Сброс", { "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: C.good });

      // Lane 1: IR ADC
      txt(svg, 18, 62, "ИК PA0", { "font-size": 11, "font-weight": 700, fill: C.ink });
      txt(svg, 18, 75, "код АЦП", { "font-size": 9.8, fill: C.ink2 });
      svg.append(el("line", { x1: x0, y1: 68, x2: xEnd, y2: 68, stroke: C.bad, "stroke-width": 1, "stroke-dasharray": "3 3" }));
      txt(svg, 86, 71, "2000", { "text-anchor": "end", "font-size": 9.5, fill: C.bad });
      const irPts = [
        [x0, 48], [xDrop, 48], [xDrop + 8, 86], [xRise, 86], [xRise + 8, 48], [xEnd, 48],
      ];
      svg.append(el("path", { d: wavePath(irPts), fill: "none", stroke: C.c1, "stroke-width": 2.2 }));
      // 3 sample ticks
      [178, 197, 216].forEach((tx, idx) => {
        svg.append(el("circle", { cx: tx, cy: 86, r: 3.3, fill: C.bad }));
        txt(svg, tx, 99, revealed ? String(idx + 1) : "?", { "text-anchor": "middle", "font-size": 9.2, fill: C.bad });
      });
      txt(svg, 197, 42, revealed ? "3 отсч. (30 мс)" : "? отсч.", {
        "text-anchor": "middle",
        "font-size": 9.8,
        "font-weight": 700,
        fill: C.bad,
      });

      // Lane 2: TIM7 conveyor
      txt(svg, 18, 121, "TIM7", { "font-size": 11, "font-weight": 700, fill: C.c2 });
      txt(svg, 18, 134, "конвейер", { "font-size": 9.8, fill: C.ink2 });
      let t7 = [[x0, 136]];
      for (let x = x0; x < xAlarm - 12; x += 24) {
        t7.push([x, 114], [x + 12, 114], [x + 12, 136], [x + 24, 136]);
      }
      t7.push([xReset, 136]);
      for (let x = xReset; x < xEnd - 12; x += 24) {
        t7.push([x, 114], [x + 12, 114], [x + 12, 136], [x + 24, 136]);
      }
      t7.push([xEnd, 136]);
      svg.append(el("path", { d: wavePath(t7), fill: "none", stroke: C.c2, "stroke-width": 2 }));
      txt(svg, 344, 127, "TIM7 остановлен (alarm_flag = 1)", {
        "text-anchor": "middle",
        "font-size": 10.2,
        "font-weight": 700,
        fill: C.ink2,
      });

      // Lane 3: TIM10 buzzer (3 beeps = 6 edges)
      txt(svg, 18, 169, "PB1", { "font-size": 11, "font-weight": 700, fill: C.bad });
      txt(svg, 18, 182, "TIM10", { "font-size": 9.8, fill: C.ink2 });
      const bPts = [
        [x0, 186], [xAlarm, 186],
        [xAlarm, 158], [xAlarm + 22, 158],
        [xAlarm + 22, 186], [xAlarm + 44, 186],
        [xAlarm + 44, 158], [xAlarm + 66, 158],
        [xAlarm + 66, 186], [xAlarm + 88, 186],
        [xAlarm + 88, 158], [xAlarm + 110, 158],
        [xAlarm + 110, 186], [xEnd, 186],
      ];
      svg.append(el("path", { d: wavePath(bPts), fill: "none", stroke: C.bad, "stroke-width": 2.2 }));
      [0, 22, 44, 66, 88, 110].forEach((dx) => {
        svg.append(el("circle", { cx: xAlarm + dx, cy: 172, r: 2.5, fill: C.bad }));
      });
      txt(svg, 404, 169, revealed ? "6 перекл. = 3 писка (5 Гц)" : "? перекл. (зуммер)", {
        "text-anchor": "middle",
        "font-size": 10,
        "font-weight": 700,
        fill: revealed ? C.bad : C.ink2,
      });
      txt(svg, 404, 181, revealed ? "затем TIM10 стоп" : "после чего стоп", {
        "text-anchor": "middle",
        "font-size": 9.4,
        fill: C.ink2,
      });

      // Lane 4: PB0 reset button (Pull-up: pressed = 0)
      txt(svg, 18, 219, "PB0", { "font-size": 11, "font-weight": 700, fill: C.good });
      txt(svg, 18, 232, "Pull-up", { "font-size": 9.8, fill: C.ink2 });
      const btnPts = [
        [x0, 208], [xBtn, 208], [xBtn, 234], [xReset + 30, 234], [xReset + 30, 208], [xEnd, 208],
      ];
      svg.append(el("path", { d: wavePath(btnPts), fill: "none", stroke: C.good, "stroke-width": 2.2 }));
      [484, 500, 516, 532, 548].forEach((bx) => {
        svg.append(el("circle", { cx: bx, cy: 234, r: 2.8, fill: C.good }));
      });
      txt(svg, 512, 224, revealed ? "== 5 (50 мс)" : "? отсч.", {
        "text-anchor": "middle",
        "font-size": 9.8,
        "font-weight": 700,
        fill: C.good,
      });

      return svg;
    },

    /* 8. Пила CNT, линия CCR1 и импульсы на PD12 (PWM mode 1) */
    "mps-pwm-wave": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(
        620,
        276,
        "Диаграмма формирования ШИМ (PWM mode 1): пила счётчика CNT от 0 до ARR, порог CCR1 и выход PD12",
        "pwmw"
      );

      box(svg, 8, 8, 604, 260, C.grid, C.soft, 10, 1);
      svg.lastChild.setAttribute("fill-opacity", "0.22");
      txt(svg, 22, 29, "Формирование ШИМ в TIM4_CH1 (PD12, PWM mode 1, Active High)", {
        "font-size": 11.5,
        "font-weight": 700,
        fill: C.ink2,
      });

      const x0 = 70, pw = 210; // 1 period width
      const cntTop = 54, cntBot = 138;
      const ccrY = 104; // ~40% duty: (138 - 104)/(138 - 54) = 34/84 = 40.5%
      const dutyFrac = (cntBot - ccrY) / (cntBot - cntTop);
      const outHi = 172, outLo = 214;

      // CNT axes
      arrow(svg, x0, cntBot, x0 + pw * 2.4 + 14, cntBot, svg.dataset.arr, C.axis, 1.5);
      arrow(svg, x0, cntBot, x0, cntTop - 12, svg.dataset.arr, C.axis, 1.5);
      txt(svg, x0 - 10, cntTop + 4, "ARR", { "text-anchor": "end", "font-size": 10.5, "font-weight": 700, fill: C.ink2 });
      txt(svg, x0 - 10, ccrY + 4, "CCR1", { "text-anchor": "end", "font-size": 10.5, "font-weight": 700, fill: C.bad });
      txt(svg, x0 - 10, cntBot + 3, "0", { "text-anchor": "end", "font-size": 10.5, fill: C.ink2 });
      txt(svg, 20, 96, "CNT", { "font-size": 11.5, "font-weight": 700, fill: C.c1 });

      // Sawtooth CNT (2.35 periods)
      const saw = [
        [x0, cntBot],
        [x0 + pw, cntTop],
        [x0 + pw, cntBot],
        [x0 + pw * 2, cntTop],
        [x0 + pw * 2, cntBot],
        [x0 + pw * 2.35, cntBot - 0.35 * (cntBot - cntTop)],
      ];
      svg.append(el("path", { d: wavePath(saw), fill: "none", stroke: C.c1, "stroke-width": 2.3 }));

      // CCR1 horizontal dashed line
      svg.append(el("line", { x1: x0, y1: ccrY, x2: x0 + pw * 2.4, y2: ccrY, stroke: C.bad, "stroke-width": 1.6, "stroke-dasharray": "6 4" }));

      // Projection dashed lines and output PWM
      const outPts = [[x0, outLo]];
      for (let k = 0; k < 2; k++) {
        const px = x0 + k * pw;
        const cx = px + dutyFrac * pw;
        svg.append(el("line", { x1: cx, y1: ccrY, x2: cx, y2: outLo, stroke: C.grid, "stroke-width": 1.3, "stroke-dasharray": "3 3" }));
        svg.append(el("circle", { cx, cy: ccrY, r: 3.6, fill: C.bad }));
        if (revealed) {
          svg.append(el("rect", { x: px, y: outHi, width: dutyFrac * pw, height: outLo - outHi, fill: C.good, "fill-opacity": "0.18" }));
        }
        outPts.push([px, outHi], [cx, outHi], [cx, outLo], [px + pw, outLo]);
      }
      const px3 = x0 + 2 * pw;
      outPts.push([px3, outHi], [x0 + pw * 2.35, outHi]);

      // Output axis & labels
      svg.append(el("line", { x1: x0, y1: outLo, x2: x0 + pw * 2.4 + 10, y2: outLo, stroke: C.axis, "stroke-width": 1.3 }));
      txt(svg, 18, 192, "PD12", { "font-size": 11.5, "font-weight": 700, fill: C.good });
      txt(svg, 18, 206, "ШИМ", { "font-size": 9.8, fill: C.ink2 });
      txt(svg, x0 - 10, outHi + 4, "3,3 В", { "text-anchor": "end", "font-size": 9.8, fill: C.ink2 });
      txt(svg, x0 - 10, outLo + 3, "0 В", { "text-anchor": "end", "font-size": 9.8, fill: C.ink2 });
      svg.append(el("path", { d: wavePath(outPts), fill: "none", stroke: C.good, "stroke-width": 2.4 }));

      // Labels inside pulses
      txt(svg, x0 + (dutyFrac * pw) / 2, outHi + 25, revealed ? "1" : "?", {
        "text-anchor": "middle",
        "font-size": 12,
        "font-weight": 700,
        fill: C.good,
      });
      txt(svg, x0 + dutyFrac * pw + ((1 - dutyFrac) * pw) / 2, outHi + 25, revealed ? "0" : "?", {
        "text-anchor": "middle",
        "font-size": 12,
        "font-weight": 700,
        fill: C.ink2,
      });

      // Period arrow
      arrow(svg, x0 + 2, 228, x0 + pw - 2, 228, svg.dataset.arr, C.axis, 1.3);
      txt(svg, x0 + pw / 2, 241, "Период T (ARR + 1 тактов)", { "text-anchor": "middle", "font-size": 10, fill: C.ink2 });

      // Formula / hint bar
      txt(
        svg,
        310,
        259,
        revealed
          ? "PWM mode 1: выход = 1 при CNT < CCR1, 0 при CNT ≥ CCR1 · D = CCR1 / (ARR + 1)"
          : "Какой уровень на PD12 при CNT < CCR1 и при CNT ≥ CCR1?",
        {
          "text-anchor": "middle",
          "font-size": 11,
          "font-weight": revealed ? 700 : 400,
          fill: revealed ? C.good : C.ink2,
        }
      );
      return svg;
    },

    /* 9. Сравнение 3 ШИМ-сигналов А, Б, В (без % в режиме вопроса!) */
    "mps-pwm-duty-compare": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(
        620,
        266,
        "Сравнение трёх сигналов ШИМ А, Б и В на выходе PD12 при частоте 5 Гц (период 200 мс)",
        "pwmc"
      );

      box(svg, 8, 8, 604, 250, C.grid, C.soft, 10, 1);
      svg.lastChild.setAttribute("fill-opacity", "0.22");
      txt(svg, 22, 29, "Три режима ШИМ на PD12 (f = 5 Гц, период T = 200 мс)", {
        "font-size": 11.5,
        "font-weight": 700,
        fill: C.ink2,
      });

      const x0 = 58, tW = 190; // 200 ms = 190 px
      const xEnd = x0 + tW * 2; // 400 ms

      // Time grid
      for (let i = 0; i <= 4; i++) {
        const gx = x0 + i * (tW / 2);
        svg.append(el("line", { x1: gx, y1: 42, x2: gx, y2: 222, stroke: C.grid, "stroke-width": 1, "stroke-dasharray": i % 2 === 0 ? null : "3 3" }));
        txt(svg, gx, 239, `${i * 100} мс`, { "text-anchor": "middle", "font-size": 10.5, fill: C.ink2 });
      }

      const rows = [
        { name: "А", yHi: 52, yLo: 86, duty: 0.1, col: C.c2, ans: "~10 % (20 мс)" },
        { name: "Б", yHi: 112, yLo: 146, duty: 0.5, col: C.c1, ans: "50 % (100 мс)" },
        { name: "В", yHi: 172, yLo: 206, duty: 1.0, col: C.good, ans: "100 % (ARR + 1)" },
      ];

      for (const r of rows) {
        txt(svg, 30, (r.yHi + r.yLo) / 2 + 5, r.name, { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: r.col });
        svg.append(el("line", { x1: x0, y1: r.yLo, x2: xEnd, y2: r.yLo, stroke: C.axis, "stroke-width": 1 }));

        if (r.duty >= 1.0) {
          svg.append(el("rect", { x: x0, y: r.yHi, width: tW * 2, height: r.yLo - r.yHi, fill: r.col, "fill-opacity": "0.14" }));
          svg.append(el("line", { x1: x0, y1: r.yHi, x2: xEnd, y2: r.yHi, stroke: r.col, "stroke-width": 2.8 }));
        } else {
          const pts = [[x0, r.yLo]];
          for (let k = 0; k < 2; k++) {
            const px = x0 + k * tW;
            const hiW = tW * r.duty;
            svg.append(el("rect", { x: px, y: r.yHi, width: hiW, height: r.yLo - r.yHi, fill: r.col, "fill-opacity": "0.16" }));
            pts.push([px, r.yHi], [px + hiW, r.yHi], [px + hiW, r.yLo], [px + tW, r.yLo]);
          }
          svg.append(el("path", { d: wavePath(pts), fill: "none", stroke: r.col, "stroke-width": 2.4 }));
        }

        // Right-side badge (strictly NO percentages when !revealed)
        pill(svg, 526, (r.yHi + r.yLo) / 2, 144, 28, revealed ? r.ans : `${r.name}: D = ?`, revealed ? r.col : C.ink2, true);
      }

      if (revealed) {
        txt(svg, 526, 239, "при В: CCR1 = ARR + 1", { "text-anchor": "middle", "font-size": 9.8, "font-weight": 700, fill: C.good });
      }
      return svg;
    },

    /* 10. Контур дискретного ПИ-регулятора ЛР5 */
    "mps-pi-loop": function (opts) {
      const revealed = Boolean(opts && opts.revealed);
      const svg = makeSvg(
        640,
        258,
        "Структурная схема дискретного ПИ-регулятора ЛР5 с шагом 10 мс, насыщением 0…100 %, антинасыщением, ШИМ TIM4 и моделью объекта 1-го порядка",
        "pilp"
      );

      box(svg, 8, 8, 624, 242, C.grid, C.soft, 10, 1);
      svg.lastChild.setAttribute("fill-opacity", "0.22");
      txt(svg, 22, 28, "Дискретный ПИ-контур ЛР5 (прерывание TIM6: Δt = 10 мс, 100 Гц)", {
        "font-size": 11.5,
        "font-weight": 700,
        fill: C.ink2,
      });

      // Setpoint input r[k]
      txt(svg, 22, 106, "r[k]", { "font-size": 12, "font-weight": 700, fill: C.c1 });
      txt(svg, 22, 120, "0…100 %", { "font-size": 9.6, fill: C.ink2 });
      arrow(svg, 56, 112, 82, 112, svg.dataset.arrC1, C.c1, 1.8);

      // Summing junction 1 (error)
      svg.append(el("circle", { cx: 98, cy: 112, r: 15, fill: C.surface, stroke: C.ink, "stroke-width": 1.8 }));
      txt(svg, 91, 109, "+", { "font-size": 11, "font-weight": 700, fill: C.good });
      txt(svg, 98, 123, "−", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.bad });

      // Error arrow e[k]
      arrow(svg, 113, 112, 160, 112, svg.dataset.arr, C.ink, 1.6);
      txt(svg, 136, 98, revealed ? "e = r − y" : "e = ?", {
        "text-anchor": "middle",
        "font-size": 10.2,
        "font-weight": 700,
        fill: revealed ? C.ink : C.bad,
      });

      // Split node -> P branch (top) and I branch (bottom)
      svg.append(el("circle", { cx: 146, cy: 112, r: 2.8, fill: C.ink }));
      pathArrow(svg, "M146,112 L146,72 L162,72", svg.dataset.arrC1, C.c1, 1.6);
      pathArrow(svg, "M146,112 L146,146 L162,146", svg.dataset.arrC2, C.c2, 1.6);

      // P block
      box(svg, 164, 52, 92, 40, C.c1, C.surface, 7, 1.7);
      txt(svg, 210, 76, "P: Kp · e", { "text-anchor": "middle", "font-size": 11.2, "font-weight": 700, fill: C.c1 });

      // I block
      box(svg, 164, 126, 92, 42, C.c2, C.surface, 7, 1.7);
      txt(svg, 210, 144, "I: Σ Ki·e·Δt", { "text-anchor": "middle", "font-size": 10.6, "font-weight": 700, fill: C.c2 });
      txt(svg, 210, 159, revealed ? "Δt = 0,01 с" : "шаг = ?", { "text-anchor": "middle", "font-size": 9.5, fill: C.ink2 });

      // Merge to sum junction 2
      pathArrow(svg, "M256,72 L286,72 L286,95", svg.dataset.arr, C.ink, 1.6);
      pathArrow(svg, "M256,147 L286,147 L286,128", svg.dataset.arr, C.ink, 1.6);
      svg.append(el("circle", { cx: 286, cy: 112, r: 14, fill: C.surface, stroke: C.ink, "stroke-width": 1.8 }));
      txt(svg, 286, 117, "+", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.ink });

      // Saturation block
      arrow(svg, 300, 112, 320, 112, svg.dataset.arr, C.ink, 1.6);
      box(svg, 322, 86, 76, 52, C.c3, C.surface, 7, 1.8);
      txt(svg, 360, 108, "Лимит", { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.c3 });
      txt(svg, 360, 124, "0…100 %", { "text-anchor": "middle", "font-size": 10.2, fill: C.ink2 });

      // Anti-windup feedback from saturation to I block
      pathArrow(svg, "M360,138 L360,186 L210,186 L210,170", svg.dataset.arrBad, C.bad, 1.5, "4 3");
      pill(svg, 286, 186, 112, 20, revealed ? "Антинасыщение" : "Обратн. связь ?", revealed ? C.bad : C.ink2, true);

      // u[k] split to PWM TIM4 and Plant
      arrow(svg, 398, 112, 424, 112, svg.dataset.arr, C.ink, 1.7);
      svg.append(el("circle", { cx: 414, cy: 112, r: 2.8, fill: C.ink }));
      txt(svg, 412, 102, "u[k]", { "text-anchor": "middle", "font-size": 10, "font-weight": 700, fill: C.ink });

      // Branch up to TIM4 PWM
      pathArrow(svg, "M414,112 L414,66 L432,66", svg.dataset.arrGood, C.good, 1.7);
      box(svg, 434, 46, 184, 40, C.good, C.surface, 7, 1.7);
      txt(svg, 526, 64, "ШИМ TIM4_CH1 (PD12)", { "text-anchor": "middle", "font-size": 10.8, "font-weight": 700, fill: C.good });
      txt(svg, 526, 78, "100 Гц · CCR1 = 0…100", { "text-anchor": "middle", "font-size": 9.8, fill: C.ink2 });

      // Plant block (first order ZOH)
      box(svg, 426, 94, 196, 56, C.c1, C.surface, 8, 1.9);
      txt(svg, 524, 113, "Объект 1-го порядка (ZOH)", { "text-anchor": "middle", "font-size": 10.6, "font-weight": 700, fill: C.c1 });
      txt(
        svg,
        524,
        130,
        revealed ? "y[k+1] = y[k] + 0,02469·(u[k] − y[k])" : "y[k+1] = y[k] + α·(u[k] − y[k])",
        { "text-anchor": "middle", "font-size": 9.6, "font-weight": 700, fill: revealed ? C.ink : C.bad }
      );
      txt(svg, 524, 143, revealed ? "T = 0,40 с, K = 1" : "α = ?", {
        "text-anchor": "middle",
        "font-size": 9.5,
        fill: C.ink2,
      });

      // Output feedback line y[k] back to summing junction 1
      pathArrow(svg, "M524,150 L524,224 L98,224 L98,129", svg.dataset.arr, C.axis, 1.8);
      txt(svg, 312, 239, "Обратная связь: выход модели y[k] → сравнение с уставкой r[k]", {
        "text-anchor": "middle",
        "font-size": 10.5,
        fill: C.ink2,
      });

      return svg;
    },
  };

  window.MPS_FIGURES = FIGURES;
})();
