export type AnalyticsEventName =
  | "product_view"
  | "add_to_cart"
  | "begin_checkout"
  | "order_placed"
  | "plant_scan_completed"
  | "chat_started"
  | "search_no_results";

type AnalyticsPayload = Record<string, string | number | boolean | undefined>;

/**
 * Privacy-safe funnel event helper.
 * Never send phone numbers, addresses, uploaded plant images, or private chat text.
 */
export function trackEvent(event: AnalyticsEventName, payload: AnalyticsPayload = {}) {
  if (typeof window === "undefined") return;

  try {
    const win = window as Window & {
      dataLayer?: Array<Record<string, unknown>>;
    };
    if (Array.isArray(win.dataLayer)) {
      win.dataLayer.push({
        event,
        ...payload,
      });
    }
  } catch {
    // Non-blocking telemetry
  }
}
