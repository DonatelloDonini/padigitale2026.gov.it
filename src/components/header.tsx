"use client";
import { Headers, SkiplinkItem } from "design-react-kit";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { HeaderQuery } from "@/graphql/generated";
import CenterHeader from "@/src/components/headers/centerHeader";
import NavHeader from "@/src/components/headers/navHeader";
import NavToggler from "@/src/components/headers/navToggler";
import SlimHeader from "@/src/components/headers/slimHeader";
import { useBreakpoint } from "@/src/hooks/useViewport";

export default function Header({ props }: { props: HeaderQuery }) {
  // Shared by the mobile menu button, rendered before the center header, and
  // by the menu, rendered after it.
  const [openNav, setOpenNav] = useState(false);
  const pathname = usePathname();
  const isDesktop = useBreakpoint("lg");

  // Links navigate client-side, so the page does not reload: close the
  // mobile menu whenever the route changes (also on back/forward).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpenNav(false);
  }

  useEffect(() => {
    if (isDesktop) setOpenNav(false);
  }, [isDesktop]);

  return (
    <>
      <div className={"skiplinks"} tabIndex={-1}>
        <SkiplinkItem href={"#main"}>
          <span>Vai al contenuto principale</span>
        </SkiplinkItem>
      </div>
      <Headers role="banner">
        <SlimHeader theme="light" />
        <div className="it-nav-wrapper">
          <NavToggler
            isOpen={openNav}
            onToggle={() => setOpenNav((open) => !open)}
          />
          <CenterHeader theme="light" props={props} />
          <NavHeader
            theme="light"
            props={props}
            openNav={openNav}
            onClose={() => setOpenNav(false)}
          />
        </div>
      </Headers>
    </>
  );
}
