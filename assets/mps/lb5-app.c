/**
  ******************************************************************************
  * @file           : app.c (сайтовый ассет: lb5-app.c)
  * @brief          : Реализация программного ПИ-регулятора и модели объекта 1-го порядка
  * @target         : STM32F407VG (STM32F407G-DISC1), STM32CubeIDE / HAL FW 1.26.0
  ******************************************************************************
  */

#include "app.h"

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
