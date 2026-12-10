/* USER CODE BEGIN Header */
/**
  ******************************************************************************
  * @file           : main.c
  * @brief          : ЛР1 (вариант 2 / 10) – Линейный индикатор на STM32F407VG
  *
  * ПОЛНЫЙ ГОТОВЫЙ ФАЙЛ ДЛЯ ВСТАВКИ ЦЕЛИКОМ В Core/Src/main.c (STM32CubeIDE).
  * Никаких дополнительных app.c / app.h создавать не нужно.
  *
  * Что нужно выставить в CubeMX (.ioc) до генерации:
  *   1) SYS -> Debug: Serial Wire, Timebase Source: SysTick
  *   2) RCC -> High Speed Clock (HSE): Crystal/Ceramic Resonator
  *   3) Clock Configuration -> Input frequency = 8 MHz, PLL (HSE),
  *      HCLK = 168 MHz, APB1 Prescaler = /4 (TIM6 = 84 MHz), APB2 = /2
  *   4) PA0 -> GPIO_Input, Pull-down (встроенная синяя кнопка B1 USER)
  *   5) PD12, PD13, PD14, PD15 -> GPIO_Output (Push-Pull, No pull, Low speed)
  *   6) Timers -> TIM6: Activated, PSC = 83, ARR = 999 (ровно 1 мс на тик)
  *      + NVIC Settings: TIM6 global interrupt -> ENABLE (ОБЯЗАТЕЛЬНО!)
  *
  * Логика варианта 2:
  *   - Короткое нажатие (<= 500 мс) после отпускания: +1 светодиод (PD12 -> PD13 -> PD14).
  *   - Длинное нажатие  (> 500 мс)  после отпускания: -1 светодиод.
  *   - Переполнение (попытка 3 -> 4 или 0 -> -1): все 4 LED быстро мигают 1 с, затем сброс в 0.
  ******************************************************************************
  */
/* USER CODE END Header */

/* Includes ------------------------------------------------------------------*/
#include "main.h"

/* Private includes ----------------------------------------------------------*/
/* USER CODE BEGIN Includes */
#include <stdint.h>
/* USER CODE END Includes */

/* Private typedef -----------------------------------------------------------*/
/* USER CODE BEGIN PTD */
/* Состояние конечного автомата линейного индикатора */
typedef struct {
  uint32_t last_step_ms;        /* Время последнего шага автомата, мс */
  uint32_t candidate_since_ms;  /* Момент последнего изменения сырого сигнала кнопки */
  uint32_t press_started_ms;    /* Момент подтверждённого нажатия (после антидребезга) */
  uint32_t blink_started_ms;    /* Момент запуска аварийного мигания переполнения */
  uint32_t blink_edge_ms;       /* Время последнего переключения LED при мигании */
  uint8_t  initialized;         /* 1 после первого вызова app_step */
  uint8_t  button_candidate;    /* Текущее «сырое» состояние кнопки (0 или 1) */
  uint8_t  button_stable;       /* Подтверждённое антидребезгом состояние кнопки */
  uint8_t  press_ignored;       /* 1, если нажали во время мигания (такое нажатие игнорируем) */
  uint8_t  level;               /* Текущий уровень шкалы: 0..3 в норме, 4 при переполнении вверх */
  uint8_t  overflow_active;     /* 1, пока идёт секундное мигание переполнения */
  uint8_t  blink_on;            /* Текущая фаза мигания (1 = горят, 0 = погашены) */
} LinearScaleApp;
/* USER CODE END PTD */

/* Private define ------------------------------------------------------------*/
/* USER CODE BEGIN PD */
/* Маски четырёх встроенных светодиодов на порту D */
#define APP_LED_PD12  GPIO_PIN_12  /* Зелёный LD4 */
#define APP_LED_PD13  GPIO_PIN_13  /* Оранжевый LD3 */
#define APP_LED_PD14  GPIO_PIN_14  /* Красный LD5 */
#define APP_LED_PD15  GPIO_PIN_15  /* Синий LD6 */
#define APP_LED_MASK  (APP_LED_PD12 | APP_LED_PD13 | APP_LED_PD14 | APP_LED_PD15)

/* Временные пороги в миллисекундах */
#define DEBOUNCE_MS           20u   /* Длительность устойчивого уровня для антидребезга */
#define LONG_PRESS_MS        500u   /* <= 500 мс: короткое; > 500 мс: длинное */
#define OVERFLOW_MS         1000u   /* Длительность мигания при переполнении (1 с) */
#define BLINK_HALF_PERIOD_MS 100u   /* Полупериод мигания (100 мс вкл / 100 мс выкл = 5 Гц) */
/* USER CODE END PD */

/* Private macro -------------------------------------------------------------*/
/* USER CODE BEGIN PM */
/* USER CODE END PM */

/* Private variables ---------------------------------------------------------*/
TIM_HandleTypeDef htim6;

/* USER CODE BEGIN PV */
/* Глобальный миллисекундный счётчик (обновляется в прерывании TIM6 – обязательно volatile!) */
volatile uint32_t app_tick_ms = 0u;

/* Переменные отладки и наблюдения (можно смотреть в Live Expressions) */
volatile uint8_t  dbg_level = 0u;
volatile uint8_t  dbg_overflow = 0u;

static LinearScaleApp app;
static uint8_t  app_have_last_tick = 0u;
static uint32_t app_last_tick_ms = 0u;
static uint16_t app_last_led_mask = 0xFFFFu;
/* USER CODE END PV */

/* Private function prototypes -----------------------------------------------*/
void SystemClock_Config(void);
static void MX_GPIO_Init(void);
static void MX_TIM6_Init(void);

/* USER CODE BEGIN PFP */
static void app_init(LinearScaleApp *a, uint32_t now_ms);
static void app_step(LinearScaleApp *a, uint32_t now_ms, uint8_t raw_pressed);
static uint16_t app_led_mask(const LinearScaleApp *a);
/* USER CODE END PFP */

/* Private user code ---------------------------------------------------------*/
/* USER CODE BEGIN 0 */
/* Безопасное сравнение времени с учётом возможного переполнения uint32_t */
static uint8_t elapsed_at_least(uint32_t now, uint32_t since, uint32_t interval)
{
  return (uint32_t)(now - since) >= interval;
}

/* Запуск 1-секундного мигания при выходе за границы [0..3] */
static void start_overflow(LinearScaleApp *a, uint32_t now_ms, uint8_t reached_max)
{
  a->level = reached_max ? 4u : 0u;
  a->overflow_active = 1u;
  a->blink_on = 1u;
  a->blink_started_ms = now_ms;
  a->blink_edge_ms = now_ms;
}

/* Обработка подтверждённого короткого нажатия (<= 500 мс) */
static void on_short_press(LinearScaleApp *a, uint32_t now_ms)
{
  if (a->level < 3u) {
    ++a->level;
  } else {
    /* Попытка перейти с 3 на 4 -> переполнение вверх */
    start_overflow(a, now_ms, 1u);
  }
}

/* Обработка подтверждённого длинного нажатия (> 500 мс) */
static void on_long_press(LinearScaleApp *a, uint32_t now_ms)
{
  if (a->level != 0u) {
    --a->level;
  } else {
    /* Попытка убавить с 0 -> переполнение вниз */
    start_overflow(a, now_ms, 0u);
  }
}

/* Обслуживание режима мигания: переключение каждые 100 мс и сброс через 1000 мс */
static void service_overflow(LinearScaleApp *a, uint32_t now_ms)
{
  if (!a->overflow_active) {
    return;
  }
  if (elapsed_at_least(now_ms, a->blink_started_ms, OVERFLOW_MS)) {
    a->overflow_active = 0u;
    a->level = 0u;
    a->blink_on = 0u;
    return;
  }
  const uint32_t periods = (uint32_t)(now_ms - a->blink_edge_ms) / BLINK_HALF_PERIOD_MS;
  if (periods != 0u) {
    if (periods & 1u) {
      a->blink_on = (uint8_t)!a->blink_on;
    }
    a->blink_edge_ms += periods * BLINK_HALF_PERIOD_MS;
  }
}

static void app_init(LinearScaleApp *a, uint32_t now_ms)
{
  a->last_step_ms = now_ms;
  a->candidate_since_ms = now_ms;
  a->press_started_ms = now_ms;
  a->blink_started_ms = now_ms;
  a->blink_edge_ms = now_ms;
  a->initialized = 0u;
  a->button_candidate = 0u;
  a->button_stable = 0u;
  a->press_ignored = 0u;
  a->level = 0u;
  a->overflow_active = 0u;
  a->blink_on = 0u;
}

static void app_step(LinearScaleApp *a, uint32_t now_ms, uint8_t raw_pressed)
{
  uint8_t released_now = 0u;
  raw_pressed = raw_pressed ? 1u : 0u;

  /* Выполняем шаг не чаще одного раза за миллисекундный тик */
  if (a->initialized && now_ms == a->last_step_ms) {
    return;
  }
  a->initialized = 1u;
  a->last_step_ms = now_ms;

  /* 1. Антидребезг: состояние меняется только после 20 мс стабильного уровня */
  if (raw_pressed != a->button_candidate) {
    a->button_candidate = raw_pressed;
    a->candidate_since_ms = now_ms;
  } else if (a->button_candidate != a->button_stable &&
             elapsed_at_least(now_ms, a->candidate_since_ms, DEBOUNCE_MS)) {
    a->button_stable = a->button_candidate;
    if (a->button_stable) {
      /* Фронт нажатия: запоминаем время старта */
      a->press_started_ms = now_ms;
      a->press_ignored = a->overflow_active;
    } else {
      /* Спад (отпускание): именно сейчас решаем, короткое было нажатие или длинное */
      released_now = 1u;
    }
  }

  /* 2. Изменение шкалы только при отпускании кнопки */
  if (released_now) {
    const uint32_t held_ms = (uint32_t)(now_ms - a->press_started_ms);
    if (!a->press_ignored && !a->overflow_active) {
      if (held_ms > LONG_PRESS_MS) {
        on_long_press(a, now_ms);
      } else {
        on_short_press(a, now_ms);
      }
    }
    a->press_ignored = 0u;
  }

  /* 3. Обновление таймера переполнения */
  service_overflow(a, now_ms);
}

/* Преобразование уровня 0..3 (или мигания) в битовую маску портов PD12..PD15 */
static uint16_t app_led_mask(const LinearScaleApp *a)
{
  if (a->overflow_active) {
    return a->blink_on ? (uint16_t)APP_LED_MASK : 0u;
  }
  switch (a->level) {
    case 1u: return (uint16_t)APP_LED_PD12;
    case 2u: return (uint16_t)(APP_LED_PD12 | APP_LED_PD13);
    case 3u: return (uint16_t)(APP_LED_PD12 | APP_LED_PD13 | APP_LED_PD14);
    default: return 0u;
  }
}
/* USER CODE END 0 */

/**
  * @brief  Точка входа в программу
  * @retval int
  */
int main(void)
{
  /* USER CODE BEGIN 1 */
  /* USER CODE END 1 */

  /* Сброс периферии, настройка Flash и SysTick (1 мс для HAL) */
  HAL_Init();

  /* USER CODE BEGIN Init */
  /* USER CODE END Init */

  /* Настройка системного тактирования: HSE 8 МГц -> PLL -> 168 МГц */
  SystemClock_Config();

  /* USER CODE BEGIN SysInit */
  /* USER CODE END SysInit */

  /* Инициализация настроенной в CubeMX периферии */
  MX_GPIO_Init();
  MX_TIM6_Init();

  /* USER CODE BEGIN 2 */
  /* Инициализируем структуру автомата и гасим все LED */
  app_init(&app, app_tick_ms);
  HAL_GPIO_WritePin(GPIOD, APP_LED_MASK, GPIO_PIN_RESET);

  /* Сбрасываем возможный флаг первого срабатывания и запускаем TIM6 с прерыванием */
  __HAL_TIM_CLEAR_FLAG(&htim6, TIM_FLAG_UPDATE);
  if (HAL_TIM_Base_Start_IT(&htim6) != HAL_OK) {
    Error_Handler();
  }
  /* USER CODE END 2 */

  /* Бесконечный цикл */
  /* USER CODE BEGIN WHILE */
  while (1)
  {
    /* USER CODE END WHILE */

    /* USER CODE BEGIN 3 */
    /* Выполняем шаг логики ровно 1 раз на каждый тик 1 мс без HAL_Delay() */
    uint32_t now_ms = app_tick_ms;
    if (!app_have_last_tick || now_ms != app_last_tick_ms) {
      app_have_last_tick = 1u;
      app_last_tick_ms = now_ms;

      /* Кнопка B1 на PA0 с Pull-down: при нажатии даёт GPIO_PIN_SET (3,3 В) */
      const uint8_t pressed =
          (HAL_GPIO_ReadPin(GPIOA, GPIO_PIN_0) == GPIO_PIN_SET) ? 1u : 0u;
      app_step(&app, now_ms, pressed);

      /* Обновляем отладочные переменные */
      dbg_level = app.level;
      dbg_overflow = app.overflow_active;

      /* Переключаем светодиоды только если их маска изменилась */
      const uint16_t led_mask = app_led_mask(&app);
      if (led_mask != app_last_led_mask) {
        HAL_GPIO_WritePin(GPIOD, APP_LED_MASK, GPIO_PIN_RESET);
        if (led_mask != 0u) {
          HAL_GPIO_WritePin(GPIOD, led_mask, GPIO_PIN_SET);
        }
        app_last_led_mask = led_mask;
      }
    }
  }
  /* USER CODE END 3 */
}

/**
  * @brief Настройка тактирования: HSE = 8 МГц, SYSCLK = 168 МГц, APB1 = 42 МГц (таймеры 84 МГц)
  */
void SystemClock_Config(void)
{
  RCC_OscInitTypeDef RCC_OscInitStruct = {0};
  RCC_ClkInitTypeDef RCC_ClkInitStruct = {0};

  __HAL_RCC_PWR_CLK_ENABLE();
  __HAL_PWR_VOLTAGESCALING_CONFIG(PWR_REGULATOR_VOLTAGE_SCALE1);

  /* Внешний кварц 8 МГц / PLLM(8) * PLLN(336) / PLLP(2) = 168 МГц */
  RCC_OscInitStruct.OscillatorType = RCC_OSCILLATORTYPE_HSE;
  RCC_OscInitStruct.HSEState = RCC_HSE_ON;
  RCC_OscInitStruct.PLL.PLLState = RCC_PLL_ON;
  RCC_OscInitStruct.PLL.PLLSource = RCC_PLLSOURCE_HSE;
  RCC_OscInitStruct.PLL.PLLM = 8;
  RCC_OscInitStruct.PLL.PLLN = 336;
  RCC_OscInitStruct.PLL.PLLP = RCC_PLLP_DIV2;
  RCC_OscInitStruct.PLL.PLLQ = 7;
  if (HAL_RCC_OscConfig(&RCC_OscInitStruct) != HAL_OK) {
    Error_Handler();
  }

  /* Делители шин: AHB /1 (168 МГц), APB1 /4 (42 МГц), APB2 /2 (84 МГц) */
  RCC_ClkInitStruct.ClockType = RCC_CLOCKTYPE_HCLK | RCC_CLOCKTYPE_SYSCLK
                              | RCC_CLOCKTYPE_PCLK1 | RCC_CLOCKTYPE_PCLK2;
  RCC_ClkInitStruct.SYSCLKSource = RCC_SYSCLKSOURCE_PLLCLK;
  RCC_ClkInitStruct.AHBCLKDivider = RCC_SYSCLK_DIV1;
  RCC_ClkInitStruct.APB1CLKDivider = RCC_HCLK_DIV4;
  RCC_ClkInitStruct.APB2CLKDivider = RCC_HCLK_DIV2;
  if (HAL_RCC_ClockConfig(&RCC_ClkInitStruct, FLASH_LATENCY_5) != HAL_OK) {
    Error_Handler();
  }
}

/**
  * @brief Инициализация TIM6: 84 МГц / ((83 + 1) * (999 + 1)) = 1000 Гц (1 мс)
  */
static void MX_TIM6_Init(void)
{
  TIM_MasterConfigTypeDef sMasterConfig = {0};

  htim6.Instance = TIM6;
  htim6.Init.Prescaler = 83;
  htim6.Init.CounterMode = TIM_COUNTERMODE_UP;
  htim6.Init.Period = 999;
  htim6.Init.AutoReloadPreload = TIM_AUTORELOAD_PRELOAD_DISABLE;
  if (HAL_TIM_Base_Init(&htim6) != HAL_OK) {
    Error_Handler();
  }
  sMasterConfig.MasterOutputTrigger = TIM_TRGO_RESET;
  sMasterConfig.MasterSlaveMode = TIM_MASTERSLAVEMODE_DISABLE;
  if (HAL_TIMEx_MasterConfigSynchronization(&htim6, &sMasterConfig) != HAL_OK) {
    Error_Handler();
  }
}

/**
  * @brief Инициализация GPIO: PA0 вход с Pull-down, PD12..PD15 выходы Push-Pull
  */
static void MX_GPIO_Init(void)
{
  GPIO_InitTypeDef GPIO_InitStruct = {0};

  __HAL_RCC_GPIOH_CLK_ENABLE();
  __HAL_RCC_GPIOA_CLK_ENABLE();
  __HAL_RCC_GPIOD_CLK_ENABLE();

  /* Начальное состояние выходов светодиодов – выключены */
  HAL_GPIO_WritePin(GPIOD, GPIO_PIN_12 | GPIO_PIN_13 | GPIO_PIN_14 | GPIO_PIN_15, GPIO_PIN_RESET);

  /* PA0: кнопка B1 USER (при нажатии замыкается на +3.3 В) */
  GPIO_InitStruct.Pin = GPIO_PIN_0;
  GPIO_InitStruct.Mode = GPIO_MODE_INPUT;
  GPIO_InitStruct.Pull = GPIO_PULLDOWN;
  HAL_GPIO_Init(&GPIOA, &GPIO_InitStruct);

  /* PD12..PD15: четыре встроенных светодиода */
  GPIO_InitStruct.Pin = GPIO_PIN_12 | GPIO_PIN_13 | GPIO_PIN_14 | GPIO_PIN_15;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_LOW;
  HAL_GPIO_Init(GPIOD, &GPIO_InitStruct);
}

/* USER CODE BEGIN 4 */
/* Обработчик переполнения базового таймера TIM6 (вызывается из stm32f4xx_it.c раз в 1 мс) */
void HAL_TIM_PeriodElapsedCallback(TIM_HandleTypeDef *htim)
{
  if (htim->Instance == TIM6) {
    ++app_tick_ms;
  }
}
/* USER CODE END 4 */

void Error_Handler(void)
{
  __disable_irq();
  while (1) {
  }
}
