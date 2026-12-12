/* ЛР5 – ПИ-регулятор, STM32F407VG, HSE 8 МГц, SysTick.
 * Замени Core/Src/main.c после генерации проекта CubeMX.
 * Требуются HAL, MSP и TIM6_DAC_IRQHandler из проекта ЛР5.
 * Не компилируй одновременно с app.c или отдельными adc.c и tim.c.
 */
#include "main.h"
#include <stddef.h>
#include <stdint.h>
#include "stm32f4xx_hal.h"

/* --- Назначение выводов (STM32F407G-DISC1 / MB997) ------------------------- */
#define APP_BTN_START_PORT      GPIOB
#define APP_BTN_START_PIN       GPIO_PIN_0    /* P1 pin 22, Pull-up, к GND */
#define APP_BTN_MODE_PORT       GPIOB
#define APP_BTN_MODE_PIN        GPIO_PIN_1    /* P1 pin 21, Pull-up, к GND */

#define APP_LED_PORT            GPIOD
#define APP_LED_MODE_SP_PIN     GPIO_PIN_13   /* LD3 Orange – режим Setpoint */
#define APP_LED_MODE_KP_PIN     GPIO_PIN_14   /* LD5 Red    – режим Kp       */
#define APP_LED_MODE_KI_PIN     GPIO_PIN_15   /* LD6 Blue   – режим Ki       */
/* PD12 (LD4 Green) управляется аппаратно каналом TIM4_CH1 (ШИМ 100 Гц). */

/* --- Параметры дискретизации, объекта и регулятора ------------------------- */
#define APP_SAMPLE_TIME_S       0.01f         /* Ts = 10 мс (TIM6: 100 Гц)   */
#define APP_PLANT_TAU_S         0.40f         /* Постоянная времени To, с    */
#define APP_PLANT_GAIN          1.00f         /* Коэффициент передачи Ko     */
/* Точная ZOH-дискретизация: alpha = 1 - exp(-Ts / To) = 1 - exp(-0.025) */
#define APP_PLANT_ALPHA         0.02469009f

#define APP_OUT_MIN_PCT         0.0f
#define APP_OUT_MAX_PCT         100.0f

#define APP_SP_DEFAULT_PCT      50.0f         /* Начальная уставка, %        */
#define APP_KP_DEFAULT          2.0f          /* Начальный Kp                */
#define APP_KI_DEFAULT          0.0f          /* Начальный Ki (чистый П)     */

#define APP_KP_MAX              8.0f          /* Диапазон Kp: 0..8           */
#define APP_KI_MAX              20.0f         /* Диапазон Ki: 0..20 (1/с)    */

/* --- Параметры АЦП, потенциометра и антидребезга --------------------------- */
#define APP_ADC_MAX_CODE        4095U         /* 12-битный АЦП: 0..4095      */
#define APP_POT_DEADZONE_COUNTS 24U           /* Захват точных 0 % и 100 %   */
#define APP_POT_UNLOCK_DELTA    60U           /* Порог сдвига ручки (~1,5 %) */
#define APP_BTN_DEBOUNCE_TICKS  3U            /* 3 * 10 мс = 30 мс           */
#define APP_ADC_POLL_GUARD      20000U        /* Защита ожидания EOC без SysTick */

/* --- Режимы настройки потенциометром --------------------------------------- */
typedef enum
{
  APP_MODE_SETPOINT = 0U,
  APP_MODE_KP       = 1U,
  APP_MODE_KI       = 2U,
  APP_MODE_COUNT    = 3U
} AppMode_t;

/* --- Глобальные переменные для STM32CubeMonitor и Live Expressions --------- */
extern volatile float    g_setpoint;          /* Уставка r(t), 0..100 %      */
extern volatile float    g_plant_y;           /* Выход объекта y(t), 0..100 %*/
extern volatile float    g_error;             /* Ошибка e(t) = r - y, %      */
extern volatile float    g_control_u;         /* Управление u(t), 0..100 %   */
extern volatile float    g_pi_p_term;         /* Составляющая P = Kp * e, %  */
extern volatile float    g_pi_i_term;         /* Составляющая I (anti-windup), % */
extern volatile float    g_kp;                /* Текущий Kp, 0..8            */
extern volatile float    g_ki;                /* Текущий Ki, 0..20 (1/с)     */
extern volatile uint16_t g_adc_raw;           /* Сырой код АЦП PA1, 0..4095  */
extern volatile uint16_t g_adc_filtered;      /* Сглаженный код АЦП, 0..4095 */
extern volatile uint32_t g_pwm_ccr;           /* Значение TIM4->CCR1, 0..100 */
extern volatile uint8_t  g_mode;              /* Режим: 0=SP, 1=Kp, 2=Ki     */
extern volatile uint8_t  g_running;           /* 0=СТОП/СБРОС, 1=РАБОТА      */
extern volatile uint8_t  g_pot_unlocked;      /* 1=ручка сдвинута в режиме   */
extern volatile uint32_t g_tick_count;        /* Счётчик тиков TIM6 (10 мс)  */
extern volatile uint32_t g_elapsed_ms;        /* Время переходного процесса, мс */
extern volatile uint32_t g_adc_error_count;   /* Счётчик ошибок/таймаутов АЦП*/

/* --- Публичный интерфейс модуля -------------------------------------------- */

/**
  * @brief  Сбросить внутреннее состояние модуля к начальным значениям.
  *         Полезно также для автономного тестирования логики без периферии.
  */
void App_ResetState(uint32_t pwm_max_ccr);

/**
  * @brief  Инициализация модуля: привязка дескрипторов HAL, старт TIM4 PWM и TIM6 IT.
  * @param  hadc      Дескриптор ADC1 (&hadc1), канал PA1 (ADC1_IN1).
  * @param  htim_pwm  Дескриптор TIM4 (&htim4), канал TIM_CHANNEL_1 (PD12).
  * @param  htim_ctrl Дескриптор TIM6 (&htim6), период 10 мс (100 Гц).
  * @retval HAL_OK при успешном запуске, иначе HAL_ERROR / код ошибки HAL.
  */
HAL_StatusTypeDef App_Init(ADC_HandleTypeDef *hadc,
                           TIM_HandleTypeDef *htim_pwm,
                           TIM_HandleTypeDef *htim_ctrl);

/**
  * @brief  Обработчик прерывания переполнения таймера (вызывать из HAL_TIM_PeriodElapsedCallback).
  */
void App_OnTimPeriodElapsed(TIM_HandleTypeDef *htim);

/**
  * @brief  Один детерминированный шаг логики управления (период Ts = 10 мс).
  *         Вызывается из App_OnTimPeriodElapsed; также может вызываться напрямую в тестах.
  * @param  adc_raw           12-битный код АЦП (0..4095).
  * @param  adc_ok            1, если преобразование АЦП успешно; 0 при ошибке.
  * @param  btn_start_pressed 1, если кнопка START/RESET (PB0) физически замкнута на GND.
  * @param  btn_mode_pressed  1, если кнопка MODE (PB1) физически замкнута на GND.
  */
void App_ProcessTick(uint16_t adc_raw,
                     uint8_t adc_ok,
                     uint8_t btn_start_pressed,
                     uint8_t btn_mode_pressed);

ADC_HandleTypeDef hadc1;
TIM_HandleTypeDef htim4, htim6;
void HAL_TIM_MspPostInit(TIM_HandleTypeDef *htim);
void SystemClock_Config(void);
static void MX_GPIO_Init(void);
static void MX_ADC1_Init(void);
static void MX_TIM4_Init(void);
static void MX_TIM6_Init(void);

int main(void)
{
  HAL_Init();
  SystemClock_Config();
  MX_GPIO_Init();
  MX_ADC1_Init();
  MX_TIM4_Init();
  MX_TIM6_Init();
  __HAL_TIM_CLEAR_FLAG(&htim6, TIM_FLAG_UPDATE);
  if (App_Init(&hadc1, &htim4, &htim6) != HAL_OK)
  {
    Error_Handler();
  }
  while (1)
  {
    __WFI();
  }
}

void HAL_TIM_PeriodElapsedCallback(TIM_HandleTypeDef *htim)
{
  App_OnTimPeriodElapsed(htim);
}

void SystemClock_Config(void)
{
  RCC_OscInitTypeDef RCC_OscInitStruct = {0};
  RCC_ClkInitTypeDef RCC_ClkInitStruct = {0};

  /** Configure the main internal regulator output voltage
  */
  __HAL_RCC_PWR_CLK_ENABLE();
  __HAL_PWR_VOLTAGESCALING_CONFIG(PWR_REGULATOR_VOLTAGE_SCALE1);
  /** Initializes the RCC Oscillators according to the specified parameters
  * in the RCC_OscInitTypeDef structure.
  */
  RCC_OscInitStruct.OscillatorType = RCC_OSCILLATORTYPE_HSE;
  RCC_OscInitStruct.HSEState = RCC_HSE_ON;
  RCC_OscInitStruct.PLL.PLLState = RCC_PLL_ON;
  RCC_OscInitStruct.PLL.PLLSource = RCC_PLLSOURCE_HSE;
  RCC_OscInitStruct.PLL.PLLM = 8;
  RCC_OscInitStruct.PLL.PLLN = 336;
  RCC_OscInitStruct.PLL.PLLP = RCC_PLLP_DIV2;
  RCC_OscInitStruct.PLL.PLLQ = 7;
  if (HAL_RCC_OscConfig(&RCC_OscInitStruct) != HAL_OK)
  {
    Error_Handler();
  }
  /** Initializes the CPU, AHB and APB buses clocks
  */
  RCC_ClkInitStruct.ClockType = RCC_CLOCKTYPE_HCLK|RCC_CLOCKTYPE_SYSCLK
                              |RCC_CLOCKTYPE_PCLK1|RCC_CLOCKTYPE_PCLK2;
  RCC_ClkInitStruct.SYSCLKSource = RCC_SYSCLKSOURCE_PLLCLK;
  RCC_ClkInitStruct.AHBCLKDivider = RCC_SYSCLK_DIV1;
  RCC_ClkInitStruct.APB1CLKDivider = RCC_HCLK_DIV4;
  RCC_ClkInitStruct.APB2CLKDivider = RCC_HCLK_DIV2;

  if (HAL_RCC_ClockConfig(&RCC_ClkInitStruct, FLASH_LATENCY_5) != HAL_OK)
  {
    Error_Handler();
  }
}

/**
  * @brief ADC1 Initialization Function
  * @param None
  * @retval None
  */
static void MX_ADC1_Init(void)
{


  ADC_ChannelConfTypeDef sConfig = {0};

  /** Configure the global features of the ADC (Clock, Resolution, Data Alignment and number of conversion)
  */
  hadc1.Instance = ADC1;
  hadc1.Init.ClockPrescaler = ADC_CLOCK_SYNC_PCLK_DIV4;
  hadc1.Init.Resolution = ADC_RESOLUTION_12B;
  hadc1.Init.ScanConvMode = DISABLE;
  hadc1.Init.ContinuousConvMode = DISABLE;
  hadc1.Init.DiscontinuousConvMode = DISABLE;
  hadc1.Init.ExternalTrigConvEdge = ADC_EXTERNALTRIGCONVEDGE_NONE;
  hadc1.Init.ExternalTrigConv = ADC_SOFTWARE_START;
  hadc1.Init.DataAlign = ADC_DATAALIGN_RIGHT;
  hadc1.Init.NbrOfConversion = 1;
  hadc1.Init.DMAContinuousRequests = DISABLE;
  hadc1.Init.EOCSelection = ADC_EOC_SINGLE_CONV;
  if (HAL_ADC_Init(&hadc1) != HAL_OK)
  {
    Error_Handler();
  }
  /** Configure for the selected ADC regular channel its corresponding rank in the sequencer and its sample time.
  */
  sConfig.Channel = ADC_CHANNEL_1;
  sConfig.Rank = 1;
  sConfig.SamplingTime = ADC_SAMPLETIME_84CYCLES;
  if (HAL_ADC_ConfigChannel(&hadc1, &sConfig) != HAL_OK)
  {
    Error_Handler();
  }

}

/**
  * @brief TIM4 Initialization Function
  * @param None
  * @retval None
  */
static void MX_TIM4_Init(void)
{


  TIM_ClockConfigTypeDef sClockSourceConfig = {0};
  TIM_MasterConfigTypeDef sMasterConfig = {0};
  TIM_OC_InitTypeDef sConfigOC = {0};

  __HAL_RCC_TIM4_CLK_ENABLE();
  htim4.Instance = TIM4;
  htim4.Init.Prescaler = 8399;
  htim4.Init.CounterMode = TIM_COUNTERMODE_UP;
  htim4.Init.Period = 99;
  htim4.Init.ClockDivision = TIM_CLOCKDIVISION_DIV1;
  htim4.Init.AutoReloadPreload = TIM_AUTORELOAD_PRELOAD_ENABLE;
  if (HAL_TIM_Base_Init(&htim4) != HAL_OK)
  {
    Error_Handler();
  }
  sClockSourceConfig.ClockSource = TIM_CLOCKSOURCE_INTERNAL;
  if (HAL_TIM_ConfigClockSource(&htim4, &sClockSourceConfig) != HAL_OK)
  {
    Error_Handler();
  }
  if (HAL_TIM_PWM_Init(&htim4) != HAL_OK)
  {
    Error_Handler();
  }
  sMasterConfig.MasterOutputTrigger = TIM_TRGO_RESET;
  sMasterConfig.MasterSlaveMode = TIM_MASTERSLAVEMODE_DISABLE;
  if (HAL_TIMEx_MasterConfigSynchronization(&htim4, &sMasterConfig) != HAL_OK)
  {
    Error_Handler();
  }
  sConfigOC.OCMode = TIM_OCMODE_PWM1;
  sConfigOC.Pulse = 0;
  sConfigOC.OCPolarity = TIM_OCPOLARITY_HIGH;
  sConfigOC.OCFastMode = TIM_OCFAST_DISABLE;
  if (HAL_TIM_PWM_ConfigChannel(&htim4, &sConfigOC, TIM_CHANNEL_1) != HAL_OK)
  {
    Error_Handler();
  }
  HAL_TIM_MspPostInit(&htim4);

}

/**
  * @brief TIM6 Initialization Function
  * @param None
  * @retval None
  */
static void MX_TIM6_Init(void)
{


  TIM_MasterConfigTypeDef sMasterConfig = {0};

  htim6.Instance = TIM6;
  htim6.Init.Prescaler = 8399;
  htim6.Init.CounterMode = TIM_COUNTERMODE_UP;
  htim6.Init.Period = 99;
  htim6.Init.AutoReloadPreload = TIM_AUTORELOAD_PRELOAD_DISABLE;
  if (HAL_TIM_Base_Init(&htim6) != HAL_OK)
  {
    Error_Handler();
  }
  sMasterConfig.MasterOutputTrigger = TIM_TRGO_RESET;
  sMasterConfig.MasterSlaveMode = TIM_MASTERSLAVEMODE_DISABLE;
  if (HAL_TIMEx_MasterConfigSynchronization(&htim6, &sMasterConfig) != HAL_OK)
  {
    Error_Handler();
  }

}

/**
  * @brief GPIO Initialization Function
  * @param None
  * @retval None
  */
static void MX_GPIO_Init(void)
{
  GPIO_InitTypeDef gpio = {0};
  __HAL_RCC_GPIOA_CLK_ENABLE();
  __HAL_RCC_GPIOB_CLK_ENABLE();
  __HAL_RCC_GPIOD_CLK_ENABLE();
  gpio.Pin = APP_BTN_START_PIN | APP_BTN_MODE_PIN;
  gpio.Mode = GPIO_MODE_INPUT;
  gpio.Pull = GPIO_PULLUP;
  HAL_GPIO_Init(GPIOB, &gpio);

  gpio.Pin = APP_LED_MODE_SP_PIN | APP_LED_MODE_KP_PIN | APP_LED_MODE_KI_PIN;
  HAL_GPIO_WritePin(APP_LED_PORT, gpio.Pin, GPIO_PIN_RESET);
  gpio.Mode = GPIO_MODE_OUTPUT_PP;
  gpio.Pull = GPIO_NOPULL;
  gpio.Speed = GPIO_SPEED_FREQ_LOW;
  HAL_GPIO_Init(APP_LED_PORT, &gpio);
  /* PA1 и PD12 AF2 инициализируются в сгенерированном HAL MSP. */
}

void Error_Handler(void)
{
  __disable_irq();
  while (1) {}
}

/* --- Экспортируемые глобальные переменные (STM32CubeMonitor / Live Watch) -- */
volatile float    g_setpoint        = APP_SP_DEFAULT_PCT;
volatile float    g_plant_y         = 0.0f;
volatile float    g_error           = 0.0f;
volatile float    g_control_u       = 0.0f;
volatile float    g_pi_p_term       = 0.0f;
volatile float    g_pi_i_term       = 0.0f;
volatile float    g_kp              = APP_KP_DEFAULT;
volatile float    g_ki              = APP_KI_DEFAULT;
volatile uint16_t g_adc_raw         = 0U;
volatile uint16_t g_adc_filtered    = 0U;
volatile uint32_t g_pwm_ccr         = 0U;
volatile uint8_t  g_mode            = (uint8_t)APP_MODE_SETPOINT;
volatile uint8_t  g_running         = 0U;
volatile uint8_t  g_pot_unlocked    = 0U;
volatile uint32_t g_tick_count      = 0U;
volatile uint32_t g_elapsed_ms      = 0U;
volatile uint32_t g_adc_error_count = 0U;

/* --- Внутренние типы и статическое состояние модуля ------------------------ */
typedef struct
{
  uint8_t stable_state;   /* Подтверждённое состояние: 0=отпущена, 1=нажата */
  uint8_t counter;        /* Счётчик подряд идущих отличных выборок         */
} DebounceBtn_t;

static ADC_HandleTypeDef *s_hadc      = NULL;
static TIM_HandleTypeDef *s_htim_pwm  = NULL;
static TIM_HandleTypeDef *s_htim_ctrl = NULL;

static uint32_t      s_pwm_max_ccr    = 100U;  /* ARR + 1 (для ARR=99 равно 100) */
static uint8_t       s_pot_seeded     = 0U;
static uint16_t      s_mode_entry_adc = 0U;
static DebounceBtn_t s_btn_start      = {0U, 0U};
static DebounceBtn_t s_btn_mode       = {0U, 0U};

/* --- Вспомогательные функции ----------------------------------------------- */

static float ClampFloat(float value, float lo, float hi)
{
  if (value < lo)
  {
    return lo;
  }
  if (value > hi)
  {
    return hi;
  }
  return value;
}

static uint16_t AbsDiffU16(uint16_t a, uint16_t b)
{
  return (a >= b) ? (uint16_t)(a - b) : (uint16_t)(b - a);
}

/**
  * @brief  Отработка антидребезга кнопки. Возвращает 1 строго по фронту нажатия.
  */
static uint8_t DebounceUpdate(DebounceBtn_t *btn, uint8_t raw_pressed)
{
  uint8_t pressed = (raw_pressed != 0U) ? 1U : 0U;

  if (pressed == btn->stable_state)
  {
    btn->counter = 0U;
    return 0U;
  }

  btn->counter++;
  if (btn->counter >= APP_BTN_DEBOUNCE_TICKS)
  {
    btn->stable_state = pressed;
    btn->counter      = 0U;
    return (pressed != 0U) ? 1U : 0U;
  }

  return 0U;
}

/**
  * @brief  Нормализация сглаженного кода АЦП в диапазон [0.0f, 1.0f] с мёртвой зоной по краям.
  *         Опора VREF+ общая с линией 3V питания потенциометра (рациометрическое измерение).
  */
static float NormalizePot(uint16_t code)
{
  if (code <= APP_POT_DEADZONE_COUNTS)
  {
    return 0.0f;
  }
  if (code >= (uint16_t)(APP_ADC_MAX_CODE - APP_POT_DEADZONE_COUNTS))
  {
    return 1.0f;
  }

  float span = (float)(APP_ADC_MAX_CODE - (2U * APP_POT_DEADZONE_COUNTS));
  return (float)(code - APP_POT_DEADZONE_COUNTS) / span;
}

/**
  * @brief  Одиночное чтение АЦП без обращения к SysTick (исключает взаимоблокировку в ISR).
  */
static uint8_t ReadAdcSingleNonBlockingTick(uint16_t *out_raw)
{
  if ((s_hadc == NULL) || (out_raw == NULL))
  {
    return 0U;
  }

  if (HAL_ADC_Start(s_hadc) != HAL_OK)
  {
    return 0U;
  }

  uint32_t guard = APP_ADC_POLL_GUARD;
  while ((__HAL_ADC_GET_FLAG(s_hadc, ADC_FLAG_EOC) == RESET) && (guard > 0U))
  {
    guard--;
  }

  uint8_t ok = 0U;
  if (__HAL_ADC_GET_FLAG(s_hadc, ADC_FLAG_EOC) != RESET)
  {
    uint32_t val = HAL_ADC_GetValue(s_hadc);
    if (val > APP_ADC_MAX_CODE)
    {
      val = APP_ADC_MAX_CODE;
    }
    *out_raw = (uint16_t)val;
    ok = 1U;
  }

  (void)HAL_ADC_Stop(s_hadc);
  return ok;
}

/**
  * @brief  Обновить три светодиода индикации активного режима (PD13/PD14/PD15).
  */
static void ApplyModeLeds(uint8_t mode)
{
  HAL_GPIO_WritePin(APP_LED_PORT, APP_LED_MODE_SP_PIN,
                    (mode == (uint8_t)APP_MODE_SETPOINT) ? GPIO_PIN_SET : GPIO_PIN_RESET);
  HAL_GPIO_WritePin(APP_LED_PORT, APP_LED_MODE_KP_PIN,
                    (mode == (uint8_t)APP_MODE_KP) ? GPIO_PIN_SET : GPIO_PIN_RESET);
  HAL_GPIO_WritePin(APP_LED_PORT, APP_LED_MODE_KI_PIN,
                    (mode == (uint8_t)APP_MODE_KI) ? GPIO_PIN_SET : GPIO_PIN_RESET);
}

/**
  * @brief  Сбросить динамические переменные контура (объект, интегратор, выход ШИМ).
  *         Уставка r, коэффициенты Kp/Ki и выбранный режим сохраняются.
  */
static void ResetDynamicState(void)
{
  g_plant_y    = 0.0f;
  g_error      = 0.0f;
  g_control_u  = 0.0f;
  g_pi_p_term  = 0.0f;
  g_pi_i_term  = 0.0f;
  g_pwm_ccr    = 0U;
  g_elapsed_ms = 0U;
}

/* --- Публичные функции ----------------------------------------------------- */

void App_ResetState(uint32_t pwm_max_ccr)
{
  s_pwm_max_ccr    = (pwm_max_ccr > 0U) ? pwm_max_ccr : 100U;
  s_pot_seeded     = 0U;
  s_mode_entry_adc = 0U;
  s_btn_start.stable_state = 0U;
  s_btn_start.counter      = 0U;
  s_btn_mode.stable_state  = 0U;
  s_btn_mode.counter       = 0U;

  g_setpoint        = APP_SP_DEFAULT_PCT;
  g_kp              = APP_KP_DEFAULT;
  g_ki              = APP_KI_DEFAULT;
  g_adc_raw         = 0U;
  g_adc_filtered    = 0U;
  g_mode            = (uint8_t)APP_MODE_SETPOINT;
  g_running         = 0U;
  g_pot_unlocked    = 0U;
  g_tick_count      = 0U;
  g_adc_error_count = 0U;
  ResetDynamicState();
}

HAL_StatusTypeDef App_Init(ADC_HandleTypeDef *hadc,
                           TIM_HandleTypeDef *htim_pwm,
                           TIM_HandleTypeDef *htim_ctrl)
{
  if ((hadc == NULL) || (htim_pwm == NULL) || (htim_ctrl == NULL))
  {
    return HAL_ERROR;
  }

  s_hadc      = hadc;
  s_htim_pwm  = htim_pwm;
  s_htim_ctrl = htim_ctrl;

  uint32_t arr_plus_one = __HAL_TIM_GET_AUTORELOAD(s_htim_pwm) + 1U;
  App_ResetState(arr_plus_one);

  /* Начальное чтение потенциометра, чтобы зафиксировать точку входа без ложного сдвига */
  uint16_t init_adc = 0U;
  if (ReadAdcSingleNonBlockingTick(&init_adc) != 0U)
  {
    g_adc_raw        = init_adc;
    g_adc_filtered   = init_adc;
    s_mode_entry_adc = init_adc;
    s_pot_seeded     = 1U;
  }

  ApplyModeLeds(g_mode);
  __HAL_TIM_SET_COMPARE(s_htim_pwm, TIM_CHANNEL_1, 0U);

  HAL_StatusTypeDef st = HAL_TIM_PWM_Start(s_htim_pwm, TIM_CHANNEL_1);
  if (st != HAL_OK)
  {
    return st;
  }

  return HAL_TIM_Base_Start_IT(s_htim_ctrl);
}

void App_ProcessTick(uint16_t adc_raw,
                     uint8_t adc_ok,
                     uint8_t btn_start_pressed,
                     uint8_t btn_mode_pressed)
{
  g_tick_count++;

  /* 1. Обработка потенциометра (АЦП + лёгкое экспоненциальное сглаживание) */
  if (adc_ok != 0U)
  {
    uint16_t clamped_raw = (adc_raw > APP_ADC_MAX_CODE) ? (uint16_t)APP_ADC_MAX_CODE : adc_raw;
    g_adc_raw = clamped_raw;

    if (s_pot_seeded == 0U)
    {
      g_adc_filtered   = clamped_raw;
      s_mode_entry_adc = clamped_raw;
      s_pot_seeded     = 1U;
    }
    else
    {
      /* EMA: 0.75 * prev + 0.25 * raw с направленным округлением без застревания */
      uint32_t bias = (clamped_raw > g_adc_filtered) ? 3U : 0U;
      uint32_t acc = (3U * (uint32_t)g_adc_filtered) + (uint32_t)clamped_raw + bias;
      g_adc_filtered = (uint16_t)(acc >> 2U);
    }
  }
  else
  {
    g_adc_error_count++;
  }

  /* 2. Обработка кнопки MODE (цикл: Setpoint -> Kp -> Ki -> Setpoint) */
  if (DebounceUpdate(&s_btn_mode, btn_mode_pressed) != 0U)
  {
    uint8_t next_mode = (uint8_t)(g_mode + 1U);
    if (next_mode >= (uint8_t)APP_MODE_COUNT)
    {
      next_mode = (uint8_t)APP_MODE_SETPOINT;
    }
    g_mode           = next_mode;
    s_mode_entry_adc = g_adc_filtered;
    g_pot_unlocked   = 0U;
  }

  /* 3. Применение потенциометра к активному параметру после сдвига ручки */
  if (s_pot_seeded != 0U)
  {
    if (g_pot_unlocked == 0U)
    {
      if (AbsDiffU16(g_adc_filtered, s_mode_entry_adc) >= APP_POT_UNLOCK_DELTA)
      {
        g_pot_unlocked = 1U;
      }
    }

    if (g_pot_unlocked != 0U)
    {
      float norm = NormalizePot(g_adc_filtered);
      switch (g_mode)
      {
        case (uint8_t)APP_MODE_SETPOINT:
          g_setpoint = norm * APP_OUT_MAX_PCT;
          break;
        case (uint8_t)APP_MODE_KP:
          g_kp = norm * APP_KP_MAX;
          break;
        case (uint8_t)APP_MODE_KI:
          g_ki = norm * APP_KI_MAX;
          if (g_ki == 0.0f)
          {
            g_pi_i_term = 0.0f;
          }
          break;
        default:
          g_mode = (uint8_t)APP_MODE_SETPOINT;
          break;
      }
    }
  }

  /* 4. Обработка кнопки START/RESET */
  if (DebounceUpdate(&s_btn_start, btn_start_pressed) != 0U)
  {
    if (g_running == 0U)
    {
      /* Запуск: обнулить модель объекта и интегратор, активировать регулятор */
      ResetDynamicState();
      g_running = 1U;
    }
    else
    {
      /* Повторное нажатие: остановить процесс и сбросить выходные переменные */
      g_running = 0U;
      ResetDynamicState();
    }
  }

  /* 5. Выполнение шага ПИ-регулятора и модели объекта 1-го порядка */
  if (g_running == 0U)
  {
    g_error     = 0.0f;
    g_pi_p_term = 0.0f;
    g_pi_i_term = 0.0f;
    g_control_u = 0.0f;
    g_pwm_ccr   = 0U;
    return;
  }

  float r  = ClampFloat(g_setpoint, APP_OUT_MIN_PCT, APP_OUT_MAX_PCT);
  float y  = g_plant_y;
  float kp = g_kp;
  float ki = g_ki;

  /* Ошибка e[k] = r[k] - y[k] */
  float e = r - y;
  float p_term = kp * e;
  float i_term = g_pi_i_term;

  /* Интегральная составляющая + Anti-windup (ограничение + условное замораживание) */
  if (ki > 0.0f)
  {
    float i_cand = ClampFloat(i_term + (ki * e * APP_SAMPLE_TIME_S),
                              APP_OUT_MIN_PCT, APP_OUT_MAX_PCT);
    float u_pre = p_term + i_cand;
    uint8_t sat_high = ((u_pre > APP_OUT_MAX_PCT) && (e > 0.0f)) ? 1U : 0U;
    uint8_t sat_low  = ((u_pre < APP_OUT_MIN_PCT) && (e < 0.0f)) ? 1U : 0U;

    if ((sat_high == 0U) && (sat_low == 0U))
    {
      i_term = i_cand;
    }
  }
  else
  {
    i_term = 0.0f;
  }

  /* Выход регулятора u[k] с ограничением [0, 100] % */
  float u = ClampFloat(p_term + i_term, APP_OUT_MIN_PCT, APP_OUT_MAX_PCT);

  /* Пересчёт u[k] -> регистр сравнения ШИМ CCR1 [0 .. ARR+1] */
  float ccr_f = ((u * (float)s_pwm_max_ccr) / APP_OUT_MAX_PCT) + 0.5f;
  uint32_t ccr = (ccr_f > 0.0f) ? (uint32_t)ccr_f : 0U;
  if (ccr > s_pwm_max_ccr)
  {
    ccr = s_pwm_max_ccr;
  }

  /* Фиксация текущих величин в глобальных переменных */
  g_error     = e;
  g_pi_p_term = p_term;
  g_pi_i_term = i_term;
  g_control_u = u;
  g_pwm_ccr   = ccr;

  /* Шаг модели апериодического объекта 1-го порядка (ZOH):
     To * dy/dt + y = Ko * u  =>  y[k+1] = y[k] + alpha * (Ko * u[k] - y[k]) */
  float y_next = y + (APP_PLANT_ALPHA * ((APP_PLANT_GAIN * u) - y));
  g_plant_y    = ClampFloat(y_next, APP_OUT_MIN_PCT, APP_OUT_MAX_PCT);
  g_elapsed_ms += 10U;
}

void App_OnTimPeriodElapsed(TIM_HandleTypeDef *htim)
{
  if ((htim == NULL) || (htim != s_htim_ctrl))
  {
    return;
  }

  uint16_t raw = 0U;
  uint8_t adc_ok = ReadAdcSingleNonBlockingTick(&raw);

  /* Кнопки подключены к GND с внутренней подтяжкой Pull-up: LOW = нажата */
  uint8_t btn_start = (HAL_GPIO_ReadPin(APP_BTN_START_PORT, APP_BTN_START_PIN) == GPIO_PIN_RESET)
                      ? 1U : 0U;
  uint8_t btn_mode  = (HAL_GPIO_ReadPin(APP_BTN_MODE_PORT, APP_BTN_MODE_PIN) == GPIO_PIN_RESET)
                      ? 1U : 0U;

  App_ProcessTick(raw, adc_ok, btn_start, btn_mode);

  if (s_htim_pwm != NULL)
  {
    __HAL_TIM_SET_COMPARE(s_htim_pwm, TIM_CHANNEL_1, g_pwm_ccr);
  }
  ApplyModeLeds(g_mode);
}
