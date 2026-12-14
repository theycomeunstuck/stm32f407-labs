/* Тема, меню, вопросы, тесты, прогресс, карточки */
(function () {
  "use strict";
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* без сохранения */ } },
  };
  const CARDS = window.CARDS || [], WORKS = window.WORKS || {};
  const rating = (id) => store.get("tau.q." + id);

  /* тема и меню */
  document.getElementById("theme").onclick = () => {
    const root = document.documentElement;
    const cur = root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    root.dataset.theme = cur === "dark" ? "light" : "dark";
    store.set("tau.theme", root.dataset.theme);
  };
  const menuBtn = document.getElementById("menu");
  const sideEl = document.getElementById("side");
  const mobileMq = window.matchMedia("(max-width: 900px)");
  const syncMenuA11y = () => {
    const open = document.body.classList.contains("menu-open");
    if (menuBtn) {
      if (sideEl && sideEl.id) menuBtn.setAttribute("aria-controls", sideEl.id);
      menuBtn.setAttribute("aria-expanded", String(open));
    }
    if (sideEl) {
      sideEl.inert = mobileMq.matches && !open;
    }
  };
  const closeMenu = (restoreFocus) => {
    if (!document.body.classList.contains("menu-open")) return;
    document.body.classList.remove("menu-open");
    syncMenuA11y();
    if (restoreFocus && menuBtn) menuBtn.focus();
  };
  if (menuBtn) {
    menuBtn.onclick = (e) => {
      e.stopPropagation();
      document.body.classList.toggle("menu-open");
      syncMenuA11y();
    };
  }
  if (mobileMq.addEventListener) mobileMq.addEventListener("change", () => { if (!mobileMq.matches) document.body.classList.remove("menu-open"); syncMenuA11y(); });
  else if (mobileMq.addListener) mobileMq.addListener(() => { if (!mobileMq.matches) document.body.classList.remove("menu-open"); syncMenuA11y(); });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".side") || e.target.closest(".side a")) closeMenu(false);
  });
  syncMenuA11y();

  /* прогресс по вопросам */
  function progress(slug) {
    const list = CARDS.filter((c) => c.page === slug);
    const known = list.filter((c) => rating(c.id) === "1").length;
    return { total: list.length, known, pct: list.length ? Math.round((100 * known) / list.length) : 0 };
  }
  function refresh() {
    $$("[data-progress]").forEach((e) => { const p = progress(e.dataset.progress); e.textContent = `Вопросы выучены: ${p.known} из ${p.total}`; });
    $$("[data-bar]").forEach((e) => { e.style.width = progress(e.dataset.bar).pct + "%"; });
    $$("a[data-work]").forEach((a) => a.classList.toggle("is-done", store.get("tau.done." + a.dataset.work) === "1"));
    $$("[data-state]").forEach((e) => { e.textContent = store.get("tau.done." + e.dataset.state) === "1" ? "✅" : ""; });
    const works = Object.keys(WORKS).filter((k) => k !== "baza");
    const done = works.filter((k) => store.get("tau.done." + k) === "1").length;
    const known = CARDS.filter((c) => rating(c.id) === "1").length;
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set("st-done", `${done} / ${works.length}`);
    set("st-q", `${known} / ${CARDS.length}`);
    const dl = document.getElementById("st-days");
    if (dl) { const d = Math.ceil((new Date(2026, 11, 21) - new Date()) / 864e5); dl.textContent = d > 0 ? d : 0; }
  }

  $$("[data-done]").forEach((c) => {
    c.checked = store.get("tau.done." + c.dataset.done) === "1";
    c.onchange = () => { store.set("tau.done." + c.dataset.done, c.checked ? "1" : null); refresh(); };
  });

  /* вопросы */
  const paintQA = (d) => {
    const r = rating(d.dataset.id);
    d.classList.toggle("known", r === "1"); d.classList.toggle("again", r === "0");
    $$("[data-rate]", d).forEach((b) => b.classList.toggle("on", b.dataset.rate === r));
  };
  $$(".qa").forEach((d) => {
    paintQA(d);
    $$("[data-rate]", d).forEach((b) => { b.onclick = () => { store.set("tau.q." + d.dataset.id, rating(d.dataset.id) === b.dataset.rate ? null : b.dataset.rate); paintQA(d); refresh(); }; });
  });
  const first = document.querySelector(".qa");
  if (first) {
    const bar = document.createElement("div"); bar.className = "qa-tools";
    [["Раскрыть все", () => $$(".qa").forEach((d) => { d.open = true; d.hidden = false; })],
     ["Свернуть все", () => $$(".qa").forEach((d) => { d.open = false; d.hidden = false; })],
     ["Только невыученные", () => $$(".qa").forEach((d) => { d.hidden = rating(d.dataset.id) === "1"; d.open = false; })]]
      .forEach(([t, f]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = f; bar.appendChild(b); });
    first.parentNode.insertBefore(bar, first);
  }

  /* мини-тесты: варианты перемешиваются */
  $$(".quiz").forEach((q) => {
    const box = q.querySelector(".opts");
    const opts = $$(".opt", box);
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    opts.forEach((o) => box.appendChild(o));
    opts.forEach((o) => {
      o.onclick = () => {
        opts.forEach((x) => { x.disabled = true; if (x.dataset.ok) x.classList.add("right"); });
        if (!o.dataset.ok) o.classList.add("wrong");
        q.querySelector(".why").hidden = false;
      };
    });
  });

  /* пошаговые схемы */
  $$(".stepper").forEach((s) => {
    const steps = $$(".step", s), dots = $$(".dots i", s), btn = $$(".step-nav button", s);
    let i = 0;
    const show = () => {
      steps.forEach((x, k) => { x.hidden = k !== i; });
      dots.forEach((x, k) => x.classList.toggle("on", k === i));
      btn[0].disabled = i === 0; btn[1].disabled = i === steps.length - 1;
    };
    btn.forEach((b) => { b.onclick = () => { i = Math.max(0, Math.min(steps.length - 1, i + +b.dataset.d)); show(); }; });
    show();
  });

  /* главы видеоразбора */
  $$(".video-lesson").forEach((lesson) => {
    const video = lesson.querySelector("video");
    $$("[data-video-time]", lesson).forEach((button) => {
      button.onclick = () => {
        video.currentTime = Number(button.dataset.videoTime);
        video.scrollIntoView({ block: "nearest" });
        video.play().catch(() => {});
      };
    });
  });

  /* увеличение картинок */
  const lb = document.getElementById("lightbox");
  $$(".shot .zoom").forEach((b) => { b.onclick = () => { const img = b.querySelector("img"); lb.querySelector("img").src = img.src; lb.querySelector("img").alt = img.alt; lb.hidden = false; }; });
  lb.onclick = () => { lb.hidden = true; };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!lb.hidden) lb.hidden = true;
      else closeMenu(true);
    }
  });

  /* интерактивы */
  $$("[data-widget]").forEach((el) => {
    const f = window.WIDGETS && window.WIDGETS[el.dataset.widget];
    if (!f) { el.textContent = "Нет демонстрации: " + el.dataset.widget; return; }
    try { f(el); } catch (e) { console.error(e); el.textContent = "Ошибка демонстрации: " + e.message; }
  });

  /* план: галочки по дням */
  $$("[data-plan]").forEach((c) => {
    c.checked = store.get("tau.plan." + c.dataset.plan) === "1";
    c.onchange = () => store.set("tau.plan." + c.dataset.plan, c.checked ? "1" : null);
  });
  $$("tr[data-date]").forEach((tr) => {
    const n = new Date(), iso = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
    if (tr.dataset.date === iso) tr.classList.add("today");
  });

  /* тренажёр карточек */
  const deckRoot = document.getElementById("deck");
  if (deckRoot) {
    const filters = document.getElementById("deck-filters");
    const slugs = Object.keys(WORKS).filter((k) => CARDS.some((c) => c.page === k));
    let selected;
    try { selected = JSON.parse(store.get("tau.deck") || "null"); } catch (e) { selected = null; }
    if (!Array.isArray(selected)) selected = ["pr1"];
    const onlyNew = document.getElementById("only-new");
    slugs.forEach((s) => {
      const l = document.createElement("label");
      l.innerHTML = `<input type="checkbox" value="${s}"> ${WORKS[s].code} (${CARDS.filter((c) => c.page === s).length})`;
      const i = l.querySelector("input"); i.checked = selected.includes(s);
      i.onchange = () => { selected = $$("input", filters).filter((x) => x.checked).map((x) => x.value); store.set("tau.deck", JSON.stringify(selected)); start(); };
      filters.appendChild(l);
    });
    document.getElementById("all-works").onclick = () => { $$("input", filters).forEach((x) => { x.checked = true; }); selected = slugs.slice(); store.set("tau.deck", JSON.stringify(selected)); start(); };
    document.getElementById("no-works").onclick = () => { $$("input", filters).forEach((x) => { x.checked = false; }); selected = []; store.set("tau.deck", JSON.stringify(selected)); start(); };
    document.getElementById("reset-q").onclick = () => { if (confirm("Стереть все отметки «знаю / повторить»?")) { CARDS.forEach((c) => store.set("tau.q." + c.id, null)); refresh(); start(); } };
    onlyNew.onchange = () => start();
    let queue = [], current = null, shown = false, total = 0, ok = 0;
    const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function start() {
      queue = shuffle(CARDS.filter((c) => selected.includes(c.page) && (!onlyNew.checked || rating(c.id) !== "1")));
      total = queue.length; ok = 0; next();
    }
    function next() { current = queue.shift() || null; shown = false; paint(); }
    function paint() {
      if (!current) {
        deckRoot.innerHTML = `<div class="flash"><div class="fq">${total ? "Колода пройдена 🎉" : "Нечего повторять"}</div><p>${total ? `Всего карточек: ${total}. Отмечено «знаю»: ${ok}.` : "Выбери хотя бы одну работу или сними галочку «только невыученные»."}</p></div><div class="flash-actions"><button type="button" id="again-deck">Начать заново</button></div>`;
        document.getElementById("again-deck").onclick = start;
        return;
      }
      const w = WORKS[current.page];
      deckRoot.innerHTML = `<div class="flash"><div class="crumb"><span class="lvl l${current.l}">${{ 1: "база", 2: "средний", 3: "добивающий" }[current.l]}</span> <a href="${w.file}">${w.code}</a> · осталось ${queue.length + 1} · знаю ${ok}</div>
        <div class="fq">${current.q}</div>
        <div class="fa"${shown ? "" : " hidden"}><div>${current.a}</div>${current.more ? `<p class="why"><b>Почему так:</b> ${current.more}</p>` : ""}</div></div>
        <div class="flash-actions">${shown
          ? `<button type="button" class="yes" id="f-yes">✅ Знал (→)</button><button type="button" class="no" id="f-no">🔁 Не знал (←)</button>`
          : `<button type="button" id="f-show">Показать ответ (пробел)</button><button type="button" id="f-skip">Пропустить</button>`}</div>`;
      if (shown) {
        document.getElementById("f-yes").onclick = () => answer(true);
        document.getElementById("f-no").onclick = () => answer(false);
      } else {
        document.getElementById("f-show").onclick = () => { shown = true; paint(); };
        document.getElementById("f-skip").onclick = () => { queue.push(current); next(); };
      }
    }
    function answer(good) {
      store.set("tau.q." + current.id, good ? "1" : "0");
      if (good) ok++;
      else queue.splice(Math.min(queue.length, 4), 0, current); // незнакомая вернётся через несколько карточек
      refresh(); next();
    }
    document.addEventListener("keydown", (e) => {
      if (!current || e.target.closest("input")) return;
      if (!shown && (e.code === "Space" || e.key === "Enter")) { e.preventDefault(); shown = true; paint(); }
      else if (shown && e.key === "ArrowRight") answer(true);
      else if (shown && e.key === "ArrowLeft") answer(false);
    });
    start();
  }

  refresh();
})();
