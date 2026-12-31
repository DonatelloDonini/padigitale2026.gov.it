"use client";
import { Collapse, Header, Nav } from "design-react-kit";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { NavItem, NavLink } from "reactstrap";
import type { HeaderQuery } from "@/graphql/generated";
import { NoPrefetchLink } from "@/src/components/NoPrefetchLink";
import { useFocusTrap } from "@/src/hooks/useFocusTrap";

// The main menu. Its open state lives in Header, which also renders the
// mobile menu button (NavToggler) before the center header.
export default function NavHeader({
  theme,
  props,
  openNav,
  onClose,
}: {
  theme?: "dark" | "light";
  props: HeaderQuery;
  openNav: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  // Keep Tab inside the open mobile menu and start on its first control.
  useFocusTrap("nav1", openNav);

  // design-react-kit's track-focus marks mouse-focused elements with
  // data-focus-mouse, and bootstrap-italia hides the bottom bar of such nav
  // links. With client-side navigation the clicked link keeps the focus and is
  // also the active one, so its active bar would disappear: drop the focus
  // after a mouse click, as the page reload used to do. Keyboard activation
  // (detail === 0) keeps the focus.
  const blurAfterMouseClick = (event: MouseEvent<HTMLElement>) => {
    if (event.detail > 0) event.currentTarget.blur();
  };

  const mainLinks = props.header?.mainLinks || [];
  const secondaryLinks = props.header?.secondaryLinks || [];

  // Funzione per determinare se un link è attivo, dando priorità al più specifico
  const isActiveLinkSpecific = (
    slug: string | null | undefined,
    allLinks: Array<{ slug?: string | null | undefined }>,
  ) => {
    if (!slug) return false;
    const linkPath = `/${slug}`;

    // Se il pathname è esattamente uguale al link, controlla se non c'è un link più specifico
    if (pathname === linkPath) {
      // Trova se esiste un link più specifico che matcha esattamente il pathname
      const moreSpecificLink = allLinks.find((link) => {
        if (!link.slug) return false;
        const otherLinkPath = `/${link.slug}`;
        return (
          pathname === otherLinkPath && otherLinkPath.length > linkPath.length
        );
      });
      return !moreSpecificLink;
    }

    // Se il pathname inizia con il link, controlla se c'è un link più specifico
    if (pathname.startsWith(`${linkPath}/`)) {
      // Trova se esiste un link più specifico che matcha il pathname corrente
      const moreSpecificLink = allLinks.find((link) => {
        if (!link.slug) return false;
        const otherLinkPath = `/${link.slug}`;
        return (
          (pathname === otherLinkPath ||
            pathname.startsWith(`${otherLinkPath}/`)) &&
          otherLinkPath.length > linkPath.length
        );
      });

      // Se non c'è un link più specifico, questo è attivo
      return !moreSpecificLink;
    }

    return false;
  };

  // Tell assistive technologies which link is active: "page" when it is the
  // current page, "true" when the current page is inside its section.
  const getAriaCurrent = (
    slug: string | null | undefined,
    allLinks: Array<{ slug?: string | null | undefined }>,
  ) => {
    if (!isActiveLinkSpecific(slug, allLinks)) return undefined;
    return pathname === `/${slug}` ? "page" : "true";
  };

  return (
    <>
      <style jsx global>{`
        .navbar > div {
          width: 100%;
        }
      `}</style>
      <Header theme={openNav ? "light" : theme} type="navbar" className="px-0">
        <div className="it-header-navbar-wrapper theme-light-desk">
          <div className="container-xxl px-md-4">
            <div className="row">
              <div className="col-12 px-0">
                <nav
                  className="navbar navbar-expand-lg px-0"
                  aria-label="Navigazione principale"
                >
                  <Collapse
                    id="nav1"
                    isOpen={openNav}
                    header
                    navbar
                    onOverlayClick={onClose}
                  >
                    <div className="menu-wrapper">
                      <Nav navbar className="w-100">
                        <NavItem>
                          <NavLink href="https://areariservata.padigitale2026.gov.it/Pa_digitale2026_avvisi">
                            <span className="fw-semibold">Avvisi</span>
                          </NavLink>
                        </NavItem>
                        {mainLinks.map((link) => (
                          <NavItem
                            key={link.id}
                            active={isActiveLinkSpecific(link.slug, mainLinks)}
                          >
                            <NavLink
                              tag={NoPrefetchLink}
                              onClick={blurAfterMouseClick}
                              active={isActiveLinkSpecific(
                                link.slug,
                                mainLinks,
                              )}
                              href={`/${link.slug || "#"}`}
                              aria-current={getAriaCurrent(
                                link.slug,
                                mainLinks,
                              )}
                            >
                              <span className="fw-semibold">{link.title}</span>
                            </NavLink>
                          </NavItem>
                        ))}
                        {secondaryLinks.map((link, index) => (
                          <NavItem
                            key={link.id}
                            active={isActiveLinkSpecific(
                              link.slug,
                              secondaryLinks,
                            )}
                            className={index === 0 ? "ms-lg-auto" : ""}
                          >
                            <NavLink
                              tag={NoPrefetchLink}
                              onClick={blurAfterMouseClick}
                              active={isActiveLinkSpecific(
                                link.slug,
                                secondaryLinks,
                              )}
                              href={`/${link.slug || "#"}`}
                              aria-current={getAriaCurrent(
                                link.slug,
                                secondaryLinks,
                              )}
                            >
                              <span className="fw-semibold">{link.title}</span>
                            </NavLink>
                          </NavItem>
                        ))}
                      </Nav>
                    </div>
                  </Collapse>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </Header>
    </>
  );
}
