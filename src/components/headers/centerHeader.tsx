"use client";

import { Header, HeaderContent, HeaderRightZone, Icon } from "design-react-kit";
import Image from "next/image";
import Link from "next/link";

import type { HeaderQuery } from "@/graphql/generated";

export default function CenterHeader({
  theme,
  props,
}: {
  theme?: "dark" | "light";
  props: HeaderQuery;
}) {
  const header = props.header;
  const title = header?.title || "";
  const subtitle = header?.subtitle || "";

  return (
    <Header theme={theme || ""} type="center">
      <HeaderContent className={"px-0"}>
        <Link
          prefetch={false}
          href="/"
          className="d-flex align-items-center gap-4 text-decoration-none ms-4 ms-lg-0 ps-3 ps-lg-0"
        >
          {/* The emblem is the only mention of the Republic in the link: give
              it a text alternative. The site logo below repeats the site
              name, which follows as text, so it stays decorative. */}
          <Image
            src="/images/logo-ri.svg"
            alt="Logo della Repubblica Italiana"
            title=""
            width={56}
            height={63}
          />
          <Image
            src="/images/site-logo.svg"
            alt=""
            title=""
            width={56}
            height={56}
            aria-hidden="true"
          />
          <div>
            <span className="visually-hidden d-sm-none">{title}</span>
            {/* The site name is not a heading: each page provides its own h1.
                A div, not a p, to avoid axe p-as-heading. letterSpacing keeps
                the -1px Bootstrap Italia applies to h1. */}
            <div
              className="mb-0 d-none d-sm-block h3"
              style={{ fontSize: "2rem", letterSpacing: "-1px" }}
            >
              {title}
            </div>
            <p
              className="mb-0 d-none d-lg-block h6 fw-normal"
              style={{ fontSize: "1rem" }}
            >
              {subtitle}
            </p>
            <span className="visually-hidden">Torna alla home page</span>
          </div>
        </Link>
        <HeaderRightZone>
          {/* Same markup as design-react-kit's HeaderSearch, which renders a
              plain <a> (full page reload): next/link navigates client-side.
              <search> has an implicit search role (Safari 17+, Chrome 118+).
              It is the only search landmark, so it needs no name: the link
              alone is named "Cerca", and the visible label is hidden from
              assistive technologies to avoid announcing it twice. */}
          <search className="it-search-wrapper">
            <span className="d-none d-md-block" aria-hidden="true">
              Cerca
            </span>
            <Link
              prefetch={false}
              href="/cerca"
              className="search-link rounded-icon"
              aria-label="Cerca"
            >
              <Icon icon="it-search" />
            </Link>
          </search>
        </HeaderRightZone>
      </HeaderContent>
    </Header>
  );
}
