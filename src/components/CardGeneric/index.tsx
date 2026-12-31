import classNames from "classnames/bind";
import { Icon } from "design-react-kit";
import Image from "next/image";
import Link from "next/link";
import type { ElementType } from "react";
import type { CardGenericRecord } from "@/graphql/generated";
import { LinkTargetHint } from "@/src/components/LinkTargetHint";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

export enum genericCardLayoutEnum {
  borderBottom = "borderBottom",
  bordered = "bordered",
  clean = "clean",
}

export function CardGeneric({
  props,
  cardLayout = genericCardLayoutEnum.borderBottom,
  TitleTag = "div",
}: {
  props: CardGenericRecord;
  cardLayout?: genericCardLayoutEnum;
  TitleTag?: ElementType;
}) {
  const {
    iconBeforeTitle,
    title,
    iconAfterTitle,
    description,
    label,
    date,
    href,
    cmsPage,
    target,
  } = props;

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

  let targetLink = "_self";
  if (typeof target !== "undefined" && target !== null) {
    targetLink = target;
  }

  return (
    <article
      className={cn("it-card--generic it-card pb-0 flex-grow-1", {
        "bg-white rounded border border-neutral-1-bg-a3":
          cardLayout && cardLayout === "bordered",
        "bg-transparent border-bottom border-neutral-1-bg-a3":
          cardLayout && cardLayout === "borderBottom",
      })}
    >
      {title && (
        <TitleTag
          className={cn(
            "it-card-title fw-semibold pb-3 lh-sm h3 d-flex justify-content-between",
            {
              "px-0": cardLayout && cardLayout === "borderBottom",
            },
          )}
        >
          {iconBeforeTitle && (
            <div className={cn("d-inline-block me-3", "title_icon")}>
              {/* Rendered as an image so that CMS-provided SVG markup cannot run scripts */}
              <Image
                src={`data:image/svg+xml,${encodeURIComponent(iconBeforeTitle)}`}
                alt=""
                width={40}
                height={40}
                unoptimized
              />
            </div>
          )}
          {(href || cmsPage?.slug) && (
            <Link
              prefetch={false}
              href={href || `/${cmsPage?.slug}` || ""}
              target={targetLink}
              className={cn("decoration-1", "flex-grow-1")}
            >
              {title}
              <LinkTargetHint href={href} target={targetLink} />
            </Link>
          )}
          {!href && !cmsPage?.slug && (
            <span className={"flex-grow-1"}>{title}</span>
          )}
          {iconAfterTitle && (
            <span className={cn("icon")} aria-hidden={"true"}>
              <Icon className="my-0" color="primary" icon={iconAfterTitle} />
            </span>
          )}
        </TitleTag>
      )}
      <div
        className={cn("it-card-body d-flex flex-column pt-0 pb-0", {
          "px-0": cardLayout && cardLayout === "borderBottom",
        })}
      >
        {description && (
          <p className="it-card-text flex-grow-1 pb-4 mb-3">{description}</p>
        )}
        {(label || formattedDate) && (
          <footer className={cn("it-card-related pb-4 pt-0 mt-0")}>
            {label && (
              <div className={"it-card-taxonomy"}>
                <span className="visually-hidden me-1">
                  Categoria correlata:{" "}
                </span>
                <span className={"it-card-category"}>{label}</span>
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
