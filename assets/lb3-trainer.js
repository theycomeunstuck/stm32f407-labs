(() => {
  const PTS = {
    disc_pa0:    { x: 125, y: 554 },
    disc_gnd:    { x: 443, y: 474 },
    disc_5v:     { x: 443, y: 484 },
    disc_3v:     { x: 443, y: 504 },
    disc_usb:    { x: 276, y: 252 },
    disc_b1:     { x: 204, y: 671 },
    disc_ld4:    { x: 254, y: 677 },
    disc_ld3:    { x: 282, y: 651 },
    disc_ld5:    { x: 309, y: 675 },
    disc_ld6:    { x: 282, y: 701 },
    pot_top:     { x: 859, y: 693 },
    pot_mid:     { x: 859, y: 706 },
    pot_bot:     { x: 859, y: 719 },
    bb_m1:       { x: 906, y: 795 },
    bb_m2:       { x: 918, y: 795 },
    bb_m3:       { x: 930, y: 795 },
    bb_m4:       { x: 942, y: 795 },
    bb_m5:       { x: 954, y: 795 },
    bb_p1:       { x: 906, y: 808 },
    bb_p2:       { x: 918, y: 808 },
    pinlab_knob: { x: 674, y: 848 },
    pinlab_trim: { x: 1299, y: 456 },

  };

  const CROPS = {
    disc_p2_gnd: {
      kind: "photo",
      img: "crop_disc_p2_pwr.jpg",
      w: 260, h: 310,
      tx: 155, ty: 70, r: 13,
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
      tx: 154, ty: 110, r: 13,
      pillPos: { x: 12, y: 10 },
      title: "Discovery – контакт 3V (правая колодка P2)",
      tag: "3V (3-й ряд)",
      landmark: "Правая колодка P2, 3-й ряд сверху – под 5V и над PH1, рядом подпись 3V. Не перепутай с 5V.",
      warnPin: { x: 155, y: 91, label: "5V – сюда не подключать", bx: 8, by: 278 },
    },
    disc_p1_pa0: {
      kind: "photo",
      img: "crop_disc_p1_pa0.jpg",
      w: 280, h: 310,
      tx: 95, ty: 175, r: 13,
      pillPos: { x: 140, y: 10 },
      title: "Discovery – контакт PA0 (левая колодка P1, внутренний ряд)",
      tag: "PA0 (внутр. ряд)",
      landmark: "Левая колодка P1, внутренний ряд (ближе к центру платы), 6-й ряд сверху: GND → VDD → NRST → PC0 → PC2 → PA0. Правее от него – перемычка Idd.",
      warnPin: { x: 72, y: 177, label: "PA1 – соседний, не путать", bx: 94, by: 278 },
    },
    pinlab_pot_top: {
      kind: "photo",
      img: "crop_pinlab_pot.jpg",
      w: 460, h: 520,
      tx: 307.2, ty: 245, r: 16,
      pillPos: { x: 14, y: 478 },
      title: "PinLab – крайний вывод потенциометра (3-е отверстие сверху)",
      tag: "Край 1 (отв. 3)",
      landmark: "Чёрная колодка слева от белой макетной платы. Считай сверху: 1 – Buzzer +, 2 – Buzzer −, 3 – верхний край потенциометра (на уровне белого выступа макетной платы).",

    },
    pinlab_pot_mid: {
      kind: "photo",
      img: "crop_pinlab_pot.jpg",
      w: 460, h: 520,
      tx: 307.8, ty: 284, r: 16,
      pillPos: { x: 14, y: 478 },
      title: "PinLab – движок потенциометра (4-е отверстие сверху, стрелка)",
      tag: "Движок (отв. 4)",
      landmark: "4-е отверстие сверху в той же чёрной колодке – напротив белой стрелки на рисунке резистора. Это средний контакт потенциометра.",

    },
    pinlab_pot_bot: {
      kind: "photo",
      img: "crop_pinlab_pot.jpg",
      w: 460, h: 520,
      tx: 308.4, ty: 323, r: 16,
      pillPos: { x: 14, y: 478 },
      title: "PinLab – второй край потенциометра (5-е отверстие сверху)",
      tag: "Край 2 (отв. 5)",
      landmark: "5-е отверстие сверху в чёрной колодке – напротив нижней линии резистора, сразу над серым прямоугольником A.",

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

  };


  Object.assign(PTS, {disc_pa1:{x:107,y:556},disc_pb1:{x:109,y:636},disc_pb0:{x:127,y:635},disc_p1_gnd:{x:109,y:653},bz_plus:{x:859,y:668},bz_minus:{x:859,y:680},button_a1:{x:859,y:732},button_a2:{x:859,y:744},ir_vcc:{x:602,y:92},ir_gnd:{x:602,y:132},ir_out:{x:602,y:172}});
  CROPS.disc_p1_pa1={...CROPS.disc_p1_pa0,tx:72,ty:177,title:'Discovery – PA1, внешний штырь 6-го ряда P1',tag:'PA1 (внешний)',pillPos:{x:100,y:10},landmark:'Mini-USB сверху. Левая колодка P1, 6-й ряд сверху. PA1 – левый, внешний штырь у края платы. PA0 справа, ближе к центру платы.',warnPin:{x:95,y:175,label:'PA0 – в ЛР4 не сюда',bx:75,by:278,width:195}};
  for(const [id,x,y,tag,landmark,other] of [
    ['disc_pb1',75,62,'PB1 (внешний)','P1, 11-й ряд. Внешний левый штырь PB1 – для плюса зуммера. Прямо под ним GND, справа PB0.',{x:98,y:61,label:'PB0 – только кнопка',bx:72,by:254,width:200}],
    ['disc_pb0',98,61,'PB0 (внутренний)','P1, 11-й ряд. Внутренний правый штырь PB0 – кнопка сброса. PB1 слева – плюс зуммера.',{x:75,y:62,label:'PB1 – только зуммер',bx:72,by:254,width:200}],
    ['disc_p1_gnd',75,84,'GND под PB1','P1, 12-й ряд. Внешний левый штырь GND сразу под PB1. Справа расположен PB2 – это другой вывод.',null]])
    CROPS[id]={kind:'photo',img:'crop_disc_p1_pb.jpg',w:280,h:290,tx:x,ty:y,r:10,pillPos:{x:90,y:12},title:'Discovery – '+tag,tag,landmark,warnPin:other};
  for(const [id,n,y,tag] of [['bz_plus',1,170,'Buzzer +'],['bz_minus',2,208,'Buzzer −'],['button_a1',6,361,'Контакт A? Отв. 6'],['button_a2',7,400,'Контакт A? Отв. 7']])
    CROPS[id]={kind:'photo',img:'crop_pinlab_pot.jpg',w:460,h:520,tx:306+(n-1)*0.6,ty:y,r:13,pillPos:{x:14,y:478},title:'PinLab – '+tag,tag,landmark:`Чёрная колодка слева от белой макетной платы, отверстие ${n} сверху. Считай от Buzzer + (1). `+(n>2?'Принадлежность отверстий 6 и 7 одной кнопке A сначала подтвердить омметром. Не соединяй два разных сигнала A/B.':'Не используй гнёзда питания PinLab вместо вывода зуммера.'),confirmNote:n>2?'Без USB и без соединений с Discovery: между 6 и 7 должно быть разомкнуто, при нажатии A – около 0 Ом. Если это не так, остановись и с преподавателем найди два контакта A; эта схема пока не подходит.':'Маркировка и две независимые цепи зуммера требуют проверки на своём экземпляре. Проверь трассы до выводов без питания; тип и допустимый ток подтвердит преподаватель.'};
  CROPS.ld4={kind:'photo',img:'crop_disc_leds.jpg',w:350,h:280,tx:149,ty:120,r:13,pillPos:{x:164,y:232},tag:'LD4 (PD12)',title:'Discovery – зелёный LD4 на PD12',landmark:'Зелёный LD4 находится слева в группе из четырёх светодиодов, рядом с синей кнопкой User B1. Внешний провод к светодиоду не нужен.'};
  CROPS.conveyor={...CROPS.ld4,tx:185,ty:120,r:54,tag:'PD12–PD15',title:'Discovery – четыре светодиода конвейера',landmark:'Поочерёдно включаются LD4, LD3, LD5, LD6. Это 5 шагов в секунду, а не 5 полных кругов. Синюю User B1 не нажимай: она соединена с PA0.'};

  function renderIR(focus, color='#1d4ed8') {
    const pins={vcc:92,gnd:132,out:172};
    return `<svg viewBox="530 10 410 220" class="lw-crop-svg" role="img" aria-label="Условная схема ИК-датчика, порядок выводов проверить"><rect x="534" y="16" width="394" height="204" rx="14" fill="#fffbeb" stroke="#d97706" stroke-width="2" stroke-dasharray="7 5"/>
      <text x="731" y="37" text-anchor="middle" font-size="13" font-weight="700" fill="#92400e">ИК-датчик препятствия – схема</text>
      <text x="731" y="54" text-anchor="middle" font-size="10.5" fill="#92400e">Проверь порядок VCC / GND / OUT на своём модуле</text>
      <rect x="616" y="68" width="284" height="132" rx="10" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="3"/>
      <rect x="605" y="78" width="18" height="108" rx="3" fill="#111827"/>
      ${Object.entries(pins).map(([k,y])=>`<line x1="590" y1="${y}" x2="620" y2="${y}" stroke="#eab308" stroke-width="5"/><text x="632" y="${y+5}" font-size="15" font-weight="700" fill="white">${k.toUpperCase()}</text>`).join('')}
      <rect x="713" y="94" width="44" height="52" rx="3" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2"/><circle cx="735" cy="112" r="11" fill="#cbd5e1"/><line x1="729" y1="112" x2="741" y2="112" stroke="#334155" stroke-width="3"/>
      <rect x="789" y="85" width="30" height="42" rx="13" fill="#111827" stroke="#cbd5e1" stroke-width="2"/><rect x="849" y="85" width="30" height="42" rx="13" fill="#dbeafe" stroke="#93c5fd" stroke-width="2"/>
      <circle cx="800" cy="160" r="5" fill="#ef4444"/><text x="800" y="183" text-anchor="middle" font-size="10" fill="white">PWR</text><circle cx="860" cy="160" r="5" fill="#22c55e"/><text x="860" y="183" text-anchor="middle" font-size="10" fill="white">OUT</text>
      ${focus?`<circle cx="602" cy="${pins[focus]}" r="10" fill="none" stroke="white" stroke-width="6"/><circle cx="602" cy="${pins[focus]}" r="10" fill="none" stroke="${color}" stroke-width="3"/>`:''}</svg>`;
  }
  for(const focus of ['vcc','gnd','out']) CROPS['ir_'+focus]={kind:'ir',focus,title:'ИК-датчик – '+focus.toUpperCase()+' (условная схема)',landmark:'Найди именно надпись '+focus.toUpperCase()+' на своём модуле. На рисунке показана функция контакта, а не гарантированный порядок штырей.',confirmNote:'Нужны фото маркировки и подтверждение работы от 3 В. Не определяй вывод по цвету или положению на этой схеме.'};

  const config = {
  "title": "ЛР3 · Конвейер и сигнализация",
  "selector": "[data-lb3-trainer]",
  "IMG_BASE": "assets/mps/img/lb3_interactive/",
  "STORAGE_KEY": "mps.lb3.trainer.v1",
  "mode": {
    "totalWires": 8,
    "wires": [
      {
        "id": "w1",
        "num": 1,
        "fromPt": "disc_gnd",
        "toPt": "bb_m1",
        "fromCrop": "disc_p2_gnd",
        "toCrop": "bb_minus_1",
        "fromName": "Discovery GND (P2, ряд 1)",
        "toName": "Шина «−», отв. 1",
        "actionFrom": "Discovery GND (P2, ряд 1)",
        "actionTo": "Шина «−», отв. 1",
        "color": "#151922",
        "colorName": "чёрный",
        "halo": "#ffffff",
        "connector": "мама – папа",
        "path": "M443 474 L520 474 Q536 474 536 490 L536 762 Q536 778 552 778 L890 778 Q906 778 906 790 L906 795",
        "badgePos": {
          "x": 1210,
          "y": 120
        },
        "term": "Синяя шина «−» – общий соединитель. Отверстия 1–5 одной группы должны звониться между собой без питания; сама шина питания не создаёт.",
        "needsConfirm": false
      },
      {
        "id": "w2",
        "num": 2,
        "fromPt": "bz_minus",
        "toPt": "bb_m2",
        "fromCrop": "bz_minus",
        "toCrop": "bb_minus_2",
        "fromName": "PinLab Buzzer −, отв. 2",
        "toName": "Шина «−», отв. 2",
        "actionFrom": "PinLab Buzzer −, отв. 2",
        "actionTo": "Шина «−», отв. 2",
        "color": "#151922",
        "colorName": "чёрный",
        "halo": "#ffffff",
        "connector": "папа – папа",
        "path": "M859 680 L878 680 Q888 680 888 690 L888 752 Q888 764 900 764 L906 764 Q918 764 918 776 L918 795",
        "badgePos": {
          "x": 1210,
          "y": 120
        },
        "term": "Минус зуммера получает общий ноль через синюю шину. USB PinLab не подключай: используются отдельные выводы Buzzer, а не питание всего стенда.",
        "needsConfirm": false
      },
      {
        "id": "w3",
        "num": 3,
        "fromPt": "button_a2",
        "toPt": "bb_m3",
        "fromCrop": "button_a2",
        "toCrop": "bb_minus_3",
        "fromName": "PinLab A?, отв. 7",
        "toName": "Шина «−», отв. 3",
        "actionFrom": "PinLab A?, отв. 7",
        "actionTo": "Шина «−», отв. 3",
        "color": "#151922",
        "colorName": "чёрный",
        "halo": "#ffffff",
        "connector": "папа – папа",
        "path": "M859 744 L868 744 Q878 744 878 754 L878 818 Q878 832 892 832 L916 832 Q930 832 930 818 L930 795",
        "badgePos": {
          "x": 1210,
          "y": 120
        },
        "term": "Этот провод допустим только после проверки, что отверстия 6 и 7 – два контакта одной кнопки A: разомкнуты без нажатия и замкнуты при нажатии. Если проверка не прошла, не подключай его.",
        "needsConfirm": false
      },
      {
        "id": "w4",
        "num": 4,
        "fromPt": "ir_gnd",
        "toPt": "disc_gnd_left",
        "fromCrop": "ir_gnd",
        "toCrop": "disc_p2_gnd_left",
        "fromName": "Датчик GND (по подписи)",
        "toName": "Discovery GND (P2, ряд 1, левый)",
        "actionFrom": "Датчик GND (по подписи)",
        "actionTo": "Discovery GND (P2, ряд 1, левый)",
        "color": "#151922",
        "colorName": "чёрный",
        "halo": "#ffffff",
        "connector": "мама – мама",
        "path": "M602 132 L568 132 Q554 132 554 146 L554 430 Q554 444 540 444 L460 444 Q426 444 426 460 L426 475",
        "badgePos": {
          "x": 1210,
          "y": 120
        },
        "term": "Датчику нужна общая земля с Discovery. Контакт GND здесь тот же, что у провода 1: не надевай две «мамы» на один штырь. Для датчика используй свободный левый GND того же 1-го ряда P2, показанный в крупном плане.",
        "needsConfirm": true
      },
      {
        "id": "w5",
        "num": 5,
        "fromPt": "ir_vcc",
        "toPt": "disc_3v",
        "fromCrop": "ir_vcc",
        "toCrop": "disc_p2_3v",
        "fromName": "Датчик VCC (по подписи)",
        "toName": "Discovery 3V (P2, ряд 3)",
        "actionFrom": "Датчик VCC (по подписи)",
        "actionTo": "Discovery 3V (P2, ряд 3)",
        "color": "#dc2626",
        "colorName": "красный",
        "halo": "#ffffff",
        "connector": "мама – мама",
        "path": "M602 92 L584 92 Q570 92 570 106 L570 266 Q570 280 556 280 L492 280 Q478 280 478 294 L478 487 Q478 504 464 504 L443 504",
        "badgePos": {
          "x": 1210,
          "y": 120
        },
        "term": "VCC – вход питания датчика. Только 3V, 3-й ряд P2. Датчик должен поддерживать работу от 3 В; порядок штырей по схеме не переносится на модуль без чтения его надписей.",
        "needsConfirm": true
      },
      {
        "id": "w6",
        "num": 6,
        "fromPt": "button_a1",
        "toPt": "disc_pb0",
        "fromCrop": "button_a1",
        "toCrop": "disc_pb0",
        "fromName": "PinLab A?, отв. 6",
        "toName": "Discovery PB0 (P1, внутренний)",
        "actionFrom": "PinLab A?, отв. 6",
        "actionTo": "Discovery PB0 (P1, внутренний)",
        "color": "#15803d",
        "colorName": "зелёный",
        "halo": "#ffffff",
        "connector": "папа – мама",
        "path": "M859 732 L808 732 Q792 732 792 748 L792 922 Q792 940 774 940 L564 940 Q548 940 548 924 L548 858 Q548 842 532 842 L148 842 Q127 842 127 821 L127 635",
        "badgePos": {
          "x": 1210,
          "y": 120
        },
        "term": "Pull-up – внутренняя подтяжка входа PB0 к питанию. Нажатие проверенной кнопки A соединяет PB0 с GND. PB0 – внутренний штырь 11-го ряда; соседний PB1 предназначен для зуммера.",
        "needsConfirm": false
      },
      {
        "id": "w7",
        "num": 7,
        "fromPt": "bz_plus",
        "toPt": "disc_pb1",
        "fromCrop": "bz_plus",
        "toCrop": "disc_pb1",
        "fromName": "PinLab Buzzer +, отв. 1",
        "toName": "Discovery PB1 (P1, внешний)",
        "actionFrom": "PinLab Buzzer +, отв. 1",
        "actionTo": "Discovery PB1 (P1, внешний)",
        "color": "#ea580c",
        "colorName": "оранжевый",
        "halo": "#ffffff",
        "connector": "папа – мама",
        "path": "M859 668 L808 668 Q776 668 776 700 L776 900 Q776 916 760 916 L586 916 Q572 916 572 902 L572 880 Q572 864 556 864 L64 864 Q48 864 48 848 L48 652 Q48 636 64 636 L109 636",
        "badgePos": {
          "x": 1210,
          "y": 120
        },
        "term": "Активный зуммер звучит при постоянном питании; таймер лишь включает и выключает звук. Подключать прямо к PB1 можно только при подтверждённых питании 3 В и допустимом для GPIO токе. Если тип или ток неизвестен, остановись и согласуй драйвер с преподавателем.",
        "needsConfirm": false
      },
      {
        "id": "w8",
        "num": 8,
        "fromPt": "ir_out",
        "toPt": "disc_pa0",
        "fromCrop": "ir_out",
        "toCrop": "disc_p1_pa0",
        "fromName": "Датчик OUT (по подписи)",
        "toName": "Discovery PA0 (P1, внутренний)",
        "actionFrom": "Датчик OUT (по подписи)",
        "actionTo": "Discovery PA0 (P1, внутренний)",
        "color": "#1d4ed8",
        "colorName": "синий",
        "halo": "#ffffff",
        "connector": "мама – мама",
        "path": "M602 172 L532 172 Q518 172 518 158 L518 64 Q518 50 504 50 L42 50 Q26 50 26 66 L26 538 Q26 554 42 554 L125 554",
        "badgePos": {
          "x": 1210,
          "y": 120
        },
        "term": "OUT – выход датчика. Подключай последним, после замера 0…3,0 В и отключения USB. PA0 – внутренний штырь 6-го ряда P1. Синюю кнопку User B1 не нажимай.",
        "needsConfirm": true
      }
    ],
    "steps": [
      {
        "type": "prep",
        "short": "Старт",
        "title": "Подготовка без питания"
      },
      {
        "type": "wire",
        "short": "1",
        "wireId": "w1",
        "placed": [
          "w1"
        ]
      },
      {
        "type": "wire",
        "short": "2",
        "wireId": "w2",
        "placed": [
          "w1",
          "w2"
        ]
      },
      {
        "type": "wire",
        "short": "3",
        "wireId": "w3",
        "placed": [
          "w1",
          "w2",
          "w3"
        ]
      },
      {
        "type": "wire",
        "short": "4",
        "wireId": "w4",
        "placed": [
          "w1",
          "w2",
          "w3",
          "w4"
        ]
      },
      {
        "type": "wire",
        "short": "5",
        "wireId": "w5",
        "placed": [
          "w1",
          "w2",
          "w3",
          "w4",
          "w5"
        ]
      },
      {
        "type": "wire",
        "short": "6",
        "wireId": "w6",
        "placed": [
          "w1",
          "w2",
          "w3",
          "w4",
          "w5",
          "w6"
        ]
      },
      {
        "type": "wire",
        "short": "7",
        "wireId": "w7",
        "placed": [
          "w1",
          "w2",
          "w3",
          "w4",
          "w5",
          "w6",
          "w7"
        ]
      },
      {
        "type": "teacher",
        "short": "Осмотр",
        "title": "Осмотр без питания и проверка преподавателем",
        "placed": [
          "w1",
          "w2",
          "w3",
          "w4",
          "w5",
          "w6",
          "w7"
        ]
      },
      {
        "type": "multimeter",
        "short": "Замер",
        "title": "Замер до подключения сигнального входа",
        "placed": [
          "w1",
          "w2",
          "w3",
          "w4",
          "w5",
          "w6",
          "w7"
        ]
      },
      {
        "type": "wire",
        "short": "8",
        "wireId": "w8",
        "placed": [
          "w1",
          "w2",
          "w3",
          "w4",
          "w5",
          "w6",
          "w7",
          "w8"
        ]
      },
      {
        "type": "launch",
        "short": "Пуск",
        "title": "Запуск и проверка результата",
        "placed": [
          "w1",
          "w2",
          "w3",
          "w4",
          "w5",
          "w6",
          "w7",
          "w8"
        ]
      }
    ]
  },
  "bodies": {
    "prep": "<div class=\"lw-module-alert\"><b>VCC датчика – строго в 3V (P2, ряд 3). Не в 5V.</b><p>ИК-модуль здесь нарисован условно. Проверь на своём модуле VCC / GND / OUT и поддержку питания 3 В. Физический порядок штырей у разных модулей различается.</p><p><b>До проводов кнопки и зуммера:</b> при полностью отключённых платах проверь кнопку A омметром между отверстиями 6 и 7: без нажатия разрыв, при нажатии около 0 Ом. Если результат другой, не продолжай по этим отверстиям. Найди контакты A с преподавателем.</p><p>Для Buzzer проверь соответствие отверстий 1 (+) и 2 (−) выводам зуммера; активный тип, работу от 3 В и допустимый ток для прямого подключения к PB1 должен подтвердить преподаватель. Прозвонка не определяет активный тип или потребляемый ток.</p></div><ol class=\"lw-simple-list\"><li><b>Отключи USB от Discovery и PinLab, сними прежнюю проводку.</b> Перед заменой ЛР2 на эту работу отсоедини все старые сигналы и питание.</li><li>Положи Discovery Mini-USB вверх, PinLab – как на фото. Отдельный USB и гнёзда +3.3 / GND питания PinLab оставь пустыми.</li><li>Подготовь <b>8 проводов: 3 мама–мама, 3 мама–папа, 2 папа–папа</b>, ИК-датчик, белый лист, Mini-USB и мультиметр. В этой схеме общий ноль кнопки и зуммера собирается на синей шине «−», отверстия 1–5.</li></ol>",
    "teacher": "<p class=\"lw-step-lead\">Провода 1–7 показаны подключёнными, но PA0 и OUT ещё не соединены. Питания нет.</p><ul class=\"lw-checklist\"><li><b>USB отключён от обеих плат.</b> Красный провод на 3V (3-й ряд P2), 5V (2-й ряд) пустой. Вход сигнала ещё свободен.</li><li>Без питания проверь отсутствие короткого замыкания 3V–GND. Режим Ω и прозвонку под напряжением не используй.</li><li>Проверь: кнопка идёт в PB0 (внутренний), Buzzer + – в PB1 (внешний). На P2 два разных GND первого ряда: справа – шина, слева – датчик.</li><li>Синяя шина 1–5 соединена внутри. Buzzer − и второй контакт проверенной кнопки A соединены с ней. Не полагайся на неподключённый GND питания PinLab.</li><li>Проверь A омметром с отсоединёнными от Discovery проводами: без нажатия разрыв, с нажатием около 0 Ом. Если пара 6/7 не подтверждена, <b>не подавай питание</b>.</li><li><b>Вызови преподавателя до первого USB.</b> Он должен также подтвердить тип и ток зуммера и питание датчика от 3 В.</li></ul>",
    "multimeter": "<p class=\"lw-step-lead\">PA0 остаётся свободным. После проверки преподавателем измерь OUT датчика.</p><ol class=\"lw-simple-list\"><li>Чёрный провод мультиметра – в COM, красный – в V/Ω, <b>не в A или 10A</b>. Режим DC V (постоянное напряжение), предел 20 В или автоматический.</li><li>Подключи Mini-USB к Discovery. На ИК-датчике должен загореться PWR. Чёрный щуп – в свободное отверстие 5 синей шины «−», красный – на OUT по надписи на модуле.</li><li>Убери лист, затем поднеси белую бумагу примерно на <b>1,5 см</b>. Напряжение OUT должно снижаться при препятствии и повышаться без него, всегда оставаясь в <b>0…3,0 В</b> и не выше реального питания 3V. Дистанцию настрой синим винтом на датчике; не винтом R20 на PinLab.</li><li>Если датчик не работает от 3 В, OUT выше питания или не меняется – <b>отключи USB и остановись</b>, не переходи на 5V.</li><li><b>Вынь Mini-USB.</b> Только после этого подключай последний провод OUT → PA0.</li></ol>",
    "launch": "<ol class=\"lw-simple-list\"><li>Без USB проверь внутренний PA0 6-го ряда P1 и отсутствие замыкания с соседним PA1. Потом подключи Mini-USB к Discovery; PinLab по USB не подключай.</li><li><b>Норма:</b> LD4 → LD3 → LD5 → LD6 переключаются по кругу, 5 шагов/с. Поднеси белый лист на ~1,5 см: три измерения подряд ниже 2000 (около 30 мс) включают аварию.</li><li><b>Авария:</b> конвейер замирает, активный зуммер подаёт три сигнала с ритмом 5 Гц, затем замолкает. Убери лист – авария остаётся зафиксирована.</li><li><b>Сброс:</b> нажми проверенную кнопку A PinLab, соединённую с PB0. Пять опросов подряд (50 мс) снимают аварию. Синюю Discovery User B1 не нажимай – она на PA0.</li></ol><div class=\"lw-cubemon-box\"><b>Параметры варианта 10 и CubeMonitor</b><p>TIM6: <code>8399 / 99</code>, опрос 100 Гц; TIM7: <code>8399 / 1999</code>, 5 шагов/с; TIM10 на 168 МГц: <code>16799 / 999</code>, 10 переключений/с дают ритм 5 Гц. ADC1_IN0: выборка 480 тактов.</p><p>Останови отладку в CubeIDE командой Terminate. В CubeMonitor выбери ST-LINK в myProbe_In и myProbe_Out, а в myVariables – <code>Debug/*.elf</code> именно последней прошитой сборки. Затем Deploy → Dashboard → START ACQUISITION.</p><p>График: <code>adc_value</code> (без листа обычно около 3900, с листом ниже 2000), <code>alarm_plot</code> (0 / 1000). Индикаторы: <code>alarm_flag</code> (0 / 1), <code>tim6_cnt</code> и <code>adc_ok_cnt</code> (растут примерно на 100/с), <code>adc_errors</code> (0). Ориентировочные коды датчика не заменяют реальный замер.</p></div>"
  },
  "stepCrops": {
    "prep": [
      [
        "disc_p2_3v",
        "Питание – только 3V",
        "#dc2626"
      ],
      [
        "disc_pb0",
        "Нужный ряд P1",
        "#15803d"
      ]
    ],
    "teacher": [
      [
        "disc_p2_3v",
        "Проверь 3V и пустой 5V",
        "#dc2626"
      ],
      [
        "button_a1",
        "Проверка перед USB",
        "#15803d"
      ]
    ],
    "multimeter": [
      [
        "multimeter_guide",
        "DC V · COM и V/Ω",
        "#0f766e"
      ],
      [
        "ir_out",
        "Красный щуп · 0…3,0 В",
        "#1d4ed8"
      ]
    ],
    "launch": [
      [
        "button_a1",
        "Сброс · проверенная A",
        "#15803d"
      ],
      [
        "conveyor",
        "Результат на Discovery",
        "#15803d"
      ]
    ]
  },
  "legend": "<span><i class=\"lw-leg-swatch\" style=\"background:#151922\"></i>GND</span><span><i class=\"lw-leg-swatch\" style=\"background:#dc2626\"></i>3V</span><span><i class=\"lw-leg-swatch\" style=\"background:#15803d\"></i>Кнопка PB0</span><span><i class=\"lw-leg-swatch\" style=\"background:#ea580c\"></i>Buzzer +</span><span><i class=\"lw-leg-swatch\" style=\"background:#1d4ed8\"></i>OUT → PA0</span>"
};
  config.PTS=PTS; config.CROPS=CROPS;
  PTS.disc_gnd_left={x:426,y:475};
  CROPS.disc_p2_gnd_left={...CROPS.disc_p2_gnd,tx:133,ty:72,tag:'GND (левый)',title:'Discovery – свободный левый GND 1-го ряда P2',landmark:'Два штыря GND самого верхнего ряда P2 соединены внутри Discovery. Правый занят проводом шины, левый используется отдельно: не надевай два разъёма на один штырь.'};
  config.checkSvg=type=> {
    const free=type==='teacher'||type==='multimeter';
    const label=type==='multimeter'?'USB только на замер, затем вынуть':type==='launch'?'USB после итоговой проверки':'USB отключён';
    return `<circle cx="276" cy="252" r="22" fill="none" stroke="${type==='multimeter'||type==='launch'?'#15803d':'#dc2626'}" stroke-width="3" stroke-dasharray="5 3"/><rect x="62" y="173" width="440" height="32" rx="8" fill="#0f172a"/><text x="282" y="194" text-anchor="middle" font-size="15" font-weight="700" fill="white">${label}</text>`+(free?`<circle cx="${PTS[config.input].x}" cy="${PTS[config.input].y}" r="10" fill="none" stroke="#d97706" stroke-width="3"/><rect x="150" y="566" width="220" height="30" rx="7" fill="#92400e"/><text x="260" y="586" text-anchor="middle" font-size="14" fill="white">${config.inputLabel} пока свободен</text>`:'');
  };
  config.input='disc_pa0'; config.inputLabel='PA0';
  config.renderIR=renderIR;
  config.boardSvg=renderIR().replace(/<svg[^>]*>/,'').replace('</svg>','');
  config.railSvg='<rect x="897" y="787" width="66" height="15" rx="6" fill="#0284c7" fill-opacity="0.25" stroke="#0284c7" stroke-width="2"/>';

  const baseChecks=config.checkSvg;
  config.checkSvg=type=>baseChecks(type)+(type==='launch'?config.launchChecks:'');
  CROPS.press_a={kind:'photo',img:'crop_pinlab_knob.jpg',w:800,h:545,tx:520,ty:415,r:40,pillPos:{x:22,y:22},tag:'Нажать A',title:'PinLab – физическая кнопка A для сброса',landmark:'Кнопка с подписью A справа от большой ручки потенциометра; соседняя кнопка B не используется. Нажимай A только после подтверждения её двух контактов омметром. Синюю User B1 Discovery не нажимай.'};
  config.stepCrops.launch[0]=['press_a','Действие · сброс кнопкой A','#15803d'];
  config.launchChecks='<circle cx="750" cy="852" r="24" fill="#15803d" fill-opacity="0.16" stroke="#ffffff" stroke-width="6"/><circle cx="750" cy="852" r="24" fill="none" stroke="#15803d" stroke-width="3"/><rect x="604" y="900" width="300" height="30" rx="8" fill="#166534"/><text x="754" y="920" text-anchor="middle" font-size="14" fill="white">Сброс – кнопка A PinLab</text><circle cx="204" cy="671" r="20" fill="none" stroke="#dc2626" stroke-width="3"/><rect x="150" y="715" width="260" height="30" rx="8" fill="#991b1b"/><text x="280" y="735" text-anchor="middle" font-size="14" fill="white">User B1 не нажимать</text>';
  window.initMpsPhotoTrainer(config);
})();
