/* Клиентский рендерер формул LaTeX через локальный KaTeX (assets/katex.min.js).
 * Без innerHTML для пользовательского текста; поддерживает:
 *  - [data-tex="..."] (inline) и [data-tex-display="..."] (display) в HTML-гайдах;
 *  - $$...$$ (display), $...$ (inline), `code`, _{sub}, ^{sup} и \n в банках вопросов.
 */
(function () {
  "use strict";

  function renderTex(targetEl, tex, displayMode) {
    if (!targetEl) return;
    if (window.katex && typeof window.katex.render === "function") {
      try {
        window.katex.render(tex, targetEl, {
          displayMode: Boolean(displayMode),
          throwOnError: true,
          strict: "ignore",
          trust: false,
        });
        targetEl.setAttribute("data-tex-rendered", "1");
        return;
      } catch {
        /* fallback ниже */
      }
    }
    if (!targetEl.textContent) targetEl.textContent = tex;
  }

  function renderTree(root) {
    const scope = root && typeof root.querySelectorAll === "function" ? root : document;
    scope.querySelectorAll("[data-tex]:not([data-tex-rendered])").forEach((node) => {
      const tex = node.getAttribute("data-tex");
      if (tex) renderTex(node, tex, false);
    });
    scope.querySelectorAll("[data-tex-display]:not([data-tex-rendered])").forEach((node) => {
      const tex = node.getAttribute("data-tex-display");
      if (tex) renderTex(node, tex, true);
    });
  }

  function stripMathForLabel(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/\$\$([\s\S]+?)\$\$/g, "$1")
      .replace(/\$([^$\n]+?)\$/g, "$1")
      .replace(/\\text\{([^}]*)\}/g, "$1")
      .replace(/\\operatorname\{([^}]*)\}/g, "$1")
      .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)")
      .replace(/\\sqrt\{([^}]*)\}/g, "√($1)")
      .replace(/\{,\}/g, ",")
      .replace(/\\(cdot|times)/g, "·")
      .replace(/\\approx/g, "≈")
      .replace(/\\le/g, "≤")
      .replace(/\\ge/g, "≥")
      .replace(/\\neq|\\ne/g, "≠")
      .replace(/\\pm/g, "±")
      .replace(/\\infty/g, "∞")
      .replace(/\\implies|\\Rightarrow/g, "⇒")
      .replace(/\\to|\\rightarrow/g, "→")
      .replace(/\\leftrightarrow/g, "↔")
      .replace(/\\omega/g, "ω")
      .replace(/\\varphi|\\phi/g, "φ")
      .replace(/\\zeta/g, "ζ")
      .replace(/\\xi/g, "ξ")
      .replace(/\\Delta/g, "Δ")
      .replace(/\\delta/g, "δ")
      .replace(/\\sigma/g, "σ")
      .replace(/\\alpha/g, "α")
      .replace(/\\pi/g, "π")
      .replace(/\\tau/g, "τ")
      .replace(/\\circ/g, "°")
      .replace(/\\[a-zA-Z]+/g, "")
      .replace(/[{}]/g, "")
      .replace(/`/g, "");
  }

  function appendRichText(parent, str) {
    if (str === null || str === undefined) return;
    const text = String(str);
    const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$|`([^`]+)`|_\{([^}]+)\}|\^\{([^}]+)\}|\n/g;
    let last = 0;
    let m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) parent.append(document.createTextNode(text.slice(last, m.index)));
      if (m[0] === "\n") {
        parent.append(document.createElement("br"));
      } else if (m[1] !== undefined) {
        const sp = document.createElement("span");
        sp.className = "exam-math-block";
        renderTex(sp, m[1].trim(), true);
        parent.append(sp);
      } else if (m[2] !== undefined) {
        const sp = document.createElement("span");
        sp.className = "exam-math-inline";
        renderTex(sp, m[2].trim(), false);
        parent.append(sp);
      } else if (m[3] !== undefined) {
        const c = document.createElement("code");
        c.textContent = m[3];
        parent.append(c);
      } else if (m[4] !== undefined) {
        const sub = document.createElement("sub");
        sub.textContent = m[4];
        parent.append(sub);
      } else if (m[5] !== undefined) {
        const sup = document.createElement("sup");
        sup.textContent = m[5];
        parent.append(sup);
      }
      last = re.lastIndex;
    }
    if (last < text.length) parent.append(document.createTextNode(text.slice(last)));
  }

  window.EXAM_MATH = {
    renderTex,
    renderTree,
    stripMathForLabel,
    appendRichText,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => renderTree(document));
  } else {
    renderTree(document);
  }
})();
