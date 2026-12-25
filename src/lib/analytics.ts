import { sendGAEvent } from "@next/third-parties/google";

/** Never pass anything the visitor typed (name, phone, email, message) to Google Analytics. */
export function trackEvent(name: string, params: Record<string, string>) {
  if (process.env.NODE_ENV !== "production") return;
  sendGAEvent("event", name, params);
}

/** Call only after the server has accepted the enquiry. */
export function trackLead(formName: string) {
  trackEvent("generate_lead", { form_name: formName });
}
