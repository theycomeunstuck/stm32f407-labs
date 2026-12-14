/* Обёртка инициализации тренажёра по предмету «Объекты» (ЛР2–ЛР4) на общем движке. */
(function () {
  "use strict";
  window.mountExam(document.getElementById("exam-root"), {
    subjectId: "objekty",
    storageKey: "tau.exam.objekty.v2",
    legacyKey: "tau.objekty.exam.v1",
    title: "Билеты-тесты по Объектам (ЛР2–ЛР4)",
    lead: "Тренажёр для подготовки к защите лабораторных работ в CLASSiC-3.01. Вопросы составлены по методичкам: формулы, SVG-графики, реальные механизмы и типовые ловушки. Прогресс сохраняется локально в браузере.",
    allModeTitle: "Весь банк ЛР2–ЛР4",
    ticketsLead: "Пять готовых наборов: два билета по ЛР2, билет по ЛР3, билет по ЛР4 и фиксированный итоговый микс.",
    weightedLabel: "Учитывать веса разделов (50 % ЛР2 · 33 % ЛР3 · 17 % ЛР4)",
    defaultSize: 20,
    data: window.OBJEKTY_EXAM_DATA,
    figures: window.OBJEKTY_FIGURES,
    guideTemplateId: "objekty-guide-template",
    subjectLinks: [
      { label: "Все предметы", href: "tickets.html" },
      { label: "Объекты", href: "objekty-tests.html", current: true },
      { label: "МПС", href: "mps-tests.html" },
      { label: "ТАУ", href: "tau-tests.html" },
    ],
  });
})();
