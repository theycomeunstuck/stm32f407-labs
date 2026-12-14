/* Движок интерактивного тренажёра билетов ЛР2–ЛР4 («Объекты»).
 * Опирается на UX референсного тренажёра (режимы, тасовка без повтора порядка,
 * сохранение прогресса, работа над ошибками, разбор с иллюстрациями) и добавляет:
 * приоритетное взвешивание ЛР2 → ЛР3 → ЛР4, фильтр тем, URL-диплинки и зум SVG.
 */
(() => {
  "use strict";

  const root = document.getElementById("exam-root");
  const data = window.OBJEKTY_EXAM_DATA;
  const figures = window.OBJEKTY_FIGURES || {};
  const zoomDialog = document.getElementById("exam-zoom-dialog");
  const zoomTitle = document.getElementById("exam-zoom-title");
  const zoomBody = document.getElementById("exam-zoom-body");
  const zoomClose = document.getElementById("exam-zoom-close");

  const KEY = "tau.objekty.exam.v1";
  const MODE_TITLES = {
    ticket: "Случайный билет",
    all: "Весь банк ЛР2–ЛР4",
    wrong: "Работа над ошибками",
  };

  function el(tag, txt, cls) {
    const node = document.createElement(tag);
    if (txt !== null && txt !== undefined) node.textContent = String(txt);
    if (cls) node.className = cls;
    return node;
  }

  function btn(label, onClick, secondary) {
    const b = el("button", label, "exam-btn" + (secondary ? " secondary" : ""));
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  if (!root || !data || !Array.isArray(data.questions) || !data.questions.length) {
    if (root) {
      root.replaceChildren(
        el("h1", "Банк вопросов не загружен"),
        el("p", "Проверь, что файл assets/objekty-bank.js подключён рядом со страницей.", "exam-muted")
      );
    }
    return;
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

  // FNV-1a подпись банка для безопасного сброса при правке вопросов
  const sig = questions.reduce((hash, q) => {
    const chunk = JSON.stringify([q.id, q.text, q.options, q.correct]);
    for (let i = 0; i < chunk.length; i++) {
      hash = Math.imul(hash ^ chunk.charCodeAt(i), 16777619) >>> 0;
    }
    return hash;
  }, 2166136261);

  const emptyState = () => ({
    signature: sig,
    stats: {},
    lastOrders: {},
    active: null,
    last: null,
    history: [],
    size: 20,
    weighted: true,
    topicFilter: "all",
  });

  let mem = emptyState();
  let storageOK = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const prev = JSON.parse(raw);
      if (prev && prev.signature === sig && prev.stats && Array.isArray(prev.history)) {
        mem = Object.assign(emptyState(), prev);
        mem.size = Math.min(N, Math.max(1, Math.trunc(Number(mem.size)) || 20));
        if (!["all", "lb2", "lb3", "lb4"].includes(mem.topicFilter)) mem.topicFilter = "all";
        if (!mem.lastOrders || typeof mem.lastOrders !== "object") mem.lastOrders = {};
      }
    }
  } catch {
    storageOK = false;
  }

  let screen = "home";
  let abandon = null;

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(mem));
      storageOK = true;
    } catch {
      storageOK = false;
    }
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
    const pools = {
      lb2: shuffle(ids.filter((id) => Q.get(id).lab === "lb2")),
      lb3: shuffle(ids.filter((id) => Q.get(id).lab === "lb3")),
      lb4: shuffle(ids.filter((id) => Q.get(id).lab === "lb4")),
    };
    const targets = {
      lb2: Math.round(count * 0.5),
      lb3: Math.round(count * 0.33),
      lb4: 0,
    };
    targets.lb4 = Math.max(0, count - targets.lb2 - targets.lb3);

    const chosen = [];
    for (const k of ["lb2", "lb3", "lb4"]) {
      const take = Math.min(targets[k], pools[k].length);
      chosen.push(...pools[k].splice(0, take));
    }
    // Если в какой-то лабе вопросов не хватило – добираем по приоритету ЛР2 → ЛР3 → ЛР4
    for (const k of ["lb2", "lb3", "lb4"]) {
      if (chosen.length >= count) break;
      const need = count - chosen.length;
      chosen.push(...pools[k].splice(0, need));
    }
    return chosen.slice(0, count);
  }

  const misses = () => ids.filter((id) => mem.stats[id]?.last === "wrong");
  const seen = () => ids.filter((id) => (mem.stats[id]?.tries || 0) > 0);
  const mastered = () => ids.filter((id) => mem.stats[id]?.last === "right");

  function modeTitle(mode) {
    if (MODE_TITLES[mode]) return MODE_TITLES[mode];
    if (ticketById[mode]) return ticketById[mode].title;
    if (topicById[mode]) return topicById[mode].title;
    return "Тренировка";
  }

  function resetView() {
    window.scrollTo(0, 0);
    root.focus({ preventScroll: true });
  }

  function pluralQuestions(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return n + " вопрос";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return n + " вопроса";
    return n + " вопросов";
  }

  function openZoom(figKey, caption) {
    if (!zoomDialog || !figures[figKey]) return;
    zoomTitle.textContent = caption || "Схема к вопросу";
    zoomBody.replaceChildren(figures[figKey]());
    if (typeof zoomDialog.showModal === "function") zoomDialog.showModal();
    else zoomDialog.setAttribute("open", "");
  }

  if (zoomDialog && zoomClose) {
    zoomClose.addEventListener("click", () => zoomDialog.close());
    zoomDialog.addEventListener("click", (e) => {
      if (e.target === zoomDialog) zoomDialog.close();
    });
  }

  function renderFigure(key, caption) {
    const fn = figures[key];
    if (!fn) return null;
    const fig = el("figure", null, "exam-figure");
    const zoomBtn = el("button", null, "exam-zoom-btn");
    zoomBtn.type = "button";
    zoomBtn.setAttribute("aria-label", "Увеличить схему: " + (caption || key));
    zoomBtn.append(fn());
    zoomBtn.addEventListener("click", () => openZoom(key, caption));

    const cap = el("figcaption");
    cap.append(el("span", caption || "Схема к вопросу"), el("span", "Нажми, чтобы увеличить"));
    fig.append(zoomBtn, cap);
    return fig;
  }

  // Монтируем SVG-обзор внутрь вводного гайда
  function hydrateGuideSvg(container) {
    container.querySelectorAll("[data-exam-fig]").forEach((slot) => {
      const key = slot.dataset.examFig;
      const cap = slot.dataset.examCap || "Схема";
      const rendered = renderFigure(key, cap);
      if (rendered) slot.replaceChildren(rendered);
    });
  }

  function start(mode, replace = false) {
    let pool = null;
    let keepOrder = false;

    if (ticketById[mode]) {
      pool = ticketById[mode].questionIds.filter((id) => Q.has(id));
      keepOrder = true;
    } else if (topicById[mode]) {
      pool = topicById[mode].questionIds.filter((id) => Q.has(id));
    } else if (mode === "wrong") {
      pool = misses();
    } else if (mode === "ticket") {
      pool = mem.weighted ? buildWeightedPool(mem.size) : shuffle(ids).slice(0, mem.size);
      keepOrder = mem.weighted; // сначала ЛР2, затем ЛР3, затем ЛР4
    } else if (mode === "all") {
      pool = ids.slice();
    }

    if (!pool || !pool.length) return;
    if (mem.active && !replace) {
      abandon = mode;
      screen = "home";
      render();
      resetView();
      return;
    }

    abandon = null;
    const orderIds = keepOrder ? pool : shuffle(pool);
    mem.active = {
      mode,
      at: 0,
      order: orderIds.map((id) => ({ id, opts: nextOptions(id), pick: [], checked: false, outcome: null })),
      started: Date.now(),
    };
    save();
    screen = "quiz";
    render();
    resetView();
  }

  function finish() {
    mem.last = Object.assign({}, mem.active, { ended: Date.now() });
    const s = mem.last;
    const right = s.order.filter((a) => a.outcome === "right").length;
    mem.history.unshift({
      mode: s.mode,
      date: s.ended,
      n: s.order.length,
      right,
    });
    mem.history = mem.history.slice(0, 20);
    mem.active = null;
    save();
    screen = "result";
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
      const lIds = ids.filter((id) => Q.get(id).lab === lab.id);
      const right = lIds.filter((id) => mem.stats[id]?.last === "right").length;
      const card = el("div", null, "exam-lab-bar-card");
      const head = el("div", null, "exam-lab-bar-head");
      head.append(el("b", lab.code + " · " + lab.priorityLabel), el("span", right + " / " + lIds.length));
      const bar = el("progress", null, "exam-progress is-" + lab.id);
      bar.max = lIds.length;
      bar.value = right;
      bar.setAttribute("aria-label", lab.code + ": верно в последний раз " + right + " из " + lIds.length);
      card.append(head, bar);
      wrap.append(card);
    }
    return wrap;
  }

  function goHome() {
    abandon = null;
    screen = "home";
    if (location.hash.startsWith("#ticket=") || location.hash.startsWith("#topic=")) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    render();
    resetView();
  }

  function renderHome() {
    // 1. Вводная шапка
    const hero = el("header", null, "exam-hero");
    hero.id = "home";
    hero.append(
      el("h1", "Билеты-тесты по Объектам (ЛР2–ЛР4)"),
      el("p", "Тренажёр для подготовки к защите лабораторных работ в CLASSiC-3.01. Вопросы составлены по методичкам: формулы, SVG-графики, реальные механизмы и типовые ловушки. Прогресс сохраняется локально в браузере.")
    );
    const strip = el("div", null, "exam-prio-strip");
    strip.append(
      el("span", "№1 · ЛР2: 36 вопросов (типовые звенья)", "exam-prio-pill p-lb2"),
      el("span", "№2 · ЛР3: 24 вопроса (устойчивость)", "exam-prio-pill p-lb3"),
      el("span", "№3 · ЛР4: 15 вопросов (МО и СО)", "exam-prio-pill p-lb4")
    );
    hero.append(strip);
    root.append(hero);

    // 2. Сводка и полосы по ЛР2/ЛР3/ЛР4
    root.append(renderStats(), renderLabBars());

    if (!storageOK) {
      root.append(
        el("p", "Браузер запретил localStorage – статистика сохранится только до закрытия вкладки.", "exam-callout warn")
      );
    }

    if (mem.active) {
      const s = mem.active;
      const bar = el("div", null, "exam-callout info exam-resume");
      const info = el("div");
      info.append(
        el("strong", "Незавершённая тренировка: " + modeTitle(s.mode)),
        el("div", "Вопрос " + (s.at + 1) + " из " + s.order.length, "exam-small exam-muted")
      );
      bar.append(info, btn("Продолжить", () => { abandon = null; screen = "quiz"; render(); resetView(); }));
      root.append(bar);
    }

    if (abandon) {
      const warn = el("div", null, "exam-callout warn");
      warn.append(
        el("h3", "Заменить незавершённую тренировку?"),
        el("p", "Уже проверенные ответы останутся в статистике, а очередь заменится на «" + modeTitle(abandon) + "».")
      );
      const act = el("div", null, "exam-row");
      act.append(
        btn("Начать заново", () => start(abandon, true)),
        btn("Оставить текущую", () => { abandon = null; render(); }, true)
      );
      warn.append(act);
      root.append(warn);
    }

    // 3. Вводный гайд из template
    const tpl = document.getElementById("objekty-guide-template");
    if (tpl) {
      const frag = tpl.content.cloneNode(true);
      hydrateGuideSvg(frag);
      const guide = frag.querySelector("#guide");
      if (guide && location.hash === "#guide") {
        guide.open = true;
      }
      root.append(frag);
    }

    // 4. Готовые билеты (приоритет ЛР2 → ЛР3 → ЛР4)
    const secTickets = el("section");
    secTickets.id = "tickets";
    secTickets.setAttribute("aria-labelledby", "tickets-h");
    const th = el("h2", "Готовые билеты");
    th.id = "tickets-h";
    secTickets.append(
      th,
      el("p", "Порядок совпадает с приоритетом подготовки: сначала оба билета по ЛР2, затем ЛР3, ЛР4 и итоговый микс.", "exam-muted")
    );
    const tGrid = el("div", null, "exam-ticket-grid");
    for (const tk of tickets) {
      const card = el("article", null, "exam-card exam-ticket-card " + tk.prioClass);
      const qs = tk.questionIds.filter((id) => Q.has(id));
      const right = qs.filter((id) => mem.stats[id]?.last === "right").length;
      const seenCnt = qs.filter((id) => (mem.stats[id]?.tries || 0) > 0).length;

      card.append(
        el("span", tk.badge, "exam-badge"),
        el("h3", tk.title),
        el("p", tk.desc)
      );
      const foot = el("div", null, "exam-card-foot");
      foot.append(el("div", pluralQuestions(qs.length) + " · Отвечено: " + seenCnt + "/" + qs.length + " · Верно: " + right + "/" + qs.length, "exam-card-meta"));
      const bar = el("progress", null, "exam-progress is-" + tk.lab);
      bar.max = qs.length;
      bar.value = right;
      bar.setAttribute("aria-label", tk.title + ": верно " + right + " из " + qs.length);
      foot.append(bar, btn("Открыть билет", () => start(tk.id), tk.lab !== "lb2"));
      card.append(foot);
      tGrid.append(card);
    }
    secTickets.append(tGrid);
    root.append(secTickets);

    // 5. Подготовка по темам с фильтром
    const secTopics = el("section");
    secTopics.id = "topics";
    secTopics.setAttribute("aria-labelledby", "topics-h");
    const ph = el("h2", "Подготовка по темам");
    ph.id = "topics-h";
    secTopics.append(
      ph,
      el("p", "Короткая памятка и подсказка перед блоком вопросов. Прогресс общий для всех режимов.", "exam-muted")
    );

    const filterBar = el("div", null, "exam-filter-bar");
    filterBar.setAttribute("role", "group");
    filterBar.setAttribute("aria-label", "Фильтр тем по лабораторной работе");
    const topicGrid = el("div", null, "exam-topic-grid");

    function paintTopics() {
      topicGrid.replaceChildren();
      const visible = mem.topicFilter === "all" ? topics : topics.filter((t) => t.lab === mem.topicFilter);
      for (const tp of visible) {
        const qs = tp.questionIds.filter((id) => Q.has(id));
        const right = qs.filter((id) => mem.stats[id]?.last === "right").length;
        const seenCnt = qs.filter((id) => (mem.stats[id]?.tries || 0) > 0).length;
        const card = el("article", null, "exam-card");
        card.append(
          el("span", labById[tp.lab].code + " · " + pluralQuestions(qs.length), "exam-badge b-" + tp.lab),
          el("h3", tp.title),
          el("p", tp.primer)
        );
        const cue = el("p", null, "exam-cue");
        cue.append(el("strong", "Подсказка: "), document.createTextNode(tp.cue));
        card.append(cue);

        const foot = el("div", null, "exam-card-foot");
        foot.append(el("div", "Отвечено: " + seenCnt + "/" + qs.length + " · Верно: " + right + "/" + qs.length, "exam-card-meta"));
        const bar = el("progress", null, "exam-progress is-" + tp.lab);
        bar.max = qs.length;
        bar.value = right;
        foot.append(bar, btn("Пройти блок", () => start(tp.id), true));
        card.append(foot);
        topicGrid.append(card);
      }
    }

    for (const [val, label] of [["all", "Все (9)"], ["lb2", "ЛР2 (4)"], ["lb3", "ЛР3 (3)"], ["lb4", "ЛР4 (2)"]]) {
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

    // 6. Другие режимы
    const secModes = el("section");
    secModes.id = "modes";
    secModes.setAttribute("aria-labelledby", "modes-h");
    const mh = el("h2", "Другие режимы");
    mh.id = "modes-h";
    secModes.append(mh);

    const mGrid = el("div", null, "exam-mode-grid");

    // Случайный билет
    const cTicket = el("article", null, "exam-card");
    cTicket.append(el("h3", MODE_TITLES.ticket), el("p", "Сборная выборка вопросов для быстрой самопроверки."));
    const opts = el("div", null, "exam-ticket-opts");
    const numLbl = el("label");
    numLbl.append(document.createTextNode("Вопросов: "));
    const numIn = document.createElement("input");
    numIn.type = "number";
    numIn.min = "1";
    numIn.max = String(N);
    numIn.value = String(mem.size);
    numIn.addEventListener("change", () => {
      mem.size = Math.min(N, Math.max(1, Math.trunc(Number(numIn.value)) || 20));
      numIn.value = String(mem.size);
      save();
    });
    numLbl.append(numIn);

    const wLbl = el("label");
    const wChk = document.createElement("input");
    wChk.type = "checkbox";
    wChk.checked = Boolean(mem.weighted);
    wChk.addEventListener("change", () => {
      mem.weighted = wChk.checked;
      save();
    });
    wLbl.append(wChk, document.createTextNode("Учитывать приоритет (50 % ЛР2 · 33 % ЛР3 · 17 % ЛР4)"));
    opts.append(numLbl, wLbl);
    const f1 = el("div", null, "exam-card-foot");
    f1.append(opts, btn("Собрать билет", () => start("ticket"), false));
    cTicket.append(f1);

    // Весь банк
    const cAll = el("article", null, "exam-card");
    cAll.append(el("h3", MODE_TITLES.all), el("p", "Каждый из " + N + " вопросов попадётся ровно один раз за проход."));
    const f2 = el("div", null, "exam-card-foot");
    f2.append(btn("Пройти все " + N, () => start("all"), true));
    cAll.append(f2);

    // Ошибки
    const cWrong = el("article", null, "exam-card");
    const errCount = misses().length;
    cWrong.append(
      el("h3", MODE_TITLES.wrong),
      el("p", errCount ? "Осталось разобрать " + pluralQuestions(errCount) + " с последней ошибкой." : "Ошибок пока нет – отличный результат.")
    );
    const f3 = el("div", null, "exam-card-foot");
    const wrongBtn = btn("Повторить ошибки", () => start("wrong"), true);
    wrongBtn.disabled = errCount === 0;
    f3.append(wrongBtn);
    cWrong.append(f3);

    mGrid.append(cTicket, cAll, cWrong);
    secModes.append(mGrid);
    root.append(secModes);

    // 7. Последний результат и история
    if (mem.last || mem.history.length) {
      const panel = el("section", null, "exam-panel");
      panel.append(el("h2", "История и последний результат"));
      panel.lastElementChild.style.marginTop = "0";
      panel.lastElementChild.style.borderTop = "0";
      panel.lastElementChild.style.paddingTop = "0";

      const actions = el("div", null, "exam-row");
      if (mem.last) {
        actions.append(btn("Открыть последний разбор", () => { screen = "result"; render(); resetView(); }, true));
      }
      const resetBtn = btn("Сбросить статистику", () => {
        if (confirm("Очистить всю историю ответов и прогресс по билетам ЛР2–ЛР4?")) {
          mem = emptyState();
          save();
          render();
          resetView();
        }
      }, true);
      actions.append(resetBtn);
      panel.append(actions);

      if (mem.history.length) {
        const det = el("details");
        det.style.marginTop = "12px";
        det.append(el("summary", "Завершённые прохождения (" + mem.history.length + ")"));
        const ol = el("ol", null, "exam-history-list");
        for (const h of mem.history) {
          const pct = h.n ? Math.round((h.right / h.n) * 100) : 0;
          ol.append(el("li", new Date(h.date).toLocaleDateString("ru-RU") + " · " + modeTitle(h.mode) + " · " + h.right + " из " + h.n + " (" + pct + " %)"));
        }
        det.append(ol);
        panel.append(det);
      }
      root.append(panel);
    }
  }

  function renderFeedback(q, a) {
    const isRight = a.outcome === "right";
    const box = el("div", null, "exam-callout" + (isRight ? "" : " warn"));
    box.setAttribute("role", "status");
    box.append(el("h3", isRight ? "Верно" : "Неверно"));

    const addLine = (lbl, txt) => {
      const p = el("p", null, "exam-result-line");
      p.append(el("strong", lbl + " "), document.createTextNode(txt));
      box.append(p);
    };

    if (!isRight && a.pick.length) {
      addLine("Ваш ответ:", a.pick.map((i) => q.options[i]).join(" • "));
    }
    addLine("Правильный ответ:", q.correct.map((i) => q.options[i]).join(" • "));
    if (q.explanation) addLine("Почему:", q.explanation);
    if (q.note) addLine("Ловушка / примечание:", q.note);

    const ref = el("p", null, "exam-ref");
    const meta = [q.source, q.topic].filter(Boolean).join(" · ");
    if (meta) ref.append(document.createTextNode(meta + " · "));
    if (q.refAnchor && q.refTitle) {
      const link = el("a", q.refTitle);
      link.href = q.refAnchor;
      ref.append(link);
    }
    box.append(ref);
    return box;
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
    const lab = labById[q.lab];
    const mx = q.correct.length > 1;

    if (!mem.lastOrders[a.id] || mem.lastOrders[a.id].join(",") !== a.opts.join(",")) {
      mem.lastOrders[a.id] = a.opts.slice();
      save();
    }

    const top = el("div", null, "exam-quiz-top");
    const lblWrap = el("div", null, "exam-quiz-label");
    lblWrap.append(el("span", lab.code, "exam-badge b-" + q.lab), document.createTextNode(modeTitle(s.mode)));
    top.append(lblWrap, btn("К билетам", goHome, true));
    root.append(top);

    const doneCount = s.order.filter((x) => x.checked).length;
    root.append(el("div", "Вопрос " + (s.at + 1) + " из " + s.order.length, "exam-quiz-counter"));
    const prog = el("progress", null, "exam-progress is-" + q.lab);
    prog.max = s.order.length;
    prog.value = doneCount;
    prog.setAttribute("aria-label", "Проверено вопросов: " + doneCount + " из " + s.order.length);
    root.append(prog);

    const panel = el("article", null, "exam-panel");
    panel.append(el("h1", q.text, "exam-question-text"));

    if (q.figure) {
      const fig = renderFigure(q.figure, q.figureCaption);
      if (fig) panel.append(fig);
    }

    const field = el("fieldset", null, "exam-fieldset");
    field.append(el("legend", mx ? "Можно выбрать несколько вариантов (" + q.correct.length + " верных)." : "Выберите один ответ."));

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
        if (confirmBtn) confirmBtn.disabled = a.pick.length === 0;
        save();
      });

      const content = el("span", null, "exam-opt-content");
      content.append(el("span", q.options[i]));
      if (a.checked && (ok || picked)) {
        const msg = ok ? (picked ? "✓ Ваш ответ – верно" : "✓ Правильный вариант") : "× Ваш ответ – неверно";
        content.append(el("span", msg, "exam-answer-flag"));
      }
      lbl.append(input, content);
      field.append(lbl);
    }
    panel.append(field);

    const actions = el("div", null, "exam-actions");
    if (a.checked) {
      panel.append(renderFeedback(q, a));
      const nextBtn = btn(
        s.at === s.order.length - 1 ? "Посмотреть результат" : "Следующий вопрос",
        () => {
          if (s.at === s.order.length - 1) finish();
          else {
            s.at++;
            save();
            render();
            resetView();
          }
        },
        false
      );
      nextBtn.dataset.next = "1";
      actions.append(nextBtn);
    } else {
      confirmBtn = btn(
        "Проверить ответ",
        () => {
          if (a.checked || !a.pick.length) return;
          a.checked = true;
          a.outcome = sameSet(a.pick, q.correct) ? "right" : "wrong";
          const st = mem.stats[a.id] || { tries: 0, right: 0, last: null };
          st.tries++;
          if (a.outcome === "right") st.right++;
          st.last = a.outcome;
          mem.stats[a.id] = st;
          save();
          render();
          root.querySelector("[data-next]")?.focus({ preventScroll: true });
        },
        false
      );
      confirmBtn.disabled = a.pick.length === 0;
      actions.append(confirmBtn);
    }
    panel.append(actions);
    root.append(panel);
  }

  function renderResult() {
    const s = mem.last;
    if (!s) {
      screen = "home";
      renderHome();
      return;
    }
    const total = s.order.length;
    const right = s.order.filter((a) => a.outcome === "right").length;
    const wrongItems = s.order.filter((a) => a.outcome === "wrong");
    const pct = total ? Math.round((right / total) * 100) : 0;

    const hero = el("header", null, "exam-hero");
    hero.append(
      el("span", modeTitle(s.mode) + " · Итоги", "exam-badge"),
      el("h1", pct >= 80 ? "Отличный результат" : pct >= 60 ? "Неплохо, добей ошибки" : "Стоит повторить теорию")
    );
    root.append(hero);

    const stats = el("div", null, "exam-stats");
    for (const [v, lbl] of [
      [right + " / " + total, "верных ответов"],
      [pct + " %", "результат"],
      [String(wrongItems.length), "ошибок"],
    ]) {
      const b = el("div", null, "exam-stat");
      b.append(el("strong", v), el("span", lbl));
      stats.append(b);
    }
    root.append(stats);

    // Разбивка по лабам, если участвовало >1 лабы
    const presentLabs = labs.filter((l) => s.order.some((a) => Q.get(a.id).lab === l.id));
    if (presentLabs.length > 1) {
      const bars = el("div", null, "exam-lab-bars");
      for (const lab of presentLabs) {
        const sub = s.order.filter((a) => Q.get(a.id).lab === lab.id);
        const subOk = sub.filter((a) => a.outcome === "right").length;
        const card = el("div", null, "exam-lab-bar-card");
        const head = el("div", null, "exam-lab-bar-head");
        head.append(el("b", lab.code), el("span", subOk + " / " + sub.length));
        const p = el("progress", null, "exam-progress is-" + lab.id);
        p.max = sub.length;
        p.value = subOk;
        card.append(head, p);
        bars.append(card);
      }
      root.append(bars);
    }

    const actions = el("div", null, "exam-row");
    actions.append(
      btn("К билетам", goHome, false),
      btn("Пройти заново", () => start(s.mode, true), true)
    );
    if (misses().length) {
      actions.append(btn("Повторить ошибки (" + misses().length + ")", () => start("wrong"), true));
    }
    root.append(actions);

    // Разбор ответов (ошибки всегда сверху)
    const panel = el("section", null, "exam-panel exam-review-list");
    const rh = el("h2", "Разбор ответов");
    rh.style.marginTop = "0";
    rh.style.borderTop = "0";
    rh.style.paddingTop = "0";
    panel.append(rh);

    const ordered = [...wrongItems, ...s.order.filter((a) => a.outcome === "right")];
    for (const a of ordered) {
      const q = Q.get(a.id);
      const det = el("details", null, "exam-review-item " + (a.outcome === "right" ? "is-right" : "is-wrong"));
      if (a.outcome === "wrong" && wrongItems.length <= 5) det.open = true;
      const sum = el("summary");
      sum.append(
        el("span", (a.outcome === "right" ? "✓" : "×") + " " + labById[q.lab].code),
        el("span", q.text)
      );
      const body = el("div", null, "exam-review-body");
      if (q.figure) {
        const fig = renderFigure(q.figure, q.figureCaption);
        if (fig) body.append(fig);
      }
      body.append(renderFeedback(q, a));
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
    const h = decodeURIComponent(location.hash || "");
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
    } else if (h === "#guide" || h === "#tickets" || h === "#topics" || h === "#modes" || h === "#home") {
      if (screen !== "home") {
        screen = "home";
        render();
      }
      const target = document.getElementById(h.slice(1));
      if (target) {
        if (target.tagName === "DETAILS") target.open = true;
        requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
      }
      return true;
    }
    return false;
  }

  window.addEventListener("hashchange", handleHash);
  document.getElementById("exam-home-link")?.addEventListener("click", (e) => {
    e.preventDefault();
    goHome();
  });

  render();
  handleHash();
})();
