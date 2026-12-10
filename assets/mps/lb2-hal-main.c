/* USER CODE BEGIN Header */
/**
  ******************************************************************************
  * @file           : main.c
  * @brief          : ЛР2 – АЦП (PA0 / ADC1_IN0), TIM6 100 Гц, пороги на PD12..PD15
  *
  * ПОЛНЫЙ ГОТОВЫЙ ФАЙЛ ДЛЯ ВСТАВКИ ЦЕЛИКОМ В Core/Src/main.c (STM32CubeIDE, HAL).
  * Работает с любым новым проектом STM32F407VGTx без дополнительных .c/.h файлов.
  *
  * Что нужно выставить в CubeMX (.ioc) до генерации:
  *   1) SYS -> Debug: Serial Wire, Timebase Source: SysTick
  *   2) RCC -> HSE: Crystal/Ceramic Resonator
  *   3) Clock Configuration -> Input frequency = 8 MHz, PLL (HSE),
  *      HCLK = 168 MHz, APB1 = /4 (TIM6 = 84 MHz), APB2 = /2 (PCLK2 = 84 MHz)
  *   4) PA0 -> ADC1_IN0 (в разделе Analog -> ADC1 поставить галочку IN0!)
  *      Параметры ADC1: PCLK2/4 (21 МГц), 12 bits, Right alignment,
  *      Scan/Continuous/DMA = Disabled, Software start, Sampling Time = 84 Cycles
  *   5) PD12, PD13, PD14, PD15 -> GPIO_Output (Push-Pull, No pull, Low speed)
  *   6) Timers -> TIM6: Activated, PSC = 8399, ARR = 99 (ровно 100 Гц = каждые 10 мс)
  *      + NVIC Settings: TIM6 global interrupt -> ENABLE (ОБЯЗАТЕЛЬНО!)
  *
  * Подключение на плате:
  *   - Потенциометр 10 кОм: края к 3V и GND, движок к PA0 (P1-12).
  *   - Если используешь модуль Voltage Sensor (1:5): сначала проверь мультиметром,
  *     что на выходе модуля <= 3.3 В, и только потом подключай выход к PA0!
  *   - Встроенную кнопку B1 на плате во время опыта НЕ нажимать (она тоже на PA0!).
  *
  * Переменные для STM32CubeMonitor (выбери Debug/*.elf):
  *   adc_raw, voltage_mv, led12_state, led13_state, led14_state, led15_state,
  *   sample_count, adc_read_errors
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
/* USER CODE END PTD */

/* Private define ------------------------------------------------------------*/
/* USER CODE BEGIN PD */
/* Опорное напряжение VREF+ в милливольтах (на Discovery обычно ~3000..3300 мВ;
   при желании подставь число, измеренное мультиметром между 3V/VREF+ и GND) */
#define VREF_MV          3300u

/* Коэффициент делителя модуля Voltage Sensor (1:5):
   если потенциометр подключён напрямую к 3V, смотри на voltage_mv (200..800 мВ);
   если через модуль Voltage Sensor (0..5 В -> 0..1 В), смотри на voltage_in_mv (1000..4000 мВ) */
#define SENSOR_RATIO     5u

/* Пороги включения светодиодов по напряжению на PA0 (соответствуют 1, 2, 3, 4 В до делителя 1:5) */
#define THRESHOLD_LD4_MV  200u   /* PD12 зелёный   (> 200 мВ на PA0 / > 1 В до делителя) */
#define THRESHOLD_LD3_MV  400u   /* PD13 оранжевый (> 400 мВ на PA0 / > 2 В до делителя) */
#define THRESHOLD_LD5_MV  600u   /* PD14 красный   (> 600 мВ на PA0 / > 3 В до делителя) */
#define THRESHOLD_LD6_MV  800u   /* PD15 синий     (> 800 мВ на PA0 / > 4 В до делителя) */

#define ALL_LED_PINS (GPIO_PIN_12 | GPIO_PIN_13 | GPIO_PIN_14 | GPIO_PIN_15)
/* USER CODE END PD */

/* Private macro -------------------------------------------------------------*/
/* USER CODE BEGIN PM */
/* USER CODE END PM */

/* Private variables ---------------------------------------------------------*/
ADC_HandleTypeDef hadc1;
TIM_HandleTypeDef htim6;

/* USER CODE BEGIN PV */
/* Глобальные volatile-переменные имеют постоянный адрес в .elf – их читает CubeMonitor */
volatile uint32_t adc_raw         = 0u;  /* Сырой 12-битный код АЦП (0..4095) */
volatile uint32_t voltage_mv      = 0u;  /* Пересчитанное напряжение прямо на PA0, мВ */
volatile uint32_t voltage_in_mv   = 0u;  /* Оценка напряжения ДО делителя Voltage Sensor (voltage_mv * 5), мВ */
volatile uint32_t led12_state     = 0u;  /* 1000 = PD12 горит, 0 = погашен (для одной шкалы графика) */
volatile uint32_t led13_state     = 0u;  /* 1000 = PD13 горит, 0 = погашен */
volatile uint32_t led14_state     = 0u;  /* 1000 = PD14 горит, 0 = погашен */
volatile uint32_t led15_state     = 0u;  /* 1000 = PD15 горит, 0 = погашен */
volatile uint32_t sample_count    = 0u;  /* Счётчик успешных измерений (растёт на 100 в секунду) */
volatile uint32_t adc_read_errors = 0u;  /* Счётчик ошибок/таймаутов АЦП (в норме 0) */
/* USER CODE END PV */

/* Private function prototypes -----------------------------------------------*/
void SystemClock_Config(void);
static void MX_GPIO_Init(void);
static void MX_ADC1_Init(void);
static void MX_TIM6_Init(void);

/* USER CODE BEGIN PFP */
/* USER CODE END PFP */

/* Private user code ---------------------------------------------------------*/
/* USER CODE BEGIN 0 */
/* USER CODE END 0 */

int main(void)
{
  /* USER CODE BEGIN 1 */
  /* USER CODE END 1 */

  HAL_Init();

  /* USER CODE BEGIN Init */
  /* USER CODE END Init */

  SystemClock_Config();

  /* USER CODE BEGIN SysInit */
  /* USER CODE END SysInit */

  MX_GPIO_Init();
  MX_ADC1_Init();
  MX_TIM6_Init();

  /* USER CODE BEGIN 2 */
  /* Гарантируем, что SysTick имеет более высокий приоритет (0), чем TIM6 (5):
     тогда таймаут HAL_ADC_PollForConversion() гарантированно не зависнет даже при сбое АЦП */
  HAL_NVIC_SetPriority(SysTick_IRQn, 0u, 0u);
  HAL_NVIC_SetPriority(TIM6_DAC_IRQn, 5u, 0u);

  /* Сбрасываем светодиоды и стартовый флаг таймера, затем запускаем TIM6 (10 мс) */
  HAL_GPIO_WritePin(GPIOD, ALL_LED_PINS, GPIO_PIN_RESET);
  __HAL_TIM_CLEAR_FLAG(&htim6, TIM_FLAG_UPDATE);
  if (HAL_TIM_Base_Start_IT(&htim6) != HAL_OK) {
    Error_Handler();
  }
  /* USER CODE END 2 */

  /* Infinite loop */
  /* USER CODE BEGIN WHILE */
  while (1)
  {
    /* USER CODE END WHILE */

    /* USER CODE BEGIN 3 */
    /* Вся логика опроса и индикации выполняется в прерывании TIM6 каждые 10 мс */
  }
  /* USER CODE END 3 */
}

/**
  * @brief Настройка тактирования: HSE = 8 МГц, SYSCLK = 168 МГц, APB1 = 42 МГц (TIM6 = 84 МГц), APB2 = 84 МГц
  */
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

/**
  * @brief Настройка ADC1: 12 бит, канал IN0 (PA0), выборка 84 такта, такт АЦП = 84/4 = 21 МГц
  */
static void MX_ADC1_Init(void)
{
  ADC_ChannelConfTypeDef sConfig = {0};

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
  if (HAL_ADC_Init(&hadc1) != HAL_OK) {
    Error_Handler();
  }

  sConfig.Channel = ADC_CHANNEL_0;
  sConfig.Rank = 1;
  sConfig.SamplingTime = ADC_SAMPLETIME_84CYCLES;
  if (HAL_ADC_ConfigChannel(&hadc1, &sConfig) != HAL_OK) {
    Error_Handler();
  }
}

/**
  * @brief Настройка TIM6: 84 МГц / ((8399 + 1) * (99 + 1)) = 100 Гц (период 10 мс)
  */
static void MX_TIM6_Init(void)
{
  TIM_MasterConfigTypeDef sMasterConfig = {0};

  htim6.Instance = TIM6;
  htim6.Init.Prescaler = 8399;
  htim6.Init.CounterMode = TIM_COUNTERMODE_UP;
  htim6.Init.Period = 99;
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
  * @brief Настройка GPIO: PD12..PD15 выходы (PA0 в аналоговый режим переводит HAL_ADC_MspInit)
  */
static void MX_GPIO_Init(void)
{
  GPIO_InitTypeDef GPIO_InitStruct = {0};

  __HAL_RCC_GPIOH_CLK_ENABLE();
  __HAL_RCC_GPIOA_CLK_ENABLE();
  __HAL_RCC_GPIOD_CLK_ENABLE();

  HAL_GPIO_WritePin(GPIOD, ALL_LED_PINS, GPIO_PIN_RESET);

  GPIO_InitStruct.Pin = ALL_LED_PINS;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_LOW;
  HAL_GPIO_Init(GPIOD, &GPIO_InitStruct);
}

/* USER CODE BEGIN 4 */
/**
  * @brief Прерывание TIM6 каждые 10 мс: запускает АЦП, считает мВ и обновляет 4 порога LED.
  * При 84 тактах выборки + 15 тактах преобразования на 21 МГц измерение занимает ~4,7 мкс,
  * поэтому короткое ожидание EOC (таймаут 2 мс) выполняется практически мгновенно.
  */
void HAL_TIM_PeriodElapsedCallback(TIM_HandleTypeDef *htim)
{
  if (htim->Instance != TIM6) {
    return;
  }

  /* 1. Запуск одиночного преобразования ADC1 на PA0 */
  if (HAL_ADC_Start(&hadc1) != HAL_OK) {
    ++adc_read_errors;
    return;
  }

  /* 2. Ожидание флага окончания преобразования (EOC) */
  if (HAL_ADC_PollForConversion(&hadc1, 2u) == HAL_OK) {
    adc_raw = HAL_ADC_GetValue(&hadc1);
    voltage_mv = (adc_raw * VREF_MV) / 4095u;
    voltage_in_mv = voltage_mv * SENSOR_RATIO;
    ++sample_count;

    /* 3. Проверка четырёх порогов (строго больше) и обновление масок без мерцания */
    led12_state = (voltage_mv > THRESHOLD_LD4_MV) ? 1000u : 0u;
    led13_state = (voltage_mv > THRESHOLD_LD3_MV) ? 1000u : 0u;
    led14_state = (voltage_mv > THRESHOLD_LD5_MV) ? 1000u : 0u;
    led15_state = (voltage_mv > THRESHOLD_LD6_MV) ? 1000u : 0u;

    uint32_t set_mask = 0u;
    if (led12_state) set_mask |= GPIO_PIN_12;
    if (led13_state) set_mask |= GPIO_PIN_13;
    if (led14_state) set_mask |= GPIO_PIN_14;
    if (led15_state) set_mask |= GPIO_PIN_15;

    /* Атомарная запись через регистр BSRR: нижние 16 бит зажигают, верхние 16 бит гасят */
    GPIOD->BSRR = set_mask | ((ALL_LED_PINS & ~set_mask) << 16);
  } else {
    ++adc_read_errors;
  }

  HAL_ADC_Stop(&hadc1);
}
/* USER CODE END 4 */

void Error_Handler(void)
{
  __disable_irq();
  while (1) {
  }
}
