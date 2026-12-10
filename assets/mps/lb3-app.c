#include "lb3-app.h"
#include "main.h"

/* Handles are created by CubeMX in main.c, adc.c or tim.c. */
extern ADC_HandleTypeDef hadc1;
extern TIM_HandleTypeDef htim6, htim7, htim10;

#define ALARM_ADC_THRESHOLD 2000u
#define ALARM_SAMPLES 3u
#define BUTTON_SAMPLES 5u
#define BEEP_EDGES 6u
#define ALL_LEDS (GPIO_PIN_12 | GPIO_PIN_13 | GPIO_PIN_14 | GPIO_PIN_15)

volatile uint32_t adc_value, alarm_flag, alarm_plot, tim6_cnt, adc_ok_cnt, adc_errors;

static uint8_t next_led = 1u;
static uint8_t button_count, low_count, beep_edges, adc_pending;

static void restart_timer(TIM_HandleTypeDef *timer)
{
    __HAL_TIM_SET_COUNTER(timer, 0u);
    __HAL_TIM_CLEAR_FLAG(timer, TIM_FLAG_UPDATE);
    if (HAL_TIM_Base_Start_IT(timer) != HAL_OK) {
        Error_Handler();
    }
}

static void show_led(uint8_t index)
{
    const uint32_t pin = GPIO_PIN_12 << index;
    GPIOD->BSRR = pin | ((ALL_LEDS & ~pin) << 16);
}

static void start_alarm(void)
{
    alarm_flag = 1u;
    alarm_plot = 1000u;
    HAL_TIM_Base_Stop_IT(&htim7);
    beep_edges = 1u;
    HAL_GPIO_WritePin(GPIOB, GPIO_PIN_1, GPIO_PIN_SET);
    restart_timer(&htim10);
}

static void reset_alarm(void)
{
    alarm_flag = 0u;
    alarm_plot = 0u;
    low_count = 0u;
    HAL_TIM_Base_Stop_IT(&htim10);
    HAL_GPIO_WritePin(GPIOB, GPIO_PIN_1, GPIO_PIN_RESET);
    restart_timer(&htim7);
}

static void poll_input(void)
{
    if (HAL_GPIO_ReadPin(GPIOB, GPIO_PIN_0) == GPIO_PIN_SET) {
        button_count = 0u;
    } else if (button_count < BUTTON_SAMPLES) {
        ++button_count;
        if (button_count == BUTTON_SAMPLES && alarm_flag) {
            reset_alarm();
        }
    }

    if (adc_pending) {
        HAL_ADC_Stop_IT(&hadc1);
        adc_pending = 0u;
        low_count = 0u;
        ++adc_errors;
    }
    if (HAL_ADC_Start_IT(&hadc1) == HAL_OK) {
        adc_pending = 1u;
    } else {
        low_count = 0u;
        ++adc_errors;
    }
}

void lab3_start(void)
{
    HAL_GPIO_WritePin(GPIOB, GPIO_PIN_1, GPIO_PIN_RESET);
    show_led(0u);
    restart_timer(&htim7);
    restart_timer(&htim6);
}

void HAL_TIM_PeriodElapsedCallback(TIM_HandleTypeDef *timer)
{
    if (timer->Instance == TIM6) {
        ++tim6_cnt;
        poll_input();
    } else if (timer->Instance == TIM7 && !alarm_flag) {
        show_led(next_led);
        next_led = (uint8_t)((next_led + 1u) % 4u);
    } else if (timer->Instance == TIM10 && alarm_flag && beep_edges < BEEP_EDGES) {
        HAL_GPIO_TogglePin(GPIOB, GPIO_PIN_1);
        if (++beep_edges == BEEP_EDGES) {
            HAL_TIM_Base_Stop_IT(&htim10);
        }
    }
}

void HAL_ADC_ConvCpltCallback(ADC_HandleTypeDef *adc)
{
    if (adc->Instance != ADC1 || !adc_pending) return;

    const uint8_t valid = (adc->Instance->SR & ADC_FLAG_OVR) == 0u;
    const uint32_t raw = HAL_ADC_GetValue(adc);
    adc_pending = 0u;
    HAL_ADC_Stop_IT(adc);
    if (!valid) {
        low_count = 0u;
        ++adc_errors;
        return;
    }

    adc_value = raw;
    ++adc_ok_cnt;
    if (raw >= ALARM_ADC_THRESHOLD) {
        low_count = 0u;
    } else if (low_count < ALARM_SAMPLES) {
        ++low_count;
        if (low_count == ALARM_SAMPLES && !alarm_flag) {
            start_alarm();
        }
    }
}

void HAL_ADC_ErrorCallback(ADC_HandleTypeDef *adc)
{
    if (adc->Instance != ADC1 || !adc_pending) return;

    adc_pending = 0u;
    low_count = 0u;
    ++adc_errors;
    HAL_ADC_Stop_IT(adc);
}
