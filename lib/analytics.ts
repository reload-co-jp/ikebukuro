declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

/** Sends a GA4 event. Does nothing when gtag.js is blocked or not loaded. */
export const trackEvent = (
  name: string,
  params: Record<string, string>
): void => {
  if (typeof window === "undefined") return
  window.gtag?.("event", name, params)
}
