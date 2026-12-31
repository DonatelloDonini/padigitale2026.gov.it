"use client";

import classNames from "classnames/bind";
import { Col, Icon, Pager, Row } from "design-react-kit";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type ElementType,
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { PaginationItem, PaginationLink } from "reactstrap";
import type {
  CardAttachmentRecord,
  CardsGridAnnouncementRecord,
  CardsGridAttachmentRecord,
  CardsGridGenericRecord,
  CardsGridGuidelineRecord,
  CardsGridNewsRecord,
  CardsGridResourceRecord,
  CardsGridServiceRecord,
  GuidelineRecord,
  NewsRecord,
} from "@/graphql/generated";
import type { Avviso } from "@/lib/salesforce";
import {
  CardAnnouncement,
  CardAnnouncementLayout,
  type CardAnnouncementRecord,
  CardAnnouncementStatusType,
} from "@/src/components/CardAnnouncement";
import { CardAttachment } from "@/src/components/CardAttachment";
import {
  CardGeneric,
  genericCardLayoutEnum,
} from "@/src/components/CardGeneric";
import { CardNews, newsCardLayoutEnum } from "@/src/components/CardNews";
import { CardResource } from "@/src/components/CardResource";
import { CardService } from "@/src/components/CardService";
import { usePages } from "@/src/contexts/PagesContext";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

export function CardsGrid({
  props,
  hasSidebar = false,
}: {
  props:
    | CardsGridGenericRecord
    | CardsGridAttachmentRecord
    | CardsGridServiceRecord
    | CardsGridResourceRecord
    | CardsGridNewsRecord
    | CardsGridAnnouncementRecord
    | CardsGridGuidelineRecord;
  hasSidebar?: boolean;
}) {
  const allDatoObjects = usePages();
  const { __typename, id, sectionFields } = props;
  let title = null;
  if (
    typeof sectionFields !== "undefined" &&
    sectionFields &&
    typeof sectionFields.title !== "undefined"
  ) {
    title = sectionFields.title;
  }

  let singleCardsTitleTag = null;
  if (
    typeof sectionFields !== "undefined" &&
    sectionFields &&
    typeof sectionFields.singleCardsTitleTag !== "undefined"
  ) {
    singleCardsTitleTag = sectionFields.singleCardsTitleTag;
  }

  let description = null;
  if (
    typeof sectionFields !== "undefined" &&
    sectionFields &&
    typeof sectionFields.description !== "undefined"
  ) {
    description = sectionFields.description;
  }

  let button = null;
  if (
    typeof sectionFields !== "undefined" &&
    sectionFields &&
    typeof sectionFields.button !== "undefined"
  ) {
    button = sectionFields.button;
  }

  let alignment = null;
  if (
    typeof sectionFields !== "undefined" &&
    sectionFields &&
    typeof sectionFields.alignment !== "undefined"
  ) {
    alignment = sectionFields.alignment;
  }

  let columns = 1;
  if (
    typeof sectionFields !== "undefined" &&
    sectionFields &&
    typeof sectionFields.columns !== "undefined"
  ) {
    columns = parseInt(sectionFields.columns as string, 10);
  }

  let backgroundColor = null;
  if (
    typeof sectionFields !== "undefined" &&
    sectionFields &&
    typeof sectionFields.backgroundColor !== "undefined"
  ) {
    backgroundColor = sectionFields.backgroundColor;
  }

  // let titleHtmlTag = null;
  // if (typeof sectionFields !== 'undefined' && sectionFields && typeof sectionFields.titleHtmlTag !== 'undefined') {
  //   titleHtmlTag = sectionFields.titleHtmlTag;
  // }

  let cardLayout = null;
  let cards = null;

  let news: NewsRecord[] = [];
  let newsSelection: string | null = null;

  let guidelines: GuidelineRecord[] = [];

  const pathname = usePathname();

  const [currentPage, setCurrentPage] = useState<number>(1);

  const getPageFromHash = useCallback(() => {
    const hash = window?.location.hash?.substring(1);
    const params = new URLSearchParams(hash);

    if (params.get(`${id}-page`) === null) {
      return null;
    }

    const page = parseInt(params.get(`${id}-page`) || "1", 10);
    return Number.isNaN(page) ? 1 : page;
  }, [id]);

  // Effect: Update current page from hash after mount
  useEffect(() => {
    const handleHashChange = () => {
      const pageFromHash = getPageFromHash();
      if (pageFromHash) {
        setCurrentPage(pageFromHash);
        const hash = window?.location.hash?.substring(1);
        if (hash.includes(id)) {
          const element = document.getElementById(id);
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }
      }
    };

    handleHashChange(); // Run on first mount
    window.addEventListener("hashchange", handleHashChange);

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [getPageFromHash, id]);

  const createPageURL = (
    pageNumber: number,
    listItems: NewsRecord[],
    limit: number,
  ) => {
    if (pageNumber <= 1) {
      pageNumber = 1;
    }
    const maxPages = Math.ceil(listItems.length / limit);
    if (pageNumber > maxPages) {
      pageNumber = maxPages;
    }
    return `${pathname}#${id}-page=${pageNumber}`;
  };

  let resources = null;
  let borderOnTop = false;
  let announcements: CardAnnouncementRecord[] | null = null;
  const [fetchedAnnouncements, setFetchedAnnouncements] = useState<
    Avviso[] | null
  >(null);

  // Variabile per verificare se tutti gli avvisi sono chiusi
  const allAnnouncementsClosed = useMemo(() => {
    if (!fetchedAnnouncements || fetchedAnnouncements.length === 0) {
      return false;
    }
    return fetchedAnnouncements.every(
      (announcement) => announcement.status !== "PUBBLICATO",
    );
  }, [fetchedAnnouncements]);

  // Query string for /api/avvisi; null when this grid does not show avvisi.
  const announcementsQuery = useMemo(() => {
    if (props.__typename !== "CardsGridAnnouncementRecord") {
      return null;
    }
    const params = new URLSearchParams();
    const limit = props.sectionFields?.number;
    if (limit !== null && limit !== undefined) {
      params.set("limit", String(limit));
    }
    for (const beneficiario of props.beneficiari ?? []) {
      if (beneficiario.label) {
        params.append("beneficiario", beneficiario.label);
      }
    }
    return params.toString();
  }, [props]);

  useEffect(() => {
    if (announcementsQuery === null) {
      return;
    }
    const controller = new AbortController();
    fetch(`/api/avvisi?${announcementsQuery}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Unexpected status ${response.status}`);
        }
        return response.json() as Promise<Avviso[]>;
      })
      .then(setFetchedAnnouncements)
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        console.error("Error fetching announcements:", error);
        setFetchedAnnouncements([]);
      });
    return () => controller.abort();
  }, [announcementsQuery]);

  if (__typename === "CardsGridAnnouncementRecord") {
    borderOnTop =
      typeof props.borderOnTop !== "undefined" ? props.borderOnTop : false;

    if (fetchedAnnouncements) {
      const today = new Date();
      const dateOptions: Intl.DateTimeFormatOptions = {
        day: "numeric",
        month: "long",
        year: "numeric",
      };
      announcements = fetchedAnnouncements.map((announcement) => {
        // Parse start and end dates from the announcement
        const startDate = new Date(announcement.startDate ?? "");
        const endDate = new Date(announcement.endDate ?? "");

        // Calculate days difference between today and start date
        const diffTime = Math.abs(today.getTime() - startDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        // Show "Nuovo" badge if announcement was published within last 15 days
        const isNew = diffDays <= 15;

        // Calculate days difference between today and end date
        const diffTimeEnd = Math.abs(endDate.getTime() - today.getTime());
        const diffDaysEnd = Math.ceil(diffTimeEnd / (1000 * 60 * 60 * 24));
        // Show "In scadenza" badge if end date is in the future and within 15 days
        const isEnding = endDate >= today && diffDaysEnd <= 15;

        // Determine badge text with priority: "Nuovo" takes precedence over "In scadenza"
        let badgeText: string | undefined;
        if (isNew) {
          badgeText = "Nuovo";
        } else if (isEnding) {
          badgeText = "In scadenza";
        }

        return {
          __typename: "CardAnnouncementRecord",
          id: announcement.id ?? announcement.name ?? "",
          badge: badgeText,
          istituto: announcement.entePromotore ?? undefined,
          beneficiari:
            announcement.beneficiari?.filter(Boolean).join(", ") || "",
          stato:
            announcement.status === "PUBBLICATO"
              ? CardAnnouncementStatusType.Aperto
              : CardAnnouncementStatusType.Chiuso,
          titolo: announcement.name ?? undefined,
          dataDiPubblicazione: announcement.startDate
            ? startDate.toLocaleDateString("it-IT", dateOptions)
            : undefined,
          dataDiScadenza: announcement.endDate
            ? endDate.toLocaleDateString("it-IT", dateOptions)
            : undefined,
          href: `${announcement.url}`,
          target: "_blank",
        } satisfies CardAnnouncementRecord;
      });
    }
  }

  if (__typename === "CardsGridGenericRecord") {
    cardLayout =
      typeof props.cardLayout !== "undefined" ? props.cardLayout : null;
    cards = typeof props.cards !== "undefined" ? props.cards : null;
  }

  if (
    __typename === "CardsGridAttachmentRecord" ||
    __typename === "CardsGridServiceRecord"
  ) {
    cards = typeof props.cards !== "undefined" ? props.cards : null;
  }

  if (__typename === "CardsGridResourceRecord") {
    resources = typeof props.resources !== "undefined" ? props.resources : null;
  }

  if (__typename === "CardsGridNewsRecord") {
    if (props.news?.length) {
      news = props.news as NewsRecord[];
    }

    cardLayout =
      typeof props.cardLayout !== "undefined"
        ? props.cardLayout
        : newsCardLayoutEnum.clean;

    newsSelection =
      typeof props.newsSelection !== "undefined" ? props.newsSelection : null;

    if (!news.length) {
      if (allDatoObjects.news?.allNews) {
        news = allDatoObjects.news.allNews as unknown as NewsRecord[];
        if (newsSelection === "latest_3") {
          news = news.slice(0, 3);
        } else if (newsSelection === "latest_6") {
          news = news.slice(0, 6);
        }
      }
    }
  }

  if (__typename === "CardsGridGuidelineRecord") {
    if (props.guidelines?.length) {
      guidelines = props.guidelines as GuidelineRecord[];
    }

    if (!guidelines.length) {
      if (allDatoObjects.guidelines?.allGuidelines) {
        guidelines = allDatoObjects.guidelines
          .allGuidelines as GuidelineRecord[];
      }
    }
  }

  // Card titles must not skip heading levels: h3 below the section h2,
  // h2 when the grid has no title. A non-heading tag set in the CMS is kept.
  const cardTitleTag: ElementType = (
    singleCardsTitleTag && !/^h[1-6]$/.test(singleCardsTitleTag)
      ? singleCardsTitleTag
      : title
        ? "h3"
        : "h2"
  ) as ElementType;
  // const SectionTitleTag:ElementType = (titleHtmlTag || "h2") as ElementType;

  let colClasses = "";

  return (
    <div
      key={id}
      id={id}
      // aria-labelledby={`section${id}`}
      className={cn(`${backgroundColor}`, {
        "wrapper py-5": !hasSidebar,
        "row pt-3": hasSidebar,
      })}
    >
      <div
        className={cn({
          "section-content": !hasSidebar,
          "col-12": hasSidebar,
        })}
      >
        <div
          className={cn({
            "container-xxl px-md-4": !hasSidebar,
          })}
        >
          <div className={"row"}>
            <div className="col-12 pb-3">
              {title && (
                <h2
                  id={`section${id}`}
                  className={cn(
                    "mb-0 lh-sm",
                    alignment === "center" ? "text-center" : "text-start",
                  )}
                >
                  {title}
                </h2>
              )}
              {description && (
                <p
                  className={cn(
                    "font-sans-serif mt-3 mb-0",
                    alignment === "center" ? "text-center" : "text-start",
                  )}
                >
                  {description}
                </p>
              )}
            </div>
          </div>

          {(announcements &&
            announcements.length > 0 &&
            !allAnnouncementsClosed &&
            (() => {
              if (columns === 1) {
                colClasses = "col-12";
              } else if (columns === 2) {
                colClasses = "col-12 col-md-6";
              } else if (columns === 3) {
                colClasses = "col-12 col-lg-4";
              } else if (columns === 4) {
                colClasses = "col-12 col-lg-3";
              }
              return (
                <ul className={"row list-unstyled list-inherit-type mb-0"}>
                  {announcements.map((announcement) => {
                    return (
                      <li
                        key={announcement.id}
                        className={cn(
                          `${colClasses} d-flex flex-column justify-content-stretch`,
                          {
                            "pt-5": columns && columns === 1,
                            "pt-4": (columns && columns >= 2) || !columns,
                          },
                        )}
                      >
                        <CardAnnouncement
                          layout={
                            columns === 1
                              ? borderOnTop
                                ? CardAnnouncementLayout.large_with_border_top
                                : CardAnnouncementLayout.large
                              : borderOnTop
                                ? CardAnnouncementLayout.small_with_border_top
                                : CardAnnouncementLayout.small
                          }
                          TitleTag={cardTitleTag}
                          props={announcement}
                        />
                      </li>
                    );
                  })}
                </ul>
              );
            })()) ||
            (__typename === "CardsGridAnnouncementRecord" &&
              fetchedAnnouncements !== null &&
              announcements &&
              announcements.length === 0 && (
                <Row>
                  <Col
                    className={cn({ "text-center": alignment === "center" })}
                  >
                    <p>
                      <strong>Non ci sono avvisi aperti al momento.</strong>{" "}
                      <br />
                      <Link prefetch={false} href={"/novita/newsletter"}>
                        Iscriviti alla newsletter
                      </Link>{" "}
                      per ricevere aggiornamenti sulle opportunità in arrivo o{" "}
                      <Link href="https://areariservata.padigitale2026.gov.it/Pa_digitale2026_avvisi">
                        vai a tutti gli avvisi
                      </Link>{" "}
                      per consultare quelli già chiusi.
                    </p>
                  </Col>
                </Row>
              )) ||
            (__typename === "CardsGridAnnouncementRecord" &&
              fetchedAnnouncements === null && (
                <div className="col-12 text-center my-5" role="status">
                  <span>Caricamento...</span>
                </div>
              )) ||
            (__typename === "CardsGridAnnouncementRecord" &&
              fetchedAnnouncements !== null &&
              allAnnouncementsClosed && (
                <Row>
                  <Col
                    className={cn({ "text-center": alignment === "center" })}
                  >
                    <p>
                      <strong>Non ci sono avvisi aperti al momento.</strong>{" "}
                      <br />
                      <Link prefetch={false} href={"/novita/newsletter"}>
                        Iscriviti alla newsletter
                      </Link>{" "}
                      per ricevere aggiornamenti sulle opportunità in arrivo o{" "}
                      <Link href="https://areariservata.padigitale2026.gov.it/Pa_digitale2026_avvisi">
                        vai a tutti gli avvisi
                      </Link>{" "}
                      per consultare quelli già chiusi.
                    </p>
                  </Col>
                </Row>
              ))}

          {(resources &&
            (() => {
              if (columns === 1) {
                colClasses = "col-12";
              } else if (columns === 2) {
                colClasses = "col-12 col-md-6";
              } else if (columns === 3) {
                colClasses = "col-12 col-lg-4";
              } else if (columns === 4) {
                colClasses = "col-12 col-lg-3";
              }
              return (
                <ul className={"row list-unstyled list-inherit-type mb-0"}>
                  {resources.map((resource) => {
                    return (
                      <li
                        key={resource.id}
                        className={`${colClasses} pt-4 d-flex flex-column justify-content-stretch`}
                      >
                        <CardResource
                          TitleTag={cardTitleTag}
                          props={resource}
                        />
                      </li>
                    );
                  })}
                </ul>
              );
            })()) ||
            ""}

          {(news?.length &&
            (!newsSelection || newsSelection !== "paginated") &&
            (() => {
              if (columns === 1) {
                colClasses = "col-12";
              } else if (columns === 2) {
                colClasses = "col-12 col-md-6";
              } else if (columns === 3) {
                colClasses = "col-12 col-lg-4";
              } else if (columns === 4) {
                colClasses = "col-12 col-lg-3";
              }

              return (
                <ul
                  className={"row h-100 list-unstyled list-inherit-type mb-0"}
                  aria-label="Lista notizie"
                >
                  {news.map((record) => {
                    return (
                      <li
                        key={record.id}
                        className={`${colClasses} pt-4 d-flex flex-column justify-content-stretch`}
                      >
                        <CardNews
                          TitleTag={cardTitleTag}
                          cardLayout={
                            newsCardLayoutEnum[
                              (cardLayout ??
                                "bordered") as keyof typeof newsCardLayoutEnum
                            ]
                          }
                          props={record}
                          parentId={id}
                        />
                      </li>
                    );
                  })}
                </ul>
              );
            })()) ||
            ""}

          {(news?.length &&
            newsSelection &&
            newsSelection === "paginated" &&
            (() => {
              if (columns === 1) {
                colClasses = "col-12";
              } else if (columns === 2) {
                colClasses = "col-12 col-md-6";
              } else if (columns === 3) {
                colClasses = "col-12 col-lg-4";
              } else if (columns === 4) {
                colClasses = "col-12 col-lg-3";
              }

              const itemsPerPage = columns !== 3 ? 14 : 12;

              return (
                <>
                  <div aria-live="polite">
                    <ul
                      className={
                        "row h-100 list-unstyled list-inherit-type mb-0"
                      }
                    >
                      {news.map((newsRecord: NewsRecord, idx) => {
                        const startIndex = (currentPage - 1) * itemsPerPage;
                        const endIndex = currentPage * itemsPerPage;
                        const shouldHide = idx < startIndex || idx >= endIndex;

                        if (shouldHide && news.length >= itemsPerPage)
                          return null;

                        return (
                          <li
                            key={newsRecord.id}
                            className={`${colClasses} pt-4 d-flex flex-column justify-content-stretch`}
                          >
                            <CardNews
                              TitleTag={cardTitleTag}
                              cardLayout={
                                newsCardLayoutEnum[
                                  (cardLayout ??
                                    "bordered") as keyof typeof newsCardLayoutEnum
                                ]
                              }
                              props={newsRecord}
                              parentId={id}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {news.length > itemsPerPage && (
                    <Col
                      className={cn("col-12 pt-5", {
                        "d-flex justify-content-center": alignment === "center",
                      })}
                    >
                      <Pager
                        aria-label="Naviga tra le pagine di questa lista di notizie"
                        role="navigation"
                      >
                        <PaginationItem disabled={currentPage <= 1}>
                          <PaginationLink
                            // onClick={(e) => {
                            //   e.preventDefault();
                            //   const newPage = currentPage - 1;
                            //   const url = createPageURL(newPage, news, itemsPerPage);
                            //   window.history.replaceState(null, "", url);
                            //   setCurrentPage(newPage);
                            // }}
                            href={createPageURL(
                              currentPage - 1,
                              news,
                              itemsPerPage,
                            )}
                          >
                            <span className="visually-hidden">
                              Pagina precedente
                            </span>
                            <Icon aria-hidden icon="it-chevron-left" />
                          </PaginationLink>
                        </PaginationItem>
                        {Array.from(
                          { length: Math.ceil(news.length / itemsPerPage) },
                          (_, i) => i + 1,
                        ).map((page) => (
                          <PaginationItem key={page}>
                            <PaginationLink
                              aria-current={
                                currentPage === page ? "page" : undefined
                              }
                              aria-label={`Vai alla pagina ${page} di questa lista di notizie`}
                              // onClick={(e) => {
                              //   e.preventDefault();
                              //   const newPage = page;
                              //   const url = createPageURL(newPage, news, itemsPerPage);
                              //   window.history.replaceState(null, "", url);
                              //   setCurrentPage(newPage);
                              // }}
                              href={createPageURL(page, news, itemsPerPage)}
                            >
                              {page}
                            </PaginationLink>
                          </PaginationItem>
                        ))}
                        <PaginationItem
                          disabled={
                            currentPage >= Math.ceil(news.length / itemsPerPage)
                          }
                        >
                          <PaginationLink
                            // onClick={(e) => {
                            //   e.preventDefault();
                            //   const newPage = currentPage + 1;
                            //   const url = createPageURL(newPage, news, itemsPerPage);
                            //   window.history.replaceState(null, "", url);
                            //   setCurrentPage(newPage);
                            // }}
                            href={createPageURL(
                              currentPage + 1,
                              news,
                              itemsPerPage,
                            )}
                          >
                            <span className="visually-hidden">
                              Pagina successiva
                            </span>
                            <Icon aria-hidden icon="it-chevron-right" />
                          </PaginationLink>
                        </PaginationItem>
                      </Pager>
                    </Col>
                  )}
                </>
              );
            })()) ||
            ""}

          {(cards !== null &&
            (() => {
              if (columns === 1) {
                colClasses = "col-12";
              } else if (columns === 2) {
                colClasses = "col-12 col-md-6";
              } else if (columns === 3) {
                colClasses = "col-12 col-lg-4";
              } else if (columns === 4) {
                colClasses = "col-12 col-lg-3";
              }

              return (
                <ul
                  className={"row h-100 list-unstyled list-inherit-type mb-0"}
                >
                  {cards.map((card, idx) => {
                    if (card.__typename === "CardGenericRecord") {
                      return (
                        <li
                          key={card.id}
                          className={`${colClasses} pt-4 d-flex flex-column justify-content-stretch`}
                        >
                          <CardGeneric
                            TitleTag={cardTitleTag}
                            cardLayout={
                              genericCardLayoutEnum[
                                (cardLayout ??
                                  "bordered") as keyof typeof genericCardLayoutEnum
                              ]
                            }
                            props={card}
                          />
                        </li>
                      );
                    } else if (card.__typename === "CardAttachmentRecord") {
                      return (
                        <li
                          key={card.id}
                          className={`${colClasses} pt-4 d-flex flex-column justify-content-stretch`}
                        >
                          <CardAttachment
                            TitleTag={cardTitleTag}
                            props={card}
                          />
                        </li>
                      );
                    } else if (card.__typename === "CardServiceRecord") {
                      // The row separators are decorative list items: hide
                      // them so screen readers count only the cards.
                      return (
                        <Fragment key={card.id}>
                          {(idx === 0 || idx % 3 === 0) && (
                            <li className={"col-12"} aria-hidden="true">
                              <div className={"w-100 border-top-lg"}></div>{" "}
                            </li>
                          )}
                          <li
                            className={cn(
                              "col-12 col-lg-4 d-flex flex-column pt-3 justify-content-stretch border-neutral-1-bg-a3",
                              {
                                "border-end-lg": (idx + 1) % 3 !== 0,
                              },
                            )}
                          >
                            <CardService
                              customClass={"border-bottom border-bottom-lg-0"}
                              TitleTag={cardTitleTag}
                              props={card}
                            />
                          </li>
                          {cards.length === idx + 1 && (
                            <li className={"col-12"} aria-hidden="true">
                              <div className={"w-100 border-top-lg"}></div>{" "}
                            </li>
                          )}
                        </Fragment>
                      );
                    }
                    return null;
                  })}
                </ul>
              );
            })()) ||
            ""}

          {(guidelines !== null &&
            (() => {
              if (columns === 1) {
                colClasses = "col-12";
              } else if (columns === 2) {
                colClasses = "col-12 col-md-6";
              } else if (columns === 3) {
                colClasses = "col-12 col-lg-4";
              } else if (columns === 4) {
                colClasses = "col-12 col-lg-3";
              }

              return (
                <ul
                  className={"row h-100 list-unstyled list-inherit-type mb-0"}
                >
                  {guidelines.map((card) => {
                    const props = {
                      __typename: "CardAttachmentRecord" as const,
                      id: card.id,
                      title: card.title,
                      description: card.descrizione,
                      label: `${card.allegato?.format}${
                        card.allegato?.size
                          ? `, ${(card.allegato.size / 1048576).toFixed(2)} MB`
                          : ""
                      }`,
                      date: card.customUpdateDate,
                      // As the uploaded file, so that the card can announce
                      // its format and size.
                      cmsAsset: card.allegato,
                    } as CardAttachmentRecord;

                    return (
                      <li
                        key={card.id}
                        className={`${colClasses} pt-4 d-flex flex-column justify-content-stretch`}
                      >
                        <CardAttachment TitleTag={cardTitleTag} props={props} />
                      </li>
                    );
                  })}
                </ul>
              );
            })()) ||
            ""}

          {button && (
            <div className={"row h-100"}>
              <div
                className={cn(
                  "col-12 pt-5",
                  alignment === "center" ? "text-center" : "text-start",
                )}
              >
                <Link
                  prefetch={false}
                  href={button.href || `/${button.cmsPage?.slug || ""}`}
                  className={"btn btn-outline-primary"}
                >
                  <span>{button.text}</span>
                  {button.icon && (
                    <Icon
                      className="my-0"
                      color="primary"
                      icon={button.icon}
                      size="sm"
                      title=""
                      padding
                    />
                  )}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
