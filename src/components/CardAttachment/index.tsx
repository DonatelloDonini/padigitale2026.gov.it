import classNames from "classnames/bind";
import { Icon } from "design-react-kit";
import Link from "next/link";
import type { ElementType } from "react";
import type { CardAttachmentRecord } from "@/graphql/generated";
import { CardBadge } from "@/src/components/CardBadge";
import { LinkTargetHint } from "@/src/components/LinkTargetHint";
import { describeFile } from "@/src/lib/files";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

export function CardAttachment({
  props,
  TitleTag = "div",
}: {
  props: CardAttachmentRecord;
  TitleTag?: ElementType;
}) {
  const { title, description, label, date, href, cmsAsset, target, badge } =
    props;

  let formattedDate: string | undefined;

  try {
    if (date) {
      formattedDate = new Intl.DateTimeFormat("it-IT", {
        timeZone: "Europe/Rome",
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(Date.parse(date));
    }
  } catch {}

  // The link points to href when set, otherwise to the uploaded file.
  const fileDescription = href
    ? describeFile({ url: href })
    : describeFile({
        format: cmsAsset?.format,
        size: cmsAsset?.size,
        url: cmsAsset?.url,
      });

  let targetLink = "_self";
  if (typeof target !== "undefined" && target !== null) {
    targetLink = target;
  }

  return (
    <article
      className={
        "it-card--attachment it-card pb-0 flex-grow-1 bg-white rounded border border-neutral-1-bg-a3 pt-3 rounded shadow"
      }
    >
      {title && (
        <TitleTag
          className={
            "it-card-title fw-semibold pb-3 lh-sm d-flex justify-content-between h3"
          }
        >
          {(href || cmsAsset?.url) && (
            <Link
              prefetch={false}
              href={href || cmsAsset?.url || ""}
              target={targetLink}
              className={cn("decoration-1")}
            >
              {title}
              {fileDescription && (
                <span className="visually-hidden">{`, ${fileDescription}`}</span>
              )}
              <LinkTargetHint
                href={href || cmsAsset?.url}
                target={targetLink}
              />
            </Link>
          )}
          {!href && !cmsAsset?.url && (
            <span className={cn("decoration-1", "text-primary")}>{title}</span>
          )}
          <span className={cn("icon", "flex-shrink-0")} aria-hidden={"true"}>
            <Icon className="my-0" color="primary" icon="it-clip" />
          </span>
        </TitleTag>
      )}
      <div className={"it-card-body d-flex flex-column pt-0 pb-0"}>
        {description && (
          <p className="it-card-text flex-grow-1 pb-4 mb-3">{description}</p>
        )}
        {(label || formattedDate) && (
          <footer className={cn("it-card-related pb-4 pt-0 mt-0 flex-wrap")}>
            {label && (
              <div className={"it-card-taxonomy"}>
                <span className="visually-hidden me-1">
                  Categoria correlata:{" "}
                </span>
                <span className={"it-card-category"}>{label}</span>
              </div>
            )}
            {badge && (
              <div className={"it-card-taxonomy"}>
                <span className="visually-hidden me-1">Stato risorsa: </span>
                <CardBadge content={badge} />
              </div>
            )}
            {formattedDate && (
              <time className={"it-card-date"}>{formattedDate}</time>
            )}
          </footer>
        )}
      </div>
    </article>
  );
}
