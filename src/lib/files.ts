const KB = 1024;
const MB = KB * 1024;

// Extensions of web pages, not of downloadable files.
const PAGE_EXTENSIONS = new Set(["htm", "html", "php", "asp", "aspx", "jsp"]);

/**
 * Describes a downloadable file for assistive technologies, e.g.
 * "file PDF, 1,2 MB". The format comes from the DatoCMS upload or, for
 * plain links, from the extension of the URL; the size only from the
 * upload. Returns null when the format is unknown (e.g. a web page).
 */
export function describeFile({
  format,
  size,
  url,
}: {
  format?: string | null;
  size?: number | null;
  url?: string | null;
}): string | null {
  const type = (format || extensionOf(url))?.toUpperCase();
  if (!type) return null;
  if (!size) return `file ${type}`;

  const number = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 });
  const readableSize =
    size >= MB
      ? `${number.format(size / MB)} MB`
      : `${number.format(Math.max(1, Math.round(size / KB)))} KB`;
  return `file ${type}, ${readableSize}`;
}

function extensionOf(url?: string | null): string | null {
  if (!url) return null;
  try {
    const { pathname } = new URL(url, "https://padigitale2026.gov.it");
    const extension = pathname.match(/\.([a-z0-9]{2,5})$/i)?.[1];
    if (!extension || PAGE_EXTENSIONS.has(extension.toLowerCase())) {
      return null;
    }
    return extension;
  } catch {
    return null;
  }
}
