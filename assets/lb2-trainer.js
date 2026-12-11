(() => {
  "use strict";

  const IMG_BASE = "assets/mps/img/lb2_interactive/";
  const STORAGE_KEY = "mps.lb2.trainer.v2";

  const PTS = {
    disc_pa0:    { x: 125, y: 550 },
    disc_gnd:    { x: 443, y: 467 },
    disc_5v:     { x: 443, y: 484 },
    disc_3v:     { x: 443, y: 501 },
    disc_usb:    { x: 276, y: 252 },
    disc_b1:     { x: 204, y: 671 },
    disc_ld4:    { x: 254, y: 677 },
    disc_ld3:    { x: 282, y: 651 },
    disc_ld5:    { x: 309, y: 675 },
    disc_ld6:    { x: 282, y: 701 },
    pot_top:     { x: 859, y: 691 },
    pot_mid:     { x: 859, y: 703 },
    pot_bot:     { x: 859, y: 715 },
    bb_m1:       { x: 906, y: 795 },
    bb_m2:       { x: 918, y: 795 },
    bb_m3:       { x: 930, y: 795 },
    bb_m4:       { x: 942, y: 795 },
    bb_m5:       { x: 954, y: 795 },
    bb_p1:       { x: 906, y: 808 },
    bb_p2:       { x: 918, y: 808 },
    pinlab_knob: { x: 674, y: 848 },
    pinlab_trim: { x: 1299, y: 456 },
    vs_s:        { x: 602, y: 88 },
    vs_plus:     { x: 602, y: 128 },
    vs_minus:    { x: 602, y: 168 },
    vs_vcc:      { x: 852, y: 100 },
    vs_gnd:      { x: 852, y: 156 },
  };

  function wirePlural(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} провод`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} провода`;
    return `${n} проводов`;
  }

  const CROPS = {
    disc_p2_gnd: {
      kind: "photo",
      img: "crop_disc_p2_pwr.jpg",
      w: 260, h: 310,
      tx: 155, ty: 62, r: 13,
      pillPos: { x: 12, y: 10 },
      title: "Discovery – контакт GND (правая колодка P2)",
      tag: "GND (1-й ряд)",
      landmark: "Положи Discovery разъёмом Mini-USB вверх. Правая колодка P2, самый верхний ряд – оба штыря подписаны GND (надевай разъём «мама» на правый).",
    },
    disc_p2_5v: {
      kind: "photo",
      img: "crop_disc_p2_pwr.jpg",
      w: 260, h: 310,
      tx: 155, ty: 84, r: 13,
      pillPos: { x: 12, y: 10 },
      title: "Discovery – контакт 5V (правая колодка P2)",
      tag: "5V (2-й ряд)",
      landmark: "Правая колодка P2, 2-й ряд сверху – сразу под GND, рядом белая подпись 5V.",
    },
    disc_p2_3v: {
      kind: "photo",
      img: "crop_disc_p2_pwr.jpg",
      w: 260, h: 310,
      tx: 155, ty: 106, r: 13,
      pillPos: { x: 12, y: 10 },
      title: "Discovery – контакт 3V (правая колодка P2)",
      tag: "3V (3-й ряд)",
      landmark: "Правая колодка P2, 3-й ряд сверху – под 5V и над PH1, рядом подпись 3V. Не перепутай с 5V.",
      warnPin: { x: 155, y: 84, label: "5V – сюда не подключать", bx: 8, by: 278 },
    },
    disc_p1_pa0: {
      kind: "photo",
      img: "crop_disc_p1_pa0.jpg",
      w: 280, h: 310,
      tx: 95, ty: 169, r: 13,
      pillPos: { x: 140, y: 10 },
      title: "Discovery – контакт PA0 (левая колодка P1, внутренний ряд)",
      tag: "PA0 (внутр. ряд)",
      landmark: "Левая колодка P1, внутренний ряд (ближе к центру платы), 6-й штырь сверху: GND → VDD → NRST → PC0 → PC2 → PA0. Правее от него – перемычка Idd.",
      warnPin: { x: 72, y: 169, label: "PA1 – соседний, не путать", bx: 94, by: 278 },
    },
    pinlab_pot_top: {
      kind: "photo",
      img: "crop_pinlab_pot.jpg",
      w: 460, h: 520,
      tx: 307, ty: 239, r: 16,
      pillPos: { x: 14, y: 478 },
      title: "PinLab – крайний вывод потенциометра (3-е отверстие сверху)",
      tag: "Край 1 (отв. 3)",
      landmark: "Чёрная колодка слева от белой макетной платы. Считай сверху: 1 – Buzzer +, 2 – Buzzer −, 3 – верхний край потенциометра (на уровне белого выступа макетной платы).",
      potIndex: 3,
    },
    pinlab_pot_mid: {
      kind: "photo",
      img: "crop_pinlab_pot.jpg",
      w: 460, h: 520,
      tx: 307, ty: 275, r: 16,
      pillPos: { x: 14, y: 478 },
      title: "PinLab – движок потенциометра (4-е отверстие сверху, стрелка)",
      tag: "Движок (отв. 4)",
      landmark: "4-е отверстие сверху в той же чёрной колодке – напротив белой стрелки на рисунке резистора. Это средний контакт потенциометра.",
      potIndex: 4,
    },
    pinlab_pot_bot: {
      kind: "photo",
      img: "crop_pinlab_pot.jpg",
      w: 460, h: 520,
      tx: 307, ty: 312, r: 16,
      pillPos: { x: 14, y: 478 },
      title: "PinLab – второй край потенциометра (5-е отверстие сверху)",
      tag: "Край 2 (отв. 5)",
      landmark: "5-е отверстие сверху в чёрной колодке – напротив нижней линии резистора, сразу над серым прямоугольником A.",
      potIndex: 5,
    },
    bb_minus_1: {
      kind: "photo",
      img: "crop_pinlab_rails.jpg",
      w: 620, h: 335,
      tx: 165, ty: 177, r: 16,
      pillPos: { x: 14, y: 294 },
      rail: "minus",
      title: "Макетная плата – синяя шина «−», отверстие 1",
      tag: "Синяя «−», отв. 1",
      landmark: "Нижний край белой макетной платы (со стороны кнопок A и B). Верхний ряд под синей полосой «−», 1-е отверстие под цифрой 1. Сама шина напряжения не создаёт – это соединитель.",
    },
    bb_minus_2: {
      kind: "photo",
      img: "crop_pinlab_rails.jpg",
      w: 620, h: 335,
      tx: 203, ty: 177, r: 16,
      pillPos: { x: 14, y: 294 },
      rail: "minus",
      title: "Макетная плата – синяя шина «−», отверстие 2",
      tag: "Синяя «−», отв. 2",
      landmark: "Тот же верхний ряд вдоль синей полосы «−», 2-е отверстие под цифрой 2 – соединено внутри с отверстием 1.",
    },
    bb_minus_3: {
      kind: "photo",
      img: "crop_pinlab_rails.jpg",
      w: 620, h: 335,
      tx: 240, ty: 177, r: 16,
      pillPos: { x: 14, y: 294 },
      rail: "minus",
      title: "Макетная плата – синяя шина «−», отверстие 3",
      tag: "Синяя «−», отв. 3",
      landmark: "Тот же ряд вдоль синей полосы «−», 3-е отверстие под цифрой 3 – общая земля с отверстиями 1 и 2.",
    },
    bb_minus_4: {
      kind: "photo",
      img: "crop_pinlab_rails.jpg",
      w: 620, h: 335,
      tx: 278, ty: 177, r: 16,
      pillPos: { x: 14, y: 294 },
      rail: "minus",
      title: "Макетная плата – синяя шина «−», отверстие 4",
      tag: "Синяя «−», отв. 4",
      landmark: "Тот же ряд вдоль синей полосы «−», 4-е отверстие под цифрой 4 (внутри первой группы из 5 отверстий).",
    },
    bb_minus_5: {
      kind: "photo",
      img: "crop_pinlab_rails.jpg",
      w: 620, h: 335,
      tx: 315, ty: 177, r: 16,
      pillPos: { x: 14, y: 294 },
      rail: "minus",
      title: "Макетная плата – свободное отверстие 5 синей шины «−» (для щупа COM)",
      tag: "Щуп COM → отв. 5",
      landmark: "5-е отверстие под цифрой 5 в той же группе общей земли – оно свободно (отверстия 1–4 заняты проводами). Сюда удобно вставить короткий провод для чёрного щупа COM.",
    },
    bb_plus_1: {
      kind: "photo",
      img: "crop_pinlab_rails.jpg",
      w: 620, h: 335,
      tx: 165, ty: 216, r: 16,
      pillPos: { x: 14, y: 294 },
      rail: "plus",
      title: "Макетная плата – красная шина «+», отверстие 1",
      tag: "Красная «+», отв. 1",
      landmark: "Нижний ряд прямо над красной полосой «+», 1-е отверстие под цифрой 1. С синим рядом «−» не соединён.",
    },
    bb_plus_2: {
      kind: "photo",
      img: "crop_pinlab_rails.jpg",
      w: 620, h: 335,
      tx: 203, ty: 216, r: 16,
      pillPos: { x: 14, y: 294 },
      rail: "plus",
      title: "Макетная плата – красная шина «+», отверстие 2",
      tag: "Красная «+», отв. 2",
      landmark: "Тот же нижний ряд вдоль красной полосы «+», 2-е отверстие под цифрой 2 – соединено внутри с отверстием 1 (+5 В).",
    },
    vs_screw_gnd: {
      kind: "vsensor",
      focus: "gnd",
      title: "Voltage Sensor 1:5 – винтовая клемма GND",
      tag: "Винт GND",
      confirmNote: "Требует подтверждения по твоему модулю: проверь подпись GND на корпусе именно Voltage Sensor 1:5 (без микросхемы U1; на фото стола был ACS712).",
      landmark: "Сторона с двумя винтами (вход измеряемого напряжения). Ослабь винт GND, вставь металлический конец провода в боковой ввод под прижимную пластину (не в шлиц винта), затяни и слегка потяни.",
    },
    vs_screw_vcc: {
      kind: "vsensor",
      focus: "vcc",
      title: "Voltage Sensor 1:5 – винтовая клемма VCC",
      tag: "Винт VCC",
      confirmNote: "Требует подтверждения по твоему модулю: проверь подпись VCC у винта на делителе 1:5 (между VCC и S омметр на отключённом модуле покажет ~30 кОм).",
      landmark: "Второй винт на клеммнике – вход измеряемого напряжения (0…5 В от движка потенциометра). Зажимай металл, а не пластиковую изоляцию.",
    },
    vs_pin_minus: {
      kind: "vsensor",
      focus: "minus",
      title: "Voltage Sensor 1:5 – штырь «−» (3-контактная колодка)",
      tag: "Штырь «−»",
      confirmNote: "Требует подтверждения по твоему модулю: крайний штырь «−» звонится с винтом GND почти на 0 Ом. Средний штырь «+» оставь пустым.",
      landmark: "Противоположная сторона с тремя штырями S, +, −. Надевай разъём «мама» на крайний штырь с подписью «−».",
    },
    vs_pin_s: {
      kind: "vsensor",
      focus: "s",
      title: "Voltage Sensor 1:5 – штырь S (выход делителя 0…1 В)",
      tag: "Штырь S",
      confirmNote: "Требует подтверждения по твоему модулю: между S и GND омметр на отключённом модуле покажет ~7,5 кОм. Перед подключением к PA0 убедись мультиметром, что здесь 0…1,0 В.",
      landmark: "Крайний штырь с подписью S на 3-контактной стороне модуля. Средний штырь «+» остаётся пустым.",
    },
    multimeter_guide: {
      kind: "multimeter",
      title: "Настройка мультиметра на измерение DC V (постоянное напряжение)",
      landmark: "Чёрный провод в гнездо COM, красный – строго в гнездо V/Ω (никогда не в A или 10A). Переключатель на DC V (прямая и пунктирная черта, предел 20 В).",
    },
    launch_knob: {
      kind: "photo",
      img: "crop_pinlab_knob.jpg",
      w: 800, h: 545,
      tx: 270, ty: 432, r: 74,
      pillPos: { x: 18, y: 18 },
      title: "PinLab – большая чёрная ручка потенциометра",
      tag: "Крутить эту ручку",
      landmark: "Левый нижний угол PinLab (при логотипе PinLab вверху справа), рядом с зелёными светодиодами HL1–HL3. Маленький синий подстроечник у экрана LCD не трогай.",
    },
    launch_leds: {
      kind: "photo",
      img: "crop_disc_leds.jpg",
      w: 350, h: 280,
      tx: 185, ty: 118, r: 58,
      ledsOverlay: true,
      title: "Discovery – 4 светодиода LD4, LD3, LD5, LD6 и кнопка User",
      tag: "4 LED на плате",
      landmark: "Центр платы Discovery между синей кнопкой User и чёрной Reset. Светодиоды включаются накопительно: зелёный → оранжевый → красный → синий. Синюю кнопку User не нажимай.",
    },
  };

  const MODES = {
    sensor: {
      id: "sensor",
      shortLabel: "С Voltage Sensor 1:5 (8 проводов)",
      showVsensor: true,
      totalWires: 8,
      wireInventory: "8 проводов: 3 шт. мама–папа, 4 шт. папа–папа, 1 шт. мама–мама",
      wires: [
        {
          id: "w1", num: 1,
          color: "#151922", halo: "#ffffff", colorName: "чёрный",
          connector: "мама – папа",
          fromPt: "disc_gnd", toPt: "bb_m1",
          fromName: "Discovery GND (P2)", toName: "Макетка «−», отв. 1",
          fromCrop: "disc_p2_gnd", toCrop: "bb_minus_1",
          path: "M 443 467 L 522 467 Q 536 467 536 481 L 536 746 Q 536 762 552 762 L 886 762 Q 906 762 906 782 L 906 795",
          badgePos: { x: 690, y: 734 },
          rails: { minus: 1, plus: 0 },
          term: "GND – общий ноль (земля). Все платы должны иметь общую землю, иначе АЦП будет считывать случайные числа. Боковая шина вдоль синей полосы «−» сама питания не даёт – она просто соединяет отверстия 1–5 внутри как общий тройник (проверь прозвонкой без питания, если сомневаешься в разрыве шины).",
          actionFrom: "GND на Discovery (правая колодка P2, 1-й ряд сверху, правый штырь – конец «мама»)",
          actionTo: "синяя шина «−» на макетной плате, отверстие 1 под цифрой 1 (конец «папа»)",
        },
        {
          id: "w2", num: 2,
          color: "#151922", halo: "#ffffff", colorName: "чёрный",
          connector: "папа – папа",
          fromPt: "pot_top", toPt: "bb_m2",
          fromName: "PinLab край (отв. 3)", toName: "Макетка «−», отв. 2",
          fromCrop: "pinlab_pot_top", toCrop: "bb_minus_2",
          path: "M 859 691 L 904 691 Q 918 691 918 705 L 918 795",
          badgePos: { x: 1125, y: 705 },
          rails: { minus: 2, plus: 0 },
          term: "Потенциометр – переменный резистор с тремя выводами: два крайних (питание и земля) и средний (движок). Здесь мы соединяем первый край с землёй.",
          actionFrom: "3-е отверстие сверху в чёрной колодке PinLab (верхний край рисунка резистора, рядом с белым выступом макетной платы)",
          actionTo: "синяя шина «−» на макетной плате, отверстие 2",
        },
        {
          id: "w3", num: 3,
          color: "#151922", halo: "#ffffff", colorName: "чёрный",
          connector: "папа – папа (металл под винт)",
          fromPt: "vs_gnd", toPt: "bb_m3",
          fromName: "Датчик винт GND", toName: "Макетка «−», отв. 3",
          fromCrop: "vs_screw_gnd", toCrop: "bb_minus_3",
          path: "M 852 156 L 916 156 Q 930 156 930 170 L 930 795",
          badgePos: { x: 1140, y: 174 },
          rails: { minus: 3, plus: 0 },
          term: "Винтовой клеммник – вход измеряемого напряжения на датчике. Зажимай металлический конец провода в боковой ввод под прижимной пластиной винта, а не в шлиц и не по пластику.",
          actionFrom: "винтовая клемма GND на синем модуле Voltage Sensor 1:5",
          actionTo: "синяя шина «−» на макетной плате, отверстие 3",
          needsConfirm: true,
        },
        {
          id: "w4", num: 4,
          color: "#151922", halo: "#ffffff", colorName: "чёрный",
          connector: "мама – папа",
          fromPt: "vs_minus", toPt: "bb_m4",
          fromName: "Датчик штырь «−»", toName: "Макетка «−», отв. 4",
          fromCrop: "vs_pin_minus", toCrop: "bb_minus_4",
          path: "M 602 168 L 578 168 Q 564 168 564 182 L 564 236 Q 564 250 578 250 L 946 250 Q 960 250 960 264 L 960 760 Q 960 778 942 782 L 942 795",
          badgePos: { x: 1165, y: 252 },
          rails: { minus: 4, plus: 0 },
          term: "У пассивного делителя 1:5 штырь «−» внутри платы соединён с винтом GND, но этот провод явно связывает выходную сторону с общей землёй. Средний штырь «+» датчика оставляй пустым.",
          actionFrom: "крайний штырь «−» на 3-контактной стороне Voltage Sensor (средний «+» оставляй пустым)",
          actionTo: "синяя шина «−» на макетной плате, отверстие 4",
          needsConfirm: true,
        },
        {
          id: "w5", num: 5,
          color: "#dc2626", halo: "#ffffff", colorName: "красный",
          connector: "мама – папа",
          fromPt: "disc_5v", toPt: "bb_p1",
          fromName: "Discovery 5V (P2)", toName: "Макетка «+», отв. 1",
          fromCrop: "disc_p2_5v", toCrop: "bb_plus_1",
          path: "M 443 484 L 496 484 Q 510 484 510 498 L 510 924 Q 510 938 524 938 L 892 938 Q 906 938 906 924 L 906 808",
          badgePos: { x: 700, y: 952 },
          rails: { minus: 4, plus: 1 },
          term: "Шина +5 В – источник питания для потенциометра в этой схеме. Никогда не подключай красный провод +5 В напрямую к входу PA0 – это опасно для микроконтроллера.",
          actionFrom: "5V на Discovery (правая колодка P2, 2-й ряд сверху, под GND – конец «мама»)",
          actionTo: "красная шина «+» на макетной плате, отверстие 1 (нижний ряд над красной полосой – конец «папа»)",
        },
        {
          id: "w6", num: 6,
          color: "#ea580c", halo: "#ffffff", colorName: "оранжевый",
          connector: "папа – папа",
          fromPt: "pot_bot", toPt: "bb_p2",
          fromName: "PinLab край (отв. 5)", toName: "Макетка «+», отв. 2",
          fromCrop: "pinlab_pot_bot", toCrop: "bb_plus_2",
          path: "M 859 715 L 870 715 Q 878 715 878 725 L 878 866 Q 878 880 892 880 L 908 880 Q 918 880 918 868 L 918 808",
          badgePos: { x: 1135, y: 880 },
          rails: { minus: 4, plus: 2 },
          term: "Теперь на краях потенциометра 0 В и +5 В. Если поменять два крайних провода потенциометра местами, ничего не сгорит – просто ручка будет увеличивать напряжение в обратную сторону.",
          actionFrom: "5-е отверстие сверху в чёрной колодке PinLab (сразу над серым прямоугольником A)",
          actionTo: "красная шина «+» на макетной плате, отверстие 2",
        },
        {
          id: "w7", num: 7,
          color: "#15803d", halo: "#ffffff", colorName: "зелёный",
          connector: "папа – папа (металл под винт)",
          fromPt: "pot_mid", toPt: "vs_vcc",
          fromName: "PinLab движок (отв. 4)", toName: "Датчик винт VCC",
          fromCrop: "pinlab_pot_mid", toCrop: "vs_screw_vcc",
          path: "M 859 703 L 882 703 Q 896 703 896 689 L 896 114 Q 896 100 882 100 L 852 100",
          badgePos: { x: 1185, y: 98 },
          rails: { minus: 4, plus: 2 },
          term: "Движок – средний контакт потенциометра. При повороте ручки на нём плавно меняется напряжение от 0 до 5 В. Делитель напряжения 1:5 уменьшает его в 5 раз до безопасных 0…1 В.",
          actionFrom: "4-е отверстие сверху в чёрной колодке PinLab (напротив стрелки на рисунке резистора)",
          actionTo: "винтовая клемма VCC на синем модуле Voltage Sensor 1:5",
          needsConfirm: true,
        },
        {
          id: "w8", num: 8,
          color: "#1d4ed8", halo: "#ffffff", colorName: "синий",
          connector: "мама – мама",
          fromPt: "vs_s", toPt: "disc_pa0",
          fromName: "Датчик штырь S (0…1 В)", toName: "Discovery PA0 (P1)",
          fromCrop: "vs_pin_s", toCrop: "disc_p1_pa0",
          path: "M 602 88 L 42 88 Q 26 88 26 104 L 26 534 Q 26 550 42 550 L 125 550",
          badgePos: { x: 268, y: 42 },
          rails: { minus: 4, plus: 2 },
          term: "PA0 (ADC1_IN0) – аналоговый вход микроконтроллера. В режиме АЦП на него нельзя подавать больше реального опорного напряжения платы (~3,0 В). После делителя 1:5 здесь не более ~1,0 В.",
          actionFrom: "крайний штырь S на 3-контактной стороне Voltage Sensor 1:5",
          actionTo: "PA0 на Discovery (левая колодка P1, внутренний ряд ближе к центру, 6-й штырь сверху – рядом с Idd)",
          needsConfirm: true,
        },
      ],
      steps: [
        { type: "prep", short: "Старт", title: "Подготовка без питания и проверка модуля" },
        { type: "wire", short: "1", wireId: "w1", placed: ["w1"] },
        { type: "wire", short: "2", wireId: "w2", placed: ["w1", "w2"] },
        { type: "wire", short: "3", wireId: "w3", placed: ["w1", "w2", "w3"] },
        { type: "wire", short: "4", wireId: "w4", placed: ["w1", "w2", "w3", "w4"] },
        { type: "wire", short: "5", wireId: "w5", placed: ["w1", "w2", "w3", "w4", "w5"] },
        { type: "wire", short: "6", wireId: "w6", placed: ["w1", "w2", "w3", "w4", "w5", "w6"] },
        { type: "wire", short: "7", wireId: "w7", placed: ["w1", "w2", "w3", "w4", "w5", "w6", "w7"] },
        { type: "teacher", short: "Осмотр", title: "Проверка без питания и вызов преподавателя (до первого USB)", placed: ["w1", "w2", "w3", "w4", "w5", "w6", "w7"] },
        { type: "multimeter", short: "Замер", title: "Проверка выхода датчика мультиметром (PA0 ещё свободен)", placed: ["w1", "w2", "w3", "w4", "w5", "w6", "w7"] },
        { type: "wire", short: "8", wireId: "w8", placed: ["w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8"] },
        { type: "launch", short: "Пуск", title: "Итоговая проверка PA0, запуск, 4 LED и STM32CubeMonitor", placed: ["w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8"] },
      ],
    },

    direct3v: {
      id: "direct3v",
      shortLabel: "Без датчика, от 3V (3 провода)",
      showVsensor: false,
      totalWires: 3,
      wireInventory: "3 провода: 2 шт. мама–папа, 1 шт. папа–мама",
      wires: [
        {
          id: "d1", num: 1,
          color: "#151922", halo: "#ffffff", colorName: "чёрный",
          connector: "мама – папа",
          fromPt: "disc_gnd", toPt: "pot_top",
          fromName: "Discovery GND (P2)", toName: "PinLab край (отв. 3)",
          fromCrop: "disc_p2_gnd", toCrop: "pinlab_pot_top",
          path: "M 443 467 L 530 467 Q 544 467 544 453 L 544 268 Q 544 254 558 254 L 882 254 Q 896 254 896 268 L 896 677 Q 896 691 882 691 L 859 691",
          badgePos: { x: 720, y: 222 },
          rails: { minus: 0, plus: 0 },
          term: "GND – общий ноль (земля). В резервной схеме без делителя макетная плата не нужна – соединяем Discovery и встроенный потенциометр PinLab напрямую.",
          actionFrom: "GND на Discovery (правая колодка P2, 1-й ряд сверху, правый штырь – конец «мама»)",
          actionTo: "3-е отверстие сверху в чёрной колодке PinLab (верхний край потенциометра – конец «папа»)",
        },
        {
          id: "d2", num: 2,
          color: "#dc2626", halo: "#ffffff", colorName: "красный",
          connector: "мама – папа",
          fromPt: "disc_3v", toPt: "pot_bot",
          fromName: "Discovery 3V (P2)", toName: "PinLab край (отв. 5)",
          fromCrop: "disc_p2_3v", toCrop: "pinlab_pot_bot",
          path: "M 443 501 L 510 501 Q 524 501 524 515 L 524 918 Q 524 932 538 932 L 870 932 Q 884 932 884 918 L 884 729 Q 884 715 872 715 L 859 715",
          badgePos: { x: 705, y: 952 },
          rails: { minus: 0, plus: 0 },
          term: "3V – безопасное питание для прямого подключения к АЦП без делителя. Убедись, что провод стоит именно на 3V (3-й ряд), а не на 5V (2-й ряд).",
          actionFrom: "3V на Discovery (правая колодка P2, 3-й ряд сверху – ниже 5V)",
          actionTo: "5-е отверстие сверху в чёрной колодке PinLab (сразу над серым прямоугольником A)",
        },
        {
          id: "d3", num: 3,
          color: "#15803d", halo: "#ffffff", colorName: "зелёный",
          connector: "папа – мама",
          fromPt: "pot_mid", toPt: "disc_pa0",
          fromName: "PinLab движок (отв. 4)", toName: "Discovery PA0 (P1)",
          fromCrop: "pinlab_pot_mid", toCrop: "disc_p1_pa0",
          path: "M 859 703 L 916 703 Q 930 703 930 689 L 930 124 Q 930 110 916 110 L 42 110 Q 26 110 26 126 L 26 534 Q 26 550 42 550 L 125 550",
          badgePos: { x: 460, y: 74 },
          rails: { minus: 0, plus: 0 },
          term: "Движок – средний контакт потенциометра. При питании от 3V напряжение на нём плавно меняется от 0 до ~3,0 В, что безопасно для PA0.",
          actionFrom: "4-е отверстие сверху в чёрной колодке PinLab (напротив стрелки на рисунке резистора)",
          actionTo: "PA0 на Discovery (левая колодка P1, внутренний ряд ближе к центру, 6-й штырь сверху)",
        },
      ],
      steps: [
        { type: "prep", short: "Старт", title: "Подготовка без питания (резерв от 3V)" },
        { type: "wire", short: "1", wireId: "d1", placed: ["d1"] },
        { type: "wire", short: "2", wireId: "d2", placed: ["d1", "d2"] },
        { type: "multimeter", short: "Замер", title: "Проверка преподавателем и замер движка от 3V (до подключения PA0)", placed: ["d1", "d2"] },
        { type: "wire", short: "3", wireId: "d3", placed: ["d1", "d2", "d3"] },
        { type: "launch", short: "Пуск", title: "Итоговая проверка PA0, запуск, 4 LED и STM32CubeMonitor", placed: ["d1", "d2", "d3"] },
      ],
    },
  };

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* Векторный блок Voltage Sensor 1:5 на общем стенде (без наложений текста) */
  function renderBenchVsensorSvg() {
    return `
      <g class="lw-vsensor-board" aria-label="Схема модуля Voltage Sensor 1:5">
        <rect x="534" y="16" width="394" height="204" rx="14" fill="#fffbeb" fill-opacity="0.95" stroke="#d97706" stroke-width="2" stroke-dasharray="7 5" />
        <text x="731" y="38" text-anchor="middle" font-size="13.5" font-weight="700" fill="#92400e">Voltage Sensor 1:5 (схема – проверь подписи на модуле)</text>
        <rect x="616" y="54" width="222" height="148" rx="10" fill="#0f172a" fill-opacity="0.16" transform="translate(0 5)" />
        <rect x="616" y="54" width="222" height="148" rx="10" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="2.5" />
        <rect x="624" y="62" width="206" height="132" rx="6" fill="none" stroke="#60a5fa" stroke-opacity="0.45" stroke-width="1.2" />
        <rect x="606" y="72" width="16" height="112" rx="3" fill="#111827" />
        <line x1="594" y1="88" x2="610" y2="88" stroke="#eab308" stroke-width="5.5" stroke-linecap="round" />
        <line x1="594" y1="128" x2="610" y2="128" stroke="#94a3b8" stroke-width="5.5" stroke-linecap="round" />
        <line x1="594" y1="168" x2="610" y2="168" stroke="#eab308" stroke-width="5.5" stroke-linecap="round" />
        <text x="631" y="94" font-size="17" font-weight="800" fill="#ffffff">S</text>
        <text x="631" y="132" font-size="16" font-weight="700" fill="#cbd5e1">+</text>
        <text x="631" y="145" font-size="10.5" font-weight="700" fill="#fde68a">пусто</text>
        <text x="631" y="174" font-size="18" font-weight="800" fill="#ffffff">−</text>
        <line x1="594" y1="121" x2="608" y2="135" stroke="#ef4444" stroke-width="2.2" />
        <line x1="608" y1="121" x2="594" y2="135" stroke="#ef4444" stroke-width="2.2" />

        <rect x="690" y="84" width="44" height="18" rx="2.5" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.5" />
        <text x="712" y="97" text-anchor="middle" font-size="10.5" font-weight="700" fill="#f8fafc">30k</text>
        <rect x="690" y="150" width="44" height="18" rx="2.5" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.5" />
        <text x="712" y="163" text-anchor="middle" font-size="10.5" font-weight="700" fill="#f8fafc">7.5k</text>
        <text x="712" y="131" text-anchor="middle" font-size="12" font-weight="700" fill="#bfdbfe">1 : 5</text>

        <rect x="792" y="68" width="62" height="120" rx="6" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.2" />
        <line x1="792" y1="128" x2="854" y2="128" stroke="#1e3a8a" stroke-width="2" />
        <circle cx="822" cy="100" r="14" fill="#cbd5e1" stroke="#475569" stroke-width="2" />
        <line x1="814" y1="92" x2="830" y2="108" stroke="#475569" stroke-width="2.5" />
        <line x1="830" y1="92" x2="814" y2="108" stroke="#475569" stroke-width="2.5" />
        <text x="784" y="105" text-anchor="end" font-size="14" font-weight="800" fill="#ffffff">VCC</text>
        <circle cx="822" cy="156" r="14" fill="#cbd5e1" stroke="#475569" stroke-width="2" />
        <line x1="814" y1="148" x2="830" y2="164" stroke="#475569" stroke-width="2.5" />
        <line x1="830" y1="148" x2="814" y2="164" stroke="#475569" stroke-width="2.5" />
        <text x="784" y="161" text-anchor="end" font-size="14" font-weight="800" fill="#ffffff">GND</text>
      </g>
    `;
  }

  /* Векторный крупный план Voltage Sensor (исправлены интервалы 30 кОм / VCC и 7,5 кОм / GND) */
  function renderVsensorCropSvg(focus, accentColor) {
    const isScrew = focus === "vcc" || focus === "gnd";
    const ring = {
      vcc:   { x: 344, y: 118, label: "Винт VCC (вход 0…5 В)" },
      gnd:   { x: 344, y: 204, label: "Винт GND (земля входа)" },
      s:     { x: 92, y: 106, label: "Штырь S (выход 0…1 В)" },
      minus: { x: 92, y: 218, label: "Штырь «−» (земля выхода)" },
    }[focus];
    const col = accentColor === "#151922" ? "#0f766e" : accentColor;
    return `
      <svg viewBox="0 0 460 310" class="lw-crop-svg" role="img" aria-label="${esc(ring.label)}">
        <rect width="460" height="310" fill="#f1f5f9" />
        <text x="230" y="30" text-anchor="middle" font-size="13.5" font-weight="700" fill="#334155">Voltage Sensor 1:5 (ориентируйся по надписям на модуле)</text>
        <rect x="106" y="48" width="278" height="214" rx="12" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="3" />

        <!-- 3 штыря слева -->
        <rect x="96" y="76" width="20" height="162" rx="4" fill="#111827" />
        <line x1="64" y1="106" x2="102" y2="106" stroke="#eab308" stroke-width="8" stroke-linecap="round" />
        <line x1="64" y1="162" x2="102" y2="162" stroke="#94a3b8" stroke-width="8" stroke-linecap="round" />
        <line x1="64" y1="218" x2="102" y2="218" stroke="#eab308" stroke-width="8" stroke-linecap="round" />
        <text x="124" y="114" font-size="22" font-weight="800" fill="#ffffff">S</text>
        <text x="124" y="168" font-size="20" font-weight="700" fill="#cbd5e1">+</text>
        <text x="122" y="185" font-size="11.5" font-weight="700" fill="#fde68a">пусто</text>
        <text x="124" y="226" font-size="24" font-weight="800" fill="#ffffff">−</text>
        <circle cx="78" cy="162" r="13" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="4 3" />

        <!-- Резисторы делителя строго по центру, без касания VCC/GND -->
        <rect x="172" y="106" width="60" height="24" rx="3" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.8" />
        <text x="202" y="122" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">30 кОм</text>
        <rect x="172" y="186" width="60" height="24" rx="3" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.8" />
        <text x="202" y="202" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">7,5 кОм</text>

        <!-- Подписи VCC / GND справа от резисторов (зазор > 18 px) -->
        <text x="298" y="124" text-anchor="end" font-size="17" font-weight="800" fill="#ffffff">VCC</text>
        <text x="298" y="210" text-anchor="end" font-size="17" font-weight="800" fill="#ffffff">GND</text>

        <!-- Синий винтовой клеммник справа -->
        <rect x="308" y="70" width="84" height="172" rx="8" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5" />
        <line x1="308" y1="156" x2="392" y2="156" stroke="#1e3a8a" stroke-width="2.5" />
        <circle cx="344" cy="118" r="20" fill="#e2e8f0" stroke="#475569" stroke-width="2.5" />
        <line x1="332" y1="106" x2="356" y2="130" stroke="#475569" stroke-width="3" />
        <line x1="356" y1="106" x2="332" y2="130" stroke="#475569" stroke-width="3" />
        <circle cx="344" cy="204" r="20" fill="#e2e8f0" stroke="#475569" stroke-width="2.5" />
        <line x1="332" y1="192" x2="356" y2="216" stroke="#475569" stroke-width="3" />
        <line x1="356" y1="192" x2="332" y2="216" stroke="#475569" stroke-width="3" />

        <circle cx="${ring.x}" cy="${ring.y}" r="27" fill="${col}" fill-opacity="0.18" stroke="#ffffff" stroke-width="7" />
        <circle cx="${ring.x}" cy="${ring.y}" r="27" fill="none" stroke="${col}" stroke-width="4" class="lw-pulse-ring" />
        <rect x="${isScrew ? 182 : 34}" y="274" width="268" height="28" rx="8" fill="${col}" />
        <text x="${isScrew ? 316 : 168}" y="293" text-anchor="middle" font-size="13.5" font-weight="700" fill="#ffffff">${esc(ring.label)}</text>
      </svg>
    `;
  }

  /* Векторная схема мультиметра (режим DC V, гнёзда COM и V/Ω, запрет A/10A) */
  function renderMultimeterSvg() {
    return `
      <svg viewBox="0 0 460 310" class="lw-crop-svg" role="img" aria-label="Настройка мультиметра: DC V 20 В, щупы в COM и V/Ω">
        <rect width="460" height="310" fill="#f1f5f9" />
        <!-- Корпус мультиметра -->
        <rect x="135" y="14" width="190" height="282" rx="18" fill="#1e293b" stroke="#0f172a" stroke-width="3" />
        <rect x="155" y="30" width="150" height="58" rx="6" fill="#d9f99d" stroke="#475569" stroke-width="2" />
        <text x="292" y="72" text-anchor="end" font-family="Consolas, monospace" font-size="30" font-weight="800" fill="#0f172a">0.98 V</text>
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
        <text x="394" y="221" text-anchor="middle" font-size="11" fill="#fee2e2">на штырь S</text>

        <rect x="336" y="242" width="116" height="46" rx="8" fill="#0f172a" />
        <text x="394" y="261" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ffffff">Чёрный → COM</text>
        <text x="394" y="277" text-anchor="middle" font-size="11" fill="#cbd5e1">на землю «−»</text>
      </svg>
    `;
  }

  /* Мини-схема типов наконечников и зажима винта (для шага подготовки) */
  function renderConnectorsGuideSvg() {
    return `
      <svg viewBox="0 0 720 124" class="lw-conn-svg" role="img" aria-label="Типы наконечников: мама на штырь, папа в отверстие, металл под прижим винта">
        <rect width="720" height="124" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
        <!-- 1. Мама -->
        <text x="120" y="24" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">«Мама» → на штырь</text>
        <rect x="44" y="48" width="52" height="22" rx="3" fill="#1e293b" />
        <rect x="92" y="54" width="8" height="10" fill="#cbd5e1" />
        <line x1="18" y1="59" x2="44" y2="59" stroke="#0f766e" stroke-width="5" />
        <text x="120" y="64" text-anchor="middle" font-size="16" font-weight="800" fill="#0f766e">→</text>
        <line x1="142" y1="59" x2="178" y2="59" stroke="#eab308" stroke-width="6" stroke-linecap="round" />
        <rect x="178" y="42" width="22" height="34" rx="3" fill="#1d4ed8" />
        <text x="120" y="102" text-anchor="middle" font-size="11.5" fill="#475569">Надевается на металлический штырь Discovery / датчика</text>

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
        <text x="360" y="102" text-anchor="middle" font-size="11.5" fill="#475569">Вставляется в гнездо PinLab и белой макетной платы</text>

        <line x1="480" y1="14" x2="480" y2="110" stroke="#e2e8f0" stroke-width="1.5" />

        <!-- 3. Винт клеммника -->
        <text x="600" y="24" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">Винтовая клемма</text>
        <line x1="504" y1="64" x2="532" y2="64" stroke="#15803d" stroke-width="5" />
        <rect x="532" y="55" width="30" height="18" rx="3" fill="#1e293b" />
        <line x1="562" y1="64" x2="606" y2="64" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round" />
        <rect x="594" y="38" width="52" height="44" rx="5" fill="#2563eb" stroke="#1e3a8a" stroke-width="2" />
        <rect x="604" y="56" width="28" height="16" rx="2" fill="#e2e8f0" stroke="#475569" stroke-width="1.5" />
        <text x="668" y="68" font-size="11.5" font-weight="700" fill="#15803d">под винт</text>
        <text x="600" y="102" text-anchor="middle" font-size="11.5" fill="#475569">Вставляй металл в боковой ввод под прижим, не в шлиц</text>
      </svg>
    `;
  }

  function renderCropCard(cropId, stepBadge, accentColor) {
    const c = CROPS[cropId];
    if (!c) return "";
    const ringCol = accentColor === "#151922" ? "#f59e0b" : accentColor;
    let mediaHtml = "";
    if (c.kind === "vsensor") {
      mediaHtml = renderVsensorCropSvg(c.focus, accentColor);
    } else if (c.kind === "multimeter") {
      mediaHtml = renderMultimeterSvg();
    } else {
      let extraSvg = "";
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
          <rect x="${bx}" y="${by}" width="178" height="24" rx="6" fill="#7f1d1d" fill-opacity="0.94" stroke="#fca5a5" stroke-width="1" />
          <text x="${bx + 89}" y="${by + 16}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#ffffff">${esc(c.warnPin.label)}</text>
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
    let moduleConfirmed = false;
    let pendingModeSwitch = null;

    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
      if (saved && MODES[saved.modeKey]) {
        modeKey = saved.modeKey;
        const maxIdx = MODES[modeKey].steps.length - 1;
        stepIdx = Math.max(0, Math.min(maxIdx, Number(saved.stepIdx) || 0));
        moduleConfirmed = Boolean(saved.moduleConfirmed);
      }
    } catch { /* ignore storage errors */ }

    function saveState() {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ modeKey, stepIdx, moduleConfirmed }));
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
          const text = `Провод ${aw.num}: ${aw.fromName} → ${aw.toName}`;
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
      const m = getMode();
      const st = getStep();
      const activeId = getActiveWireId();
      const activeWire = activeId ? getWire(activeId) : null;

      if (showAll) {
        if (!activeWire) {
          return `<div class="lw-crops-placeholder">Наведи курсор или нажми на любой провод выше (или на кнопку в списке проводов ниже) – здесь откроются крупные фрагменты обоих его концов.</div>`;
        }
        return `
          <div class="lw-crops-grid">
            ${renderCropCard(activeWire.fromCrop, `Провод ${activeWire.num} · Конец 1 (откуда)`, activeWire.color)}
            ${renderCropCard(activeWire.toCrop, `Провод ${activeWire.num} · Конец 2 (куда)`, activeWire.color)}
          </div>
        `;
      }

      if (st.type === "wire") {
        const w = getWire(st.wireId);
        const target = activeWire || w;
        return `
          <div class="lw-crops-grid">
            ${renderCropCard(target.fromCrop, `Провод ${target.num} · Конец 1 (откуда)`, target.color)}
            ${renderCropCard(target.toCrop, `Провод ${target.num} · Конец 2 (куда)`, target.color)}
          </div>
        `;
      }

      if (activeWire) {
        return `
          <div class="lw-crops-grid">
            ${renderCropCard(activeWire.fromCrop, `Выбран провод ${activeWire.num} · Конец 1`, activeWire.color)}
            ${renderCropCard(activeWire.toCrop, `Выбран провод ${activeWire.num} · Конец 2`, activeWire.color)}
          </div>
        `;
      }

      if (st.type === "multimeter") {
        if (m.showVsensor) {
          return `
            <div class="lw-crops-grid">
              ${renderCropCard("multimeter_guide", "1. Настройка прибора · DC V, COM и V/Ω", "#0f766e")}
              ${renderCropCard("bb_minus_5", "2. Чёрный щуп COM → свободное отв. 5", "#151922")}
            </div>
            <div class="lw-crops-grid" style="margin-top:12px">
              ${renderCropCard("vs_pin_s", "3. Красный щуп V/Ω → штырь S (0…1,0 В)", "#1d4ed8")}
              ${renderCropCard("launch_knob", "4. Крути эту ручку во время замера", "#15803d")}
            </div>
          `;
        }
        return `
          <div class="lw-crops-grid">
            ${renderCropCard("multimeter_guide", "1. Настройка прибора · DC V, COM и V/Ω", "#0f766e")}
            ${renderCropCard("pinlab_pot_mid", "2. Красный щуп V/Ω → движок (отв. 4): 0…3,0 В", "#15803d")}
          </div>
        `;
      }

      if (st.type === "launch") {
        return `
          <div class="lw-crops-grid">
            ${renderCropCard("launch_knob", "Действие · Крутить эту ручку", "#15803d")}
            ${renderCropCard("launch_leds", "Результат · 4 LED на Discovery", "#1d4ed8")}
          </div>
        `;
      }

      return "";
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
        if (activeNode && activeNode !== wiresLayer.lastElementChild) {
          wiresLayer.appendChild(activeNode);
        }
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
      const m = getMode();
      const st = getStep();
      const visibleIds = getVisibleWireIds();
      const activeId = getActiveWireId();
      const currentWireId = getCurrentWireId();
      const hasFocus = Boolean(activeId);

      let minusCount = 0;
      let plusCount = 0;
      visibleIds.forEach((id) => {
        const w = getWire(id);
        if (w?.rails) {
          minusCount = Math.max(minusCount, w.rails.minus);
          plusCount = Math.max(plusCount, w.rails.plus);
        }
      });

      let railsLayer = "";
      if (m.showVsensor && (minusCount > 0 || plusCount > 0)) {
        const mEnd = st.type === "multimeter" && !showAll ? 5 : minusCount;
        if (mEnd > 0) {
          const wBar = Math.max(18, (mEnd - 1) * 12 + 18);
          railsLayer += `<rect x="897" y="787" width="${wBar}" height="15" rx="6" fill="#0284c7" fill-opacity="0.28" stroke="#0284c7" stroke-width="2" />`;
        }
        if (plusCount > 0) {
          const wBar = Math.max(18, (plusCount - 1) * 12 + 18);
          railsLayer += `<rect x="897" y="800" width="${wBar}" height="15" rx="6" fill="#dc2626" fill-opacity="0.28" stroke="#dc2626" stroke-width="2" />`;
        }
      }

      let boardLayer = m.showVsensor ? renderBenchVsensorSvg() : "";
      if (st.type === "prep" && !showAll) {
        boardLayer += `
          <g class="lw-prep-callouts">
            <rect x="64" y="180" width="234" height="32" rx="8" fill="#0f172a" fill-opacity="0.92" />
            <text x="181" y="201" text-anchor="middle" font-size="14.5" font-weight="700" fill="#ffffff">1. Плата STM32F407G-DISC1</text>
            <rect x="1170" y="264" width="268" height="32" rx="8" fill="#0f172a" fill-opacity="0.92" />
            <text x="1304" y="285" text-anchor="middle" font-size="14.5" font-weight="700" fill="#ffffff">2. Стенд PinLab + макетка</text>
            <circle cx="${PTS.disc_usb.x}" cy="${PTS.disc_usb.y}" r="22" fill="#ef4444" fill-opacity="0.16" stroke="#ef4444" stroke-width="3" stroke-dasharray="5 3" />
            <rect x="306" y="236" width="206" height="28" rx="7" fill="#991b1b" />
            <text x="409" y="255" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">USB отключён на время сборки</text>
            <circle cx="${PTS.pinlab_knob.x}" cy="${PTS.pinlab_knob.y}" r="34" fill="#15803d" fill-opacity="0.16" stroke="#15803d" stroke-width="3" />
            <rect x="536" y="892" width="264" height="28" rx="7" fill="#166534" />
            <text x="668" y="911" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">Ручка встроенного потенциометра</text>
          </g>
        `;
      }

      let checkLayer = "";
      if (!showAll && st.type === "teacher") {
        checkLayer = `
          <g class="lw-check-layer">
            <circle cx="${PTS.disc_usb.x}" cy="${PTS.disc_usb.y}" r="24" fill="#ef4444" fill-opacity="0.2" stroke="#ef4444" stroke-width="3.5" />
            <rect x="306" y="234" width="224" height="30" rx="8" fill="#991b1b" />
            <text x="418" y="254" text-anchor="middle" font-size="13.5" font-weight="700" fill="#ffffff">USB отключён – позови препода</text>
            <circle cx="${PTS.vs_plus.x}" cy="${PTS.vs_plus.y}" r="14" fill="#fef3c7" fill-opacity="0.4" stroke="#d97706" stroke-width="3" />
            <rect x="334" y="112" width="242" height="30" rx="8" fill="#92400e" />
            <text x="455" y="132" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">Средний штырь «+» пустой</text>
            <circle cx="${PTS.disc_pa0.x}" cy="${PTS.disc_pa0.y}" r="14" fill="#fef3c7" fill-opacity="0.45" stroke="#d97706" stroke-width="3" stroke-dasharray="5 3" />
            <rect x="148" y="534" width="194" height="30" rx="8" fill="#92400e" />
            <text x="245" y="554" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">PA0 пока не подключён</text>
          </g>
        `;
      } else if (!showAll && st.type === "multimeter") {
        if (m.showVsensor) {
          checkLayer = `
            <g class="lw-check-layer">
              <circle cx="${PTS.disc_usb.x}" cy="${PTS.disc_usb.y}" r="24" fill="#15803d" fill-opacity="0.2" stroke="#15803d" stroke-width="3.5" />
              <rect x="306" y="234" width="222" height="30" rx="8" fill="#166534" />
              <text x="417" y="254" text-anchor="middle" font-size="13.5" font-weight="700" fill="#ffffff">1. Вставь Mini-USB на замер</text>
              <circle cx="${PTS.bb_m5.x}" cy="${PTS.bb_m5.y}" r="10" fill="#0f172a" fill-opacity="0.3" stroke="#ffffff" stroke-width="3" />
              <rect x="976" y="778" width="260" height="30" rx="8" fill="#0f172a" />
              <text x="1106" y="798" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">Щуп COM → свободное отв. 5 («−»)</text>
              <circle cx="${PTS.vs_s.x}" cy="${PTS.vs_s.y}" r="13" fill="#1d4ed8" fill-opacity="0.25" stroke="#ffffff" stroke-width="4" />
              <circle cx="${PTS.vs_s.x}" cy="${PTS.vs_s.y}" r="13" fill="none" stroke="#1d4ed8" stroke-width="3" class="lw-pulse-ring" />
              <rect x="278" y="68" width="298" height="36" rx="9" fill="#1d4ed8" />
              <text x="427" y="91" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">Красный щуп (V/Ω) → S: жди 0…1,0 В</text>
              <circle cx="${PTS.disc_pa0.x}" cy="${PTS.disc_pa0.y}" r="14" fill="#fef3c7" fill-opacity="0.5" stroke="#d97706" stroke-width="3" stroke-dasharray="5 3" />
              <rect x="148" y="534" width="184" height="30" rx="8" fill="#92400e" />
              <text x="240" y="554" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">PA0 пока свободен</text>
            </g>
          `;
        } else {
          checkLayer = `
            <g class="lw-check-layer">
              <circle cx="${PTS.disc_usb.x}" cy="${PTS.disc_usb.y}" r="24" fill="#15803d" fill-opacity="0.2" stroke="#15803d" stroke-width="3.5" />
              <rect x="306" y="234" width="222" height="30" rx="8" fill="#166534" />
              <text x="417" y="254" text-anchor="middle" font-size="13.5" font-weight="700" fill="#ffffff">После осмотра: USB на замер</text>
              <circle cx="${PTS.pot_mid.x}" cy="${PTS.pot_mid.y}" r="11" fill="#15803d" fill-opacity="0.25" stroke="#ffffff" stroke-width="4" />
              <circle cx="${PTS.pot_mid.x}" cy="${PTS.pot_mid.y}" r="11" fill="none" stroke="#15803d" stroke-width="3" class="lw-pulse-ring" />
              <rect x="914" y="686" width="290" height="34" rx="8" fill="#15803d" />
              <text x="1059" y="708" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ffffff">Щуп V/Ω → движок (отв. 4): 0…3,0 В</text>
              <circle cx="${PTS.disc_pa0.x}" cy="${PTS.disc_pa0.y}" r="14" fill="#fef3c7" fill-opacity="0.5" stroke="#d97706" stroke-width="3" stroke-dasharray="5 3" />
              <rect x="148" y="534" width="184" height="30" rx="8" fill="#92400e" />
              <text x="240" y="554" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">PA0 пока свободен</text>
            </g>
          `;
        }
      } else if (!showAll && st.type === "launch") {
        checkLayer = `
          <g class="lw-check-layer">
            <circle cx="${PTS.pinlab_knob.x}" cy="${PTS.pinlab_knob.y}" r="36" fill="#16a34a" fill-opacity="0.22" stroke="#ffffff" stroke-width="6" />
            <circle cx="${PTS.pinlab_knob.x}" cy="${PTS.pinlab_knob.y}" r="36" fill="none" stroke="#16a34a" stroke-width="4" class="lw-pulse-ring" />
            <rect x="520" y="894" width="256" height="32" rx="8" fill="#166534" />
            <text x="648" y="915" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">Крутить эту чёрную ручку</text>
            <circle cx="${PTS.pinlab_trim.x}" cy="${PTS.pinlab_trim.y}" r="22" fill="#ef4444" fill-opacity="0.22" stroke="#ef4444" stroke-width="3.5" />
            <line x1="${PTS.pinlab_trim.x - 14}" y1="${PTS.pinlab_trim.y - 14}" x2="${PTS.pinlab_trim.x + 14}" y2="${PTS.pinlab_trim.y + 14}" stroke="#ef4444" stroke-width="3.5" />
            <line x1="${PTS.pinlab_trim.x}" y1="${PTS.pinlab_trim.y - 22}" x2="${PTS.pinlab_trim.x}" y2="306" stroke="#ef4444" stroke-width="2.2" stroke-dasharray="5 3" />
            <rect x="1152" y="274" width="292" height="32" rx="8" fill="#991b1b" />
            <text x="1298" y="295" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">Не крутить – это контраст LCD</text>
            <circle cx="${PTS.disc_b1.x}" cy="${PTS.disc_b1.y}" r="20" fill="#ef4444" fill-opacity="0.2" stroke="#ef4444" stroke-width="3" />
            <line x1="${PTS.disc_b1.x - 13}" y1="${PTS.disc_b1.y - 13}" x2="${PTS.disc_b1.x + 13}" y2="${PTS.disc_b1.y + 13}" stroke="#ef4444" stroke-width="3" />
            <rect x="56" y="704" width="164" height="28" rx="7" fill="#991b1b" />
            <text x="138" y="723" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">User (B1) не нажимать</text>
            <circle cx="${PTS.disc_ld4.x}" cy="${PTS.disc_ld4.y}" r="8" fill="#22c55e" stroke="#ffffff" stroke-width="2" />
            <circle cx="${PTS.disc_ld3.x}" cy="${PTS.disc_ld3.y}" r="8" fill="#f97316" stroke="#ffffff" stroke-width="2" />
            <circle cx="${PTS.disc_ld5.x}" cy="${PTS.disc_ld5.y}" r="8" fill="#ef4444" stroke="#ffffff" stroke-width="2" />
            <circle cx="${PTS.disc_ld6.x}" cy="${PTS.disc_ld6.y}" r="8" fill="#3b82f6" stroke="#ffffff" stroke-width="2" />
            <rect x="234" y="722" width="176" height="28" rx="7" fill="#0f172a" fill-opacity="0.92" />
            <text x="322" y="741" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">4 LED: PD12 → PD15</text>
          </g>
        `;
      }

      const visibleWires = visibleIds.map(getWire).filter(Boolean);
      const ordered = visibleWires.slice().sort((a, b) => (a.id === activeId ? 1 : b.id === activeId ? -1 : a.num - b.num));
      const wiresLayer = ordered.map((w) => {
        const isActive = w.id === activeId;
        const isCurrent = w.id === currentWireId;
        const isDimmed = hasFocus && !isActive;
        const cls = ["lw-wire", isActive ? "is-active" : "", isCurrent ? "is-current" : "", isDimmed ? "is-dimmed" : ""].filter(Boolean).join(" ");
        const aria = `Провод ${w.num} (${w.colorName}): ${w.fromName} → ${w.toName}`;
        return `
          <g class="${cls}" data-wire-id="${w.id}" role="button" tabindex="0" aria-label="${esc(aria)}" aria-pressed="${String(pinnedWireId === w.id)}">
            <path class="lw-wire-hit" d="${w.path}" fill="none" stroke="transparent" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" />
            <path class="lw-wire-halo" d="${w.path}" fill="none" stroke="${w.halo}" stroke-width="${isActive ? 13.5 : 9.5}" stroke-linecap="round" stroke-linejoin="round" />
            <path class="lw-wire-core" d="${w.path}" fill="none" stroke="${w.color}" stroke-width="${isActive ? 7.5 : 4.8}" stroke-linecap="round" stroke-linejoin="round" />
          </g>
        `;
      }).join("");

      const { contactsHtml, labelHtml } = buildContactsAndLabelSvg();

      return `
        <svg viewBox="0 0 1600 980" class="lw-bench-svg" role="region" aria-label="Интерактивная сборка ЛБ2 поверх реальных фотографий стенда">
          <image href="${IMG_BASE}lb2_bench_base.jpg" width="1600" height="980" />
          <g class="lw-layer-boards">${boardLayer}</g>
          <g class="lw-layer-rails">${railsLayer}</g>
          <g class="lw-layer-wires">${wiresLayer}</g>
          <g class="lw-layer-contacts">${contactsHtml}</g>
          <g class="lw-layer-checks">${checkLayer}</g>
          <g class="lw-layer-labels">${labelHtml}</g>
        </svg>
      `;
    }

    function renderStepBodyHtml() {
      const m = getMode();
      const st = getStep();

      if (showAll) {
        return `
          <h4 class="lw-step-h">Общий вид всей сборки (${wirePlural(m.totalWires)})</h4>
          <p class="lw-step-lead">Наведи курсор или коснись любого провода на фото (либо нажми его кнопку в списке проводов ниже) – путь и оба конца провода подсветятся, остальные линии приглушатся, а ниже откроются крупные фрагменты контактов.</p>
        `;
      }

      if (st.type === "prep") {
        const moduleCheck = m.showVsensor ? `
          <div class="lw-module-alert">
            <div class="lw-module-alert-h">Обязательная проверка модуля перед началом</div>
            <p>На приложенном фото на макетной плате лежит <b>датчик тока ACS712T ELC-20A</b> (8-выводная микросхема <code>U1</code>, выводы <code>GND / OUT / VCC</code>, клеммы <code>IP+ / IP−</code>). Его <b>нельзя ставить вместо делителя напряжения</b>: два его винта замкнуты внутри низкоомным медным проводником (~1,2 мОм). При повороте ручки к +5 В это вызовет опасный ток через потенциометр (а между +5 В и GND – немедленное короткое замыкание).</p>
            <div class="lw-compare-grid">
              <figure class="lw-compare-card is-wrong">
                <img src="${IMG_BASE}crop_wrong_acs712.jpg" alt="Датчик тока ACS712 с микросхемой U1 – не подходит для ЛБ2">
                <figcaption><b>Не подходит (твоё фото): ACS712</b> – есть 8-выводная микросхема <code>U1</code>, подписи <code>GND / OUT / VCC</code> (цвет клеммника бывает разным – смотри именно на чип и подписи).</figcaption>
              </figure>
              <figure class="lw-compare-card is-right">
                <img src="${IMG_BASE}crop_real_vsensor.jpg" alt="Датчик напряжения Voltage Sensor 1:5 без микросхемы">
                <figcaption><b>Нужен для ЛБ2: Voltage Sensor 1:5</b> – маленькая квадратная плата <b>без микросхемы</b> (только 2 резистора 30 кОм и 7,5 кОм), 2 винта <code>VCC / GND</code> и 3 штыря <code>S / + / −</code>.</figcaption>
              </figure>
            </div>
            <label class="lw-confirm-check">
              <input type="checkbox" data-action="confirm-module" ${moduleConfirmed ? "checked" : ""}>
              <span>Проверил свой модуль: на столе именно <b>Voltage Sensor 1:5</b> (без микросхемы U1, есть подписи <code>S / + / −</code> и <code>VCC / GND</code>).</span>
            </label>
            <div class="lw-compare-actions">
              <button type="button" class="lw-btn lw-btn-switch3v" data-mode="direct3v">Нет Voltage Sensor? Перейти на резерв от 3V (3 провода)</button>
            </div>
          </div>
        ` : `
          <div class="lw-prep-note">
            Этот резервный режим использует только <b>STM32F407G-DISC1</b> и встроенный потенциометр на <b>PinLab</b> (3 провода от шины 3V). Провод 5V и синий датчик не используются.
          </div>
        `;

        return `
          <h4 class="lw-step-h">${esc(st.title)}</h4>
          ${moduleCheck}
          <ol class="lw-simple-list" style="margin-top:12px">
            <li><b>Отключи кабель USB</b> от Discovery и от PinLab. Все провода подключай только без питания.</li>
            <li><b>Расположи платы так же, как на фото выше:</b> Discovery разъёмом Mini-USB вверх, PinLab логотипом PinLab вправо вверх.</li>
            <li><b>Гнёзда <code>+3.3</code> и <code>GND</code></b> рядом с радиомодулем на PinLab оставь пустыми – питание здесь идёт только от Discovery.</li>
            <li><b>Подготовь провода (${esc(m.wireInventory)}):</b></li>
          </ol>
          <div class="lw-conn-wrap">${renderConnectorsGuideSvg()}</div>
        `;
      }

      if (st.type === "wire") {
        const w = getWire(st.wireId);
        return `
          <div class="lw-wire-step">
            <div class="lw-wire-swatch-row">
              <span class="lw-swatch" style="background:${w.color};${w.color === "#151922" ? "box-shadow:0 0 0 2px #ffffff, 0 0 0 3.5px #151922;" : ""}"></span>
              <b>Возьми ${esc(w.colorName)} провод</b>
              <span class="lw-conn-pill">тип: ${esc(w.connector)}</span>
              ${w.needsConfirm ? '<span class="lw-confirm-pill">проверь подпись на своём датчике</span>' : ""}
            </div>
            <ul class="lw-action-lines">
              <li><b>Один конец вставь сюда</b> – ${esc(w.actionFrom)}.</li>
              <li><b>Второй конец вставь сюда</b> – ${esc(w.actionTo)}.</li>
            </ul>
            <p class="lw-term-box"><b>Пояснение:</b> ${esc(w.term)}</p>
          </div>
        `;
      }

      if (st.type === "teacher") {
        return `
          <h4 class="lw-step-h">${esc(st.title)}</h4>
          <p class="lw-step-lead">Провода 1–7 подключены, вход <b>PA0</b> пока свободен. До первого включения USB выполни осмотр и пригласи преподавателя:</p>
          <ul class="lw-checklist">
            <li><b>USB отключён:</b> кабель не вставлен ни в Discovery, ни в PinLab. Гнёзда <code>+3.3</code> и <code>GND</code> на PinLab свободны.</li>
            <li><b>Прозвонка без питания (мультиметр в режиме Ω):</b> проверь, что между красной шиной «+» и синей «−» нет короткого замыкания (сопротивление не около 0 Ом; конечное сопротивление потенциометра – норма).</li>
            <li><b>Датчик проверен:</b> средний штырь <code>+</code> на Voltage Sensor пустой; винты <code>VCC</code> и <code>GND</code> затянуты по металлу, провода не касаются друг друга.</li>
            <li><b>Вызов преподавателя (по методичке ЛР2):</b> покажи схему преподавателю <b>перед первым подключением USB</b>.</li>
          </ul>
        `;
      }

      if (st.type === "multimeter") {
        if (m.showVsensor) {
          return `
            <h4 class="lw-step-h">${esc(st.title)}</h4>
            <p class="lw-step-lead">После осмотра преподавателем проверим напряжение на выходе <code>S</code>, пока <code>PA0</code> ещё свободен:</p>
            <ol class="lw-simple-list">
              <li><b>Настрой мультиметр на постоянное напряжение (DC V, предел 20 В):</b> чёрный провод в гнездо <code>COM</code>, красный – в гнездо <code>V/Ω</code> (<b>никогда не в <code>A</code> или <code>10A</code></b>).</li>
              <li><b>Подключи Mini-USB к Discovery.</b> Чёрный щуп (<code>COM</code>) соедини со <b>свободным отверстием 5</b> синей шины «−» (отверстия 1–4 уже заняты; либо прижми к винту <code>GND</code>).</li>
              <li><b>Измерь три точки красным щупом (<code>V/Ω</code>), поворачивая большую чёрную ручку потенциометра от упора до упора:</b>
                <ul>
                  <li>красная шина «+» → около <b>5,0 В</b>;</li>
                  <li>винт <code>VCC</code> на датчике (движок) → плавно меняется от <b>0,0 В до ~5,0 В</b>;</li>
                  <li>штырь <code>S</code> на датчике → плавно меняется от <b>0,00 В до ~1,00 В</b> (в 5 раз меньше).</li>
                </ul>
              </li>
              <li><b>При отклонении остановись:</b> если на <code>S</code> больше ~1,1 В, около 5 В или напряжение не меняется – вынь USB и проверь датчик и проводку.</li>
              <li><b>Запомни и вынь Mini-USB обратно!</b> Полезно также измерить напряжение между <code>3V</code> и <code>GND</code> на Discovery (обычно ~3,0 В) – это реальное <code>VREF_MV</code>. Только после отключения USB переходи к проводу 8 (<code>PA0</code>).</li>
            </ol>
          `;
        }
        return `
          <h4 class="lw-step-h">${esc(st.title)}</h4>
          <p class="lw-step-lead">Подключены земля и питание <code>3V</code>, вход <b>PA0</b> пока свободен:</p>
          <ol class="lw-simple-list">
            <li><b>Осмотр без питания:</b> проверь, что красный провод стоит строго на <code>3V</code> (3-й ряд на P2), а не на <code>5V</code>. Покажи сборку преподавателю перед первым включением USB.</li>
            <li><b>Настрой мультиметр на DC V (предел 20 В):</b> чёрный провод в <code>COM</code>, красный – в <code>V/Ω</code> (не в <code>A / 10A</code>).</li>
            <li><b>Подключи Mini-USB к Discovery:</b> чёрный щуп прижми к <code>GND</code>, красный – к среднему отверстию потенциометра (4-е сверху, движок). Плавно покрути большую чёрную ручку: напряжение должно меняться от <b>0,0 В до ~3,0 В</b> (не выше питания платы).</li>
            <li><b>После проверки вынь Mini-USB обратно</b> и переходи к проводу 3 (подключение <code>PA0</code>).</li>
          </ol>
        `;
      }

      const thresholdsHtml = m.showVsensor
        ? `
          <tr><td><code>voltage_mv &gt; 200 мВ</code></td><td>ориентир ~1 В до делителя</td><td><b>LD4 (PD12)</b> – зелёный</td></tr>
          <tr><td><code>voltage_mv &gt; 400 мВ</code></td><td>ориентир ~2 В до делителя</td><td>+ <b>LD3 (PD13)</b> – оранжевый</td></tr>
          <tr><td><code>voltage_mv &gt; 600 мВ</code></td><td>ориентир ~3 В до делителя</td><td>+ <b>LD5 (PD14)</b> – красный</td></tr>
          <tr><td><code>voltage_mv &gt; 800 мВ</code></td><td>ориентир ~4 В до делителя</td><td>+ <b>LD6 (PD15)</b> – синий (горят все 4)</td></tr>
        `
        : `
          <tr><td><code>voltage_mv &gt; 200 мВ</code></td><td>~0,2 В на движке</td><td><b>LD4 (PD12)</b> – зелёный</td></tr>
          <tr><td><code>voltage_mv &gt; 400 мВ</code></td><td>~0,4 В на движке</td><td>+ <b>LD3 (PD13)</b> – оранжевый</td></tr>
          <tr><td><code>voltage_mv &gt; 600 мВ</code></td><td>~0,6 В на движке</td><td>+ <b>LD5 (PD14)</b> – красный</td></tr>
          <tr><td><code>voltage_mv &gt; 800 мВ</code></td><td>~0,8 В на движке</td><td>+ <b>LD6 (PD15)</b> – синий (в первой трети хода)</td></tr>
        `;

      return `
        <h4 class="lw-step-h">${esc(st.title)}</h4>
        <ol class="lw-simple-list">
          <li><b>Финальный осмотр PA0 без питания:</b> провод сидит на внутреннем ряду P1 (6-й штырь сверху, <code>PA0</code>) и не касается соседнего <code>PA1</code>. ${m.showVsensor ? "Средний штырь <code>+</code> датчика пустой." : "Провод 5V нигде не подключён."}</li>
          <li><b>Подключи Mini-USB к Discovery</b> (USB на PinLab не подключай).</li>
          <li><b>Плавно вращай большую чёрную ручку потенциометра</b> в левом нижнем углу PinLab. Маленький синий подстроечник у экрана LCD не крути (он меняет контраст дисплея). Синюю кнопку <b>User (B1)</b> на Discovery не нажимай – она сидит на том же <code>PA0</code>.</li>
          <li><b>Ожидаемая работа 4 светодиодов (включение накопительное, строго «больше»):</b></li>
        </ol>
        <div class="tablewrap"><table class="lw-mini-table">
          <thead><tr><th>Порог в коде</th><th>Номинальный ориентир</th><th>Какие LED горят</th></tr></thead>
          <tbody>${thresholdsHtml}</tbody>
        </table></div>
        <p class="lw-step-note">Точность шкалы: в коде по умолчанию <code>VREF_MV = 3300</code>, а реальное питание <code>3V</code> на Discovery бывает около 3,0 В. Из-за разницы в ~10 % при реальных 1,0 В на <code>S</code> программа может показать ~1100 мВ (и <code>voltage_in_mv</code> ~5500 мВ). Для точного совпадения подставь измеренное мультиметром напряжение <code>3V–GND</code> в константу <code>VREF_MV</code> и перепрошей плату.</p>
        <div class="lw-cubemon-box">
          <b>Что смотреть в STM32CubeMonitor:</b>
          <ol class="lw-simple-list">
            <li>Останови отладку в STM32CubeIDE (красная кнопка <b>Terminate</b>), USB оставь подключённым.</li>
            <li>В STM32CubeMonitor настрой <code>myProbe_In</code> и <code>myProbe_Out</code> на ST-LINK. В <code>myVariables</code> выбери файл <code>Debug/*.elf</code> <b>именно последней прошитой сборки</b>.</li>
            <li>На график выведи: <code>adc_raw</code> (0…4095), <code>voltage_mv</code> (мВ на PA0), ${m.showVsensor ? "<code>voltage_in_mv</code> (оценка до делителя 1:5)" : "<code>voltage_in_mv</code> в режиме 3V игнорируй"}, <code>led12_state</code>…<code>led15_state</code> (ступеньки 0 / 1000).</li>
            <li>Отдельными числовыми индикаторами (чтобы не растягивать ось графика) удобно смотреть <code>sample_count</code> (растёт на 100 в секунду) и <code>adc_read_errors</code> (в норме 0).</li>
            <li>Нажми <b>Deploy → Dashboard → START ACQUISITION</b> и плавно прокрути ручку от упора до упора.</li>
          </ol>
        </div>
      `;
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
      const needsConfirmGate = !showAll && m.showVsensor && st.type === "prep" && !moduleConfirmed;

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

      const nextLabel = (() => {
        if (showAll) return "Вернуться к текущему шагу";
        if (isLast) return "Сборка завершена";
        if (st.type === "prep") return needsConfirmGate ? "Подтверди модуль ниже, чтобы начать" : "Всё готово, к проводу 1 →";
        if (st.type === "wire") return "Подключил, дальше →";
        if (st.type === "teacher") return "Преподаватель проверил, к замеру →";
        if (st.type === "multimeter") return m.showVsensor ? "Замер 0…1 В проверен, USB вынут → провод 8" : "Замер 0…3 В проверен, USB вынут → провод 3";
        return "Проверено, дальше →";
      })();

      const switchConfirmHtml = pendingModeSwitch ? `
        <div class="lw-switch-warn" role="alert">
          <p><b>Внимание:</b> в текущей схеме уже подключены провода. Перед переключением на «${esc(MODES[pendingModeSwitch].shortLabel)}» отключи USB и сними ранее подключённые провода (особенно провод 5V).</p>
          <div class="lw-switch-warn-actions">
            <button type="button" class="lw-btn lw-btn-next" data-action="confirm-switch">Провода снял, переключить</button>
            <button type="button" class="lw-btn" data-action="cancel-switch">Остаться на текущей схеме</button>
          </div>
        </div>
      ` : "";

      const controlsHtml = `
        <div class="lw-controls">
          <button type="button" class="lw-btn lw-btn-back" data-action="back" ${!showAll && isFirst ? "disabled" : ""}>← Назад</button>
          <button type="button" class="lw-btn lw-btn-next" data-action="next" ${(!showAll && isLast) || needsConfirmGate ? "disabled" : ""}>${esc(nextLabel)}</button>
          <button type="button" class="lw-btn lw-btn-all${showAll ? " is-on" : ""}" data-action="toggle-all" aria-pressed="${String(showAll)}">${showAll ? "Пошаговый режим" : "Показать всю сборку"}</button>
        </div>
      `;

      mount.innerHTML = `
        <section class="lw-trainer" aria-label="Интерактивная пошаговая сборка ЛБ2">
          <div class="lw-topbar">
            <div class="lw-mode-switch" role="tablist" aria-label="Схема сборки ЛБ2">
              <button type="button" role="tab" aria-selected="${String(modeKey === "sensor")}" data-mode="sensor" class="lw-mode-btn${modeKey === "sensor" ? " is-on" : ""}">${esc(MODES.sensor.shortLabel)}</button>
              <button type="button" role="tab" aria-selected="${String(modeKey === "direct3v")}" data-mode="direct3v" class="lw-mode-btn${modeKey === "direct3v" ? " is-on" : ""}">${esc(MODES.direct3v.shortLabel)}</button>
            </div>
            <span class="lw-progress-text" role="status" aria-live="polite">${esc(getProgressText())}</span>
          </div>

          ${switchConfirmHtml}

          <nav class="lw-steps-strip" aria-label="Шаги сборки">${stepPillsHtml}</nav>

          <div class="lw-stage-wrap">
            ${renderBenchSvg()}
            <div data-lw-active-bar>${buildActiveWireBarHtml()}</div>
            <div class="lw-legend">
              <span><i class="lw-leg-swatch lw-leg-gnd"></i>GND (чёрный)</span>
              <span><i class="lw-leg-swatch" style="background:#dc2626"></i>${m.showVsensor ? "+5V" : "+3V"}</span>
              ${m.showVsensor ? '<span><i class="lw-leg-swatch" style="background:#ea580c"></i>+5V потенциометр</span>' : ""}
              <span><i class="lw-leg-swatch" style="background:#15803d"></i>Движок</span>
              ${m.showVsensor ? '<span><i class="lw-leg-swatch" style="background:#1d4ed8"></i>Выход S → PA0</span>' : ""}
              <span class="lw-leg-sep">Пересечение линий на фото не означает электрического соединения.</span>
            </div>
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

    mount.addEventListener("change", (e) => {
      if (e.target.matches("[data-action='confirm-module']")) {
        moduleConfirmed = e.target.checked;
        renderFull("[data-action='confirm-module']");
      }
    });

    mount.addEventListener("click", (e) => {
      const zoomBtn = e.target.closest("[data-crop-zoom]");
      if (zoomBtn) {
        openCropZoom(zoomBtn.dataset.cropZoom, zoomBtn.dataset.cropCol || "#0f766e");
        return;
      }

      const modeBtn = e.target.closest("[data-mode]");
      if (modeBtn) {
        const nextMode = modeBtn.dataset.mode;
        if (nextMode !== modeKey) {
          if (stepIdx > 0 || showAll) {
            pendingModeSwitch = nextMode;
            renderFull("[data-action='confirm-switch']");
          } else {
            modeKey = nextMode;
            stepIdx = 0;
            showAll = false;
            pinnedWireId = null;
            hoveredWireId = null;
            pendingModeSwitch = null;
            renderFull(`[data-mode='${nextMode}']`);
          }
        }
        return;
      }

      const gotoBtn = e.target.closest("[data-goto]");
      if (gotoBtn) {
        const targetIdx = Number(gotoBtn.dataset.goto);
        if (getMode().showVsensor && targetIdx > 0 && !moduleConfirmed) {
          moduleConfirmed = true;
        }
        stepIdx = targetIdx;
        showAll = false;
        pinnedWireId = null;
        hoveredWireId = null;
        pendingModeSwitch = null;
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
        if (act === "confirm-switch" && pendingModeSwitch) {
          modeKey = pendingModeSwitch;
          stepIdx = 0;
          showAll = false;
          pinnedWireId = null;
          hoveredWireId = null;
          pendingModeSwitch = null;
          renderFull(`[data-mode='${modeKey}']`);
          return;
        }
        if (act === "cancel-switch") {
          pendingModeSwitch = null;
          renderFull();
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

  document.querySelectorAll("[data-lb2-trainer]").forEach(initTrainer);
})();
