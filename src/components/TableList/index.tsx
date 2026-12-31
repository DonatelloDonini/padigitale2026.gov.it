"use client";

import classNames from "classnames/bind";
import { Icon } from "design-react-kit";
import Link from "next/link";
import type { TableListRecord } from "@/graphql/generated";
import { linkTargetHintText } from "@/src/components/LinkTargetHint";
import styles from "./index.module.scss";
import { TableListItem } from "./TableListItem";
import { TableListLinkItem } from "./TableListLinkItem";

const cn = classNames.bind(styles);

export function TableList({
  props,
  noPadding = false,
}: {
  props: TableListRecord;
  noPadding?: boolean;
}) {
  const { title, showTableHead, alignment, items, button, id } = props;

  const getButtonHref = (button: TableListRecord["button"]) => {
    // href link > cms page
    if (button?.href) {
      return `${button.href}`;
    }
    if (button?.cmsPage?.slug) {
      return `/${button.cmsPage.slug}`;
    }
    return "";
  };

  const getButtonTitle = (button: TableListRecord["button"]) => {
    // href link > cms page
    if (button?.href) {
      return button.text || "";
    }
    if (button?.cmsPage?.title) {
      return `Vai alla pagina ${button.cmsPage.title}`;
    }
    return "";
  };

  return (
    <section className={cn("container-xxl px-md-4", { "my-5": !noPadding })}>
      <div className={cn("row py-4")}>
        {title && (
          <h2
            id={`${id}-title`}
            className={cn("col-12 h1 pb-4", {
              "text-center": alignment === "center",
            })}
          >
            {title}
          </h2>
        )}

        {showTableHead && items[0].__typename !== "TableListLinkItemRecord" && (
          <div className="row mx-0 d-none d-sm-flex" aria-hidden="true">
            <div className="col-12 col-sm-2 ps-0 border-bottom-sm border-2 py-4">
              <span className="h6 text-secondary">Data</span>
            </div>
            <div className="col-12 col-sm-10 ps-0 border-bottom-sm border-2 py-4">
              <span className="h6 text-secondary">Descrizione</span>
            </div>
          </div>
        )}

        <div className={cn("col-12", { "px-0": noPadding })}>
          <ul
            aria-label={title ? `Lista ${title}` : "Lista elementi"}
            className="list-unstyled list-inherit-type mb-0"
          >
            {items.map((item) => (
              <li
                // TableListLinkItemFragment intentionally omits `id`: querying it
                // pushes AllFaqs over DatoCMS's max query complexity (10M).
                // Use the nested LinkRecord id as the stable key instead.
                key={
                  item.__typename === "TableListItemRecord"
                    ? item.id
                    : item.link?.id
                }
              >
                {item.__typename === "TableListItemRecord" && (
                  <TableListItem props={item} />
                )}
                {item.__typename === "TableListLinkItemRecord" && (
                  <TableListLinkItem props={item} />
                )}
              </li>
            ))}
          </ul>
        </div>

        {button && (
          <div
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
              aria-label={`${getButtonTitle(button)}${linkTargetHintText(getButtonHref(button), button.target)}`}
            >
              {button.text}
              {button.icon && (
                <Icon
                  className="my-0"
                  color="primary"
                  icon={button.icon}
                  size="sm"
                  aria-hidden="true"
                  title=""
                  padding
                />
              )}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
