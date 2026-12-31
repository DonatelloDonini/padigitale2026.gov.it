"use client";

import classNames from "classnames/bind";
import { Col, Icon, Pager, Row } from "design-react-kit";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PaginationItem, PaginationLink } from "reactstrap";
import type {
  ButtonRecord,
  TableListUpdateRecord,
  UpdateRecord,
} from "@/graphql/generated";
import { LinkTargetHint } from "@/src/components/LinkTargetHint";
import { usePages } from "@/src/contexts/PagesContext";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

export function TableListUpdates({
  props,
  hasSidebar = false,
}: {
  props: TableListUpdateRecord;
  hasSidebar?: boolean;
}) {
  const { alignment, button, filterByInstitute, id, showLastItems, title } =
    props;

  const itemsPerPage = 12;
  const pathname = usePathname();
  const [currentPage, setCurrentPage] = useState<number>(1);

  let updates: UpdateRecord[] = [];

  const getPageFromHash = useCallback(() => {
    const hash = window?.location.hash?.substring(1);
    const params = new URLSearchParams(hash);
    const page = parseInt(params.get(`${id}-page`) || "1", 10);
    return Number.isNaN(page) ? 1 : page;
  }, [id]);

  // Effect: Update current page from hash after mount
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPage(getPageFromHash());
    };

    handleHashChange(); // Run on first mount
    window.addEventListener("hashchange", handleHashChange);

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [getPageFromHash]);

  const createPageURL = (pageNumber: number) => {
    if (pageNumber <= 1) {
      pageNumber = 1;
    }
    const maxPages = Math.ceil(updates.length / itemsPerPage);
    if (pageNumber > maxPages) {
      pageNumber = maxPages;
    }
    return `${pathname}#${id}-page=${pageNumber}`;
  };

  const allDatoObjects = usePages();
  if (allDatoObjects.updates?.allUpdates) {
    //uncomment before commit
    updates = allDatoObjects.updates.allUpdates as UpdateRecord[];
    // Just for testing purposes
    // if (allDatoObjects.updates.allUpdates.length <= 69) {
    //   const elem = allDatoObjects.updates.allUpdates[0];
    //   for (let i = 0; i <= 69; i++) {
    //     const elemCopy = {...elem};
    //     elemCopy.id = elemCopy.id + (showLastItems ? 'a' : 'b') + i;
    //     elemCopy.title = elemCopy.title + " " + i;
    //     updates.push(elemCopy);
    //   }
    // }
    // remove before commit
  }

  const filtersIds: string[] = filterByInstitute?.length
    ? filterByInstitute.map((i) => i.id)
    : [];
  if (filtersIds.length) {
    updates = updates.filter((update) => {
      let found = false;
      if (update.beneficiari?.length) {
        update.beneficiari.forEach((b) => {
          if (filtersIds.includes(b.id)) {
            found = true;
          }
        });
      }
      return found;
    });
  }

  if (showLastItems) {
    if (updates.length > 6) {
      updates = updates.slice(0, 6);
    }
  }

  const getButtonHref = (button: ButtonRecord) => {
    if (button?.href) return `${button.href}`;
    if (button?.cmsPage?.slug) return `/${button.cmsPage.slug}`;
    return "";
  };

  const getButtonTitle = (button: ButtonRecord) => {
    if (button?.href) return button.text || "";
    if (button?.cmsPage?.title)
      return `Vai alla pagina ${button.cmsPage.title}`;
    return "";
  };

  return (
    <section
      id={id}
      className={cn("pb-5", {
        "container-xxl px-md-4 container-fluid": !hasSidebar,
      })}
      aria-labelledby={`${id}-title`}
    >
      <Row className="pt-4">
        <Col>
          <h2
            id={`${id}-title`}
            className={cn("col-12 h1 pb-4", {
              "text-center": alignment === "center",
              "visually-hidden": !title || title.length === 0,
            })}
          >
            {title && title.length > 0 ? title : "Ultimi aggiornamenti"}
          </h2>
        </Col>
      </Row>
      {updates.length > 0 && (
        <>
          <div className={cn("tableList")} aria-live="polite">
            <table
              className={cn("tableListInner", "w-100")}
              aria-labelledby={`${id}-title`}
            >
              <thead>
                <tr>
                  {/* The h6 style sits on an inner span, as in the grid
                      the table replaced: on the cell itself Firefox lays
                      out the row 1px shorter. */}
                  <th
                    scope="col"
                    className="col-3 col-md-2 py-4 fw-normal border-bottom border-2"
                  >
                    <span className="h6 text-secondary">Data</span>
                  </th>
                  <th
                    scope="col"
                    className="py-4 fw-normal border-bottom border-2"
                  >
                    <span className="h6 text-secondary">Descrizione</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {(updates as UpdateRecord[]).map(
                  (update: UpdateRecord, itemIndex) => {
                    const {
                      cta,
                      customUpdateDate,
                      id: updateId,
                      title: itemTitle,
                    } = update;
                    let shouldHide =
                      !showLastItems &&
                      (itemIndex < (currentPage - 1) * itemsPerPage ||
                        itemIndex >= currentPage * itemsPerPage);

                    if (showLastItems) {
                      shouldHide = false;
                    }

                    if (shouldHide) return null;

                    return (
                      <tr key={updateId}>
                        <td className="py-3 align-top border-bottom">
                          {customUpdateDate && (
                            <time dateTime={customUpdateDate}>
                              {new Intl.DateTimeFormat("it-IT", {
                                timeZone: "Europe/Rome",
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                              }).format(Date.parse(customUpdateDate))}
                            </time>
                          )}
                        </td>
                        <td className="py-3 align-top border-bottom">
                          <div className="d-flex justify-content-between align-items-center">
                            <span className="me-3">{itemTitle}</span>
                            {(() => {
                              const buttonHref = getButtonHref(
                                cta as ButtonRecord,
                              );

                              return buttonHref.length > 0 ? (
                                <Link
                                  prefetch={false}
                                  className="fw-semibold text-nowrap position-relative"
                                  href={buttonHref}
                                  target={"_self"}
                                >
                                  <span className="small">{cta?.text}</span>
                                  {/* The CTA texts repeat across updates
                                      ("Vai alla notizia"): name each link
                                      after its update. The link is
                                      position-relative so that this
                                      absolute span stays inside the
                                      horizontally scrolling table instead
                                      of widening the page. */}
                                  {itemTitle && (
                                    <span className="visually-hidden">
                                      {` — ${itemTitle}`}
                                    </span>
                                  )}
                                  {cta?.icon && (
                                    <Icon
                                      className="my-0"
                                      color="primary"
                                      icon={cta.icon}
                                      size="sm"
                                      aria-hidden
                                      padding
                                    />
                                  )}
                                </Link>
                              ) : null;
                            })()}
                          </div>
                        </td>
                      </tr>
                    );
                  },
                )}
              </tbody>
            </table>
          </div>
          {!showLastItems && updates?.length > itemsPerPage && (
            <Row>
              <Col
                className={cn("col-12 pt-5", {
                  "d-flex justify-content-center": alignment === "center",
                })}
              >
                <Pager aria-label="Naviga tra le pagine della lista aggiornamenti">
                  <PaginationItem disabled={currentPage <= 1}>
                    <PaginationLink href={createPageURL(currentPage - 1)}>
                      <span className="visually-hidden">Pagina precedente</span>
                      <Icon aria-hidden icon="it-chevron-left" />
                    </PaginationLink>
                  </PaginationItem>
                  {Array.from(
                    { length: Math.ceil(updates.length / itemsPerPage) },
                    (_, i) => i + 1,
                  ).map((page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        aria-current={currentPage === page ? "page" : undefined}
                        aria-label={`Vai alla pagina ${page}`}
                        href={createPageURL(page)}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem
                    disabled={
                      currentPage >= Math.ceil(updates.length / itemsPerPage)
                    }
                  >
                    <PaginationLink href={createPageURL(currentPage + 1)}>
                      <span className="visually-hidden">Pagina successiva</span>
                      <Icon aria-hidden icon="it-chevron-right" />
                    </PaginationLink>
                  </PaginationItem>
                </Pager>
              </Col>
            </Row>
          )}
        </>
      )}

      {(!updates || updates?.length <= 0) && (
        <Row role="region" aria-label="Nessun aggiornamento disponibile">
          <Col className={cn({ "text-center": alignment === "center" })}>
            <p>
              <strong>Non ci sono aggiornamenti al momento.</strong> <br />
              <Link prefetch={false} href={"/novita/newsletter"}>
                Iscriviti alla newsletter
              </Link>{" "}
              per ricevere aggiornamenti sulle opportunità in arrivo.
            </p>
          </Col>
        </Row>
      )}

      {button && updates && updates.length > 0 && (
        <Row>
          <Col
            className={cn("col-12 pt-5", {
              "text-center": alignment === "center",
            })}
          >
            <Link
              prefetch={false}
              className="btn btn-sm btn-outline-primary"
              href={getButtonHref(button)}
              target={button.target || "_self"}
              title={getButtonTitle(button)}
            >
              {button.text}
              {button.icon && (
                <Icon
                  className="my-0"
                  color="primary"
                  icon={button.icon}
                  size="sm"
                  aria-hidden="true"
                  padding
                />
              )}
              <LinkTargetHint
                href={getButtonHref(button)}
                target={button.target || "_self"}
              />
            </Link>
          </Col>
        </Row>
      )}
    </section>
  );
}
