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
