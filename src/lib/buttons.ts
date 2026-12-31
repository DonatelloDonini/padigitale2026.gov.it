// The fields of a DatoCMS button record that getButtonContext reads. Typed
// structurally so that every block's button record fits.
type CmsButton =
  | {
      href?: string | null;
      text?: string | null;
      cmsPage?: { title?: string | null } | null;
    }
  | null
  | undefined;

/**
 * Button texts such as "Vai alla pagina" or "Scopri il progetto" are too
 * generic for assistive technologies: returns the title of the CMS page the
 * button links to, to add as visually hidden text. Returns null when the
 * button has an explicit href, whose destination has no title, or when its
 * text already contains the title (ignoring case and extra whitespace, which
 * CMS titles sometimes have).
 */
export function getButtonContext(button: CmsButton): string | null {
  const normalize = (text: string) => text.replace(/\s+/g, " ").trim();
  const pageTitle = normalize(button?.cmsPage?.title ?? "");
  const text = normalize(button?.text ?? "");
  if (
    button?.href ||
    !pageTitle ||
    text.toLowerCase().includes(pageTitle.toLowerCase())
  ) {
    return null;
  }
  return pageTitle;
}
