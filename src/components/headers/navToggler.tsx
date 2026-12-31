"use client";
import classNames from "classnames/bind";
import { Header, HeaderToggler, Icon } from "design-react-kit";
import styles from "./navToggler.module.scss";

const cn = classNames.bind(styles);

// The mobile and tablet menu button. Below the lg breakpoint it sits left of
// the logos, so it is rendered before the center header to come first in the
// focus order too (WCAG 2.4.3). The menu itself stays in NavHeader, after the
// center header, so that on desktop its links follow the logos and the search.
//
// bootstrap-italia positions the navbar wrapper over the center header below
// lg; the module centers it vertically (see the stylesheet). Two of
// bootstrap-italia's rules only match the button inside NavHeader and are
// reproduced here: the primary icon color (it requires the navbar right after
// the center header) and the -2px shift (it requires a <nav>, and this button
// must stay outside the navigation landmark).
export default function NavToggler({
  isOpen,
  onToggle,
}: {
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <Header
      theme="light"
      type="navbar"
      className={cn("wrapper", "px-0 d-lg-none")}
    >
      <div className="container-xxl px-md-4">
        <div className="row">
          <div className="col-12 px-0">
            <HeaderToggler
              aria-controls="nav1"
              aria-label={
                isOpen
                  ? "Chiudi il menu di navigazione"
                  : "Apri il menu di navigazione"
              }
              isOpen={isOpen}
              onClick={onToggle}
              className="p-4"
              style={{ transform: "translateX(-2px)" }}
            >
              <Icon icon="it-burger" color="primary" />
            </HeaderToggler>
          </div>
        </div>
      </div>
    </Header>
  );
}
