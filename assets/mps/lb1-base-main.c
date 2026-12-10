/* USER CODE BEGIN Header */
/**
  ******************************************************************************
  * @file           : main.c
  * @brief          : ЛР1 (Базовое упражнение из методички) – 4 LED по кругу 1 с при удержании B1
  *
  * ПОЛНЫЙ ГОТОВЫЙ ФАЙЛ ДЛЯ ВСТАВКИ ЦЕЛИКОМ В Core/Src/main.c (STM32CubeIDE, HAL).
  * Используй этот файл, если преподаватель попросит сначала показать базовое
  * упражнение, а потом переходить к индивидуальному варианту 2 / 10 (линейный индикатор).
  *
  * Настройки CubeMX (.ioc) ТОЧНО ТЕ ЖЕ, что и для варианта 2 / 10:
  *   - SYS -> Debug: Serial Wire, Timebase Source: SysTick
  *   - RCC -> HSE: Crystal/Ceramic Resonator, Input freq = 8 МГц, HCLK = 168 МГц
  *   - PA0 -> GPIO_Input, Pull-down (синяя кнопка B1 USER)
  *   - PD12..PD15 -> GPIO_Output, Push-Pull, No pull, Low speed
  *   - TIM6 -> Activated, PSC = 83, ARR = 999 (1 мс), NVIC TIM6 global interrupt = Enabled
  ******************************************************************************
  */
/* USER CODE END Header */

#include "main.h"

/* USER CODE BEGIN Includes */
#include <stdint.h>
/* USER CODE END Includes */

/* USER CODE BEGIN PD */
#define ALL_LEDS (GPIO_PIN_12 | GPIO_PIN_13 | GPIO_PIN_14 | GPIO_PIN_15)
/* USER CODE END PD */

TIM_HandleTypeDef htim6;

/* USER CODE BEGIN PV */
volatile uint32_t sys_tick_ms = 0u;      /* Системное время в мс (растёт в прерывании TIM6) */
volatile uint8_t  btn_is_held = 0u;      /* 1, пока кнопка B1 удерживается (опрос раз в 20 мс) */

static uint32_t last_toggle_time = 0u;   /* Время последнего переключения LED, мс */
static uint8_t  current_led_index = 0u;  /* Текущий активный LED (0..3 -> PD12..PD15) */
static uint8_t  was_held = 0u;           /* Флаг для мгновенного включения 1-го LED при нажатии */
static const uint16_t led_pins[4] = {
  GPIO_PIN_12,  /* 0: зелёный LD4 */
  GPIO_PIN_13,  /* 1: оранжевый LD3 */
  GPIO_PIN_14,  /* 2: красный LD5 */
  GPIO_PIN_15   /* 3: синий LD6 */
};
/* USER CODE END PV */

void SystemClock_Config(void);
static void MX_GPIO_Init(void);
static void MX_TIM6_Init(void);

int main(void)
{
  HAL_Init();
  SystemClock_Config();
  MX_GPIO_Init();
  MX_TIM6_Init();

  /* USER CODE BEGIN 2 */
  HAL_GPIO_WritePin(GPIOD, ALL_LEDS, GPIO_PIN_RESET);
  __HAL_TIM_CLEAR_FLAG(&htim6, TIM_FLAG_UPDATE);
  if (HAL_TIM_Base_Start_IT(&htim6) != HAL_OK) {
    Error_Handler();
  }
  /* USER CODE END 2 */

  /* USER CODE BEGIN WHILE */
  while (1)
  {
    /* USER CODE END WHILE */

    /* USER CODE BEGIN 3 */
    if (btn_is_held) {
      if (!was_held) {
        /* Только что нажали: сразу включаем PD12 и начинаем отсчёт 1 секунды */
        was_held = 1u;
        current_led_index = 0u;
        last_toggle_time = sys_tick_ms;
        HAL_GPIO_WritePin(GPIOD, ALL_LEDS, GPIO_PIN_RESET);
        HAL_GPIO_WritePin(GPIOD, led_pins[0], GPIO_PIN_SET);
      } else if ((uint32_t)(sys_tick_ms - last_toggle_time) >= 1000u) {
        /* Каждую секунду (без HAL_Delay!) переходим на следующий LED по кругу */
        HAL_GPIO_WritePin(GPIOD, led_pins[current_led_index], GPIO_PIN_RESET);
        current_led_index = (uint8_t)((current_led_index + 1u) % 4u);
        HAL_GPIO_WritePin(GPIOD, led_pins[current_led_index], GPIO_PIN_SET);
        last_toggle_time = sys_tick_ms;
      }
    } else {
      /* Кнопка отпущена: гасим все LED и сбрасываем индекс */
      if (was_held) {
        HAL_GPIO_WritePin(GPIOD, ALL_LEDS, GPIO_PIN_RESET);
        was_held = 0u;
      }
      current_led_index = 0u;
      last_toggle_time = sys_tick_ms;
    }
  }
  /* USER CODE END 3 */
}

void SystemClock_Config(void)
{
  RCC_OscInitTypeDef RCC_OscInitStruct = {0};
  RCC_ClkInitTypeDef RCC_ClkInitStruct = {0};

  __HAL_RCC_PWR_CLK_ENABLE();
  __HAL_PWR_VOLTAGESCALING_CONFIG(PWR_REGULATOR_VOLTAGE_SCALE1);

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

static void MX_GPIO_Init(void)
{
  GPIO_InitTypeDef GPIO_InitStruct = {0};

  __HAL_RCC_GPIOH_CLK_ENABLE();
  __HAL_RCC_GPIOA_CLK_ENABLE();
  __HAL_RCC_GPIOD_CLK_ENABLE();

  HAL_GPIO_WritePin(GPIOD, ALL_LEDS, GPIO_PIN_RESET);

  GPIO_InitStruct.Pin = GPIO_PIN_0;
  GPIO_InitStruct.Mode = GPIO_MODE_INPUT;
  GPIO_InitStruct.Pull = GPIO_PULLDOWN;
  HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);

  GPIO_InitStruct.Pin = ALL_LEDS;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_LOW;
  HAL_GPIO_Init(GPIOD, &GPIO_InitStruct);
}

/* USER CODE BEGIN 4 */
/* Прерывание TIM6 каждые 1 мс: считаем время и опрашиваем PA0 каждые 20 мс */
void HAL_TIM_PeriodElapsedCallback(TIM_HandleTypeDef *htim)
{
  if (htim->Instance == TIM6) {
    ++sys_tick_ms;
    static uint32_t btn_check_timer = 0u;
    if ((uint32_t)(sys_tick_ms - btn_check_timer) >= 20u) {
      btn_check_timer = sys_tick_ms;
      btn_is_held = (HAL_GPIO_ReadPin(GPIOA, GPIO_PIN_0) == GPIO_PIN_SET) ? 1u : 0u;
    }
  }
}
/* USER CODE END 4 */

void Error_Handler(void)
{
  __disable_irq();
  while (1) {
  }
}
