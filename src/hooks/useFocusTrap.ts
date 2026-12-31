import { useEffect } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter((el) => el.getClientRects().length > 0);
}

/**
 * Keeps keyboard focus inside the element with the given id while `active`.
 *
 * Meant for design-react-kit's navbar `Collapse`, which already makes `<main>`
 * inert, closes on Escape and restores focus to the toggler on close. It does
 * not cycle Tab inside the panel and focuses the panel container itself, so
 * this hook adds the Tab cycle and moves the initial focus to the first
 * interactive element.
 */
export function useFocusTrap(containerId: string, active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const container = document.getElementById(containerId);
    if (!container) return;

    const focusFirst = () => getFocusableElements(container)[0]?.focus();

    // design-react-kit focuses the panel itself, two animation frames after
    // opening: redirect that focus to the first focusable element. Skip focus
    // caused by a click on an empty area of the panel, which should not jump
    // to the close button.
    let pointerDown = false;
    const handlePointerDown = () => {
      pointerDown = true;
      setTimeout(() => {
        pointerDown = false;
      });
    };
    const handleFocusIn = (event: FocusEvent) => {
      if (event.target === container && !pointerDown) focusFirst();
    };

    // design-react-kit often calls focus() while the panel is still
    // display: none, before React applies its display: block, and then the
    // focus is lost. Wait until the panel is visible and, if focus is still
    // outside it, move it to the first focusable element.
    let frame = 0;
    let framesLeft = 60;
    const focusWhenVisible = () => {
      if (container.getClientRects().length > 0) {
        const current = document.activeElement;
        if (!current || current === container || !container.contains(current))
          focusFirst();
        return;
      }
      if (--framesLeft > 0) frame = requestAnimationFrame(focusWhenVisible);
    };
    frame = requestAnimationFrame(focusWhenVisible);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = getFocusableElements(container);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement;
      const outside =
        current === container || !(current && container.contains(current));

      if (event.shiftKey) {
        if (outside || current === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (outside || current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    container.addEventListener("pointerdown", handlePointerDown);
    container.addEventListener("focusin", handleFocusIn);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      container.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [containerId, active]);
}
