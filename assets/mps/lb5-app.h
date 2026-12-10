/**
  ******************************************************************************
  * @file           : app.h (сайтовый ассет: lb5-app.h)
  * @brief          : Модуль ПИ-регулятора и модели объекта 1-го порядка (ЛР5 МПС)
  * @target         : STM32F407VG (STM32F407G-DISC1), STM32CubeIDE / HAL FW 1.26.0
  ******************************************************************************
  * Подключение в проекте STM32CubeIDE:
  *   1. Скопировать этот файл в Core/Inc/app.h (и lb5-app.c в Core/Src/app.c).
  *   2. В Core/Src/main.c добавить вызовы в USER CODE BEGIN Includes, 2 и 4.
  *
  * Параметры из методички ЛР5:
  *   - SYSCLK = 168 МГц (HSE 8 МГц), APB1 Timers = 84 МГц, APB2 = 84 МГц.
  *   - TIM4 CH1 / PD12 (LD4 Green): PSC = 8399, ARR = 99 (ШИМ 100 Гц, CCR 0..100).
  *   - Три встроенных LED для режимов настройки: PD13 (LD3), PD14 (LD5), PD15 (LD6).
  *
  * Недостающие параметры (выбраны явно и вынесены в макросы ниже):
  *   - TIM6: PSC = 8399, ARR = 99 (f_s = 100 Гц, Ts = 0,01 с = 10 мс).
  *   - АЦП потенциометра: ADC1_IN1 на PA1 (вместо PA0/B1), питание от 3V и GND.
  *   - Кнопки: PB0 (START/RESET), PB1 (MODE), GPIO_Input + Pull-up (LOW = нажата).
  *   - Модель объекта 1-го порядка (ZOH): To = 0,40 с, Ko = 1,0.
  *   - Диапазоны настройки: Setpoint 0..100 %, Kp 0..8, Ki 0..20 (1/с).
  ******************************************************************************
  */

#ifndef APP_H
#define APP_H

#ifdef __cplusplus
extern "C" {
#endif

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

#ifdef __cplusplus
}
#endif

#endif /* APP_H */
