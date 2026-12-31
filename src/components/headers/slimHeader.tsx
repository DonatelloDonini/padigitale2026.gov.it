"use client";
import {
  Button,
  // Dropdown,
  // DropdownMenu,
  // DropdownToggle,
  Header,
  HeaderBrand,
  HeaderContent,
  HeaderRightZone,
  Icon,
  // LinkList,
  // LinkListItem,
} from "design-react-kit";
import Link from "next/link";
import { LinkTargetHint } from "@/src/components/LinkTargetHint";
import { NoPrefetchLink } from "@/src/components/NoPrefetchLink";

export default function SlimHeader({ theme }: { theme?: "dark" | "light" }) {
  return (
    <Header theme={theme || ""} type="slim" className={"px-md-4"}>
      <HeaderContent className={"px-0"}>
        <HeaderBrand
          responsive
          tag={NoPrefetchLink}
          href="/"
          className={"fw-semibold"}
        >
          Dipartimento per la trasformazione digitale
        </HeaderBrand>
        <HeaderRightZone>
          <ul className="list-inline align-items-center mb-0 h-100 d-none d-md-flex">
            <li
              className="list-inline-item px-4 border-end border-primary border-opacity-25 h-100 d-flex align-items-center me-0"
              style={{ fontSize: "0.875rem" }}
            >
              <Link
                prefetch={false}
                href="https://innovazione.gov.it/italia-digitale-2026/"
                title="Italia digitale 2026"
                className="text-decoration-underline"
                target="_blank"
              >
                Italia digitale 2026
                <LinkTargetHint target="_blank" />
              </Link>
            </li>
            <li
              className="list-inline-item px-4 h-100 d-flex align-items-center"
              style={{ fontSize: "0.875rem" }}
            >
              <Link
                prefetch={false}
                href="https://www.italiadomani.gov.it/it/home.html"
                title="Italia domani - PNRR"
                className="text-decoration-underline"
                target="_blank"
              >
                Italia domani - PNRR
                <LinkTargetHint target="_blank" />
              </Link>
            </li>
          </ul>

          <Button
            className="btn-icon btn-full"
            color="primary"
            title={"Clicca qui per accedere all'area personale"}
            href="https://areariservata.padigitale2026.gov.it/sis_SpidPage"
          >
            <span className="rounded-icon">
              <Icon color="primary" icon="it-user" />
            </span>
            <span className="d-none d-lg-block">
              Accedi all&#39;area personale
            </span>
          </Button>
        </HeaderRightZone>
      </HeaderContent>
    </Header>
  );
}
