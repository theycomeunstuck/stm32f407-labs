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

  const config = {
  "title": "ЛР4 · Яркость LD4 от PA1",
  "selector": "[data-lb4-trainer]",
  "IMG_BASE": "assets/mps/img/lb4_interactive/",
  "STORAGE_KEY": "mps.lb4.trainer.v1",
  "mode": {
    "totalWires": 3,
    "wires": [
      {
        "id": "w1",
        "num": 1,
        "fromPt": "disc_gnd",
        "toPt": "pot_top",
        "fromCrop": "disc_p2_gnd",
        "toCrop": "pinlab_pot_top",
        "fromName": "Discovery GND (P2, ряд 1)",
        "toName": "PinLab, отверстие 3",
        "actionFrom": "Discovery GND (P2, ряд 1)",
        "actionTo": "PinLab, отверстие 3",
        "color": "#151922",
        "colorName": "чёрный",
        "halo": "#ffffff",
        "connector": "мама – папа",
        "path": "M443 474 L520 474 Q536 474 536 490 L536 677 Q536 693 552 693 L859 693",
        "badgePos": {
          "x": 1210,
          "y": 120
        },
        "term": "GND – общий ноль, относительно которого измеряется напряжение. Отверстие 3 – первый край потенциометра.",
        "needsConfirm": false
      },
      {
        "id": "w2",
        "num": 2,
        "fromPt": "disc_3v",
        "toPt": "pot_bot",
        "fromCrop": "disc_p2_3v",
        "toCrop": "pinlab_pot_bot",
        "fromName": "Discovery 3V (P2, ряд 3)",
        "toName": "PinLab, отверстие 5",
        "actionFrom": "Discovery 3V (P2, ряд 3)",
        "actionTo": "PinLab, отверстие 5",
        "color": "#dc2626",
        "colorName": "красный",
        "halo": "#ffffff",
        "connector": "мама – папа",
        "path": "M443 504 L494 504 Q510 504 510 520 L510 703 Q510 719 526 719 L859 719",
        "badgePos": {
          "x": 1210,
          "y": 120
        },
        "term": "Потенциометр – переменный резистор. Два крайних контакта получают GND и 3V. 5V во 2-м ряду P2 должен остаться свободным.",
        "needsConfirm": false
      },
      {
        "id": "w3",
        "num": 3,
        "fromPt": "pot_mid",
        "toPt": "disc_pa1",
        "fromCrop": "pinlab_pot_mid",
        "toCrop": "disc_p1_pa1",
        "fromName": "PinLab, движок, отверстие 4",
        "toName": "Discovery PA1 (P1, внешний)",
        "actionFrom": "PinLab, движок, отверстие 4",
        "actionTo": "Discovery PA1 (P1, внешний)",
        "color": "#15803d",
        "colorName": "зелёный",
        "halo": "#ffffff",
        "connector": "папа – мама",
        "path": "M859 706 L916 706 Q930 706 930 690 L930 124 Q930 110 914 110 L42 110 Q26 110 26 126 L26 540 Q26 556 42 556 L107 556",
        "badgePos": {
          "x": 1210,
          "y": 120
        },
        "term": "Движок – средний контакт потенциометра: напряжение меняется при повороте ручки. В ЛР4 сигнал идёт строго в PA1, внешний левый штырь 6-го ряда P1. Соседний PA0 оставь пустым.",
        "needsConfirm": false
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
        "type": "teacher",
        "short": "Осмотр",
        "title": "Осмотр без питания и проверка преподавателем",
        "placed": [
          "w1",
          "w2"
        ]
      },
      {
        "type": "multimeter",
        "short": "Замер",
        "title": "Замер до подключения сигнального входа",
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
        "type": "launch",
        "short": "Пуск",
        "title": "Запуск и проверка результата",
        "placed": [
          "w1",
          "w2",
          "w3"
        ]
      }
    ]
  },
  "bodies": {
    "prep": "<div class=\"lw-module-alert\"><b>ЛР4: PA1 – внешний левый штырь 6-го ряда P1. Питание – только 3V.</b><p>PA0 рядом, но в этой работе он остаётся свободным. ШИМ – широтно-импульсная модуляция: таймер меняет долю времени, пока светодиод включён.</p></div><ol class=\"lw-simple-list\"><li><b>Отключи USB от Discovery и PinLab, сними прежнюю проводку.</b> Перед заменой ЛР2 на эту работу отсоедини все старые сигналы и питание.</li><li>Положи Discovery Mini-USB вверх, PinLab – как на фото. Отдельный USB и гнёзда +3.3 / GND питания PinLab оставь пустыми.</li><li>Подготовь <b>3 провода: 2 шт. мама–папа, 1 шт. папа–мама</b>, Mini-USB и мультиметр. На PinLab используются отверстия 3, 4 и 5 чёрной колодки, а не гнёзда питания стенда.</li></ol>",
    "teacher": "<p class=\"lw-step-lead\">Подключены только провода 1 и 2. PA1 и среднее отверстие 4 пока свободны.</p><ul class=\"lw-checklist\"><li><b>USB отключён от обеих плат.</b> Красный провод на 3V (3-й ряд P2), 5V (2-й ряд) пустой. Вход сигнала ещё свободен.</li><li>Без питания проверь отсутствие короткого замыкания 3V–GND. Режим Ω и прозвонку под напряжением не используй.</li><li>Проверь потенциометр отдельно от Discovery: между отверстиями 3 и 5 – конечное почти постоянное сопротивление; между 4 и 3, затем 4 и 5 – плавное изменение при повороте большой чёрной ручки. Ноль между крайними выводами – повод остановиться.</li><li><b>Пригласи преподавателя до первого USB.</b> После осмотра переходи к замеру.</li></ul>",
    "multimeter": "<p class=\"lw-step-lead\">После осмотра преподавателем, пока PA1 свободен, измерь напряжение движка.</p><ol class=\"lw-simple-list\"><li>Чёрный провод мультиметра – в COM, красный – в V/Ω, <b>не в A или 10A</b>. Режим DC V (постоянное напряжение), предел 20 В или автоматический.</li><li>Подключи Mini-USB к Discovery. COM – к свободному левому GND 1-го ряда P2, красный щуп – в среднее отверстие 4 PinLab. Не касайся одновременно соседних отверстий.</li><li>Поверни большую чёрную ручку от упора до упора. Напряжение должно плавно меняться в пределах <b>0…3,0 В</b> и не превышать измеренное питание 3V платы. Если выше или не меняется – отключи USB и проверь схему.</li><li><b>Вынь Mini-USB.</b> Только теперь переходи к проводу 3 и подключению PA1.</li></ol>",
    "launch": "<ol class=\"lw-simple-list\"><li><b>Без питания проверь PA1:</b> внешний штырь 6-го ряда P1, без контакта с соседним PA0. Затем подключи Mini-USB к Discovery.</li><li><b>Этап 1 – 5 Гц:</b> TIM4, <code>PSC = 8399, ARR = 1999</code>, тактирование таймера 84 МГц. Первые 2 секунды зелёный LD4 (PD12) автоматически мигает на 50 %. Затем поворачивай большую чёрную ручку PinLab. Синий R20 у LCD меняет контраст – его не трогай.</li><li>Сними в CubeMonitor режимы около 10 %, 50 % и 100 %: импульсы по 20 мс, 100 мс и постоянный высокий уровень. Период – 200 мс.</li><li><b>Этап 2 – 1 кГц:</b> в CubeMX задай <code>PSC = 83, ARR = 999</code>, Generate Code → Build → Flash. Проверь реальные значения в MX_TIM4_Init после генерации: готовый main.c может их перезаписать. Стартовый тест снова 50 %, затем яркость меняется без видимых вспышек.</li><li><b>TIM4_CH1 назначь PD12 (AF2), проверь, что не PB6.</b> Внешний провод к LD4 не нужен. Для неблокирующего опроса по методичке используй версию с TIM6 + ADC1; базовый main.c выполняет диагностический опрос в основном цикле.</li></ol><div class=\"lw-cubemon-box\"><b>STM32CubeMonitor</b><p>Останови отладку в CubeIDE командой Terminate. В CubeMonitor выбери ST-LINK в myProbe_In и myProbe_Out, а в myVariables – <code>Debug/*.elf</code> именно последней прошитой сборки. Затем Deploy → Dashboard → START ACQUISITION.</p><p><code>adc_raw</code> – 0…4095, <code>duty_cycle</code> – CCR1 (0…ARR+1), <code>duty_percent</code> – 0…100 %, <code>pd12_state</code> – 0 / 1000. <code>startup_test_done</code> и <code>adc_ready</code> после запуска равны 1; <code>adc_start_errors</code> и <code>adc_read_errors</code> – 0. На 1 кГц CubeMonitor не заменяет осциллограф: оценивай яркость и duty_percent.</p></div>"
  },
  "stepCrops": {
    "prep": [
      [
        "disc_p2_3v",
        "Питание – только 3V",
        "#dc2626"
      ],
      [
        "disc_p1_pa1",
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
        "disc_p1_pa1",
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
        "pinlab_pot_mid",
        "Красный щуп · 0…3,0 В",
        "#1d4ed8"
      ]
    ],
    "launch": [
      [
        "launch_knob",
        "Действие · ручка",
        "#15803d"
      ],
      [
        "ld4",
        "Результат на Discovery",
        "#15803d"
      ]
    ]
  },
  "legend": "<span><i class=\"lw-leg-swatch\" style=\"background:#151922\"></i>GND</span><span><i class=\"lw-leg-swatch\" style=\"background:#dc2626\"></i>3V</span><span><i class=\"lw-leg-swatch\" style=\"background:#15803d\"></i>Движок → PA1</span>"
};
  config.PTS=PTS; config.CROPS=CROPS;
  PTS.disc_gnd_left={x:426,y:475};
  CROPS.disc_p2_gnd_left={...CROPS.disc_p2_gnd,tx:133,ty:72,tag:'GND (левый)',title:'Discovery – свободный левый GND 1-го ряда P2',landmark:'Два штыря GND самого верхнего ряда P2 соединены внутри Discovery. Правый занят проводом шины, левый используется отдельно: не надевай два разъёма на один штырь.'};
  config.checkSvg=type=> {
    const free=type==='teacher'||type==='multimeter';
    const label=type==='multimeter'?'USB только на замер, затем вынуть':type==='launch'?'USB после итоговой проверки':'USB отключён';
    return `<circle cx="276" cy="252" r="22" fill="none" stroke="${type==='multimeter'||type==='launch'?'#15803d':'#dc2626'}" stroke-width="3" stroke-dasharray="5 3"/><rect x="62" y="173" width="440" height="32" rx="8" fill="#0f172a"/><text x="282" y="194" text-anchor="middle" font-size="15" font-weight="700" fill="white">${label}</text>`+(free?`<circle cx="${PTS[config.input].x}" cy="${PTS[config.input].y}" r="10" fill="none" stroke="#d97706" stroke-width="3"/><rect x="150" y="566" width="220" height="30" rx="7" fill="#92400e"/><text x="260" y="586" text-anchor="middle" font-size="14" fill="white">${config.inputLabel} пока свободен</text>`:'');
  };
  config.input='disc_pa1'; config.inputLabel='PA1';

  const baseChecks=config.checkSvg;
  config.checkSvg=type=>baseChecks(type)+(type==='launch'?config.launchChecks:'');
  config.launchChecks='<circle cx="674" cy="848" r="32" fill="#15803d" fill-opacity="0.16" stroke="#15803d" stroke-width="4"/><rect x="550" y="900" width="320" height="30" rx="8" fill="#166534"/><text x="710" y="920" text-anchor="middle" font-size="14" fill="white">Поворачивать большую ручку</text><circle cx="254" cy="677" r="10" fill="none" stroke="#15803d" stroke-width="3"/><circle cx="1299" cy="456" r="20" fill="none" stroke="#dc2626" stroke-width="3"/><rect x="1140" y="270" width="310" height="30" rx="8" fill="#991b1b"/><text x="1295" y="290" text-anchor="middle" font-size="14" fill="white">R20 у LCD не трогать</text>';
  window.initMpsPhotoTrainer(config);
})();
