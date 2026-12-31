"use client";

import classNames from "classnames/bind";
import { Icon, Hero as SplitBannerComponent } from "design-react-kit";
import Link from "next/link";
import { RSCImage } from "react-datocms";
import type { SplitBannerRecord } from "@/graphql/generated";
import { LinkTargetHint } from "@/src/components/LinkTargetHint";
import { getButtonContext } from "@/src/lib/buttons";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

// RSCImage sets width, height and max-width inline; unset them so that the
// CSS module controls the image size without !important.
const heroImageStyle = {
  width: undefined,
  height: undefined,
  maxWidth: undefined,
};

const getButtonHref = (button: SplitBannerRecord["button"]) => {
  // href link > cms page
  if (button?.href) {
    return `${button.href}`;
  }
  if (button?.cmsPage?.slug) {
    return `/${button.cmsPage.slug}`;
  }
  return "";
};

const getButtonTitle = (button: SplitBannerRecord["button"]) => {
  // href link > cms page
  if (button?.href) {
    return button.text || "";
  }
  if (button?.cmsPage?.title) {
    return `Vai alla pagina ${button.cmsPage.title}`;
  }
  return "";
};

export function SplitBanner({ props }: { props: SplitBannerRecord }) {
  const {
    lightTheme = false,
    title,
    description,
    image,
    links,
    imgLeft,
    button,
  } = props;
  const buttonContext = getButtonContext(button);
  return (
    <SplitBannerComponent
      className={cn(
        "wrapper",
        {
          "light-theme": lightTheme,
        },
        "p-0",
      )}
    >
      <div
        className={cn("row w-100 h-100 mx-auto container-xxl px-md-4", {
          "flex-row-reverse": imgLeft,
        })}
      >
        <div className={cn("colonna-testo", "col-12 col-lg-6 px-0")}>
          {/* Body */}
          <div className="it-hero-text-wrapper">
            {title && (
              <h2 className={"neutral-1-color-a9 mb-3 h1 lh-sm"}>{title}</h2>
            )}
            {description && (
              <p className={"lead font-sans-serif neutral-1-color-a9"}>
                {description}
              </p>
            )}

            {button && (
              <Link
                prefetch={false}
                className="btn btn-sm btn-outline-primary mt-2 me-3"
                href={getButtonHref(button)}
                target={button.target || "_self"}
                title={getButtonTitle(button)}
              >
                {button.text}
                {buttonContext && (
                  <span className="visually-hidden">{` — ${buttonContext}`}</span>
                )}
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
                <LinkTargetHint
                  href={getButtonHref(button)}
                  target={button.target || "_self"}
                />
              </Link>
            )}

            {links && (
              <div className="mt-2 d-inline-flex gap-4 flex-wrap">
                {links.map((link) => (
                  <Link
                    prefetch={false}
                    key={link.id}
                    href={`/${link.slug}`}
                    className="fw-semibold"
                    style={{ fontSize: "1.125rem" }}
                  >
                    {link.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className={cn("colonna-immagine", "col-12 col-lg-6 px-0")}>
          {/* Image */}
          {image?.responsiveImage && (
            <div className={"h-100 w-100"}>
              <RSCImage
                referrerPolicy="strict-origin-when-cross-origin"
                data={image?.responsiveImage}
                imgClassName={cn("hero-image")}
                imgStyle={heroImageStyle}
                usePlaceholder
                sizes="(max-width: 384px) 100vw, (max-width: 496px) 50vw, 50vw"
              />
            </div>
          )}
        </div>
      </div>
    </SplitBannerComponent>
  );
}
