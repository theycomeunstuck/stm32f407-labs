/* Единый переиспользуемый движок тренажёров билетов-тестов.
 * Поддерживает несколько предметов (Объекты, МПС, ТАУ) с независимым прогрессом,
 * безопасным рендером формульных индексов, картой вопросов, флагами, историей
 * с полным разбором, миграцией v1 -> v2, взвешенной выборкой наибольших остатков,
 * динамическими SVG (до/после проверки) и полной клавиатурной доступностью.
 */
(function () {
  "use strict";

  function el(tag, txt, cls) {
    const node = document.createElement(tag);
    if (txt !== null && txt !== undefined) node.textContent = String(txt);
    if (cls) node.className = cls;
    return node;
  }

  function btn(label, onClick, variant) {
    const cls = "exam-btn" + (variant === "secondary" ? " secondary" : variant ? " " + variant : "");
    const b = el("button", label, cls);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  // Безопасный разбор текста с `code`, _{sub}, ^{sup} и переносами \n без innerHTML
  function appendRichText(parent, str) {
    if (window.EXAM_MATH && typeof window.EXAM_MATH.appendRichText === "function") {
      window.EXAM_MATH.appendRichText(parent, str);
      return;
    }
    if (str === null || str === undefined) return;
    const text = String(str);
    const re = /`([^`]+)`|_\{([^}]+)\}|\^\{([^}]+)\}|\n/g;
    let last = 0;
    let m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) parent.append(document.createTextNode(text.slice(last, m.index)));
      if (m[0] === "\n") parent.append(document.createElement("br"));
      else if (m[1] !== undefined) parent.append(el("code", m[1]));
      else if (m[2] !== undefined) parent.append(el("sub", m[2]));
      else if (m[3] !== undefined) parent.append(el("sup", m[3]));
      last = re.lastIndex;
    }
    if (last < text.length) parent.append(document.createTextNode(text.slice(last)));
  }

  function stripLabel(str) {
    if (window.EXAM_MATH && typeof window.EXAM_MATH.stripMathForLabel === "function") {
      return window.EXAM_MATH.stripMathForLabel(str);
    }
    return String(str || "");
  }

  function elRich(tag, txt, cls) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    appendRichText(node, txt);
    return node;
  }

  function pluralQuestions(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return n + " вопрос";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return n + " вопроса";
    return n + " вопросов";
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function sameSet(a, b) {
    return a.length === b.length && a.every((i) => b.includes(i));
  }

  function safeDecodeHash() {
    try {
      return decodeURIComponent(location.hash || "");
    } catch {
      return "";
    }
  }

  function computeQuotas(labs, poolsByLab, count) {
    const activeLabs = labs.filter((l) => (poolsByLab[l.id] || []).length > 0);
    const totalWeight = activeLabs.reduce((s, l) => s + (Number(l.weight) || 1), 0);
    const out = {};
    const remainders = [];
    let assigned = 0;

    for (const l of activeLabs) {
      const cap = poolsByLab[l.id].length;
      const exact = ((Number(l.weight) || 1) / totalWeight) * count;
      const base = Math.min(cap, Math.floor(exact));
      out[l.id] = base;
      assigned += base;
      remainders.push({ id: l.id, frac: exact - Math.floor(exact), cap });
    }

    let left = count - assigned;
    remainders.sort((a, b) => b.frac - a.frac);
    while (left > 0) {
      let progressed = false;
      for (const r of remainders) {
        if (left <= 0) break;
        if (out[r.id] < r.cap) {
          out[r.id]++;
          left--;
          progressed = true;
        }
      }
      if (!progressed) break;
    }
    return out;
  }

  function validateBank(data, figures, subjectId) {
    const issues = [];
    const labIds = new Set((data.labs || []).map((l) => l.id));
    const qIds = new Set();
    for (const q of data.questions || []) {
      if (qIds.has(q.id)) issues.push("duplicate q.id: " + q.id);
      qIds.add(q.id);
      if (!labIds.has(q.lab)) issues.push("unknown lab in " + q.id + ": " + q.lab);
      if (!Array.isArray(q.options) || q.options.length < 2) issues.push("bad options in " + q.id);
      if (!Array.isArray(q.correct) || !q.correct.length) issues.push("empty correct in " + q.id);
      for (const c of q.correct || []) {
        if (c < 0 || c >= q.options.length) issues.push("out-of-range correct in " + q.id);
      }
      if (q.figure && !figures[q.figure]) issues.push("missing figure in " + q.id + ": " + q.figure);
    }
    if (issues.length && typeof console !== "undefined" && console.warn) {
      console.warn("[exam-engine:" + subjectId + "] validation warnings:", issues);
    }
  }

  function mountExam(root, config) {
    const data = config.data;
    const figures = config.figures || {};
    const subjectId = config.subjectId || "exam";
    const KEY = config.storageKey || "tau.exam." + subjectId + ".v2";
    const LEGACY_KEY = config.legacyKey || null;
    const defaultSize = config.defaultSize || 20;

    if (!root || !data || !Array.isArray(data.questions) || !data.questions.length) {
      if (root) {
        root.replaceChildren(
          el("h1", "Банк вопросов не загружен"),
          el("p", "Проверь подключение файлов данных для этого предмета.", "exam-muted")
        );
      }
      return;
    }

    validateBank(data, figures, subjectId);

    const zoomDialog = document.getElementById("exam-zoom-dialog");
    const zoomTitle = document.getElementById("exam-zoom-title");
    const zoomBody = document.getElementById("exam-zoom-body");
    const zoomClose = document.getElementById("exam-zoom-close");

    // Постоянный live-region для скринридеров
    let srStatus = document.getElementById("exam-sr-status");
    if (!srStatus) {
      srStatus = el("div", "", "sr-only");
      srStatus.id = "exam-sr-status";
      srStatus.setAttribute("role", "status");
      srStatus.setAttribute("aria-live", "polite");
      document.body.append(srStatus);
    }
    function announce(msg) {
      srStatus.textContent = "";
      requestAnimationFrame(() => { srStatus.textContent = msg; });
    }

    const labs = data.labs;
    const labById = Object.fromEntries(labs.map((l) => [l.id, l]));
    const topics = data.topics;
    const topicById = Object.fromEntries(topics.map((t) => [t.id, t]));
    const tickets = data.tickets;
    const ticketById = Object.fromEntries(tickets.map((t) => [t.id, t]));
    const questions = data.questions;
    const Q = new Map(questions.map((q) => [q.id, q]));
    const ids = [...Q.keys()];
    const N = ids.length;
    const labsHasWeights = labs.some((l) => Number(l.weight) > 0) && labs.length > 1;
    const rawPoolCounts = Object.fromEntries(labs.map((l) => [l.id, ids.filter((id) => Q.get(id).lab === l.id)]));

    const MODE_TITLES = {
      ticket: "Случайный билет",
      all: config.allModeTitle || "Весь банк вопросов",
      wrong: "Работа над ошибками",
      wrongLast: "Ошибки последней попытки",
      flagged: "Отмеченные вопросы",
    };

    const emptyState = () => ({
      version: 2,
      stats: {},
      lastOrders: {},
      active: null,
      last: null,
      history: [],
      size: Math.min(N, defaultSize),
      weighted: labsHasWeights,
      shuffleOrder: false,
      topicFilter: "all",
      showMultiCount: false,
    });

    function sanitizeActive(act) {
      if (!act || !Array.isArray(act.order) || !act.order.length) return null;
      const cleanOrder = [];
      for (const item of act.order) {
        if (!item || !Q.has(item.id)) continue;
        const q = Q.get(item.id);
        const optLen = q.options.length;
        const validOpts = Array.isArray(item.opts) && item.opts.length === optLen &&
          item.opts.every((v) => Number.isInteger(v) && v >= 0 && v < optLen)
          ? item.opts.slice()
          : q.options.map((_, i) => i);
        const validPick = Array.isArray(item.pick)
          ? [...new Set(item.pick.filter((v) => Number.isInteger(v) && v >= 0 && v < optLen))]
          : [];
        cleanOrder.push({
          id: item.id,
          opts: validOpts,
          pick: validPick,
          checked: Boolean(item.checked),
          outcome: item.outcome === "right" || item.outcome === "wrong" ? item.outcome : null,
          flagged: Boolean(item.flagged),
        });
      }
      if (!cleanOrder.length) return null;
      return {
        mode: typeof act.mode === "string" ? act.mode : "ticket",
        at: Math.min(cleanOrder.length - 1, Math.max(0, Math.trunc(Number(act.at)) || 0)),
        order: cleanOrder,
        started: Number(act.started) || Date.now(),
        ended: act.ended ? Number(act.ended) : undefined,
      };
    }

    let storageOK = true;
    let corruptNotice = false;
    function loadState() {
      let s = emptyState();
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) {
          try {
            const prev = JSON.parse(raw);
            if (prev && typeof prev === "object") {
              s = Object.assign(s, prev);
              s.version = 2;
              s.stats = prev.stats && typeof prev.stats === "object" ? prev.stats : {};
              s.lastOrders = prev.lastOrders && typeof prev.lastOrders === "object" ? prev.lastOrders : {};
              s.history = Array.isArray(prev.history) ? prev.history.slice(0, 10) : [];
              s.size = Math.min(N, Math.max(1, Math.trunc(Number(prev.size)) || defaultSize));
              if (prev.topicFilter !== "all" && !labById[prev.topicFilter]) s.topicFilter = "all";
              s.active = sanitizeActive(prev.active);
              s.last = sanitizeActive(prev.last);
            }
          } catch {
            corruptNotice = true;
          }
        } else if (LEGACY_KEY) {
          const oldRaw = localStorage.getItem(LEGACY_KEY);
          if (oldRaw) {
            try {
              const old = JSON.parse(oldRaw);
              if (old && typeof old === "object" && old.stats) {
                for (const [qid, st] of Object.entries(old.stats)) {
                  if (Q.has(qid) && st && typeof st === "object") {
                    s.stats[qid] = {
                      tries: Math.max(0, Math.trunc(Number(st.tries) || 0)),
                      right: Math.max(0, Math.trunc(Number(st.right) || 0)),
                      last: st.last === "right" || st.last === "wrong" ? st.last : null,
                      flagged: false,
                    };
                  }
                }
                if (Array.isArray(old.history)) {
                  s.history = old.history.slice(0, 10).map((h) => ({
                    mode: h.mode,
                    date: h.date,
                    n: h.n,
                    right: h.right,
                    snapshot: null,
                  }));
                }
                localStorage.setItem(KEY, JSON.stringify(s));
              }
            } catch {
              /* legacy corrupt ignored */
            }
          }
        }
      } catch {
        storageOK = false;
      }
      return s;
    }

    let mem = loadState();
    let screen = "home";
    let abandon = null;
    let confirmEarlyFinish = false;
    let reviewSource = null; // null => mem.last, otherwise snapshot
    let lastFocusBeforeZoom = null;

    function save() {
      try {
        localStorage.setItem(KEY, JSON.stringify(mem));
        storageOK = true;
      } catch {
        storageOK = false;
      }
    }

    window.addEventListener("storage", (e) => {
      if (e.key !== KEY) return;
      mem = loadState();
      if (screen !== "quiz") render();
    });

    function isMultiple(q) {
      return q.selectionMode ? q.selectionMode === "multiple" : q.correct.length > 1;
    }

    function nextOptions(id) {
      const q = Q.get(id);
      const base = q.options.map((_, i) => i);
      if (q.fixedOrder || base.length < 2) return base;
      const prev = mem.lastOrders[id] || base;
      const res = shuffle(base);
      if (res.every((v, i) => prev[i] === v)) {
        const k = 1 + Math.floor(Math.random() * (res.length - 1));
        [res[0], res[k]] = [res[k], res[0]];
      }
      return res;
    }

    function buildWeightedPool(count) {
      const pools = Object.fromEntries(labs.map((l) => [l.id, shuffle(rawPoolCounts[l.id])]));
      const quotas = computeQuotas(labs, pools, count);
      const chosen = [];
      for (const l of labs) {
        const take = quotas[l.id] || 0;
        chosen.push(...pools[l.id].slice(0, take));
      }
      return chosen.slice(0, count);
    }

    const misses = () => ids.filter((id) => mem.stats[id]?.last === "wrong");
    const flaggedIds = () => ids.filter((id) => Boolean(mem.stats[id]?.flagged));
    const lastAttemptMisses = () => {
      if (!mem.last) return [];
      return mem.last.order.filter((a) => a.outcome === "wrong" && Q.has(a.id)).map((a) => a.id);
    };
    const seen = () => ids.filter((id) => (mem.stats[id]?.tries || 0) > 0);
    const mastered = () => ids.filter((id) => mem.stats[id]?.last === "right");

    function modeTitle(mode) {
      if (MODE_TITLES[mode]) return MODE_TITLES[mode];
      if (ticketById[mode]) return ticketById[mode].title;
      if (topicById[mode]) return topicById[mode].title;
      return "Тренировка";
    }

    function resetView(focusEl) {
      window.scrollTo(0, 0);
      const target = focusEl || root;
      target.focus({ preventScroll: true });
    }

    // Zoom dialog с сохранением и возвратом фокуса
    function closeZoom() {
      if (!zoomDialog) return;
      if (typeof zoomDialog.close === "function" && zoomDialog.open) zoomDialog.close();
      else zoomDialog.removeAttribute("open");
      if (lastFocusBeforeZoom && typeof lastFocusBeforeZoom.focus === "function") {
        lastFocusBeforeZoom.focus();
        lastFocusBeforeZoom = null;
      }
    }

    function openZoom(figKey, caption, revealed, opener) {
      if (!zoomDialog || !figures[figKey]) return;
      lastFocusBeforeZoom = opener || document.activeElement;
      zoomTitle.replaceChildren();
      appendRichText(zoomTitle, caption || "Схема к вопросу");
      const wrap = el("div", null, "exam-zoom-scroll");
      wrap.append(figures[figKey]({ revealed: Boolean(revealed) }));
      zoomBody.replaceChildren(wrap);
      if (typeof zoomDialog.showModal === "function") zoomDialog.showModal();
      else zoomDialog.setAttribute("open", "");
      if (zoomClose) zoomClose.focus();
    }

    if (zoomDialog && !zoomDialog.dataset.bound) {
      zoomDialog.dataset.bound = "1";
      if (zoomClose) zoomClose.addEventListener("click", closeZoom);
      zoomDialog.addEventListener("click", (e) => {
        if (e.target === zoomDialog) closeZoom();
      });
      zoomDialog.addEventListener("close", () => {
        if (lastFocusBeforeZoom && typeof lastFocusBeforeZoom.focus === "function") {
          lastFocusBeforeZoom.focus();
          lastFocusBeforeZoom = null;
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && zoomDialog.hasAttribute("open")) {
          e.preventDefault();
          closeZoom();
        }
      });
    }

    function renderFigure(key, caption, revealed) {
      const fn = figures[key];
      if (!fn) return null;
      const fig = el("figure", null, "exam-figure");
      const zoomBtn = el("button", null, "exam-zoom-btn");
      zoomBtn.type = "button";
      zoomBtn.setAttribute("aria-label", "Увеличить схему: " + stripLabel(caption || key));
      zoomBtn.append(fn({ revealed: Boolean(revealed) }));
      zoomBtn.addEventListener("click", () => openZoom(key, caption, revealed, zoomBtn));

      const cap = el("figcaption");
      cap.append(elRich("span", caption || "Схема к вопросу"), el("span", "Нажми, чтобы увеличить"));
      fig.append(zoomBtn, cap);
      return fig;
    }

    function hydrateGuideSvg(container) {
      container.querySelectorAll("[data-exam-fig]").forEach((slot) => {
        const key = slot.dataset.examFig;
        const cap = slot.dataset.examCap || "Схема";
        const rendered = renderFigure(key, cap, true);
        if (rendered) slot.replaceChildren(rendered);
      });
      if (window.EXAM_MATH && typeof window.EXAM_MATH.renderTree === "function") {
        window.EXAM_MATH.renderTree(container);
      }
    }

    function renderSubjectNav() {
      if (!Array.isArray(config.subjectLinks) || !config.subjectLinks.length) return null;
      const nav = el("nav", null, "exam-subject-nav");
      nav.setAttribute("aria-label", "Предметы тренажёра");
      for (const link of config.subjectLinks) {
        const a = el("a", link.label);
        a.href = link.href;
        if (link.current) a.setAttribute("aria-current", "page");
        nav.append(a);
      }
      return nav;
    }

    function start(mode, replace = false) {
      let pool = null;
      let keepOrder = false;

      if (ticketById[mode]) {
        pool = ticketById[mode].questionIds.filter((id) => Q.has(id));
        keepOrder = !mem.shuffleOrder;
      } else if (topicById[mode]) {
        pool = topicById[mode].questionIds.filter((id) => Q.has(id));
      } else if (mode === "wrong") {
        pool = misses();
      } else if (mode === "wrongLast") {
        pool = lastAttemptMisses();
      } else if (mode === "flagged") {
        pool = flaggedIds();
      } else if (mode === "ticket") {
        pool = mem.weighted && labsHasWeights ? buildWeightedPool(mem.size) : shuffle(ids).slice(0, mem.size);
        keepOrder = Boolean(mem.weighted && labsHasWeights && !mem.shuffleOrder);
      } else if (mode === "all") {
        pool = mem.shuffleOrder ? shuffle(ids) : ids.slice();
        keepOrder = true;
      }

      if (!pool || !pool.length) return;

      // Если уже активна точно такая же попытка и replace не запрошен – сразу возобновляем
      if (mem.active && mem.active.mode === mode && !replace) {
        abandon = null;
        confirmEarlyFinish = false;
        screen = "quiz";
        render();
        resetView(root.querySelector(".exam-question-text"));
        return;
      }

      if (mem.active && !replace) {
        abandon = mode;
        screen = "home";
        render();
        resetView();
        return;
      }

      abandon = null;
      confirmEarlyFinish = false;
      const orderIds = keepOrder ? pool : shuffle(pool);
      mem.active = {
        mode,
        at: 0,
        order: orderIds.map((id) => ({
          id,
          opts: nextOptions(id),
          pick: [],
          checked: false,
          outcome: null,
          flagged: Boolean(mem.stats[id]?.flagged),
        })),
        started: Date.now(),
      };
      save();
      screen = "quiz";
      render();
      resetView(root.querySelector(".exam-question-text"));
    }

    function finish() {
      const doneAt = Date.now();
      const snapshot = {
        mode: mem.active.mode,
        started: mem.active.started,
        ended: doneAt,
        at: 0,
        order: mem.active.order.map((a) => ({
          id: a.id,
          opts: a.opts.slice(),
          pick: a.pick.slice(),
          checked: a.checked,
          outcome: a.outcome,
          flagged: Boolean(a.flagged),
        })),
      };
      mem.last = snapshot;
      const right = snapshot.order.filter((a) => a.outcome === "right").length;
      mem.history.unshift({
        mode: snapshot.mode,
        date: doneAt,
        n: snapshot.order.length,
        right,
        snapshot,
      });
      mem.history = mem.history.slice(0, 10);
      mem.active = null;
      confirmEarlyFinish = false;
      reviewSource = null;
      save();
      screen = "result";
      render();
      resetView(root.querySelector("h1"));
    }

    function goHome() {
      abandon = null;
      confirmEarlyFinish = false;
      reviewSource = null;
      screen = "home";
      if (location.hash.startsWith("#ticket=") || location.hash.startsWith("#topic=")) {
        history.replaceState(null, "", location.pathname + location.search);
      }
      render();
      resetView();
    }

    function renderStats() {
      const wrap = el("div", null, "exam-stats");
      const items = [
        [String(N), "вопросов в банке"],
        [String(seen().length), "уже отвечено"],
        [String(mastered().length), "верно в последний раз"],
        [String(misses().length), "нужно повторить"],
      ];
      for (const [v, lbl] of items) {
        const box = el("div", null, "exam-stat");
        box.append(el("strong", v), el("span", lbl));
        wrap.append(box);
      }
      return wrap;
    }

    function renderLabBars() {
      const wrap = el("div", null, "exam-lab-bars");
      for (const lab of labs) {
        const lIds = rawPoolCounts[lab.id];
        const right = lIds.filter((id) => mem.stats[id]?.last === "right").length;
        const tone = lab.tone || "tone-1";
        const card = el("div", null, "exam-lab-bar-card");
        const head = el("div", null, "exam-lab-bar-head");
        head.append(el("b", lab.code + " · " + lab.title), el("span", right + " / " + lIds.length));
        const bar = el("progress", null, "exam-progress " + tone);
        bar.max = lIds.length;
        bar.value = right;
        bar.setAttribute("aria-label", lab.code + ": верно в последний раз " + right + " из " + lIds.length);
        card.append(head, bar);
        wrap.append(card);
      }
      return wrap;
    }

    function renderHome() {
      const snav = renderSubjectNav();
      if (snav) root.append(snav);

      const hero = el("header", null, "exam-hero");
      hero.id = "home";
      hero.append(el("h1", config.title), elRich("p", config.lead));
      const strip = el("div", null, "exam-pill-strip");
      for (const lab of labs) {
        const cnt = rawPoolCounts[lab.id].length;
        strip.append(el("span", lab.code + " · " + pluralQuestions(cnt) + (lab.short ? " (" + lab.short + ")" : ""), "exam-pill " + (lab.tone || "tone-1")));
      }
      hero.append(strip);
      root.append(hero);

      root.append(renderStats(), renderLabBars());

      if (!storageOK) {
        root.append(el("p", "Браузер запретил доступ к localStorage – статистика сохранится только до закрытия вкладки.", "exam-callout warn"));
      }
      if (corruptNotice) {
        root.append(el("p", "Ранее сохранённые данные оказались повреждены – прогресс начат заново.", "exam-callout warn"));
      }

      if (mem.active) {
        const s = mem.active;
        const done = s.order.filter((x) => x.checked).length;
        const bar = el("div", null, "exam-callout info exam-resume");
        const info = el("div");
        info.append(
          elRich("strong", "Незавершённая тренировка: " + modeTitle(s.mode)),
          el("div", "Вопрос " + (s.at + 1) + " из " + s.order.length + " · проверено " + done, "exam-small exam-muted")
        );
        const btns = el("div", null, "exam-row");
        btns.append(
          btn("Продолжить", () => {
            abandon = null;
            screen = "quiz";
            render();
            resetView(root.querySelector(".exam-question-text"));
          }),
          btn("Сбросить", () => {
            mem.active = null;
            abandon = null;
            save();
            render();
          }, "secondary")
        );
        bar.append(info, btns);
        root.append(bar);
      }

      if (abandon) {
        const warn = el("div", null, "exam-callout warn");
        warn.append(
          el("h3", "Заменить незавершённую тренировку?"),
          elRich("p", "Уже проверенные ответы останутся в статистике, а очередь заменится на «" + modeTitle(abandon) + "».")
        );
        const act = el("div", null, "exam-row");
        act.append(
          btn("Начать новую", () => start(abandon, true)),
          btn("Оставить текущую", () => { abandon = null; render(); }, "secondary")
        );
        warn.append(act);
        root.append(warn);
      }

      // Вводный гайд из <template>
      if (config.guideTemplateId) {
        const tpl = document.getElementById(config.guideTemplateId);
        if (tpl) {
          const frag = tpl.content.cloneNode(true);
          hydrateGuideSvg(frag);
          const guide = frag.querySelector("#guide");
          if (guide && location.hash === "#guide") guide.open = true;
          root.append(frag);
        }
      }

      // Готовые билеты
      const secTickets = el("section");
      secTickets.id = "tickets";
      secTickets.setAttribute("aria-labelledby", "tickets-h");
      const th = el("h2", "Готовые билеты");
      th.id = "tickets-h";
      secTickets.append(
        th,
        el("p", config.ticketsLead || "Наборы вопросов по разделам и итоговый смешанный билет.", "exam-muted")
      );
      const tGrid = el("div", null, "exam-ticket-grid");
      for (const tk of tickets) {
        const tone = tk.tone || (tk.lab && labById[tk.lab]?.tone) || "tone-mix";
        const card = el("article", null, "exam-card exam-ticket-card " + tone);
        const qs = tk.questionIds.filter((id) => Q.has(id));
        const right = qs.filter((id) => mem.stats[id]?.last === "right").length;
        const seenCnt = qs.filter((id) => (mem.stats[id]?.tries || 0) > 0).length;

        card.append(
          el("span", tk.badge || "Билет", "exam-badge " + tone),
          elRich("h3", tk.title),
          elRich("p", tk.desc)
        );
        const foot = el("div", null, "exam-card-foot");
        foot.append(el("div", pluralQuestions(qs.length) + " · Отвечено: " + seenCnt + "/" + qs.length + " · Верно: " + right + "/" + qs.length, "exam-card-meta"));
        const bar = el("progress", null, "exam-progress " + tone);
        bar.max = qs.length;
        bar.value = right;
        bar.setAttribute("aria-label", stripLabel(tk.title) + ": верно " + right + " из " + qs.length);
        const isPrimary = Boolean(mem.active && mem.active.mode === tk.id) || tk === tickets[0];
        const openLbl = mem.active && mem.active.mode === tk.id ? "Продолжить билет" : "Открыть билет";
        foot.append(bar, btn(openLbl, () => start(tk.id), isPrimary ? "" : "secondary"));
        card.append(foot);
        tGrid.append(card);
      }
      secTickets.append(tGrid);
      root.append(secTickets);

      // Подготовка по темам с фильтром
      const secTopics = el("section");
      secTopics.id = "topics";
      secTopics.setAttribute("aria-labelledby", "topics-h");
      const ph = el("h2", "Подготовка по темам");
      ph.id = "topics-h";
      secTopics.append(
        ph,
        el("p", "Короткая памятка и ориентир перед блоком вопросов. В режиме по темам показывается подсказка числа верных в множественном выборе.", "exam-muted")
      );

      const filterBar = el("div", null, "exam-filter-bar");
      filterBar.setAttribute("role", "group");
      filterBar.setAttribute("aria-label", "Фильтр тем по разделам");
      const topicGrid = el("div", null, "exam-topic-grid");

      function paintTopics() {
        topicGrid.replaceChildren();
        const visible = mem.topicFilter === "all" ? topics : topics.filter((t) => t.lab === mem.topicFilter);
        for (const tp of visible) {
          const qs = tp.questionIds.filter((id) => Q.has(id));
          const right = qs.filter((id) => mem.stats[id]?.last === "right").length;
          const seenCnt = qs.filter((id) => (mem.stats[id]?.tries || 0) > 0).length;
          const lab = labById[tp.lab];
          const tone = lab?.tone || "tone-1";
          const card = el("article", null, "exam-card");
          card.append(
            el("span", (lab ? lab.code + " · " : "") + pluralQuestions(qs.length), "exam-badge " + tone),
            elRich("h3", tp.title),
            elRich("p", tp.primer)
          );
          if (tp.cue) {
            const cue = el("p", null, "exam-cue");
            cue.append(el("strong", "Ориентир: "));
            appendRichText(cue, tp.cue);
            card.append(cue);
          }
          const foot = el("div", null, "exam-card-foot");
          foot.append(el("div", "Отвечено: " + seenCnt + "/" + qs.length + " · Верно: " + right + "/" + qs.length, "exam-card-meta"));
          const bar = el("progress", null, "exam-progress " + tone);
          bar.max = qs.length;
          bar.value = right;
          foot.append(bar, btn("Пройти блок", () => start(tp.id), "secondary"));
          card.append(foot);
          topicGrid.append(card);
        }
      }

      const filters = [["all", "Все (" + topics.length + ")"]];
      for (const lab of labs) {
        const tc = topics.filter((t) => t.lab === lab.id).length;
        if (tc > 0) filters.push([lab.id, lab.code + " (" + tc + ")"]);
      }
      for (const [val, label] of filters) {
        const fb = el("button", label, "exam-filter-btn");
        fb.type = "button";
        fb.setAttribute("aria-pressed", String(mem.topicFilter === val));
        fb.addEventListener("click", () => {
          mem.topicFilter = val;
          save();
          filterBar.querySelectorAll(".exam-filter-btn").forEach((b) => {
            b.setAttribute("aria-pressed", String(b === fb));
          });
          paintTopics();
        });
        filterBar.append(fb);
      }
      paintTopics();
      secTopics.append(filterBar, topicGrid);
      root.append(secTopics);

      // Другие режимы
      const secModes = el("section");
      secModes.id = "modes";
      secModes.setAttribute("aria-labelledby", "modes-h");
      const mh = el("h2", "Другие режимы");
      mh.id = "modes-h";
      secModes.append(mh);

      const mGrid = el("div", null, "exam-mode-grid");

      // Случайный билет
      const cTicket = el("article", null, "exam-card");
      cTicket.append(el("h3", MODE_TITLES.ticket), el("p", "Сборная выборка вопросов с автоматическим расчётом долей по разделам."));
      const opts = el("div", null, "exam-ticket-opts");
      const quotaNote = el("div", "", "exam-quota-note");
      function updateQuotaNote() {
        if (!labsHasWeights || !mem.weighted) {
          quotaNote.textContent = "Равномерно случайная выборка из всего банка.";
          return;
        }
        const q = computeQuotas(labs, rawPoolCounts, mem.size);
        quotaNote.textContent = "Состав: " + labs.map((l) => l.code + " – " + (q[l.id] || 0)).join(" · ");
      }
      const numLbl = el("label");
      numLbl.append(document.createTextNode("Вопросов: "));
      const numIn = document.createElement("input");
      numIn.type = "number";
      numIn.min = "1";
      numIn.max = String(N);
      numIn.value = String(mem.size);
      numIn.addEventListener("change", () => {
        mem.size = Math.min(N, Math.max(1, Math.trunc(Number(numIn.value)) || defaultSize));
        numIn.value = String(mem.size);
        updateQuotaNote();
        save();
      });
      numLbl.append(numIn);
      opts.append(numLbl);

      if (labsHasWeights) {
        const wLbl = el("label");
        const wChk = document.createElement("input");
        wChk.type = "checkbox";
        wChk.checked = Boolean(mem.weighted);
        wChk.addEventListener("change", () => {
          mem.weighted = wChk.checked;
          updateQuotaNote();
          save();
        });
        wLbl.append(wChk, document.createTextNode(config.weightedLabel || "Учитывать веса разделов"));
        opts.append(wLbl);
      }

      const shLbl = el("label");
      const shChk = document.createElement("input");
      shChk.type = "checkbox";
      shChk.checked = Boolean(mem.shuffleOrder);
      shChk.addEventListener("change", () => {
        mem.shuffleOrder = shChk.checked;
        save();
      });
      shLbl.append(shChk, document.createTextNode("Перемешать порядок разделов (экзамен)"));
      opts.append(shLbl, quotaNote);
      updateQuotaNote();

      const f1 = el("div", null, "exam-card-foot");
      f1.append(opts, btn("Собрать билет", () => start("ticket"), ""));
      cTicket.append(f1);

      // Весь банк
      const cAll = el("article", null, "exam-card");
      cAll.append(el("h3", MODE_TITLES.all), el("p", "Каждый из " + N + " вопросов попадётся ровно один раз за проход."));
      const f2 = el("div", null, "exam-card-foot");
      f2.append(btn("Пройти все " + N, () => start("all"), "secondary"));
      cAll.append(f2);

      // Ошибки и отмеченные
      const cWrong = el("article", null, "exam-card");
      const errList = misses();
      const lastErrList = lastAttemptMisses();
      const flagList = flaggedIds();
      let errText;
      if (seen().length === 0) errText = "Здесь появятся вопросы с ошибками после первых проверок.";
      else if (errList.length === 0) errText = "Отличный результат – неразобранных ошибок сейчас нет.";
      else errText = "Накоплено " + pluralQuestions(errList.length) + " с последней ошибкой.";
      cWrong.append(el("h3", MODE_TITLES.wrong), el("p", errText));

      const f3 = el("div", null, "exam-card-foot");
      const bAllErr = btn("Все ошибки (" + errList.length + ")", () => start("wrong"), "secondary");
      bAllErr.disabled = errList.length === 0;
      f3.append(bAllErr);
      if (lastErrList.length > 0 && lastErrList.length !== errList.length) {
        f3.append(btn("Ошибки прошлой попытки (" + lastErrList.length + ")", () => start("wrongLast"), "secondary"));
      }
      if (flagList.length > 0) {
        f3.append(btn("Отмеченные (" + flagList.length + ")", () => start("flagged"), "secondary"));
      }
      cWrong.append(f3);

      mGrid.append(cTicket, cAll, cWrong);
      secModes.append(mGrid);
      root.append(secModes);

      // История и последний результат
      if (mem.last || mem.history.length) {
        const panel = el("section", null, "exam-panel");
        const hh = el("h2", "История и последний результат");
        hh.style.marginTop = "0";
        hh.style.borderTop = "0";
        hh.style.paddingTop = "0";
        panel.append(hh);

        const actions = el("div", null, "exam-row");
        if (mem.last) {
          actions.append(btn("Открыть последний разбор", () => {
            reviewSource = null;
            screen = "result";
            render();
            resetView(root.querySelector("h1"));
          }, "secondary"));
        }
        actions.append(btn("Сбросить статистику", () => {
          if (confirm("Очистить всю историю ответов и прогресс по этому предмету?")) {
            mem = emptyState();
            save();
            render();
            resetView();
          }
        }, "secondary"));
        panel.append(actions);

        if (mem.history.length) {
          const det = el("details");
          det.style.marginTop = "12px";
          det.append(el("summary", "Завершённые прохождения (" + mem.history.length + ")"));
          const list = el("ul", null, "exam-history-list");
          for (const h of mem.history) {
            const pct = h.n ? Math.round((h.right / h.n) * 100) : 0;
            const li = el("li", null, "exam-history-item");
            li.append(elRich("span", new Date(h.date).toLocaleDateString("ru-RU") + " · " + modeTitle(h.mode) + " · " + h.right + " из " + h.n + " (" + pct + " %)"));
            if (h.snapshot && Array.isArray(h.snapshot.order) && h.snapshot.order.length) {
              li.append(btn("Разбор", () => {
                reviewSource = sanitizeActive(h.snapshot);
                screen = "result";
                render();
                resetView(root.querySelector("h1"));
              }, "secondary"));
            }
            list.append(li);
          }
          det.append(list);
          panel.append(det);
        }
        root.append(panel);
      }
    }

    function renderFeedback(q, a, headingTab) {
      const isRight = a.outcome === "right";
      const isSkipped = !a.checked;
      const box = el("div", null, "exam-callout" + (isRight ? "" : " warn"));
      const h3 = el("h3", isSkipped ? "Не проверено" : isRight ? "Верно" : "Неверно");
      if (headingTab) h3.tabIndex = -1;
      box.append(h3);

      const addLine = (lbl, txt) => {
        const p = el("p", null, "exam-result-line");
        p.append(el("strong", lbl + " "));
        appendRichText(p, txt);
        box.append(p);
      };

      const mx = isMultiple(q);
      if (mx && !isSkipped) {
        const okPicked = a.pick.filter((i) => q.correct.includes(i));
        const missed = q.correct.filter((i) => !a.pick.includes(i));
        const extra = a.pick.filter((i) => !q.correct.includes(i));
        if (okPicked.length) addLine("Верно выбрано:", okPicked.map((i) => q.options[i]).join(" • "));
        if (missed.length) addLine("Пропущено:", missed.map((i) => q.options[i]).join(" • "));
        if (extra.length) addLine("Лишнее:", extra.map((i) => q.options[i]).join(" • "));
      } else {
        if (!isRight && a.pick.length) {
          addLine("Ваш ответ:", a.pick.map((i) => q.options[i]).join(" • "));
        }
        addLine("Правильный ответ:", q.correct.map((i) => q.options[i]).join(" • "));
      }

      if (q.explanation) addLine("Почему:", q.explanation);
      if (q.note) addLine("Примечание:", q.note);

      const ref = el("p", null, "exam-ref");
      const meta = [q.source, q.topic].filter(Boolean).join(" · ");
      if (meta) appendRichText(ref, meta + (q.refAnchor && q.refTitle ? " · " : ""));
      if (q.refAnchor && q.refTitle) {
        const link = el("a", q.refTitle);
        link.href = q.refAnchor;
        ref.append(link);
      }
      box.append(ref);
      return { box, heading: h3 };
    }

    function jumpToQuestion(idx) {
      const s = mem.active;
      if (!s) return;
      s.at = Math.min(s.order.length - 1, Math.max(0, idx));
      confirmEarlyFinish = false;
      save();
      render();
      resetView(root.querySelector(".exam-question-text"));
    }

    function skipCurrent() {
      const s = mem.active;
      if (!s) return;
      for (let step = 1; step <= s.order.length; step++) {
        const nextIdx = (s.at + step) % s.order.length;
        if (!s.order[nextIdx].checked) {
          jumpToQuestion(nextIdx);
          return;
        }
      }
      jumpToQuestion((s.at + 1) % s.order.length);
    }

    function tryFinish() {
      const s = mem.active;
      if (!s) return;
      const unchecked = s.order.filter((x) => !x.checked).length;
      if (unchecked > 0 && !confirmEarlyFinish) {
        confirmEarlyFinish = true;
        render();
        return;
      }
      finish();
    }

    function renderQuiz() {
      const s = mem.active;
      if (!s) {
        screen = "home";
        renderHome();
        return;
      }
      const a = s.order[s.at];
      const q = Q.get(a.id);
      const lab = labById[q.lab] || { code: "Вопрос", tone: "tone-1" };
      const tone = lab.tone || "tone-1";
      const mx = isMultiple(q);
      const isTopicMode = Boolean(topicById[s.mode]);
      const showCount = isTopicMode || mem.showMultiCount;

      if (!mem.lastOrders[a.id] || mem.lastOrders[a.id].join(",") !== a.opts.join(",")) {
        mem.lastOrders[a.id] = a.opts.slice();
        save();
      }

      const top = el("div", null, "exam-quiz-top");
      const lblWrap = el("div", null, "exam-quiz-label");
      lblWrap.append(el("span", lab.code, "exam-badge " + tone));
      appendRichText(lblWrap, modeTitle(s.mode));
      top.append(lblWrap, btn("К билетам", goHome, "secondary"));
      root.append(top);

      const doneCount = s.order.filter((x) => x.checked).length;
      const flagCount = s.order.filter((x) => x.flagged).length;
      root.append(el("div", "Вопрос " + (s.at + 1) + " из " + s.order.length + " · проверено " + doneCount + (flagCount ? " · отмечено " + flagCount : ""), "exam-quiz-counter"));
      const prog = el("progress", null, "exam-progress " + tone);
      prog.max = s.order.length;
      prog.value = doneCount;
      prog.setAttribute("aria-label", "Проверено вопросов: " + doneCount + " из " + s.order.length);
      root.append(prog);

      // Сворачиваемая карта вопросов
      const qmap = el("details", null, "exam-qmap");
      const qmapSum = el("summary");
      qmapSum.append(el("span", "Карта вопросов (" + doneCount + "/" + s.order.length + ")"), el("span", "▾", "exam-muted"));
      const qmapGrid = el("div", null, "exam-qmap-grid");
      s.order.forEach((item, idx) => {
        const cls = ["exam-qmap-btn"];
        let status = "не отвечен";
        if (item.checked) {
          cls.push(item.outcome === "right" ? "is-right" : "is-wrong");
          status = item.outcome === "right" ? "верно" : "ошибка";
        } else if (item.pick.length) {
          cls.push("is-picked");
          status = "выбран ответ";
        }
        if (item.flagged) {
          cls.push("is-flagged");
          status += ", отмечен";
        }
        if (idx === s.at) cls.push("is-current");
        const nb = el("button", String(idx + 1), cls.join(" "));
        nb.type = "button";
        nb.setAttribute("aria-label", "Вопрос " + (idx + 1) + ": " + status);
        if (idx === s.at) nb.setAttribute("aria-current", "step");
        nb.addEventListener("click", () => jumpToQuestion(idx));
        qmapGrid.append(nb);
      });
      qmap.append(qmapSum, qmapGrid);
      root.append(qmap);

      if (confirmEarlyFinish) {
        const left = s.order.filter((x) => !x.checked).length;
        const warn = el("div", null, "exam-callout warn");
        warn.append(
          el("h3", "Остались непроверенные вопросы: " + left),
          el("p", "Вернуться к первому непроверенному или завершить попытку с текущими результатами?")
        );
        const row = el("div", null, "exam-row");
        row.append(
          btn("К непроверенному", () => {
            const firstIdx = s.order.findIndex((x) => !x.checked);
            confirmEarlyFinish = false;
            if (firstIdx >= 0) jumpToQuestion(firstIdx);
            else render();
          }),
          btn("Завершить как есть", finish, "secondary"),
          btn("Отмена", () => { confirmEarlyFinish = false; render(); }, "secondary")
        );
        warn.append(row);
        root.append(warn);
      }

      const panel = el("article", null, "exam-panel");
      const qTitle = elRich("h1", q.text, "exam-question-text");
      qTitle.tabIndex = -1;
      panel.append(qTitle);

      if (q.figure) {
        const fig = renderFigure(q.figure, q.figureCaption, a.checked);
        if (fig) panel.append(fig);
      }

      const field = el("fieldset", null, "exam-fieldset");
      const legendEl = el("legend", "");
      function updateLegend() {
        if (!mx) {
          legendEl.textContent = "Выберите один вариант.";
        } else if (showCount) {
          legendEl.textContent = "Выберите " + q.correct.length + " верных варианта (выбрано " + a.pick.length + " из " + q.correct.length + ").";
        } else {
          legendEl.textContent = "Можно выбрать несколько вариантов (выбрано " + a.pick.length + ").";
        }
      }
      updateLegend();
      field.append(legendEl);

      let confirmBtn = null;
      for (const i of a.opts) {
        const ok = q.correct.includes(i);
        const picked = a.pick.includes(i);
        let cls = "exam-option";
        if (a.checked) {
          cls += " is-locked";
          if (ok) cls += " yes";
          else if (picked) cls += " no";
        }
        const lbl = el("label", null, cls);
        const input = document.createElement("input");
        input.type = mx ? "checkbox" : "radio";
        input.name = "exam-opt";
        input.value = String(i);
        input.checked = picked;
        input.disabled = a.checked;
        input.addEventListener("change", () => {
          if (mx) {
            a.pick = input.checked ? [...new Set([...a.pick, i])] : a.pick.filter((k) => k !== i);
          } else {
            a.pick = [i];
          }
          updateLegend();
          if (confirmBtn) confirmBtn.disabled = a.pick.length === 0;
          save();
        });

        const content = el("span", null, "exam-opt-content");
        content.append(elRich("span", q.options[i]));
        if (a.checked && (ok || picked)) {
          const msg = ok ? (picked ? "✓ Ваш ответ – верно" : "✓ Правильный вариант (пропущен)") : "× Ваш ответ – неверно";
          content.append(el("span", msg, "exam-answer-flag"));
        }
        lbl.append(input, content);
        field.append(lbl);
      }
      panel.append(field);

      if (a.checked) {
        const fb = renderFeedback(q, a, true);
        panel.append(fb.box);
      }

      const nav = el("div", null, "exam-nav-row");
      const prevBtn = btn("← Назад", () => jumpToQuestion(s.at - 1), "secondary");
      prevBtn.disabled = s.at === 0;
      nav.append(prevBtn);

      if (!a.checked) {
        nav.append(btn("Пропустить", skipCurrent, "secondary"));
      }

      const flagBtn = btn(
        a.flagged ? "⚑ Снять отметку" : "⚐ Отметить",
        () => {
          a.flagged = !a.flagged;
          const st = mem.stats[a.id] || { tries: 0, right: 0, last: null, flagged: false };
          st.flagged = a.flagged;
          mem.stats[a.id] = st;
          save();
          render();
        },
        a.flagged ? "is-flagged" : "secondary"
      );
      nav.append(flagBtn, el("span", "", "exam-nav-spacer"));

      if (a.checked) {
        if (s.at < s.order.length - 1) {
          nav.append(btn("Далее →", () => jumpToQuestion(s.at + 1), ""));
        } else {
          nav.append(btn("Посмотреть результат", tryFinish, ""));
        }
      } else {
        confirmBtn = btn(
          "Проверить ответ",
          () => {
            if (a.checked || !a.pick.length) return;
            a.checked = true;
            a.outcome = sameSet(a.pick, q.correct) ? "right" : "wrong";
            const st = mem.stats[a.id] || { tries: 0, right: 0, last: null, flagged: false };
            st.tries++;
            if (a.outcome === "right") st.right++;
            st.last = a.outcome;
            st.flagged = Boolean(a.flagged);
            mem.stats[a.id] = st;
            save();
            render();
            announce(a.outcome === "right" ? "Верно." : "Неверно. Смотри разбор ниже.");
            root.querySelector(".exam-callout h3")?.focus({ preventScroll: true });
          },
          ""
        );
        confirmBtn.disabled = a.pick.length === 0;
        nav.append(confirmBtn);
      }

      if (doneCount > 0 && s.at < s.order.length - 1) {
        nav.append(btn("Завершить", tryFinish, "secondary"));
      }
      panel.append(nav);
      panel.append(el("p", "Клавиши: стрелки для выбора radio, Space для checkbox, Alt+← / Alt+→ для перехода между вопросами.", "exam-kbd-hint"));
      root.append(panel);
    }

    function renderResult() {
      const s = reviewSource || mem.last;
      if (!s) {
        screen = "home";
        renderHome();
        return;
      }
      const total = s.order.length;
      const right = s.order.filter((a) => a.outcome === "right").length;
      const wrongItems = s.order.filter((a) => a.outcome === "wrong");
      const skippedItems = s.order.filter((a) => !a.checked);
      const pct = total ? Math.round((right / total) * 100) : 0;

      const snav = renderSubjectNav();
      if (snav) root.append(snav);

      const hero = el("header", null, "exam-hero");
      const h1 = el("h1", pct >= 80 ? "Отличный результат" : pct >= 60 ? "Хороший задел – добей ошибки" : "Стоит повторить теорию");
      h1.tabIndex = -1;
      hero.append(elRich("span", modeTitle(s.mode) + (reviewSource ? " · Архивный разбор" : " · Итоги"), "exam-badge"), h1);
      root.append(hero);

      const stats = el("div", null, "exam-stats");
      const summary = [
        [right + " / " + total, "верных ответов"],
        [pct + " %", "результат"],
        [String(wrongItems.length), "ошибок"],
      ];
      if (skippedItems.length) summary.push([String(skippedItems.length), "пропущено"]);
      for (const [v, lbl] of summary) {
        const b = el("div", null, "exam-stat");
        b.append(el("strong", v), el("span", lbl));
        stats.append(b);
      }
      root.append(stats);

      const presentLabs = labs.filter((l) => s.order.some((a) => Q.get(a.id)?.lab === l.id));
      if (presentLabs.length > 1) {
        const bars = el("div", null, "exam-lab-bars");
        for (const lab of presentLabs) {
          const sub = s.order.filter((a) => Q.get(a.id)?.lab === lab.id);
          const subOk = sub.filter((a) => a.outcome === "right").length;
          const card = el("div", null, "exam-lab-bar-card");
          const head = el("div", null, "exam-lab-bar-head");
          head.append(el("b", lab.code), el("span", subOk + " / " + sub.length));
          const p = el("progress", null, "exam-progress " + (lab.tone || "tone-1"));
          p.max = sub.length;
          p.value = subOk;
          card.append(head, p);
          bars.append(card);
        }
        root.append(bars);
      }

      const actions = el("div", null, "exam-row");
      actions.append(
        btn("К билетам", goHome, ""),
        btn("Пройти заново", () => start(s.mode, true), "secondary")
      );
      if (misses().length) {
        actions.append(btn("Повторить ошибки (" + misses().length + ")", () => start("wrong"), "secondary"));
      }
      root.append(actions);

      const panel = el("section", null, "exam-panel exam-review-list");
      const rh = el("h2", "Разбор ответов");
      rh.style.marginTop = "0";
      rh.style.borderTop = "0";
      rh.style.paddingTop = "0";
      panel.append(rh);

      const ordered = [...wrongItems, ...skippedItems, ...s.order.filter((a) => a.outcome === "right")];
      for (const a of ordered) {
        const q = Q.get(a.id);
        if (!q) continue;
        const lab = labById[q.lab] || { code: "" };
        const stateCls = !a.checked ? "is-skipped" : a.outcome === "right" ? "is-right" : "is-wrong";
        const mark = !a.checked ? "○" : a.outcome === "right" ? "✓" : "×";
        const det = el("details", null, "exam-review-item " + stateCls);
        if (a.outcome === "wrong" && wrongItems.length <= 5) det.open = true;
        const sum = el("summary");
        sum.append(el("span", mark + " " + lab.code), elRich("span", q.text));
        const body = el("div", null, "exam-review-body");
        if (q.figure) {
          const fig = renderFigure(q.figure, q.figureCaption, true);
          if (fig) body.append(fig);
        }
        body.append(renderFeedback(q, a, false).box);
        det.append(sum, body);
        panel.append(det);
      }
      root.append(panel);
    }

    function render() {
      root.replaceChildren();
      if (screen === "quiz") renderQuiz();
      else if (screen === "result") renderResult();
      else renderHome();
    }

    function handleHash() {
      const h = safeDecodeHash();
      const targetId = h.slice(1);
      const guideTemplate = config.guideTemplateId && document.getElementById(config.guideTemplateId);
      if (h.startsWith("#ticket=")) {
        const tid = h.slice("#ticket=".length);
        if (ticketById[tid]) {
          start(tid);
          return true;
        }
      } else if (h.startsWith("#topic=")) {
        const pid = h.slice("#topic=".length);
        if (topicById[pid]) {
          start(pid);
          return true;
        }
      } else if (["#guide", "#tickets", "#topics", "#modes", "#home"].includes(h) ||
                 guideTemplate?.content?.getElementById(targetId)) {
        if (screen !== "home") {
          screen = "home";
          render();
        }
        const target = document.getElementById(targetId);
        if (target) {
          for (let details = target.closest("details"); details; details = details.parentElement.closest("details")) {
            details.open = true;
          }
          requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
        }
        return true;
      }
      return false;
    }

    document.addEventListener("keydown", (e) => {
      if (screen !== "quiz" || !mem.active) return;
      if (zoomDialog && zoomDialog.hasAttribute("open")) return;
      if (document.body.classList.contains("menu-open")) return;
      const tag = e.target?.tagName;
      if (tag === "TEXTAREA" || (tag === "INPUT" && e.target.type === "text")) return;
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        if (e.key === "ArrowLeft" && mem.active.at > 0) {
          e.preventDefault();
          jumpToQuestion(mem.active.at - 1);
        } else if (e.key === "ArrowRight" && mem.active.at < mem.active.order.length - 1) {
          e.preventDefault();
          jumpToQuestion(mem.active.at + 1);
        }
      }
    });

    window.addEventListener("hashchange", handleHash);
    document.getElementById("exam-home-link")?.addEventListener("click", (e) => {
      e.preventDefault();
      goHome();
    });

    render();
    handleHash();
  }

  window.mountExam = mountExam;
  window.EXAM_UI = { appendRichText, elRich, pluralQuestions };
})();
