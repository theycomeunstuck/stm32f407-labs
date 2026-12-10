#ifndef LAB1_VARIANT2_APP_H
#define LAB1_VARIANT2_APP_H

#include <stdint.h>

enum {
    APP_LED_PD12 = 1u << 12,
    APP_LED_PD13 = 1u << 13,
    APP_LED_PD14 = 1u << 14,
    APP_LED_PD15 = 1u << 15,
    APP_LED_MASK = APP_LED_PD12 | APP_LED_PD13 | APP_LED_PD14 | APP_LED_PD15
};

typedef struct {
    uint32_t last_step_ms;
    uint32_t candidate_since_ms;
    uint32_t press_started_ms;
    uint32_t blink_started_ms;
    uint32_t blink_edge_ms;
    uint8_t initialized;
    uint8_t button_candidate;
    uint8_t button_stable;
    uint8_t press_ignored;
    uint8_t level;
    uint8_t overflow_active;
    uint8_t blink_on;
} App;

void app_init(App *app, uint32_t now_ms);
void app_step(App *app, uint32_t now_ms, uint8_t raw_button_pressed);
uint16_t app_led_mask(const App *app);

#endif
