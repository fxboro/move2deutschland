import { useEffect, useRef, useState, type RefObject } from "react";

interface DirtyState {
  hasInteracted: boolean;
  hasBlurred: boolean;
}

function supportsUserInvalid(): boolean {
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function") {
    return false;
  }
  try {
    return CSS.supports("selector(:user-invalid)");
  } catch {
    return false;
  }
}

function linkError(el: HTMLElement, shown: boolean): void {
  const errorId = el.dataset.error;
  if (!errorId) return;
  const ids = (el.getAttribute("aria-describedby") || "")
    .split(/\s+/)
    .filter((id) => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
  else el.removeAttribute("aria-describedby");
}

function spokenText(node: HTMLElement): string {
  const copy = node.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
  copy
    .querySelectorAll('[role="img"][aria-label]')
    .forEach((n) => n.replaceWith(`${n.getAttribute("aria-label")}: `));
  return (copy.textContent || "").replace(/\s+/g, " ").trim();
}

function isFormControl(
  el: EventTarget | null,
): el is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement {
  return (
    el instanceof HTMLInputElement ||
    el instanceof HTMLSelectElement ||
    el instanceof HTMLTextAreaElement
  );
}

/**
 * Resets fallback validation classes, ARIA states, and error links for every
 * control inside a form (e.g. when switching between Log In and Sign Up).
 */
export function resetFormAria(form: HTMLFormElement | null): void {
  if (!form) return;
  const controls = form.querySelectorAll<
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  >("input, select, textarea");
  controls.forEach((el) => {
    el.classList.remove("user-invalid-fallback", "user-valid-fallback");
    el.setAttribute("aria-invalid", "false");
    linkError(el, false);
  });
}

/**
 * Bridges native `:user-invalid` / `:user-valid` timing with ARIA attributes
 * (`aria-invalid`, dynamic `aria-describedby`, and a polite live region), plus
 * a WeakMap-backed fallback when `:user-invalid` is unsupported (e.g. jsdom).
 */
export function useFormAriaSync(
  formRef: RefObject<HTMLFormElement | null>,
  modeKey: string,
) {
  const [announcement, setAnnouncement] = useState("");
  const dirtyStateRef = useRef(new WeakMap<HTMLElement, DirtyState>());
  const flaggedRef = useRef(new WeakSet<HTMLElement>());
  const announcedRef = useRef(new WeakSet<HTMLElement>());
  const announcedFieldRef = useRef<HTMLElement | null>(null);
  const announceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submitFocusScheduledRef = useRef(false);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const nativeSupported = supportsUserInvalid();
    const dirtyState = dirtyStateRef.current;
    const flagged = flaggedRef.current;
    const announced = announcedRef.current;

    const clearTimer = () => {
      if (announceTimerRef.current) {
        clearTimeout(announceTimerRef.current);
        announceTimerRef.current = null;
      }
    };

    const announceError = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const errorEl = document.getElementById(errorId);
      if (!errorEl) return;
      const labelEl = el.labels?.[0];
      const prefix = labelEl ? `${spokenText(labelEl)}: ` : "";
      clearTimer();
      setAnnouncement("");
      announcedFieldRef.current = el;
      announceTimerRef.current = setTimeout(() => {
        setAnnouncement(`${prefix}${spokenText(errorEl)}`);
      }, 500);
    };

    const isElementUserInvalid = (
      el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
    ): boolean => {
      if (nativeSupported) {
        try {
          return el.matches(":user-invalid");
        } catch {
          return el.classList.contains("user-invalid-fallback");
        }
      }
      return el.classList.contains("user-invalid-fallback");
    };

    const syncAria = (
      el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
      shouldAnnounce = false,
    ) => {
      const invalid = isElementUserInvalid(el);
      if (invalid) {
        if (shouldAnnounce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute("aria-invalid", "true");
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
        el.setAttribute("aria-invalid", "false");
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedFieldRef.current === el) {
          clearTimer();
          setAnnouncement("");
        }
      }
    };

    const updateFallbackClasses = (
      el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
      shouldAnnounce: boolean,
    ) => {
      const valid = el.validity.valid;
      el.classList.toggle("user-invalid-fallback", !valid);
      el.classList.toggle("user-valid-fallback", valid);
      syncAria(el, shouldAnnounce);
    };

    // Start every field at aria-invalid="false" so screen readers never
    // announce untouched required fields as invalid on page load.
    form
      .querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
        "input, select, textarea",
      )
      .forEach((el) => {
        el.classList.remove("user-invalid-fallback", "user-valid-fallback");
        dirtyState.delete(el);
        flagged.delete(el);
        announced.delete(el);
        el.setAttribute("aria-invalid", "false");
        linkError(el, false);
      });
    setAnnouncement("");

    const onBlur = (e: FocusEvent) => {
      if (!isFormControl(e.target)) return;
      if (nativeSupported) {
        syncAria(e.target, true);
        return;
      }
      const state = dirtyState.get(e.target) || {
        hasInteracted: false,
        hasBlurred: false,
      };
      state.hasBlurred = true;
      dirtyState.set(e.target, state);
      if (state.hasInteracted) {
        updateFallbackClasses(e.target, true);
      }
    };

    const onInput = (e: Event) => {
      if (!isFormControl(e.target)) return;
      if (nativeSupported) {
        if (e.target.hasAttribute("aria-invalid")) {
          syncAria(e.target, false);
        }
        return;
      }
      const state = dirtyState.get(e.target) || {
        hasInteracted: false,
        hasBlurred: false,
      };
      state.hasInteracted = true;
      dirtyState.set(e.target, state);
      if (state.hasBlurred) {
        updateFallbackClasses(e.target, false);
      }
    };

    const onChange = (e: Event) => {
      if (!isFormControl(e.target)) return;
      if (nativeSupported) {
        syncAria(e.target, true);
        return;
      }
      const state = dirtyState.get(e.target) || {
        hasInteracted: false,
        hasBlurred: false,
      };
      state.hasInteracted = true;
      state.hasBlurred = true;
      dirtyState.set(e.target, state);
      updateFallbackClasses(e.target, true);
    };

    const onInvalid = (e: Event) => {
      if (!isFormControl(e.target)) return;
      e.preventDefault();
      announced.add(e.target);

      if (!nativeSupported) {
        dirtyState.set(e.target, { hasInteracted: true, hasBlurred: true });
        e.target.classList.add("user-invalid-fallback");
        e.target.classList.remove("user-valid-fallback");
      }
      // Mark invalid immediately on failed submission
      e.target.setAttribute("aria-invalid", "true");
      linkError(e.target, true);
      flagged.add(e.target);

      // Focus the first invalid control in this validation pass
      if (!submitFocusScheduledRef.current) {
        submitFocusScheduledRef.current = true;
        const target = e.target;
        queueMicrotask(() => {
          submitFocusScheduledRef.current = false;
          target.focus();
        });
      }
    };

    const onReset = () => {
      clearTimer();
      setAnnouncement("");
      setTimeout(() => {
        resetFormAria(form);
      });
    };

    form.addEventListener("blur", onBlur, true);
    form.addEventListener("input", onInput);
    form.addEventListener("change", onChange, true);
    form.addEventListener("invalid", onInvalid, true);
    form.addEventListener("reset", onReset, true);

    return () => {
      clearTimer();
      form.removeEventListener("blur", onBlur, true);
      form.removeEventListener("input", onInput);
      form.removeEventListener("change", onChange, true);
      form.removeEventListener("invalid", onInvalid, true);
      form.removeEventListener("reset", onReset, true);
    };
  }, [formRef, modeKey]);

  /**
   * Validates the form programmatically (useful in environments like jsdom
   * that don't invoke native constraint validation on form submit).
   */
  const validateBeforeSubmit = (): boolean => {
    const form = formRef.current;
    if (!form) return true;
    const controls = Array.from(
      form.querySelectorAll("input, select, textarea"),
    ) as Array<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;
    let firstInvalid:
      | HTMLInputElement
      | HTMLSelectElement
      | HTMLTextAreaElement
      | null = null;

    for (const control of controls) {
      if (!control.validity.valid) {
        if (!firstInvalid) firstInvalid = control;
        announcedRef.current.add(control);
        dirtyStateRef.current.set(control, {
          hasInteracted: true,
          hasBlurred: true,
        });
        control.classList.add("user-invalid-fallback");
        control.classList.remove("user-valid-fallback");
        control.setAttribute("aria-invalid", "true");
        linkError(control, true);
        flaggedRef.current.add(control);
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  };

  return { announcement, validateBeforeSubmit };
}
