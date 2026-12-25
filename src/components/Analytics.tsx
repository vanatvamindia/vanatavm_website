"use client";

import { useEffect } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";
import { trackEvent } from "@/lib/analytics";

/** GA4 web stream "Vanatvam - GA4". */
const GA_MEASUREMENT_ID = "G-ZSXRHM1BR8";

function contactEventName(href: string) {
  if (href.startsWith("tel:")) return "phone_click";
  if (href.startsWith("https://wa.me/")) return "whatsapp_click";
  if (href.startsWith("mailto:")) return "email_click";
  return null;
}

/** Loads GA4 (production builds only) and records clicks on call, WhatsApp and email links. */
export default function Analytics() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const name = contactEventName(event.target.closest("a")?.getAttribute("href") ?? "");
      if (name) trackEvent(name, { page_path: window.location.pathname });
    };
    // Capture phase, so a handler that stops propagation can't hide the click.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  if (process.env.NODE_ENV !== "production") return null;
  return <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />;
}
