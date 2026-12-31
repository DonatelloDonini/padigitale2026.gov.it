import type {
  BaseHit,
  Hit,
  HitAttributeHighlightResult,
} from "react-instantsearch";

/**
 * Returns a copy of the hit where the highlighted values of a multi-valued
 * attribute are limited to the ones containing at least one match, so that
 * `<Highlight>` shows only the relevant excerpts.
 */
export function withMatchedValuesOnly<THit extends Hit<BaseHit>>(
  hit: THit,
  attribute: string,
): THit {
  const result = hit._highlightResult?.[attribute];
  if (!Array.isArray(result)) return hit;

  return {
    ...hit,
    _highlightResult: {
      ...hit._highlightResult,
      [attribute]: (result as HitAttributeHighlightResult[]).filter(
        (item) => item.matchedWords.length > 0,
      ),
    },
  };
}

/**
 * Returns the indexed content as plain text. CMS records store it as an array
 * of chunks split between words, Salesforce announcements as a single string.
 */
export function contentText(content?: string | string[]): string {
  return Array.isArray(content) ? content.join(" ") : (content ?? "");
}
