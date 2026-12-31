import { Icon } from "design-react-kit";
import Link from "next/link";
import type { TableListItemRecord } from "@/graphql/generated";

export function TableListItem({ props }: { props: TableListItemRecord }) {
  const { date, title, link } = props;

  const getHref = (link: TableListItemRecord["link"]) => {
    // href link > cms page
    if (link?.href) {
      return `${link.href}`;
    }
    if (link?.cmsPage?.slug) {
      return `/${link.cmsPage.slug}`;
    }
    return "";
  };

  const getTitle = (link: TableListItemRecord["link"]) => {
    // href link > cms page
    if (link?.href) {
      return link.text || "";
    }
    if (link?.cmsPage?.title) {
      return `Vai alla pagina ${link.cmsPage.title}`;
    }
    return "";
  };

  return (
    <div className="row border-bottom m-0 p-0 py-3 w-100">
      {date && (
        <div className="col-12 col-sm-2 ps-0">
          <span className="visually-hidden">Data: </span>
          <time dateTime={date}>
            {new Intl.DateTimeFormat("it-IT", {
              timeZone: "Europe/Rome",
              day: "2-digit",
              month: "long",
              year: "numeric",
            }).format(Date.parse(date))}
          </time>
        </div>
      )}
      <div className={`col-12 ${date ? "col-sm-10" : "col-sm-12"} ps-0`}>
        {/* When the text is enlarged, the link moves below the title instead
            of widening the page (WCAG 1.4.4, 1.4.12). The title's zero flex
            basis makes the row wrap only when even its longest word does not
            fit next to the link; otherwise it fills the row as before. */}
        <div className="d-flex flex-wrap justify-content-between align-items-center">
          <span className="me-3 flex-grow-1" style={{ flexBasis: 0 }}>
            {title}
          </span>
          <Link
            prefetch={false}
            className="fw-semibold d-flex align-items-center"
            href={getHref(link)}
            title={getTitle(link)}
          >
            <h3
              className="p-0 m-0"
              style={{ fontSize: "0.875rem", lineHeight: "1.556" }}
            >
              {link?.text}
              {/* The link texts repeat across items ("Vai alle domande
                  frequenti"): name each link after its item. */}
              {title && (
                <span className="visually-hidden">{` — ${title}`}</span>
              )}
            </h3>
            {link?.icon && (
              <Icon
                className="my-0"
                color="primary"
                icon={link.icon}
                size="sm"
                aria-hidden="true"
                title="Freccia a destra"
                padding
              />
            )}
          </Link>
        </div>
      </div>
    </div>
  );
}
