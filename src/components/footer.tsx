"use client";

import {
  BackToTop,
  Button,
  Col,
  Container,
  Icon,
  LinkList,
  LinkListItem,
  // Form,
  // Input,
  // Label,
  Row,
} from "design-react-kit";
import Image from "next/image";
import Link from "next/link";
import type { FooterQuery } from "@/graphql/generated";
import { ACCESSIBILITY_STATEMENT_URL } from "@/lib/links";
import { LinkTargetHint } from "@/src/components/LinkTargetHint";
import { NoPrefetchLink } from "@/src/components/NoPrefetchLink";

export default function Footer({ props }: { props: FooterQuery }) {
  const footerData = props.footer;
  const title = footerData?.title || "";
  const titleColonna1 = footerData?.titleColonna1 || "";
  const titleColonna2 = footerData?.titleColonna2 || "";
  const titleColonna3 = footerData?.titleColonna3 || "";
  const linkUtili = footerData?.linkUtili || [];
  const linkColonna1 = footerData?.linkColonna1 || [];
  const linkColonna2 = footerData?.linkColonna2 || [];
  const linkColonna3 = footerData?.linkColonna3 || [];
  const linkNewsletter = footerData?.linkNewsletter || null;

  return (
    <footer className="it-footer mt-auto">
      <div className="it-footer-top">
        <Container>
          <section>
            <Row className="clearfix">
              <Col sm={12} className="px-0">
                <div className="px-3 py-2 py-lg-4 d-lg-flex align-items-center gap-4">
                  <h2 className="h4 mb-0 text-secondary">
                    Con il contributo di
                  </h2>
                  <ul className="list-unstyled mb-0 d-lg-flex align-items-center gap-4">
                    <li className="d-flex align-items-center mt-4 mb-4 mt-lg-2 mb-lg-2 me-4">
                      <Link
                        prefetch={false}
                        href="https://commission.europa.eu/index_it"
                        title="Vai al sito della Commissione Europea"
                        className="d-flex align-items-center"
                        target="_blank"
                      >
                        <Image
                          src="/images/logo-eu.svg"
                          alt="Logo Commissione Europea"
                          width={153}
                          height={49}
                        />
                        <LinkTargetHint target="_blank" />
                      </Link>
                    </li>

                    <li className="d-flex align-items-center mt-4 mb-4 mt-lg-2 mb-lg-2 me-4">
                      <Link
                        prefetch={false}
                        href="https://www.governo.it/"
                        title="Vai al sito del Governo Italiano"
                        className="d-flex align-items-center text-decoration-none"
                        target="_blank"
                      >
                        <Image
                          src="/images/logo-ri.svg"
                          alt="Logo Repubblica Italiana"
                          width={36}
                          height={41}
                          className="me-1"
                        />
                        <div className="it-brand-text ms-1 lh-1">
                          <small
                            className="text-primary d-block"
                            style={{ fontSize: "0.75rem", minWidth: "181px" }}
                          >
                            <span className="d-block">Governo Italiano</span>
                            <span className="d-block">
                              Presidenza del Consiglio dei Ministri
                            </span>
                          </small>
                        </div>
                        <LinkTargetHint target="_blank" />
                      </Link>
                    </li>

                    <li className="d-flex align-items-center mt-4 mb-4 mt-lg-2 mb-lg-2">
                      <Link
                        prefetch={false}
                        href="https://innovazione.gov.it/"
                        title="Vai al sito del Dipartimento per la trasformazione digitale"
                        className="d-flex align-items-center text-decoration-none"
                        target="_blank"
                      >
                        <Image
                          src="/images/logo-dipartimento.svg"
                          alt="Logo Dipartimento per la trasformazione digitale"
                          width={217}
                          height={41}
                        />
                        <LinkTargetHint target="_blank" />
                      </Link>
                    </li>
                  </ul>
                </div>
              </Col>
            </Row>
          </section>
        </Container>
      </div>
      <div className="it-footer-main">
        <Container>
          <section>
            <Row className="clearfix">
              <Col sm={12} className="px-0">
                <div className="it-brand-wrapper d-flex align-items-center">
                  {/* <Icon icon="it-pa" /> */}
                  <Image
                    src="/images/site-logo_white.svg"
                    // Decorative: the site name follows as text.
                    alt=""
                    width={49}
                    height={48}
                    className="me-1"
                  />
                  <div className="it-brand-text ms-2 pt-1">
                    <div className="m-0 h5 fw-semibold">{title}</div>
                  </div>
                </div>
              </Col>
            </Row>
          </section>
          <section className="px-0 py-4 border-white border-top">
            <Row>
              {linkColonna1.length > 0 && (
                <Col className="pb-2" lg={3} md={6}>
                  <h2 className="h4">{titleColonna1}</h2>
                  <LinkList className="footer-list clearfix">
                    <LinkListItem
                      tag={Link}
                      href="https://areariservata.padigitale2026.gov.it/Pa_digitale2026_avvisi"
                      title={"Vai alla pagina: Avvisi"}
                    >
                      Avvisi
                    </LinkListItem>
                    {linkColonna1.map((link) => (
                      <LinkListItem
                        key={link.id}
                        tag={Link}
                        href={`/${link.slug}` || "#"}
                        title={`Vai alla pagina: ${link.title || ""}`}
                      >
                        {link.title}
                      </LinkListItem>
                    ))}
                  </LinkList>
                </Col>
              )}
              {linkColonna2.length > 0 && (
                <Col className="pb-2" lg={3} md={6}>
                  <h2 className="h4">{titleColonna2}</h2>
                  <LinkList className="footer-list clearfix">
                    {linkColonna2.map((link) => (
                      <LinkListItem
                        key={link.id}
                        tag={Link}
                        href={`/${link.slug}` || "#"}
                        title={`Vai alla pagina: ${link.title || ""}`}
                      >
                        {link.title}
                      </LinkListItem>
                    ))}
                  </LinkList>
                </Col>
              )}
              {linkColonna3.length > 0 && (
                <Col className="pb-2" lg={3} md={6}>
                  <h2 className="h4">{titleColonna3}</h2>
                  <LinkList className="footer-list clearfix">
                    {linkColonna3.map((link) => (
                      <LinkListItem
                        key={link.id}
                        tag={Link}
                        href={`/${link.slug}` || "#"}
                        title={`Vai alla pagina: ${link.title || ""}`}
                      >
                        {link.title}
                      </LinkListItem>
                    ))}
                  </LinkList>
                </Col>
              )}
              {linkNewsletter && (
                <Col className="pb-2 bg-dark bg-transparent" lg={3} md={6}>
                  <h2 className="d-flex align-items-center gap-2 h4">
                    <Icon color="white" icon="it-mail" />
                    Newsletter
                  </h2>
                  <p>Ricevi via email le novità di PA digitale 2026.</p>
                  <Button
                    tag={NoPrefetchLink}
                    className="btn-icon"
                    color="primary"
                    outline
                    href={linkNewsletter.slug ? `/${linkNewsletter.slug}` : "#"}
                    title={`Vai alla pagina: ${linkNewsletter.title || ""}`}
                  >
                    <span>
                      Iscriviti
                      {/* "Iscriviti" alone is too generic for assistive
                          technologies. */}
                      <span className="visually-hidden"> alla newsletter</span>
                    </span>
                  </Button>
                </Col>
              )}
            </Row>
          </section>
        </Container>
      </div>
      <div className="it-footer-small-prints clearfix">
        <div className="container">
          <h2 className="visually-hidden">Sezione Link Utili</h2>
          <ul className="it-footer-small-prints-list list-inline px-0 mb-0 d-flex flex-column flex-md-row">
            {linkUtili.map((link) => (
              <li key={link.id} className="list-inline-item">
                <Link href={`/${link.slug}` || "#"} title={link.title || ""}>
                  {link.title}
                </Link>
              </li>
            ))}
            <li className="list-inline-item">
              <Link href={ACCESSIBILITY_STATEMENT_URL} target="_blank">
                Dichiarazione di accessibilità
                <LinkTargetHint target="_blank" />
              </Link>
            </li>
          </ul>
          <BackToTop
            ariaLabel={"Clicca qui per tornare in alto"}
            shadow={true}
          />
        </div>
      </div>
    </footer>
  );
}
