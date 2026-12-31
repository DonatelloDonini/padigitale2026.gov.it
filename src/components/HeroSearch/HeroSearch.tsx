"use client";

import { liteClient as algoliasearch } from "algoliasearch/lite";
import {
  Button,
  Form,
  FormGroup,
  Hero as HeroComponent,
  HeroTitle,
  Icon,
  Input,
  Label,
  Pager,
} from "design-react-kit";
import { usePathname, useSearchParams } from "next/navigation";
import {
  type HTMLAttributeAnchorTarget,
  type ReactNode,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Configure,
  Highlight,
  InstantSearch,
  useHits,
  useInstantSearch,
  useSearchBox,
} from "react-instantsearch";
import { PaginationItem, PaginationLink } from "reactstrap";
import type {
  HeroSearchRecord,
  SearchSuggestionRecord,
} from "@/graphql/generated";
import { Breadcrumbs } from "@/src/components/Breadcrumbs";
import { SearchSuggestion } from "@/src/components/SearchSuggestion";
import { useViewport } from "@/src/hooks/useViewport";
import { contentText, withMatchedValuesOnly } from "@/src/lib/algolia";

// Algolia configuration
const algoliaAppId = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID;
const algoliaApiKey = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY;
const algoliaIndexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX_NAME;
const RESULTS_PER_PAGE = 8;

if (!algoliaAppId || !algoliaApiKey || !algoliaIndexName) {
  throw new Error("Algolia environment variables are not set");
}

const searchClient = algoliasearch(algoliaAppId, algoliaApiKey);

import classNames from "classnames/bind";
import Link from "next/link";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

/**
 * SearchInput component that handles the search functionality
 * It integrates with Algolia for search and manages the search suggestions
 */
function SearchInput({
  suggestion,
  onSearch,
  urlQuery,
  onReset,
}: {
  suggestion: SearchSuggestionRecord;
  onSearch: (query: string) => void;
  urlQuery: string;
  onReset: () => void;
}) {
  const { query, refine } = useSearchBox();
  const { status } = useInstantSearch();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [inputValue, setInputValue] = useState(urlQuery);
  const { isMobile, isTablet } = useViewport();

  // Focus the input on component mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      setShowSuggestions(true);
      const focusEvent = new Event("focus", { bubbles: true });
      inputRef.current.dispatchEvent(focusEvent);
    }
  }, []);

  // Follow the query in the URL: on load, and when it changes through
  // back/forward navigation. Only actual URL changes are applied, so what the
  // user is typing is never overwritten.
  const appliedQuery = useRef<string | null>(null);
  useEffect(() => {
    if (appliedQuery.current === urlQuery) return;
    const isFirstRun = appliedQuery.current === null;
    appliedQuery.current = urlQuery;
    // A plain load (no ?q=) has nothing to apply
    if (isFirstRun && !urlQuery) return;
    setInputValue(urlQuery);
    refine(urlQuery);
  }, [urlQuery, refine]);

  // Searches started here are already applied: the URL change they cause
  // must not run them again.
  const search = (term: string) => {
    appliedQuery.current = term;
    refine(term);
  };

  // Handle clicks outside the search container
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Handle focus management for keyboard navigation
  useEffect(() => {
    const handleFocusIn = (event: FocusEvent) => {
      if (containerRef.current?.contains(event.target as Node)) {
        if (!inputValue) {
          setShowSuggestions(true);
        }
      }
    };

    const handleFocusOut = (event: FocusEvent) => {
      // Check if the new focus target is still within our container
      if (!containerRef.current?.contains(event.relatedTarget as Node)) {
        setShowSuggestions(false);
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener("focusin", handleFocusIn);
      container.addEventListener("focusout", handleFocusOut);
    }

    return () => {
      if (container) {
        container.removeEventListener("focusin", handleFocusIn);
        container.removeEventListener("focusout", handleFocusOut);
      }
    };
  }, [inputValue]);

  const handleSearch = () => {
    if (inputValue && inputValue.length >= 3) {
      search(inputValue);
      onSearch(inputValue);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (term: string) => {
    setInputValue(term);
    search(term);
    onSearch(term);
    setShowSuggestions(false);
  };

  const handleReset = () => {
    setInputValue("");
    search("");
    onReset();
    setShowSuggestions(false);
  };

  // Label dinamica in base alla viewport
  const getSearchLabel = () => {
    if (isMobile) {
      return "Cerca...";
    } else if (isTablet) {
      return "Inserisci almeno 3 caratteri";
    } else {
      return "Scrivi almeno 3 caratteri per cercare";
    }
  };

  return (
    <div ref={containerRef} className={cn("search-container")}>
      <Input
        // className={cn("")}
        buttonRight={
          <Button
            color="primary"
            onClick={handleSearch}
            disabled={!inputValue || inputValue.length < 3}
          >
            Cerca
          </Button>
        }
        hasButtonRight
        hasIconLeft
        iconLeft={
          <Icon aria-hidden color="primary" icon="it-search" size="sm" />
        }
        id="search"
        label={getSearchLabel()}
        type="text"
        wrapperClassName={cn("mb-0")}
        innerRef={inputRef}
        onFocus={() => {
          if (!inputValue) {
            setShowSuggestions(true);
          }
        }}
        value={inputValue}
        onChange={(e) => {
          setInputValue(e.target.value);
          if (e.target.value) {
            setShowSuggestions(false);
          } else {
            setShowSuggestions(true);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && inputValue && inputValue.length >= 3) {
            handleSearch();
          }
        }}
        aria-describedby={
          suggestion && showSuggestions ? "search-suggestions" : undefined
        }
        aria-controls={
          suggestion && showSuggestions ? "search-suggestions" : undefined
        }
      />
      {/* Nothing to report for the empty search InstantSearch runs on load */}
      {status === "loading" && query && (
        <div role="status" aria-live="polite">
          Caricamento...
        </div>
      )}
      {suggestion && showSuggestions && (
        <section
          id="search-suggestions"
          className={cn("position-relative w-100")}
          style={{ zIndex: 1 }}
          aria-label="Suggerimenti di ricerca"
        >
          <div className={cn("position-absolute top-0 start-0 w-100 bg-white")}>
            <SearchSuggestion
              props={suggestion}
              onSuggestionClick={handleSuggestionClick}
            />
          </div>
        </section>
      )}
      {query && (
        <Button
          color="primary"
          size="xs"
          onClick={handleReset}
          className={cn("custom-reset-button", "mt-2")}
          outline
          aria-label="Annulla ricerca e cancella risultati"
        >
          <Icon
            icon="it-close"
            color="primary"
            size="sm"
            padding={false}
            aria-hidden="true"
          />
          Annulla ricerca
        </Button>
      )}
    </div>
  );
}

// Utility function to get the display name for content types
const getContentTypeDisplayName = (contentType: string): string => {
  const contentTypeMap: Record<string, string> = {
    page: "Pagina",
    news: "Notizie",
    faq: "Domande frequenti",
    resource: "Risorse",
    supporto: "Supporto",
    update: "Aggiornamenti",
    dati: "Dati",
    avviso: "Avvisi",
  };

  return contentTypeMap[contentType] || contentType;
};

function Filters({
  selectedFilters,
  onFilterChange,
}: {
  selectedFilters: string[];
  onFilterChange: (contentType: string, checked: boolean) => void;
}) {
  const { results } = useHits();
  const { query } = useSearchBox();

  // Don't show anything if there's no query or no results
  if (!query || !results?.hits?.length) return null;

  // Extract unique content types from results, exclude "page" and sort alphabetically
  const uniqueContentTypes = Array.from(
    new Set(results?.hits?.map((hit) => hit.content_type)),
  )
    .filter(Boolean)
    .filter((contentType) => contentType !== "page")
    .sort();

  // Don't show filters if there are no content types available
  if (uniqueContentTypes.length === 0) return null;

  return (
    <section className="container-xxl px-md-4">
      <fieldset>
        <legend className="px-0">Filtra per:</legend>
        <Form className="px-0" style={{ marginLeft: "-4px" }}>
          {uniqueContentTypes.map((contentType) => (
            <FormGroup check inline key={contentType}>
              <Input
                id={contentType}
                type="checkbox"
                checked={selectedFilters.includes(contentType)}
                onChange={(e) => onFilterChange(contentType, e.target.checked)}
              />
              <Label check for={contentType}>
                {getContentTypeDisplayName(contentType)}
              </Label>
            </FormGroup>
          ))}
        </Form>
      </fieldset>
    </section>
  );
}

function SearchResults({
  selectedFilters,
  currentPage,
  onPageChange,
}: {
  selectedFilters: string[];
  currentPage: number;
  onPageChange: (page: number) => void;
}) {
  const { results } = useHits();
  const { query } = useSearchBox();

  if (!query) return null;

  // Extract unique content types from results, exclude "page" and sort alphabetically
  const uniqueContentTypes = Array.from(
    new Set(results?.hits?.map((hit) => hit.content_type)),
  )
    .filter(Boolean)
    .filter((contentType) => contentType !== "page")
    .sort();

  // Filter results based on selected content types
  const filteredHits = results?.hits?.filter((hit) => {
    // Show all results if no filters are selected or if all types are selected
    if (
      selectedFilters.length === 0 ||
      selectedFilters.length === uniqueContentTypes.length
    ) {
      return true;
    }
    // Otherwise show only results matching selected filters
    return selectedFilters.includes(hit.content_type);
  });

  // Calculate pagination
  const totalPages = Math.ceil((filteredHits?.length || 0) / RESULTS_PER_PAGE);
  const startIndex = (currentPage - 1) * RESULTS_PER_PAGE;
  const endIndex = startIndex + RESULTS_PER_PAGE;
  const currentHits = filteredHits?.slice(startIndex, endIndex);

  return (
    <div className={cn("container-xxl px-md-4")}>
      <div className={cn("row")}>
        <div className={cn("col-12")}>
          <p
            className={cn("fw-bold mt-5 mb-3")}
            role="status"
            aria-live="polite"
          >
            {filteredHits?.length && filteredHits?.length > 0
              ? `${filteredHits?.length} Risultati per "${query}"`
              : `Nessun risultato trovato per "${query}".`}
          </p>
          {!filteredHits?.length && (
            <p className={cn("mb-3")}>
              Prova a usare parole chiave diverse o a cambiare i filtri di
              ricerca.
            </p>
          )}
          <ul
            aria-label="Risultati di ricerca"
            className="list-unstyled list-inherit-type mb-0"
          >
            {currentHits?.map((hit) => (
              <li
                className="row border-bottom m-0 p-0 py-2 w-100"
                key={hit.objectID}
                data-content-type={hit.content_type}
              >
                <div className="col ps-0">
                  <Link
                    prefetch={false}
                    className="d-flex justify-content-between align-items-center text-decoration-none"
                    href={hit.slug ? hit.slug : hit.url ? hit.url : "#"}
                    title={hit.title}
                    target={
                      (hit?.target as HTMLAttributeAnchorTarget) || "_self"
                    }
                    aria-label={`${hit.title}${
                      hit.content_type
                        ? `, tipo: ${getContentTypeDisplayName(
                            hit.content_type,
                          )}`
                        : ""
                    }${hit.target === "_blank" ? ", si apre in una nuova scheda" : ""}`}
                  >
                    <div>
                      <h3
                        className="fw-bold text-decoration-underline mb-1 lh-base"
                        style={{ fontSize: "1.125rem" }}
                      >
                        {hit?._highlightResult.title.value ? (
                          <Highlight hit={hit} attribute="title" />
                        ) : (
                          hit.title
                        )}
                      </h3>

                      <div className="text-muted">
                        {hit?._highlightResult.content ? (
                          <Highlight
                            hit={withMatchedValuesOnly(hit, "content")}
                            attribute="content"
                            separator=" "
                          />
                        ) : (
                          contentText(hit.content)
                        )}
                      </div>

                      {hit.content_type && (
                        <div className="text-secondary fw-semibold text-uppercase">
                          <span className="visually-hidden">
                            Tipo di contenuto:{" "}
                          </span>
                          {getContentTypeDisplayName(hit.content_type)}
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
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <div className="d-flex justify-content-center mt-4">
              <Pager aria-label="Naviga tra le pagine dei risultati">
                <PaginationItem disabled={currentPage <= 1}>
                  <PaginationLink
                    onClick={() => onPageChange(currentPage - 1)}
                    aria-label="Vai alla pagina precedente"
                  >
                    <span className="visually-hidden">Pagina precedente</span>
                    <Icon aria-hidden icon="it-chevron-left" />
                  </PaginationLink>
                </PaginationItem>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        aria-current={currentPage === page ? "page" : undefined}
                        aria-label={`Vai alla pagina ${page}`}
                        onClick={() => onPageChange(page)}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ),
                )}
                <PaginationItem disabled={currentPage >= totalPages}>
                  <PaginationLink
                    onClick={() => onPageChange(currentPage + 1)}
                    aria-label="Vai alla pagina successiva"
                  >
                    <span className="visually-hidden">Pagina successiva</span>
                    <Icon aria-hidden icon="it-chevron-right" />
                  </PaginationLink>
                </PaginationItem>
              </Pager>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * HeroSearch component that provides a search interface in the hero section
 * It integrates with Algolia for search functionality and manages URL updates
 */
export function HeroSearch({ props }: { props: HeroSearchRecord }) {
  // useSearchParams() requires a Suspense boundary on statically rendered
  // pages. Its fallback, the one rendered on the server, is a static copy of
  // the hero (breadcrumbs, h1, description, inert search box): the search
  // itself only exists in the browser.
  return (
    <Suspense fallback={<StaticHero props={props} />}>
      <HeroSearchContent props={props} />
    </Suspense>
  );
}

type SearchUrlChanges = {
  q?: string | null;
  filters?: string[];
  page?: number;
};

/** Reads the search state from the URL search params. */
function readSearchState(params: URLSearchParams) {
  const filters = params.get("filters");
  return {
    params,
    query: params.get("q") ?? "",
    filters: filters ? filters.split(",") : [],
    page: Math.max(1, Number.parseInt(params.get("page") ?? "", 10) || 1),
  };
}

/**
 * The search state (query, content type filters, page) lives in the URL:
 * ?q=…&filters=a,b&page=n, so back/forward navigation updates the search
 * too, and every user action is a single history entry.
 *
 * Next.js syncs useSearchParams() with history.pushState() a couple of frames
 * later, so a local copy makes user actions show at once; it follows the URL
 * whenever the URL changes on its own (back/forward).
 */
function useSearchUrlState() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const urlSearch = searchParams.toString();

  const [state, setState] = useState(() =>
    readSearchState(new URLSearchParams(urlSearch)),
  );
  const [lastUrlSearch, setLastUrlSearch] = useState(urlSearch);
  if (urlSearch !== lastUrlSearch) {
    setLastUrlSearch(urlSearch);
    setState(readSearchState(new URLSearchParams(urlSearch)));
  }

  const navigate = (changes: SearchUrlChanges) => {
    const next = new URLSearchParams(state.params);
    const set = (key: string, value: string | null | undefined) => {
      if (value) next.set(key, value);
      else next.delete(key);
    };
    if ("q" in changes) set("q", changes.q);
    if ("filters" in changes) set("filters", changes.filters?.join(","));
    if ("page" in changes) {
      set("page", changes.page && changes.page > 1 ? `${changes.page}` : null);
    }
    setState(readSearchState(next));
    const search = next.toString();
    // Native pushState: synced by Next.js with useSearchParams() without the
    // server round trip of router.push()
    window.history.pushState(
      null,
      "",
      search ? `${pathname}?${search}` : pathname,
    );
  };

  return { ...state, navigate };
}

function HeroSearchContent({ props }: { props: HeroSearchRecord }) {
  const { title, description, hideBreadcrumbs = false, suggestion } = props;
  const {
    query,
    filters: selectedFilters,
    page,
    navigate,
  } = useSearchUrlState();

  // A new search clears the filters and goes back to the first page
  const handleSearch = (newQuery: string) => {
    navigate({ q: newQuery, filters: [], page: 1 });
  };

  // A filter change goes back to the first page
  const handleFilterChange = (contentType: string, checked: boolean) => {
    const newFilters = checked
      ? [...selectedFilters, contentType]
      : selectedFilters.filter((filter) => filter !== contentType);
    navigate({ filters: newFilters, page: 1 });
  };

  const handleReset = () => {
    navigate({ q: null, filters: [], page: 1 });
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handlePageChange = (newPage: number) => {
    navigate({ page: newPage });
  };

  // <InstantSearch> renders nothing until its search instance starts, in an
  // effect after mount: until then keep the static hero, which the live one
  // replaces in the same update, so the page does not jump.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      {!mounted && <StaticHero props={props} query={query} />}
      <InstantSearch
        searchClient={searchClient}
        indexName={algoliaIndexName}
        initialUiState={{
          [algoliaIndexName as string]: {
            page: 0,
          },
        }}
      >
        <Configure hitsPerPage={1000} />
        <HeroLayout
          title={title}
          description={description}
          hideBreadcrumbs={hideBreadcrumbs}
        >
          <SearchInput
            suggestion={suggestion || ({} as SearchSuggestionRecord)}
            onSearch={handleSearch}
            urlQuery={query}
            onReset={handleReset}
          />
        </HeroLayout>
        <div className={resultsWrapperClassName}>
          <Filters
            selectedFilters={selectedFilters}
            onFilterChange={handleFilterChange}
          />
          <SearchResults
            selectedFilters={selectedFilters}
            currentPage={page}
            onPageChange={handlePageChange}
          />
        </div>
      </InstantSearch>
    </>
  );
}

const resultsWrapperClassName = cn("col-12 col-md-7 mx-auto my-5");

function HeroLayout({
  title,
  description,
  hideBreadcrumbs,
  children,
}: {
  title: HeroSearchRecord["title"];
  description: HeroSearchRecord["description"];
  hideBreadcrumbs: HeroSearchRecord["hideBreadcrumbs"];
  children: ReactNode;
}) {
  return (
    <HeroComponent className={cn("wrapper")}>
      <div className={"container-xxl px-md-4 position-relative"}>
        <div className={"row"}>
          {!hideBreadcrumbs && (
            <section className={cn("pt-2 col-12")}>
              <Breadcrumbs lightTheme />
            </section>
          )}
          <div className={"pb-4 col-12 text-center"}>
            {title && <HeroTitle className={cn("h1")}>{title}</HeroTitle>}
            {description && <p className={cn("lead h6")}>{description}</p>}
            <div className={cn("col-12 col-md-7 mx-auto my-5")}>{children}</div>
          </div>
        </div>
      </div>
    </HeroComponent>
  );
}

/**
 * The hero with an inert copy of the SearchInput markup on its first render,
 * shown (and server-rendered) until the live search box is available.
 */
function StaticHero({
  props,
  query = "",
}: {
  props: HeroSearchRecord;
  query?: string;
}) {
  const { title, description, hideBreadcrumbs = false } = props;
  return (
    <>
      <HeroLayout
        title={title}
        description={description}
        hideBreadcrumbs={hideBreadcrumbs}
      >
        <div className={cn("search-container")}>
          <Input
            buttonRight={
              <Button color="primary" disabled={!query || query.length < 3}>
                Cerca
              </Button>
            }
            hasButtonRight
            hasIconLeft
            iconLeft={
              <Icon aria-hidden color="primary" icon="it-search" size="sm" />
            }
            id="search"
            label="Scrivi almeno 3 caratteri per cercare"
            type="text"
            wrapperClassName={cn("mb-0")}
            value={query}
            onChange={() => {}}
          />
        </div>
      </HeroLayout>
      {/* Same (empty) wrapper as the results: its margins take space */}
      <div className={resultsWrapperClassName} />
    </>
  );
}
