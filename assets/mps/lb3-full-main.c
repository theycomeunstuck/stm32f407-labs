/* USER CODE BEGIN Header */
/**
  ******************************************************************************
  * @file           : main.c
  * @brief          : ЛР3 (вариант 10) – Конвейер (TIM7), ИК-датчик + кнопка (TIM6), зуммер (TIM10)
  *
  * ПОЛНЫЙ ГОТОВЫЙ ФАЙЛ ДЛЯ ВСТАВКИ ЦЕЛИКОМ В Core/Src/main.c (STM32CubeIDE, HAL).
  * Никаких отдельных файлов lb3-app.c / lb3-app.h создавать не нужно.
  *
  * Что выставить в CubeMX (.ioc) до генерации:
  *   1) SYS -> Debug: Serial Wire, Timebase Source: SysTick
  *   2) RCC -> HSE: Crystal/Ceramic Resonator
  *   3) Clock Configuration -> Input frequency = 8 MHz, PLL (HSE),
  *      HCLK = 168 MHz, APB1 = /4 (TIM6, TIM7 = 84 МГц), APB2 = /2 (TIM10 = 168 МГц!)
  *   4) GPIO:
  *      - PD12..PD15 -> GPIO_Output (встроенные LED конвейера)
  *      - PB0        -> GPIO_Input, Pull-up (внешняя кнопка к GND)
  *      - PB1        -> GPIO_Output (вход «+» зуммера, Push-Pull, нач. Low)
  *   5) Analog -> ADC1 -> IN0 (PA0):
  *      - PCLK2/4 (21 МГц), 12 bits, Right alignment, Software start,
  *        Scan/Continuous/DMA = Disabled, Sampling Time = 480 Cycles!
  *   6) Timers (и для КАЖДОГО в NVIC Settings включить global interrupt с одинаковым приоритетом!):
  *      - TIM6  (100 Гц, опрос АЦП и кнопки):  PSC = 8399,  ARR = 99
  *      - TIM7  (5 Гц, шаг LED, вариант 10):  PSC = 8399,  ARR = 1999  (для вар. 9: 3332; вар. 5: 2856)
  *      - TIM10 (10 Гц переключений = 5 Гц писк, 168 МГц!): PSC = 16799, ARR = 999 (вар. 9: 4166; вар. 5: 3332)
  *
  * Подключение на плате (при ОТКЛЮЧЁННОМ USB!):
  *   - ИК-датчик: VCC -> 3V (НЕ 5V!), GND -> GND, OUT -> PA0 (P1-12).
  *   - Кнопка PinLab: один контакт -> PB0 (P1-22), второй -> GND.
  *   - Зуммер PinLab: «+» -> PB1 (P1-21), «-» -> GND.
  *
  * Переменные для STM32CubeMonitor:
  *   adc_value, alarm_plot, alarm_flag, tim6_cnt, adc_ok_cnt, adc_errors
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
#define BUZZER_PORT         GPIOB
#define BUZZER_PIN          GPIO_PIN_1     /* Пин «+» активного зуммера */
#define BTN_PORT            GPIOB
#define BTN_PIN             GPIO_PIN_0     /* Пин внешней кнопки сброса (Pull-up) */
#define ALL_LEDS            (GPIO_PIN_12 | GPIO_PIN_13 | GPIO_PIN_14 | GPIO_PIN_15)

#define ALARM_ADC_THRESHOLD 2000u          /* Порог: при препятствии выход ИК-датчика падает < 2000 */
#define ALARM_SAMPLES       3u             /* 3 замера подряд (30 мс) защищают от случайной помехи */
#define BUTTON_SAMPLES      5u             /* 5 замеров подряд (50 мс) – антидребезг кнопки */
#define BEEP_EDGES          6u             /* 6 переключений (вкл/выкл * 3) = ровно 3 звуковых сигнала */
/* USER CODE END PD */

/* Private macro -------------------------------------------------------------*/
/* USER CODE BEGIN PM */
/* USER CODE END PM */

/* Private variables ---------------------------------------------------------*/
ADC_HandleTypeDef hadc1;
TIM_HandleTypeDef htim6;
TIM_HandleTypeDef htim7;
TIM_HandleTypeDef htim10;

/* USER CODE BEGIN PV */
/* Переменные для STM32CubeMonitor и Live Expressions (должны быть глобальными и volatile) */
volatile uint32_t adc_value  = 0u;  /* Код АЦП с ИК-датчика (без препятствия ~3900, с ним ~150) */
volatile uint32_t alarm_flag = 0u;  /* 0 = нормальная работа, 1 = авария зафиксирована */
volatile uint32_t alarm_plot = 0u;  /* 0 или 1000 – удобно рисовать на одном графике с adc_value */
volatile uint32_t tim6_cnt   = 0u;  /* Счётчик тиков опроса TIM6 */
volatile uint32_t adc_ok_cnt = 0u;  /* Счётчик успешных чтений АЦП */
volatile uint32_t adc_errors = 0u;  /* Счётчик ошибок/таймаутов АЦП */

/* Внутреннее состояние автомата */
static volatile uint8_t led_index    = 1u;  /* Индекс следующего LED (0..3) */
static volatile uint8_t low_count    = 0u;  /* Сколько раз подряд АЦП < порога */
static volatile uint8_t button_count = 0u;  /* Сколько раз подряд кнопка нажата */
static volatile uint8_t beep_edges   = 0u;  /* Счётчик переключений зуммера (0..6) */
/* USER CODE END PV */

/* Private function prototypes -----------------------------------------------*/
void SystemClock_Config(void);
static void MX_GPIO_Init(void);
static void MX_ADC1_Init(void);
static void MX_TIM6_Init(void);
static void MX_TIM7_Init(void);
static void MX_TIM10_Init(void);

/* USER CODE BEGIN PFP */
/* USER CODE END PFP */

/* Private user code ---------------------------------------------------------*/
/* USER CODE BEGIN 0 */
/* Сброс счётчика и флага обновления перед запуском таймера – первый импульс не обрежется */
static void restart_timer(TIM_HandleTypeDef *timer)
{
  __HAL_TIM_SET_COUNTER(timer, 0u);
  __HAL_TIM_CLEAR_FLAG(timer, TIM_FLAG_UPDATE);
  if (HAL_TIM_Base_Start_IT(timer) != HAL_OK) {
    Error_Handler();
  }
}

/* Включение строго одного светодиода конвейера (индекс 0..3 -> PD12..PD15) */
static void show_led(uint8_t idx)
{
  const uint32_t pin = (uint32_t)GPIO_PIN_12 << (idx & 3u);
  GPIOD->BSRR = pin | ((ALL_LEDS & ~pin) << 16);
}

/* Переход в аварию: стоп конвейера (TIM7), первый писк и старт ритма зуммера (TIM10) */
static void start_alarm(void)
{
  alarm_flag = 1u;
  alarm_plot = 1000u;
  HAL_TIM_Base_Stop_IT(&htim7);
  beep_edges = 1u;
  HAL_GPIO_WritePin(BUZZER_PORT, BUZZER_PIN, GPIO_PIN_SET);
  restart_timer(&htim10);
}

/* Сброс аварии внешней кнопкой: стоп звука и повторный запуск конвейера */
static void reset_alarm(void)
{
  alarm_flag = 0u;
  alarm_plot = 0u;
  low_count = 0u;
  HAL_TIM_Base_Stop_IT(&htim10);
  HAL_GPIO_WritePin(BUZZER_PORT, BUZZER_PIN, GPIO_PIN_RESET);
  restart_timer(&htim7);
}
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
  MX_TIM7_Init();
  MX_TIM10_Init();

  /* USER CODE BEGIN 2 */
  /* Приоритет SysTick = 0 (высший), а TIM6/TIM7/TIM10 = 5 (одинаковый):
     1) таймеры не вытесняют друг друга, 2) таймаут HAL_ADC_PollForConversion не может зависнуть */
  HAL_NVIC_SetPriority(SysTick_IRQn, 0u, 0u);
  HAL_NVIC_SetPriority(TIM6_DAC_IRQn, 5u, 0u);
  HAL_NVIC_SetPriority(TIM7_IRQn, 5u, 0u);
  HAL_NVIC_SetPriority(TIM1_UP_TIM10_IRQn, 5u, 0u);

  /* На старте зуммер выключен, горит первый LED (PD12), сразу запускаются конвейер и опрос */
  HAL_GPIO_WritePin(BUZZER_PORT, BUZZER_PIN, GPIO_PIN_RESET);
  show_led(0u);
  restart_timer(&htim7);
  restart_timer(&htim6);
  /* USER CODE END 2 */

  /* Infinite loop */
  /* USER CODE BEGIN WHILE */
  while (1)
  {
    /* USER CODE END WHILE */

    /* USER CODE BEGIN 3 */
    /* Вся многозадачность работает на трёх таймерах TIM6 / TIM7 / TIM10 без блокировок в main */
  }
  /* USER CODE END 3 */
}

/**
  * @brief Настройка тактирования: HSE = 8 МГц, HCLK = 168 МГц, APB1 Timer = 84 МГц, APB2 Timer = 168 МГц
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
  * @brief ADC1: канал IN0 (PA0), выборка 480 тактов (нужно из-за высокого сопротивления датчика)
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
  sConfig.SamplingTime = ADC_SAMPLETIME_480CYCLES;
  if (HAL_ADC_ConfigChannel(&hadc1, &sConfig) != HAL_OK) {
    Error_Handler();
  }
}

/**
  * @brief TIM6 (APB1 = 84 МГц): опрос датчика и кнопки раз в 10 мс (100 Гц)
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
  * @brief TIM7 (APB1 = 84 МГц): бегущий огонёк 5 Гц для варианта 10 (PSC=8399, ARR=1999)
  */
static void MX_TIM7_Init(void)
{
  TIM_MasterConfigTypeDef sMasterConfig = {0};

  htim7.Instance = TIM7;
  htim7.Init.Prescaler = 8399;
  htim7.Init.CounterMode = TIM_COUNTERMODE_UP;
  htim7.Init.Period = 1999;
  htim7.Init.AutoReloadPreload = TIM_AUTORELOAD_PRELOAD_ENABLE;
  if (HAL_TIM_Base_Init(&htim7) != HAL_OK) {
    Error_Handler();
  }
  sMasterConfig.MasterOutputTrigger = TIM_TRGO_RESET;
  sMasterConfig.MasterSlaveMode = TIM_MASTERSLAVEMODE_DISABLE;
  if (HAL_TIMEx_MasterConfigSynchronization(&htim7, &sMasterConfig) != HAL_OK) {
    Error_Handler();
  }
}

/**
  * @brief TIM10 (APB2 = 168 МГц!): 10 Гц переключений = 5 Гц импульсов зуммера (PSC=16799, ARR=999)
  */
static void MX_TIM10_Init(void)
{
  htim10.Instance = TIM10;
  htim10.Init.Prescaler = 16799;
  htim10.Init.CounterMode = TIM_COUNTERMODE_UP;
  htim10.Init.Period = 999;
  htim10.Init.ClockDivision = TIM_CLOCKDIVISION_DIV1;
  htim10.Init.AutoReloadPreload = TIM_AUTORELOAD_PRELOAD_ENABLE;
  if (HAL_TIM_Base_Init(&htim10) != HAL_OK) {
    Error_Handler();
  }
}

/**
  * @brief GPIO: PB0 вход Pull-up (кнопка), PB1 выход (зуммер), PD12..PD15 выходы (LED)
  */
static void MX_GPIO_Init(void)
{
  GPIO_InitTypeDef GPIO_InitStruct = {0};

  __HAL_RCC_GPIOH_CLK_ENABLE();
  __HAL_RCC_GPIOA_CLK_ENABLE();
  __HAL_RCC_GPIOB_CLK_ENABLE();
  __HAL_RCC_GPIOD_CLK_ENABLE();

  HAL_GPIO_WritePin(GPIOB, BUZZER_PIN, GPIO_PIN_RESET);
  HAL_GPIO_WritePin(GPIOD, ALL_LEDS, GPIO_PIN_RESET);

  /* PB0: кнопка на землю, внутренняя подтяжка к +3V (нажата = GPIO_PIN_RESET) */
  GPIO_InitStruct.Pin = BTN_PIN;
  GPIO_InitStruct.Mode = GPIO_MODE_INPUT;
  GPIO_InitStruct.Pull = GPIO_PULLUP;
  HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);

  /* PB1: управляющий сигнал на «+» зуммера */
  GPIO_InitStruct.Pin = BUZZER_PIN;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_LOW;
  HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);

  /* PD12..PD15: светодиоды конвейера */
  GPIO_InitStruct.Pin = ALL_LEDS;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_LOW;
  HAL_GPIO_Init(GPIOD, &GPIO_InitStruct);
}

/* USER CODE BEGIN 4 */
/* Общий обработчик прерываний всех трёх таймеров */
void HAL_TIM_PeriodElapsedCallback(TIM_HandleTypeDef *htim)
{
  /* 1. TIM6 (каждые 10 мс): читаем ИК-датчик на PA0 и кнопку сброса на PB0 */
  if (htim->Instance == TIM6) {
    ++tim6_cnt;

    /* Замер АЦП занимает ~23,6 мкс (495 тактов при 21 МГц), поэтому PollForConversion безопасен */
    if (HAL_ADC_Start(&hadc1) == HAL_OK) {
      if (HAL_ADC_PollForConversion(&hadc1, 2u) == HAL_OK) {
        adc_value = HAL_ADC_GetValue(&hadc1);
        ++adc_ok_cnt;
      } else {
        ++adc_errors;
      }
      HAL_ADC_Stop(&hadc1);
    } else {
      ++adc_errors;
    }

    /* Подтверждение препятствия 3 замерами подряд (< 2000) */
    if (adc_value < ALARM_ADC_THRESHOLD) {
      if (low_count < ALARM_SAMPLES) {
        ++low_count;
        if (low_count == ALARM_SAMPLES && !alarm_flag) {
          start_alarm();
        }
      }
    } else {
      low_count = 0u;
    }

    /* Антидребезг кнопки PB0 (Pull-up: нажата = RESET). Ровно «== BUTTON_SAMPLES»
       гарантирует однократный сброс за одно нажатие без повторных срабатываний */
    if (HAL_GPIO_ReadPin(BTN_PORT, BTN_PIN) == GPIO_PIN_RESET) {
      if (button_count < BUTTON_SAMPLES) {
        ++button_count;
        if (button_count == BUTTON_SAMPLES && alarm_flag) {
          reset_alarm();
        }
      }
    } else {
      button_count = 0u;
    }
  }
  /* 2. TIM7 (5 Гц): двигаем огонёк по кругу, пока нет аварии */
  else if (htim->Instance == TIM7) {
    if (!alarm_flag) {
      show_led(led_index);
      led_index = (uint8_t)((led_index + 1u) & 3u);
    }
  }
  /* 3. TIM10 (10 Гц): отсчитываем 3 звуковых сигнала (6 фронтов) и замолкаем */
  else if (htim->Instance == TIM10) {
    if (alarm_flag && beep_edges < BEEP_EDGES) {
      HAL_GPIO_TogglePin(BUZZER_PORT, BUZZER_PIN);
      if (++beep_edges >= BEEP_EDGES) {
        HAL_GPIO_WritePin(BUZZER_PORT, BUZZER_PIN, GPIO_PIN_RESET);
        HAL_TIM_Base_Stop_IT(&htim10);
      }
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
