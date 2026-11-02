import React, { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "../content/facts";

/**
 * Floating WhatsApp link. Sits inside the mobile safe area and steps aside
 * (on narrow screens) while the assessment card is on screen, so it never
 * covers form fields or the Next/Back buttons.
 */
export default function WhatsAppButton({ avoidSelector = "[data-assessment]" }: { avoidSelector?: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const target = document.querySelector(avoidSelector);
    if (!target || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      setHidden(entry.isIntersecting && window.innerWidth < 768);
    });
    io.observe(target);
    return () => io.disconnect();
  }, [avoidSelector]);

  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp (opens in a new tab)"
      className={`fixed right-4 z-40 flex min-h-12 items-center gap-2 rounded-full bg-[#128C7E] px-4 py-3 font-semibold text-white shadow-md hover:bg-[#0e6f64] md:right-6 ${
        hidden ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{ bottom: "var(--fab-offset)" }}
      tabIndex={hidden ? -1 : 0}
      aria-hidden={hidden || undefined}
    >
      <MessageCircle size={22} aria-hidden="true" />
      <span className="hidden sm:inline">Chat on WhatsApp</span>
    </a>
  );
}

