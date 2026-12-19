"use client";

import { liteClient as algoliasearch } from "algoliasearch/lite";
import { Col, Container, Icon, Input, Row, Section } from "design-react-kit";
import Link from "next/link";
import {
  type BaseHit,
  Configure,
  Highlight,
  type HitAttributeHighlightResult,
  InstantSearch,
  useHits,
  useInstantSearch,
  useSearchBox,
} from "react-instantsearch";
import type { InstantSearchFaqRecord } from "@/graphql/generated";
import { withMatchedValuesOnly } from "@/src/lib/algolia";

// Algolia configuration
const algoliaAppId = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID;
const algoliaApiKey = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY;
const algoliaIndexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX_NAME;

if (!algoliaAppId || !algoliaApiKey || !algoliaIndexName) {
  throw new Error("Algolia environment variables are not set");
}

const searchClient = algoliasearch(algoliaAppId, algoliaApiKey);

import classNames from "classnames/bind";
import { useEffect, useRef, useState } from "react";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

interface FaqHit extends BaseHit {
  id?: string;
  title: string;
  content?: string;
  slug: string;
  category?: {
    label: string;
  };
  _highlightResult?: {
    title?: {
      value: string;
    };
    content?: HitAttributeHighlightResult | HitAttributeHighlightResult[];
  };
}

function SearchInput({
  inputPlaceholder,
  onFocus,
}: {
  inputPlaceholder: string;
  onFocus: () => void;
}) {
  const { query, refine } = useSearchBox();
  const { status } = useInstantSearch();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={cn("search-input-container", "position-relative")}>
      <Input
        hasIconLeft
        iconLeft={
          <Icon aria-hidden color="primary" icon="it-search" size="sm" />
        }
        id="search"
        label={inputPlaceholder}
        type="search"
        wrapperClassName={cn("mb-0")}
        innerRef={inputRef}
        value={query}
        onChange={(e) => refine(e.target.value)}
        onFocus={onFocus}
      />
      {status === "loading" && (
        <div className={cn("position-absolute", "bottom-0", "end-0")}>
          Ricerca in corso...
        </div>
      )}
    </div>
  );
}

function SearchResults({ isFocused }: { isFocused: boolean }) {
  const results = useHits<FaqHit>();
  const { query } = useSearchBox();

  if (!isFocused || !query || query.length < 3) return null;

  return (
    <div className={cn("p-4")}>
      {!results.items.length && (
        <p className={cn("mb-3")}>
          <b>{`Nessun risultato trovato per "${query}".`}</b> <br />
          Prova a usare parole chiave diverse per la ricerca.
        </p>
      )}
      <ul
        aria-label="Lista domande frequenti"
        className="list-unstyled list-inherit-type mb-0"
      >
        {results.items.map((item, idx) => {
          if (!item) return null;

          return (
            <li
              className={cn("col-12 px-0")}
              key={`faq-item-${item.id || idx}`}
            >
              <div className="row border-bottom m-0 p-0 py-2 w-100">
                <div className="col ps-0">
                  <Link
                    prefetch={false}
                    className="d-flex justify-content-between align-items-center text-decoration-none"
                    href={`/${item.slug}`}
                    title={item.title || ""}
                    key={`faq-link-${item.id || idx}`}
                    aria-label={`Vai alla domanda: ${item.title}`}
                  >
                    <div>
                      <h3
                        className="fw-bold text-decoration-underline mb-1 lh-base"
                        style={{ fontSize: "1.125rem" }}
                      >
                        {item?._highlightResult?.title?.value ? (
                          <Highlight hit={item} attribute="title" />
                        ) : (
                          item.title
                        )}
                      </h3>

                      <div className="text-muted">
                        {item?._highlightResult?.content ? (
                          <Highlight
                            hit={withMatchedValuesOnly(item, "content")}
                            attribute="content"
                            separator=" "
                          />
                        ) : (
                          item.content
                        )}
                      </div>

                      {item.category && (
                        <div className="text-secondary text-decoration-none text-transform-uppercase fw-semibold">
                          <span className="visually-hidden">Categoria: </span>
                          {item.category.label}
                        </div>
                      )}
                    </div>
                    <div className="d-flex align-items-center">
                      <Icon
                        className="my-0"
                        color="primary"
                        icon="it-chevron-right"
                        size="sm"
                        aria-hidden="true"
                        title="Freccia a destra"
                        padding
                      />
                    </div>
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {results.items.length > 0 && (
        <div className="d-flex align-items-center mt-4">
          <Link
            prefetch={false}
            className="btn btn-sm btn-outline-primary"
            href={`/cerca?q=${encodeURIComponent(query)}&filters=faq`}
            target={"_self"}
            title={
              results.items.length > 1 ? "Vai ai risultati" : "Vai al risultato"
            }
          >
            {results.items.length > 1 ? "Vai ai risultati" : "Vai al risultato"}
          </Link>
          <div className="ms-4">
            {results.items.length}{" "}
            {results.items.length > 1 ? "risultati" : "risultato"}
          </div>
        </div>
      )}
    </div>
  );
}

export function InstantSearchFaq({ props }: { props: InstantSearchFaqRecord }) {
  const { id, inputPlaceholder, title } = props;
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Chiudi i risultati solo quando si clicca fuori dal componente,
  // evitando di smontare i link prima che ricevano il click.
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <Section>
      <Container>
        <Row>
          <Col>
            {title && (
              <h2 id={id} className={cn("h2")}>
                {title}
              </h2>
            )}
            <InstantSearch
              searchClient={searchClient}
              indexName={algoliaIndexName}
            >
              <Configure filters="content_type:faq" />
              <div ref={containerRef} className={"container-xxl px-md-4 my-5"}>
                <div className={"row"}>
                  <div className={cn("col-12 col-md-7 p-0")}>
                    <SearchInput
                      inputPlaceholder={inputPlaceholder || "Cerca..."}
                      onFocus={() => setIsFocused(true)}
                    />
                  </div>
                </div>
                <div
                  className={cn("col-12 col-md-7 position-relative")}
                  style={{ zIndex: 10 }}
                >
                  <div
                    className={cn(
                      "search-results-container",
                      "position-absolute top-0 start-0 w-100 bg-white",
                    )}
                  >
                    <SearchResults isFocused={isFocused} />
                  </div>
                </div>
              </div>
            </InstantSearch>
          </Col>
        </Row>
      </Container>
    </Section>
  );
}
