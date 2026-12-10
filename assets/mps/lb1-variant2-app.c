#include "app.h"

#define DEBOUNCE_MS 20u
#define LONG_PRESS_MS 500u
#define OVERFLOW_MS 1000u
#define BLINK_HALF_PERIOD_MS 100u

static uint8_t elapsed_at_least(uint32_t now, uint32_t since, uint32_t interval)
{
    return (uint32_t)(now - since) >= interval;
}

static void start_overflow(App *app, uint32_t now_ms, uint8_t reached_maximum)
{
    app->level = reached_maximum ? 4u : 0u;
    app->overflow_active = 1u;
    app->blink_on = 1u;
    app->blink_started_ms = now_ms;
    app->blink_edge_ms = now_ms;
}

static void short_press(App *app, uint32_t now_ms)
{
    if (app->level < 3u) {
        ++app->level;
    } else {
        /* The fourth LED is shown at the start of the one-second overflow flash. */
        start_overflow(app, now_ms, 1u);
    }
}

static void long_press(App *app, uint32_t now_ms)
{
    if (app->level != 0u) {
        --app->level;
    } else {
        start_overflow(app, now_ms, 0u);
    }
}

static void service_overflow(App *app, uint32_t now_ms)
{
    if (!app->overflow_active) {
        return;
    }
    if (elapsed_at_least(now_ms, app->blink_started_ms, OVERFLOW_MS)) {
        app->overflow_active = 0u;
        app->level = 0u;
        app->blink_on = 0u;
        return;
    }

    const uint32_t periods =
        (uint32_t)(now_ms - app->blink_edge_ms) / BLINK_HALF_PERIOD_MS;
    if (periods != 0u) {
        if (periods & 1u) {
            app->blink_on = (uint8_t)!app->blink_on;
        }
        app->blink_edge_ms += periods * BLINK_HALF_PERIOD_MS;
    }
}

void app_init(App *app, uint32_t now_ms)
{
    app->last_step_ms = now_ms;
    app->candidate_since_ms = now_ms;
    app->press_started_ms = now_ms;
    app->blink_started_ms = now_ms;
    app->blink_edge_ms = now_ms;
    app->initialized = 0u;
    app->button_candidate = 0u;
    app->button_stable = 0u;
    app->press_ignored = 0u;
    app->level = 0u;
    app->overflow_active = 0u;
    app->blink_on = 0u;
}

void app_step(App *app, uint32_t now_ms, uint8_t raw_button_pressed)
{
    uint8_t released_now = 0u;
    raw_button_pressed = raw_button_pressed ? 1u : 0u;

    /* The caller invokes this function at most once per TIM6 millisecond tick. */
    if (app->initialized && now_ms == app->last_step_ms) {
        return;
    }
    app->initialized = 1u;
    app->last_step_ms = now_ms;

    if (raw_button_pressed != app->button_candidate) {
        app->button_candidate = raw_button_pressed;
        app->candidate_since_ms = now_ms;
    } else if (app->button_candidate != app->button_stable &&
               elapsed_at_least(now_ms, app->candidate_since_ms, DEBOUNCE_MS)) {
        app->button_stable = app->button_candidate;
        if (app->button_stable) {
            app->press_started_ms = now_ms;
            app->press_ignored = app->overflow_active;
        } else {
            released_now = 1u;
        }
    }

    if (released_now) {
        const uint32_t held_ms = (uint32_t)(now_ms - app->press_started_ms);
        if (!app->press_ignored && !app->overflow_active) {
            if (held_ms > LONG_PRESS_MS) {
                long_press(app, now_ms);
            } else {
                short_press(app, now_ms);
            }
        }
        app->press_ignored = 0u;
    }

    service_overflow(app, now_ms);
}

uint16_t app_led_mask(const App *app)
{
    if (app->overflow_active) {
        return app->blink_on ? (uint16_t)APP_LED_MASK : 0u;
    }

    /* Adopted clockwise fill order: PD12, PD13, PD14, then PD15. */
    switch (app->level) {
    case 1u: return (uint16_t)APP_LED_PD12;
    case 2u: return (uint16_t)(APP_LED_PD12 | APP_LED_PD13);
    case 3u: return (uint16_t)(APP_LED_PD12 | APP_LED_PD13 | APP_LED_PD14);
    default: return 0u;
    }
}
