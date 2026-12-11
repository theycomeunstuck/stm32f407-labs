/* Photo + SVG trainer engine for Labs 3 and 4, derived from the Lab 2 reference.
 * renderFull changes steps; syncHighlight never replaces the wire layer.
 */
window.initMpsPhotoTrainer = function(config) {
  "use strict";
  const {IMG_BASE, STORAGE_KEY, PTS, CROPS} = config;
  const MODES = {sensor: config.mode};
  function wirePlural(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} провод`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} провода`;
    return `${n} проводов`;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderMultimeterSvg() {
    return `
      <svg viewBox="0 0 460 310" class="lw-crop-svg" role="img" aria-label="Настройка мультиметра: DC V 20 В, щупы в COM и V/Ω">
        <rect width="460" height="310" fill="#f1f5f9" />
        <!-- Корпус мультиметра -->
        <rect x="135" y="14" width="190" height="282" rx="18" fill="#1e293b" stroke="#0f172a" stroke-width="3" />
        <rect x="155" y="30" width="150" height="58" rx="6" fill="#d9f99d" stroke="#475569" stroke-width="2" />
        <text x="292" y="72" text-anchor="end" font-family="Consolas, monospace" font-size="30" font-weight="800" fill="#0f172a">3.00 V</text>
        <text x="163" y="47" font-size="11" font-weight="700" fill="#365314">DC V</text>

        <!-- Поворотный переключатель на DC V (20) -->
        <circle cx="230" cy="146" r="40" fill="#334155" stroke="#94a3b8" stroke-width="2.5" />
        <line x1="230" y1="146" x2="198" y2="122" stroke="#f59e0b" stroke-width="7" stroke-linecap="round" />
        <circle cx="230" cy="146" r="9" fill="#0f172a" />
        <text x="172" y="114" text-anchor="end" font-size="13" font-weight="800" fill="#fbbf24">V⎓ 20</text>
        <text x="288" y="114" font-size="12" font-weight="700" fill="#94a3b8">Ω</text>

        <!-- Гнёзда: 10A (запрещено), V/Ω (красный), COM (чёрный) -->
        <circle cx="174" cy="242" r="14" fill="#0f172a" stroke="#ef4444" stroke-width="2.5" />
        <line x1="164" y1="232" x2="184" y2="252" stroke="#ef4444" stroke-width="3" />
        <line x1="184" y1="232" x2="164" y2="252" stroke="#ef4444" stroke-width="3" />
        <text x="174" y="274" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fca5a5">10A / A</text>

        <circle cx="230" cy="242" r="14" fill="#0f172a" stroke="#94a3b8" stroke-width="2.5" />
        <circle cx="230" cy="242" r="7" fill="#111827" stroke="#ffffff" stroke-width="2" />
        <text x="230" y="274" text-anchor="middle" font-size="12" font-weight="800" fill="#ffffff">COM</text>

        <circle cx="286" cy="242" r="14" fill="#dc2626" stroke="#ffffff" stroke-width="2.5" />
        <text x="286" y="274" text-anchor="middle" font-size="12" font-weight="800" fill="#fca5a5">V / Ω</text>

        <!-- Выноски сбоку -->
        <rect x="8" y="96" width="114" height="44" rx="8" fill="#0f766e" />
        <text x="65" y="115" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">Режим DC V</text>
        <text x="65" y="131" text-anchor="middle" font-size="11" fill="#ccfbf1">(предел 20 В)</text>

        <rect x="8" y="220" width="116" height="46" rx="8" fill="#991b1b" />
        <text x="66" y="239" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ffffff">В 10A / A</text>
        <text x="66" y="255" text-anchor="middle" font-size="11" fill="#fecaca">не вставлять</text>

        <rect x="336" y="186" width="116" height="46" rx="8" fill="#dc2626" />
        <text x="394" y="205" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ffffff">Красный → V/Ω</text>
        <text x="394" y="221" text-anchor="middle" font-size="11" fill="#fee2e2">на выход 0…3 В</text>

        <rect x="336" y="242" width="116" height="46" rx="8" fill="#0f172a" />
        <text x="394" y="261" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ffffff">Чёрный → COM</text>
        <text x="394" y="277" text-anchor="middle" font-size="11" fill="#cbd5e1">на землю «−»</text>
      </svg>
    `;
  }

  /* Мини-схема типов наконечников и зажима винта (для шага подготовки) */
  function renderConnectorsGuideSvg() {
    return `
      <svg viewBox="0 0 480 124" class="lw-conn-svg" role="img" aria-label="Типы наконечников: мама на штырь, папа в отверстие">
        <rect width="480" height="124" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
        <!-- 1. Мама -->
        <text x="120" y="24" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">«Мама» → на штырь</text>
        <rect x="44" y="48" width="52" height="22" rx="3" fill="#1e293b" />
        <rect x="92" y="54" width="8" height="10" fill="#cbd5e1" />
        <line x1="18" y1="59" x2="44" y2="59" stroke="#0f766e" stroke-width="5" />
        <text x="120" y="64" text-anchor="middle" font-size="16" font-weight="800" fill="#0f766e">→</text>
        <line x1="142" y1="59" x2="178" y2="59" stroke="#eab308" stroke-width="6" stroke-linecap="round" />
        <rect x="178" y="42" width="22" height="34" rx="3" fill="#1d4ed8" />
        <text x="120" y="102" text-anchor="middle" font-size="9" fill="#475569">Надевается на металлический штырь Discovery / датчика</text>

        <line x1="240" y1="14" x2="240" y2="110" stroke="#e2e8f0" stroke-width="1.5" />

        <!-- 2. Папа -->
        <text x="360" y="24" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">«Папа» → в отверстие</text>
        <line x1="260" y1="59" x2="284" y2="59" stroke="#ea580c" stroke-width="5" />
        <rect x="284" y="48" width="44" height="22" rx="3" fill="#1e293b" />
        <line x1="328" y1="59" x2="354" y2="59" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" />
        <text x="374" y="64" text-anchor="middle" font-size="16" font-weight="800" fill="#0f766e">→</text>
        <rect x="394" y="40" width="48" height="38" rx="4" fill="#ffffff" stroke="#94a3b8" stroke-width="2" />
        <rect x="404" y="53" width="12" height="12" rx="1.5" fill="#111827" />
        <rect x="422" y="53" width="12" height="12" rx="1.5" fill="#111827" />
        <text x="360" y="102" text-anchor="middle" font-size="9" fill="#475569">Вставляется в гнездо PinLab и белой макетной платы</text>

        <line x1="480" y1="14" x2="480" y2="110" stroke="#e2e8f0" stroke-width="1.5" />

      </svg>
    `;
  }

  function renderCropCard(cropId, stepBadge, accentColor) {
    const c = CROPS[cropId];
    if (!c) return "";
    const ringCol = accentColor === "#151922" ? "#f59e0b" : accentColor;
    let mediaHtml = "";
    if (c.kind === "ir") {
      mediaHtml = config.renderIR(c.focus, accentColor);
    } else if (c.kind === "multimeter") {
      mediaHtml = renderMultimeterSvg();
    } else {
      let extraSvg = c.extraSvg || "";
      if (c.potIndex) {
        const rows = [
          { n: 1, y: 166 }, { n: 2, y: 202 }, { n: 3, y: 239 }, { n: 4, y: 275 }, { n: 5, y: 312 },
        ];
        extraSvg += rows.map((row) => {
          const on = row.n === c.potIndex;
          return `
            <circle cx="352" cy="${row.y}" r="${on ? 14 : 11}" fill="${on ? ringCol : "#1e293b"}" stroke="#ffffff" stroke-width="2" />
            <text x="352" y="${row.y + 5}" text-anchor="middle" font-size="${on ? 15 : 13}" font-weight="800" fill="#ffffff">${row.n}</text>
          `;
        }).join("");
      }
      if (c.rail === "minus") {
        extraSvg += `
          <rect x="148" y="160" width="184" height="34" rx="10" fill="#0284c7" fill-opacity="0.16" stroke="#0284c7" stroke-width="2" stroke-dasharray="6 4" />
          <rect x="340" y="164" width="218" height="26" rx="7" fill="#ffffff" fill-opacity="0.93" stroke="#0284c7" stroke-width="1.5" />
          <text x="449" y="182" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0369a1">← 1–5 соединены внутри</text>
        `;
      } else if (c.rail === "plus") {
        extraSvg += `
          <rect x="148" y="199" width="184" height="34" rx="10" fill="#dc2626" fill-opacity="0.16" stroke="#dc2626" stroke-width="2" stroke-dasharray="6 4" />
          <rect x="340" y="203" width="218" height="26" rx="7" fill="#ffffff" fill-opacity="0.93" stroke="#dc2626" stroke-width="1.5" />
          <text x="449" y="221" text-anchor="middle" font-size="13.5" font-weight="700" fill="#b91c1c">← 1–5 соединены внутри</text>
        `;
      }
      if (c.warnPin) {
        const bx = c.warnPin.bx ?? 8;
        const by = c.warnPin.by ?? 276;
        extraSvg += `
          <circle cx="${c.warnPin.x}" cy="${c.warnPin.y}" r="11" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="4 3" />
          <line x1="${c.warnPin.x}" y1="${c.warnPin.y + 11}" x2="${bx + 60}" y2="${by}" stroke="#ef4444" stroke-width="1.8" stroke-dasharray="4 3" />
          <rect x="${bx}" y="${by}" width="${c.warnPin.width || 178}" height="24" rx="6" fill="#7f1d1d" fill-opacity="0.94" stroke="#fca5a5" stroke-width="1" />
          <text x="${bx + (c.warnPin.width || 178) / 2}" y="${by + 16}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#ffffff">${esc(c.warnPin.label)}</text>
        `;
      }
      if (c.ledsOverlay) {
        extraSvg += `
          <circle cx="84" cy="112" r="28" fill="#ef4444" fill-opacity="0.18" stroke="#ef4444" stroke-width="3" />
          <line x1="65" y1="93" x2="103" y2="131" stroke="#ef4444" stroke-width="3" />
          <rect x="14" y="152" width="136" height="22" rx="6" fill="#991b1b" />
          <text x="82" y="167" text-anchor="middle" font-size="11.5" font-weight="700" fill="#ffffff">User (B1) – не нажимать</text>
          <circle cx="149" cy="120" r="10" fill="none" stroke="#22c55e" stroke-width="3" />
          <circle cx="185" cy="86" r="10" fill="none" stroke="#f97316" stroke-width="3" />
          <circle cx="220" cy="118" r="10" fill="none" stroke="#ef4444" stroke-width="3" />
          <circle cx="185" cy="152" r="10" fill="none" stroke="#3b82f6" stroke-width="3" />
          <rect x="144" y="18" width="194" height="24" rx="6" fill="#0f172a" fill-opacity="0.92" />
          <text x="241" y="34" text-anchor="middle" font-size="11.5" font-weight="700" fill="#ffffff">LD4 → LD3 → LD5 → LD6</text>
        `;
      }

      const pillW = Math.min(c.w - 20, Math.max(118, c.tag.length * 9.5 + 26));
      const pillX = c.pillPos ? Math.min(c.w - pillW - 8, c.pillPos.x) : Math.max(8, Math.min(c.w - pillW - 8, c.tx - pillW / 2));
      const pillY = c.pillPos ? Math.min(c.h - 34, c.pillPos.y) : (c.ty > c.h * 0.62 ? Math.max(8, c.ty - c.r - 40) : Math.min(c.h - 36, c.ty + c.r + 14));
      const lineFromX = pillX + pillW / 2;
      const lineFromY = pillY > c.ty ? pillY : pillY + 28;

      mediaHtml = `
        <svg viewBox="0 0 ${c.w} ${c.h}" class="lw-crop-svg" role="img" aria-label="${esc(c.title)}">
          <image href="${IMG_BASE}${c.img}" width="${c.w}" height="${c.h}" />
          ${extraSvg}
          ${c.ledsOverlay ? "" : `
            <line x1="${lineFromX}" y1="${lineFromY}" x2="${c.tx}" y2="${c.ty}" stroke="#ffffff" stroke-width="3.5" stroke-dasharray="5 4" opacity="0.85" />
            <line x1="${lineFromX}" y1="${lineFromY}" x2="${c.tx}" y2="${c.ty}" stroke="${ringCol}" stroke-width="1.8" stroke-dasharray="5 4" />
            <circle cx="${c.tx}" cy="${c.ty}" r="${c.r}" fill="${ringCol}" fill-opacity="0.16" stroke="#ffffff" stroke-width="5.5" />
            <circle cx="${c.tx}" cy="${c.ty}" r="${c.r}" fill="none" stroke="${ringCol}" stroke-width="3.2" class="lw-pulse-ring" />
            <rect x="${pillX}" y="${pillY}" width="${pillW}" height="28" rx="7" fill="#0f172a" fill-opacity="0.94" stroke="${ringCol}" stroke-width="2" />
            <text x="${pillX + pillW / 2}" y="${pillY + 19}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ffffff">${esc(c.tag)}</text>
          `}
        </svg>
      `;
    }

    return `
      <article class="lw-crop-card">
        <div class="lw-crop-head">
          <span class="lw-crop-badge">${esc(stepBadge)}</span>
          <b>${esc(c.title)}</b>
          <button type="button" class="lw-zoom-btn" data-crop-zoom="${esc(cropId)}" data-crop-col="${esc(accentColor)}" title="Открыть фрагмент крупно" aria-label="Увеличить: ${esc(c.title)}">Увеличить</button>
        </div>
        <div class="lw-crop-media">${mediaHtml}</div>
        <p class="lw-crop-landmark"><b>Ориентир:</b> ${esc(c.landmark)}</p>
        ${c.confirmNote ? `<p class="lw-crop-confirm">${esc(c.confirmNote)}</p>` : ""}
      </article>
    `;
  }

  function initTrainer(mount) {
    let modeKey = "sensor";
    let stepIdx = 0;
    let showAll = false;
    let pinnedWireId = null;
    let hoveredWireId = null;

    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
      if (saved && MODES[saved.modeKey]) {
        modeKey = saved.modeKey;
        const maxIdx = MODES[modeKey].steps.length - 1;
        stepIdx = Math.max(0, Math.min(maxIdx, Number(saved.stepIdx) || 0));
      }
    } catch { /* ignore storage errors */ }

    function saveState() {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ modeKey, stepIdx }));
      } catch { /* ignore */ }
    }

    const getMode = () => MODES[modeKey];
    const getStep = () => getMode().steps[stepIdx];
    const getWire = (id) => getMode().wires.find((w) => w.id === id) || null;

    function getVisibleWireIds() {
      const m = getMode();
      if (showAll) return m.wires.map((w) => w.id);
      const st = getStep();
      return st.placed ? st.placed.slice() : [];
    }

    function getCurrentWireId() {
      if (showAll) return null;
      const st = getStep();
      return st.type === "wire" ? st.wireId : null;
    }

    function getActiveWireId() {
      const visible = getVisibleWireIds();
      if (hoveredWireId && visible.includes(hoveredWireId)) return hoveredWireId;
      if (pinnedWireId && visible.includes(pinnedWireId)) return pinnedWireId;
      return getCurrentWireId();
    }

    function getProgressText() {
      const m = getMode();
      if (showAll) return `Вся сборка: все ${wirePlural(m.totalWires)}`;
      const st = getStep();
      if (st.type === "prep") return `Подготовка · 0 из ${m.totalWires} проводов`;
      if (st.type === "wire") return `Провод ${getWire(st.wireId).num} из ${m.totalWires}`;
      if (st.type === "teacher") return `Осмотр и преподаватель (перед первым USB)`;
      if (st.type === "multimeter") return `Замер мультиметром (перед проводом ${m.totalWires} из ${m.totalWires})`;
      return `Запуск и проверка (${wirePlural(m.totalWires)})`;
    }

    function buildActiveWireBarHtml() {
      const activeId = getActiveWireId();
      if (!activeId) {
        if (showAll) {
          return `<div class="lw-active-bar is-idle">Нажми на любой провод на схеме или в списке ниже, чтобы подсветить его путь и концы.</div>`;
        }
        return "";
      }
      const w = getWire(activeId);
      const dotStyle = w.color === "#151922"
        ? "background:#151922;box-shadow:0 0 0 1.5px #fff, 0 0 0 3px #151922;"
        : `background:${w.color};`;
      const pinTag = pinnedWireId === w.id ? `<button type="button" class="lw-unpin-btn" data-action="unpin">Сбросить выделение</button>` : "";
      return `
        <div class="lw-active-bar">
          <span class="lw-chip-dot" style="${dotStyle}"></span>
          <span><b>Провод ${w.num} (${esc(w.colorName)}):</b> ${esc(w.fromName)} → ${esc(w.toName)}</span>
          ${pinTag}
        </div>
      `;
    }

    function buildContactsAndLabelSvg() {
      const visibleIds = getVisibleWireIds();
      const activeId = getActiveWireId();
      const hasFocus = Boolean(activeId);
      const visibleWires = visibleIds.map(getWire).filter(Boolean);
      const ordered = visibleWires.slice().sort((a, b) => (a.id === activeId ? 1 : b.id === activeId ? -1 : a.num - b.num));

      /* Компактные точные маркеры (r=7.5 вместо 14), чтобы не перекрывать соседние отверстия PinLab шагом 12 px */
      const contactsHtml = ordered.map((w) => {
        const isActive = w.id === activeId;
        const isDimmed = hasFocus && !isActive;
        const p1 = PTS[w.fromPt];
        const p2 = PTS[w.toPt];
        const ringCol = w.color === "#151922" ? "#f59e0b" : w.color;
        if (!isActive) {
          return `
            <g class="lw-end-dots${isDimmed ? " is-dimmed" : ""}" pointer-events="none">
              <circle cx="${p1.x}" cy="${p1.y}" r="4.5" fill="${w.color}" stroke="#ffffff" stroke-width="1.8" />
              <circle cx="${p2.x}" cy="${p2.y}" r="4.5" fill="${w.color}" stroke="#ffffff" stroke-width="1.8" />
            </g>
          `;
        }
        return `
          <g class="lw-end-active" pointer-events="none">
            <circle cx="${p1.x}" cy="${p1.y}" r="8.5" fill="${ringCol}" fill-opacity="0.24" stroke="#ffffff" stroke-width="3.5" />
            <circle cx="${p1.x}" cy="${p1.y}" r="8.5" fill="none" stroke="${ringCol}" stroke-width="2.4" class="lw-pulse-ring" />
            <circle cx="${p1.x}" cy="${p1.y}" r="3.8" fill="${w.color}" stroke="#ffffff" stroke-width="1.4" />
            <circle cx="${p2.x}" cy="${p2.y}" r="8.5" fill="${ringCol}" fill-opacity="0.24" stroke="#ffffff" stroke-width="3.5" />
            <circle cx="${p2.x}" cy="${p2.y}" r="8.5" fill="none" stroke="${ringCol}" stroke-width="2.4" class="lw-pulse-ring" />
            <circle cx="${p2.x}" cy="${p2.y}" r="3.8" fill="${w.color}" stroke="#ffffff" stroke-width="1.4" />
          </g>
        `;
      }).join("");

      let labelHtml = "";
      if (activeId) {
        const aw = getWire(activeId);
        if (aw) {
          const text = `Провод ${aw.num} · ${aw.colorName} · оба конца показаны ниже`;
          const bw = Math.min(540, Math.max(250, text.length * 8.4 + 34));
          const bx = Math.max(14, Math.min(1600 - bw - 14, aw.badgePos.x - bw / 2));
          const by = Math.max(10, Math.min(936, aw.badgePos.y - 17));
          const dotCol = aw.color === "#151922" ? "#f8fafc" : aw.color;
          labelHtml = `
            <g class="lw-wire-label" pointer-events="none">
              <rect x="${bx}" y="${by}" width="${bw}" height="34" rx="9" fill="#0f172a" fill-opacity="0.95" stroke="#ffffff" stroke-width="2" />
              <circle cx="${bx + 16}" cy="${by + 17}" r="6" fill="${aw.color}" stroke="${dotCol}" stroke-width="2" />
              <text x="${bx + 30}" y="${by + 22}" font-size="14" font-weight="700" fill="#ffffff">${esc(text)}</text>
            </g>
          `;
        }
      }
      return { contactsHtml, labelHtml };
    }

    function buildCropsHtml() {
      const st = getStep();
      const active = getWire(getActiveWireId());
      if (active) return `<div class="lw-crops-grid">${renderCropCard(active.fromCrop, `Провод ${active.num} · Откуда`, active.color)}${renderCropCard(active.toCrop, `Провод ${active.num} · Куда`, active.color)}</div>`;
      if (showAll) return '<div class="lw-crops-placeholder">Нажми на провод на фото или в списке – появятся крупные фрагменты обоих контактов. Это обзор, а порядок включения питания указан в шагах.</div>';
      const pairs = config.stepCrops[st.type] || [];
      return `<div class="lw-crops-grid">${pairs.map(([id, label, col]) => renderCropCard(id, label, col)).join("")}</div>`;
    }
    function syncHighlight() {
      const activeId = getActiveWireId();
      const hasFocus = Boolean(activeId);
      const wiresLayer = mount.querySelector(".lw-layer-wires");
      if (wiresLayer) {
        let activeNode = null;
        wiresLayer.querySelectorAll("[data-wire-id]").forEach((g) => {
          const wid = g.dataset.wireId;
          const isActive = wid === activeId;
          const isDimmed = hasFocus && !isActive;
          g.classList.toggle("is-active", isActive);
          g.classList.toggle("is-dimmed", isDimmed);
          g.setAttribute("aria-pressed", String(pinnedWireId === wid));
          const halo = g.querySelector(".lw-wire-halo");
          const core = g.querySelector(".lw-wire-core");
          if (halo) halo.setAttribute("stroke-width", isActive ? "13.5" : "9.5");
          if (core) core.setAttribute("stroke-width", isActive ? "7.5" : "4.8");
          if (isActive) activeNode = g;
        });

      }

      const { contactsHtml, labelHtml } = buildContactsAndLabelSvg();
      const contactsLayer = mount.querySelector(".lw-layer-contacts");
      const labelsLayer = mount.querySelector(".lw-layer-labels");
      if (contactsLayer) contactsLayer.innerHTML = contactsHtml;
      if (labelsLayer) labelsLayer.innerHTML = labelHtml;

      mount.querySelectorAll("[data-chip-wire]").forEach((btn) => {
        const wid = btn.dataset.chipWire;
        btn.classList.toggle("is-active", wid === activeId);
        btn.classList.toggle("is-pinned", wid === pinnedWireId);
        btn.setAttribute("aria-pressed", String(wid === pinnedWireId));
      });

      const barSlot = mount.querySelector("[data-lw-active-bar]");
      if (barSlot) barSlot.innerHTML = buildActiveWireBarHtml();

      const cropsSlot = mount.querySelector("[data-lw-crops]");
      if (cropsSlot) cropsSlot.innerHTML = buildCropsHtml();
    }

    function renderBenchSvg() {
      const st=getStep(), activeId=getActiveWireId();
      const visible=getVisibleWireIds().map(getWire);
      const wires=visible.map(w=>`<g class="lw-wire${activeId===w.id?' is-active':activeId?' is-dimmed':''}" data-wire-id="${w.id}" role="button" tabindex="0" aria-label="Провод ${w.num}: ${esc(w.fromName)} → ${esc(w.toName)}" aria-pressed="${pinnedWireId===w.id}">
        <path class="lw-wire-hit" d="${w.path}" fill="none" stroke="transparent" stroke-width="34" pointer-events="stroke" stroke-linecap="round" stroke-linejoin="round"/>
        <path class="lw-wire-halo" d="${w.path}" fill="none" stroke="#ffffff" stroke-width="${activeId===w.id?13.5:9.5}" stroke-linecap="round" stroke-linejoin="round"/>
        <path class="lw-wire-core" d="${w.path}" fill="none" stroke="${w.color}" stroke-width="${activeId===w.id?7.5:4.8}" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('');
      const {contactsHtml,labelHtml}=buildContactsAndLabelSvg();
      return `<svg viewBox="0 0 1600 980" class="lw-bench-svg" role="region" aria-label="${esc(config.title)} поверх реальных фотографий стенда">
        <image href="${IMG_BASE}lb2_bench_base.jpg" width="1600" height="980"/>
        <g class="lw-layer-boards" pointer-events="none">${config.boardSvg || ''}</g>
        <g class="lw-layer-rails" pointer-events="none">${config.railSvg && visible.length ? config.railSvg : ''}</g>
        <g class="lw-layer-wires">${wires}</g>
        <g class="lw-layer-contacts" pointer-events="none">${contactsHtml}</g>
        <g class="lw-layer-checks" pointer-events="none">${showAll?'':config.checkSvg(st.type)}</g>
        <g class="lw-layer-labels" pointer-events="none">${labelHtml}</g></svg>`;
    }
    function renderStepBodyHtml() {
      const st=getStep();
      if(showAll) return '<h4 class="lw-step-h">Общий вид всей сборки</h4><p class="lw-step-lead">Наведи курсор или нажми на провод: его путь и оба конца подсветятся. Пересечение линий без общей точки не соединяет провода. Сборку и подачу питания выполняй по шагам.</p>';
      if(st.type==='wire') {
        const w=getWire(st.wireId);
        return `<div class="lw-wire-step"><h4 class="lw-step-h">Провод ${w.num}: ${esc(w.fromName)} → ${esc(w.toName)}</h4>
          <div class="lw-wire-swatch-row"><span class="lw-swatch" style="background:${w.color}"></span><b>Возьми ${esc(w.colorName)} провод</b><span class="lw-conn-pill">тип: ${esc(w.connector)}</span>${w.needsConfirm?'<span class="lw-confirm-pill">проверь подпись на своём датчике</span>':''}</div>
          <p class="lw-prep-note"><b>USB отключён от обеих плат.</b> ${w.num===config.mode.totalWires?'Замер завершён, Mini-USB вынут. ':''}Подключай один провод за шаг.</p>
          <ul class="lw-action-lines"><li><b>Один конец</b> – ${esc(w.actionFrom)}.</li><li><b>Второй конец</b> – ${esc(w.actionTo)}.</li></ul><p class="lw-term-box"><b>Пояснение:</b> ${esc(w.term)}</p></div>`;
      }
      return `<h4 class="lw-step-h">${esc(st.title)}</h4>${config.bodies[st.type]}${st.type==='prep'?`<div class="lw-conn-wrap">${renderConnectorsGuideSvg()}</div>`:''}`;
    }
    function renderWireChipsHtml() {
      const visibleIds = getVisibleWireIds();
      if (!visibleIds.length) return "";
      const activeId = getActiveWireId();
      const chips = visibleIds.map((id) => {
        const w = getWire(id);
        const on = w.id === activeId;
        const pinned = w.id === pinnedWireId;
        return `
          <button type="button" class="lw-wire-chip${on ? " is-active" : ""}${pinned ? " is-pinned" : ""}" data-chip-wire="${w.id}" aria-pressed="${String(pinned)}">
            <span class="lw-chip-dot" style="background:${w.color};${w.color === "#151922" ? "box-shadow:0 0 0 1.5px #fff, 0 0 0 3px #151922;" : ""}"></span>
            <span><b>${w.num}.</b> ${esc(w.fromName)} → ${esc(w.toName)}</span>
          </button>
        `;
      }).join("");
      return `
        <div class="lw-wire-list">
          <div class="lw-wire-list-h">Подключённые провода (нажми на любой, чтобы подсветить его путь и крупные фрагменты):</div>
          <div class="lw-wire-chips">${chips}</div>
        </div>
      `;
    }

    function renderFull(focusSelector = null) {
      saveState();
      const m = getMode();
      const st = getStep();
      const totalSteps = m.steps.length;
      const isFirst = stepIdx === 0;
      const isLast = stepIdx === totalSteps - 1;

      const stepPillsHtml = m.steps.map((s, idx) => {
        const cls = [
          "lw-step-pill",
          !showAll && idx === stepIdx ? "is-current" : "",
          idx < stepIdx ? "is-done" : "",
          s.type !== "wire" ? "is-meta" : "",
        ].filter(Boolean).join(" ");
        const lbl = s.type === "wire" ? `Провод ${getWire(s.wireId).num}` : s.title;
        return `<button type="button" class="${cls}" data-goto="${idx}" title="${esc(lbl)}" aria-label="${esc(lbl)}"${!showAll && idx === stepIdx ? ' aria-current="step"' : ""}>${esc(s.short)}</button>`;
      }).join("");

      const nextLabel = showAll ? "Вернуться к текущему шагу" : isLast ? "Сборка завершена" : st.type === "wire" ? "Подключил, дальше →" : st.type === "teacher" ? "Осмотр завершён, преподаватель проверил →" : st.type === "multimeter" ? "Замер проверен, USB вынут →" : "Всё готово, к проводу 1 →";
      const controlsHtml = `
        <div class="lw-controls">
          <button type="button" class="lw-btn lw-btn-back" data-action="back" ${!showAll && isFirst ? "disabled" : ""}>← Назад</button>
          <button type="button" class="lw-btn lw-btn-next" data-action="next" ${(!showAll && isLast) ? "disabled" : ""}>${esc(nextLabel)}</button>
          <button type="button" class="lw-btn lw-btn-all${showAll ? " is-on" : ""}" data-action="toggle-all" aria-pressed="${String(showAll)}">${showAll ? "Пошаговый режим" : "Показать всю сборку"}</button>
        </div>
      `;

      mount.innerHTML = `
        <section class="lw-trainer" aria-label="Интерактивная пошаговая сборка ${esc(config.title)}">
          <div class="lw-topbar">
            <b>${esc(config.title)}</b>
            <span class="lw-progress-text" role="status" aria-live="polite">${esc(getProgressText())}</span>
          </div>


          <nav class="lw-steps-strip" aria-label="Шаги сборки">${stepPillsHtml}</nav>

          <div class="lw-stage-wrap">
            ${renderBenchSvg()}
            <div data-lw-active-bar>${buildActiveWireBarHtml()}</div>
            <div class="lw-legend">${config.legend}<span class="lw-leg-sep">Светлая обводка отделяет провода. Пересечение без общей точки – не соединение.</span></div>
          </div>

          <div class="lw-step-panel">${renderStepBodyHtml()}</div>

          ${controlsHtml}

          <div data-lw-crops>${buildCropsHtml()}</div>

          ${renderWireChipsHtml()}

          <div class="lw-mobile-footer-controls">${controlsHtml}</div>

          <dialog class="lw-zoom-dialog" aria-label="Увеличенный фрагмент контакта">
            <div class="lw-zoom-dialog-head">
              <b data-zoom-title></b>
              <button type="button" class="lw-btn" data-action="close-zoom">Закрыть</button>
            </div>
            <div class="lw-zoom-dialog-body" data-zoom-body></div>
            <p class="lw-zoom-dialog-note" data-zoom-note></p>
          </dialog>
        </section>
      `;

      if (focusSelector) {
        const el = mount.querySelector(focusSelector);
        if (el && !el.disabled) el.focus({ preventScroll: true });
      }
    }

    function openCropZoom(cropId, accentColor) {
      const dlg = mount.querySelector(".lw-zoom-dialog");
      const c = CROPS[cropId];
      if (!dlg || !c) return;
      dlg.querySelector("[data-zoom-title]").textContent = c.title;
      const tmp = document.createElement("div");
      tmp.innerHTML = renderCropCard(cropId, "Крупно", accentColor);
      const svg = tmp.querySelector("svg");
      const body = dlg.querySelector("[data-zoom-body]");
      body.innerHTML = "";
      if (svg) body.appendChild(svg);
      dlg.querySelector("[data-zoom-note]").textContent = c.landmark;
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "");
    }

    mount.addEventListener("click", (e) => {
      const zoomBtn = e.target.closest("[data-crop-zoom]");
      if (zoomBtn) {
        openCropZoom(zoomBtn.dataset.cropZoom, zoomBtn.dataset.cropCol || "#0f766e");
        return;
      }

      const gotoBtn = e.target.closest("[data-goto]");
      if (gotoBtn) {
        const targetIdx = Number(gotoBtn.dataset.goto);
        stepIdx = targetIdx;
        showAll = false;
        pinnedWireId = null;
        hoveredWireId = null;
        renderFull(`[data-goto='${targetIdx}']`);
        return;
      }

      const actBtn = e.target.closest("[data-action]");
      if (actBtn) {
        const act = actBtn.dataset.action;
        if (act === "close-zoom") {
          const dlg = mount.querySelector(".lw-zoom-dialog");
          if (dlg?.close) dlg.close();
          else dlg?.removeAttribute("open");
          return;
        }
        if (act === "unpin") {
          pinnedWireId = null;
          hoveredWireId = null;
          syncHighlight();
          return;
        }
        if (act === "toggle-all") {
          showAll = !showAll;
          pinnedWireId = null;
          hoveredWireId = null;
          renderFull("[data-action='toggle-all']");
        } else if (act === "back") {
          if (showAll) showAll = false;
          else if (stepIdx > 0) stepIdx -= 1;
          pinnedWireId = null;
          hoveredWireId = null;
          renderFull(stepIdx === 0 ? "[data-action='next']" : "[data-action='back']");
        } else if (act === "next") {
          if (showAll) showAll = false;
          else if (stepIdx < getMode().steps.length - 1) stepIdx += 1;
          pinnedWireId = null;
          hoveredWireId = null;
          const atEnd = stepIdx === getMode().steps.length - 1;
          renderFull(atEnd ? "[data-action='back']" : "[data-action='next']");
        }
        return;
      }

      const chip = e.target.closest("[data-chip-wire]");
      if (chip) {
        const wid = chip.dataset.chipWire;
        pinnedWireId = pinnedWireId === wid ? null : wid;
        hoveredWireId = null;
        syncHighlight();
        return;
      }

      const wireG = e.target.closest("[data-wire-id]");
      if (wireG) {
        const wid = wireG.dataset.wireId;
        pinnedWireId = pinnedWireId === wid ? null : wid;
        hoveredWireId = null;
        syncHighlight();
        return;
      }

      if (e.target.closest(".lw-bench-svg") && pinnedWireId) {
        pinnedWireId = null;
        hoveredWireId = null;
        syncHighlight();
      }
    });

    mount.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse") return;
      const wEl = e.target.closest("[data-wire-id], [data-chip-wire]");
      if (!wEl) return;
      const wid = wEl.dataset.wireId || wEl.dataset.chipWire;
      if (hoveredWireId !== wid) {
        hoveredWireId = wid;
        syncHighlight();
      }
    });

    mount.addEventListener("pointerout", (e) => {
      if (e.pointerType !== "mouse") return;
      const fromEl = e.target.closest("[data-wire-id], [data-chip-wire]");
      if (!fromEl) return;
      const toEl = e.relatedTarget?.closest?.("[data-wire-id], [data-chip-wire]");
      if (toEl === fromEl) return;
      if (!toEl && hoveredWireId !== null) {
        hoveredWireId = null;
        syncHighlight();
      }
    });

    mount.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && (pinnedWireId || hoveredWireId)) {
        pinnedWireId = null;
        hoveredWireId = null;
        syncHighlight();
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        const wireG = e.target.closest("[data-wire-id]");
        if (wireG) {
          e.preventDefault();
          const wid = wireG.dataset.wireId;
          pinnedWireId = pinnedWireId === wid ? null : wid;
          syncHighlight();
        }
      }
    });

    renderFull();
  }

  document.querySelectorAll(config.selector).forEach(initTrainer);
};
