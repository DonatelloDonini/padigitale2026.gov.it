"use client";
import { Headers, SkiplinkItem } from "design-react-kit";
import type { HeaderQuery } from "@/graphql/generated";
import CenterHeader from "@/src/components/headers/centerHeader";
import NavHeader from "@/src/components/headers/navHeader";
import SlimHeader from "@/src/components/headers/slimHeader";

export default function Header({ props }: { props: HeaderQuery }) {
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
          <CenterHeader theme="light" props={props} />
          <NavHeader theme="light" props={props} />
        </div>
      </Headers>
    </>
  );
}
