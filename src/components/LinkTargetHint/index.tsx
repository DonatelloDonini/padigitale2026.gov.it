export const NEW_TAB_HINT = ", si apre in una nuova scheda";
export const MAIL_HINT = ", apre il programma di posta";
export const EXTERNAL_HINT = ", link esterno";

/**
 * Returns the text announcing where a link leads (mail client or new tab),
 * or an empty string. Use it to extend an `aria-label`, which would
 * otherwise override the visually hidden hint.
 */
export function linkTargetHintText(
  href?: string | null,
  target?: string | null,
): string {
  if (href?.startsWith("mailto:")) return MAIL_HINT;
  if (target === "_blank") return NEW_TAB_HINT;
  return "";
}

/**
 * Visually hidden hint for screen readers: render it as the last child of
 * a link that opens a new tab or the mail client. With `external`, a link
 * opening a new tab is also announced as external, in place of a
 * decorative external-link icon.
 */
export function LinkTargetHint({
  href,
  target,
  external = false,
}: {
  href?: string | null;
  target?: string | null;
  external?: boolean;
}) {
  let text = linkTargetHintText(href, target);
  if (external && text === NEW_TAB_HINT) text = EXTERNAL_HINT + text;
  if (!text) return null;
  return <span className="visually-hidden">{text}</span>;
}
