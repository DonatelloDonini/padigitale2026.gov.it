"use client";

import classNames from "classnames/bind";
import { Hero as HeroComponent, HeroTitle, Icon } from "design-react-kit";
import Link from "next/link";
import { RSCImage } from "react-datocms";
import type { HeroRecord } from "@/graphql/generated";
import { LinkTargetHint } from "@/src/components/LinkTargetHint";
import { getButtonContext } from "@/src/lib/buttons";
import { Breadcrumbs } from "../Breadcrumbs";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

// RSCImage sets width, height and max-width inline; unset them so that the
// CSS module controls the image size without !important.
const heroImageStyle = {
  width: undefined,
  height: undefined,
  maxWidth: undefined,
};

const getButtonHref = (button: HeroRecord["button"]) => {
  // href link > cms page
  if (button?.href) {
    return `${button.href}`;
  }
  if (button?.cmsPage?.slug) {
    return `/${button.cmsPage.slug}`;
  }
  return "";
};

const getButtonTitle = (button: HeroRecord["button"]) => {
  // href link > cms page
  if (button?.href) {
    return button.text || "";
  }
  if (button?.cmsPage?.title) {
    return `Vai alla pagina ${button.cmsPage.title}`;
  }
  return "";
};

export function Hero({ props }: { props: HeroRecord }) {
  const {
    lightTheme = false,
    title,
    description,
    button,
    hideBreadcrumbs = false,
    image,
    updateDate,
  } = props;
  const buttonContext = getButtonContext(button);
  const buttonContextText = buttonContext && (
    <span className="visually-hidden">{` — ${buttonContext}`}</span>
  );
  return (
    <HeroComponent className={cn("wrapper", { "light-theme": lightTheme })}>
      <div
        className={
          "row container-xxl px-md-4 px-0 mx-auto position-relative flex-grow-1"
        }
      >
        <div className={cn("colonna-testo", "col-12 col-md-6 px-0")}>
          {/* Breadcrumbs */}
          {!hideBreadcrumbs && (
            <section
              className={cn(
                "breadcrumbs-section",
                "pt-2 px-3 container-xxl px-md-4",
              )}
            >
              <Breadcrumbs lightTheme={lightTheme} />
            </section>
          )}
          {/* Body */}
          <div className="it-hero-text-wrapper">
            {title && (
              <HeroTitle
                className={cn({ "neutral-1-color-a9 h1": lightTheme })}
              >
                {title}
              </HeroTitle>
            )}
            {description && (
              <p
                className={cn("lead font-sans-serif fs-4", {
                  "neutral-1-color-a9": lightTheme,
                })}
              >
                {description}
              </p>
            )}
            {button && (
              <div
                className={cn("it-btn-container", {
                  "bg-dark bg-transparent": !lightTheme, // Trick to make the button with the correct color
                })}
              >
                {lightTheme ? (
                  <Link
                    prefetch={false}
                    className="btn btn-sm btn-outline-primary"
                    href={getButtonHref(button)}
                    target={button.target || "_self"}
                    title={getButtonTitle(button)}
                  >
                    {button.text}
                    {buttonContextText}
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
                ) : (
                  <Link
                    prefetch={false}
                    className="btn btn-sm btn-primary"
                    href={getButtonHref(button)}
                    target={button.target || "_self"}
                    title={getButtonTitle(button)}
                  >
                    {button.text}
                    {buttonContextText}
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
              </div>
            )}
            {updateDate && updateDate.length > 0 && (
              <p
                className={cn(
                  "position-absolute bottom-0 left-0 mb-4 font-sans-serif text-body-secondary",
                  {
                    "text-secondary": lightTheme,
                    "text-white": !lightTheme,
                  },
                )}
              >
                {updateDate}
              </p>
            )}
          </div>
        </div>
        <div className={cn("colonna-immagine", "col-12 col-md-6 px-0")}>
          {/* Image */}
          {image?.responsiveImage && (
            <div className={"h-100 w-100"}>
              <RSCImage
                referrerPolicy="strict-origin-when-cross-origin"
                data={image?.responsiveImage}
                imgClassName={cn("hero-image")}
                imgStyle={heroImageStyle}
                priority
                usePlaceholder
                sizes="(max-width: 384px) 100vw, (max-width: 496px) 50vw, 50vw"
              />
            </div>
          )}
        </div>
      </div>
    </HeroComponent>
  );
}
