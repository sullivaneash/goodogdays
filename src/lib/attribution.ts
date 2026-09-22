const campaignKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid"] as const;
const storageKey = "gooddogdays:attribution:v1";
type Attribution = Record<string, string>;
let memory: Attribution | undefined;

/** Keep only known campaign parameters, never arbitrary query-string answers. */
export function analyticsPageLocation() {
  const url = new URL(window.location.origin + window.location.pathname);
  const query = new URLSearchParams(window.location.search);
  for (const key of campaignKeys) {
    const value = query.get(key);
    if (value) url.searchParams.set(key, value.slice(0, 200));
  }
  return url.href;
}

/** Latest tagged entry wins within this tab; ordinary internal links retain it. */
export function captureAttribution(): Attribution {
  if (!memory) {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      if (saved && typeof saved === "object" && Object.values(saved).every(value => typeof value === "string")) {
        memory = saved as Attribution;
      }
    } catch { /* Storage can be disabled; in-memory attribution still works. */ }
  }
  const query = new URLSearchParams(window.location.search);
  if (!memory || campaignKeys.some(key => query.has(key))) {
    memory = {
      landingPage: analyticsPageLocation(),
      referrer: document.referrer,
      utmSource: query.get("utm_source")?.slice(0, 200) ?? "",
      utmMedium: query.get("utm_medium")?.slice(0, 200) ?? "",
      utmCampaign: query.get("utm_campaign")?.slice(0, 200) ?? "",
      utmContent: query.get("utm_content")?.slice(0, 200) ?? "",
      utmTerm: query.get("utm_term")?.slice(0, 200) ?? "",
      gclid: query.get("gclid")?.slice(0, 200) ?? "",
    };
    try { sessionStorage.setItem(storageKey, JSON.stringify(memory)); } catch { /* Optional storage. */ }
  }
  return memory;
}

export function getAttribution() {
  return { ...captureAttribution(), submittedAt: new Date().toISOString() };
}
