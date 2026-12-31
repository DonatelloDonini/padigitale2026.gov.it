import classNames from "classnames/bind";
import { Badge, Icon } from "design-react-kit";
import Link from "next/link";
import type { HTMLAttributeAnchorTarget } from "react";
import type { TableListLinkItemRecord } from "@/graphql/generated";
import styles from "@/src/components/CardBadge/index.module.scss";
import { LinkTargetHint } from "@/src/components/LinkTargetHint";

const cn = classNames.bind(styles);

export function TableListLinkItem({
  props,
}: {
  props: TableListLinkItemRecord;
}) {
  const { link, category } = props;

  const getHref = (link: TableListLinkItemRecord["link"]) => {
    // href link > cms page
    if (link?.href) {
      return `${link.href}`;
    }
    if (link?.cmsPage?.slug) {
      return `/${link.cmsPage.slug}`;
    }
    return "";
  };

  const getTitle = (link: TableListLinkItemRecord["link"]) => {
    // href link > cms page
    if (link?.href) {
      return link.text || "";
    }
    if (link?.cmsPage?.title) {
      return `Vai alla pagina ${link.cmsPage.title}`;
    }
    return "";
  };

  const getBadge = (item: TableListLinkItemRecord["link"]) => {
    if (!item?.cmsPage?._createdAt && !item?.cmsPage?._updatedAt) {
      return null;
    }

    const now = new Date();
    const createdDate = item.cmsPage._createdAt
      ? new Date(item.cmsPage._createdAt)
      : null;
    const updatedDate = item.cmsPage._updatedAt
      ? new Date(item.cmsPage._updatedAt)
      : null;

    // Badge "Nuovo" wins over "Aggiornato" (if both are true)

    // if createdDate is < of 60 days return "Nuovo"
    if (
      createdDate &&
      createdDate > new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000)
    ) {
      return "Nuovo";
    }

    // if updatedDate is < of 60 days return "Aggiornato"
    if (
      updatedDate &&
      updatedDate > new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000)
    ) {
      return "Aggiornato";
    }

    return null;
  };

  return (
    <div className="row border-bottom m-0 p-0 py-3 w-100">
      <div className="col ps-0">
        {/* When the text is enlarged, the badge and the arrow move below the
            title instead of widening the page (WCAG 1.4.4, 1.4.12). The
            title's zero flex basis makes the row wrap only when even its
            longest word does not fit; otherwise it fills the row as before. */}
        <Link
          prefetch={false}
          className="d-flex flex-wrap justify-content-between align-items-center text-decoration-none"
          href={getHref(link)}
          title={getTitle(link)}
          target={link?.target as HTMLAttributeAnchorTarget}
        >
          <div className="me-4 flex-grow-1" style={{ flexBasis: 0 }}>
            <h3
              className="fw-semibold text-decoration-underline mb-1"
              style={{ fontSize: "1.125rem", lineHeight: "1.556" }}
            >
              {link?.text}
            </h3>

            {category && (
              <div className="text-secondary text-decoration-none text-uppercase fw-semibold lh-base">
                <span className="visually-hidden">Categoria: </span>
                {category.label}
              </div>
            )}
          </div>
          <div className="d-flex align-items-center">
            {(() => {
              const badge = getBadge(link);
              return (
                badge && (
                  <Badge
                    className={cn("me-2", {
                      "lightgrey-bg-a3 text-primary": badge === "Nuovo",
                      "neutral-1-bg-a2 text-dark": badge === "Aggiornato",
                    })}
                    aria-label={`Contenuto ${badge.toLowerCase()}`}
                  >
                    {badge}
                  </Badge>
                )
              );
            })()}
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
          <LinkTargetHint href={getHref(link)} target={link?.target} />
        </Link>
      </div>
    </div>
  );
}
