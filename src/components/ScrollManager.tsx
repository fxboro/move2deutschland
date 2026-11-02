import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { prefersReducedMotion } from "../utils/navigation";

/**
 * Restores sensible scroll on route changes:
 *  - hash links scroll to the target (CSS scroll-margin accounts for the header)
 *  - new pushes go to the top
 *  - back/forward keep the browser's own restoration
 * Also moves focus to the main landmark so keyboard and screen-reader users
 * start at the new page rather than in the previous page's navigation.
 */
export default function ScrollManager() {
  const { pathname, hash } = useLocation();
  const navType = useNavigationType();
  const first = useRef(true);

  useEffect(() => {
    const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";

    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      // Wait a frame so lazily rendered sections exist.
      const raf = requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior, block: "start" });
          if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
          el.focus({ preventScroll: true });
        }
      });
      return () => cancelAnimationFrame(raf);
    }

    if (navType !== "POP") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }

    if (!first.current) {
      const main = document.getElementById("main-content");
      if (main) main.focus({ preventScroll: true });
    }
    first.current = false;
  }, [pathname, hash, navType]);

  return null;
}

