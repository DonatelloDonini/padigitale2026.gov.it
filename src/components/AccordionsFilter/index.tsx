"use client";

import classNames from "classnames/bind";
import {
  Accordion,
  AccordionBody,
  AccordionItem,
  Select,
} from "design-react-kit";
import { useCallback, useEffect, useState } from "react";
import type { AccordionsFilterRecord } from "@/graphql/generated";

import { CardResource } from "@/src/components/CardResource";
import { usePages } from "@/src/contexts/PagesContext";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

export function AccordionsFilter({ props }: { props: AccordionsFilterRecord }) {
  const { items } = props;
  const { misuras, enteBeneficiarios } = usePages();

  const createSlug = useCallback((text: string) => {
    return text
      .toLowerCase()
      .replace(/à/g, "a")
      .replace(/è/g, "e")
      .replace(/ì/g, "i")
      .replace(/ò/g, "o")
      .replace(/ù/g, "u")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }, []);

  const [collapseElementOpen, setCollapseElement] = useState(
    items[0]?.titleMisura?.slug ? createSlug(items[0].titleMisura.slug) : "",
  );
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isUserClick, setIsUserClick] = useState(false);
  const [visibleCards, setVisibleCards] = useState<{ [key: string]: boolean }>(
    {},
  );
  const [statusMessageMisura, setStatusMessageMisura] = useState<string>("");
  const [statusMessageBeneficiario, setStatusMessageBeneficiario] =
    useState<string>("");
  const [selectedBeneficiario, setSelectedBeneficiario] = useState<string>("");
  const [selectedMisura, setSelectedMisura] = useState<string>("");

  const updateVisibleCards = useCallback(() => {
    const newVisibleCards: { [key: string]: boolean } = {};
    items.forEach((item, index) => {
      const accordionId = createSlug(
        item.titleMisura?.slug ?? index.toString(),
      );
      const hasVisibleCards = item.resources?.some((resource) => {
        const element = document.querySelector(
          `[data-beneficiari="${resource.entiBeneficiari
            ?.map((b) =>
              b.label
                ?.toLowerCase()
                .replace(/à/g, "a")
                .replace(/è/g, "e")
                .replace(/ì/g, "i")
                .replace(/ò/g, "o")
                .replace(/ù/g, "u")
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, ""),
            )
            .join(" ")}"]`,
        );
        return !element?.classList.contains("d-none");
      });
      newVisibleCards[accordionId] = hasVisibleCards;
    });
    setVisibleCards(newVisibleCards);
  }, [createSlug, items]);

  const handleChangeMisura = (selectedOption: string) => {
    setSelectedMisura(selectedOption);
    const accordions = document.querySelectorAll(".accordion");

    // Update status message for screen readers
    if (selectedOption === "") {
      setStatusMessageMisura("Tutte le misure sono visibili");
    } else {
      const selectedMisura = misuras.allMisuras.find(
        (misura) => createSlug(misura.label || "") === selectedOption,
      );
      setStatusMessageMisura(
        `Contenuti filtrati per misura: ${selectedMisura?.label || ""}`,
      );
    }

    accordions.forEach((accordion, index) => {
      if (index === 0) {
        // First accordion is always visible
        accordion.classList.remove("d-none");

        if (!selectedOption) {
          // If no measure is selected, keep first accordion open
          setCollapseElement(createSlug(items[0]?.titleMisura?.slug ?? ""));
        } else {
          // If a measure is selected, close first accordion
          setCollapseElement("");
        }
      } else if (!selectedOption) {
        // If no measure is selected, show all accordions
        accordion.classList.remove("d-none");
      } else {
        const accordionSlug = createSlug(items[index]?.titleMisura?.slug ?? "");
        if (accordionSlug === selectedOption) {
          // Show and open the selected accordion
          accordion.classList.remove("d-none");
          setCollapseElement(accordionSlug);
        } else {
          // Hide other accordions
          accordion.classList.add("d-none");
        }
      }
    });
    updateVisibleCards();
  };

  const handleChangeBeneficiario = (selectedOption: string) => {
    setSelectedBeneficiario(selectedOption);
    // Update status message for screen readers
    if (selectedOption === "") {
      setStatusMessageBeneficiario("Tutti i beneficiari sono visibili");
    } else {
      const selectedEnte = enteBeneficiarios.allEnteBeneficiarios.find(
        (ente) => createSlug(ente.label || "") === selectedOption,
      );
      setStatusMessageBeneficiario(
        `Contenuti filtrati per beneficiario: ${selectedEnte?.label || ""}`,
      );
    }

    // Filter management
    const elements = document.querySelectorAll("[data-beneficiari]");
    elements.forEach((element) => {
      if (!selectedOption) {
        // If no value is selected, show all elements
        element.classList.remove("d-none");
      } else {
        const beneficiari =
          element.getAttribute("data-beneficiari")?.split(" ") || [];
        if (beneficiari.includes(selectedOption)) {
          element.classList.remove("d-none");
        } else {
          element.classList.add("d-none");
        }
      }
    });

    // --- LOGICA AGGIUNTA: nascondi accordion senza risultati se Misura è "" e beneficiario selezionato ---
    const misuraSelect = document.getElementById(
      "select-misura",
    ) as HTMLSelectElement;
    const selectedMisura = misuraSelect ? misuraSelect.value : "";
    const accordions = document.querySelectorAll(".accordion");
    if (selectedMisura === "" && selectedOption !== "") {
      accordions.forEach((accordion, index) => {
        if (index === 0) {
          // Primo accordion sempre visibile
          accordion.classList.remove("d-none");
        } else {
          // Controlla se ci sono risorse visibili in questo accordion
          const visibleResources = accordion.querySelectorAll(
            "[data-beneficiari]:not(.d-none)",
          );
          if (visibleResources.length === 0) {
            accordion.classList.add("d-none");
          } else {
            accordion.classList.remove("d-none");
          }
        }
      });
    } else if (selectedOption === "") {
      // Se beneficiario torna su "", mostra tutti gli accordion
      accordions.forEach((accordion) => {
        accordion.classList.remove("d-none");
      });
    }

    updateVisibleCards();
  };

  useEffect(() => {
    updateVisibleCards();
  }, [updateVisibleCards]);

  // Scroll automatico all'apertura di un accordion
  useEffect(() => {
    if (collapseElementOpen && !isInitialLoad && isUserClick) {
      const el = document.getElementById(collapseElementOpen);
      if (el) {
        setTimeout(() => {
          const elementPosition = el.offsetTop - 20;
          window.scrollTo({
            top: elementPosition,
            behavior: "smooth",
          });
        }, 300);
      }
    }
    if (isInitialLoad) {
      setIsInitialLoad(false);
    }
    // Reset isUserClick dopo lo scroll
    if (isUserClick) {
      setIsUserClick(false);
    }
  }, [collapseElementOpen, isInitialLoad, isUserClick]);

  return (
    <div className={cn("container-xxl px-md-4 py-lg-5")}>
      <div className="row my-4">
        <div className="col-12 col-lg-4 py-4">
          <Select
            id="select-misura"
            label="Misura"
            onChange={handleChangeMisura}
            aria-label="Seleziona una misura per filtrare i contenuti"
            aria-describedby="misura-description"
          >
            {/* biome-ignore lint/complexity/noUselessFragments: design-react-kit Select accepts a single ReactElement child */}
            <>
              <option value="">Tutte le misure</option>
              {misuras.allMisuras
                .filter(
                  (misura) =>
                    misura.label !== "Risorse generali" &&
                    items.some(
                      (item) =>
                        createSlug(item.titleMisura?.label || "") ===
                        createSlug(misura.label || ""),
                    ),
                )
                .map((misura) => (
                  <option
                    key={misura.id}
                    value={misura.label ? createSlug(misura.label) : ""}
                  >
                    {misura.label}
                  </option>
                ))}
            </>
          </Select>
          <div id="misura-description" className="visually-hidden">
            Usa questo menu per filtrare i contenuti in base alla misura
            selezionata
          </div>
          <div
            id="misura-status"
            className="visually-hidden"
            aria-live="polite"
            aria-atomic="true"
          >
            {statusMessageMisura}
          </div>
        </div>
        <div className="col-12 col-lg-4 py-4">
          <Select
            id="select-beneficiario"
            label="Beneficiario"
            onChange={handleChangeBeneficiario}
            aria-label="Seleziona un beneficiario per filtrare i contenuti"
            aria-describedby="beneficiario-description"
          >
            {/* biome-ignore lint/complexity/noUselessFragments: design-react-kit Select accepts a single ReactElement child */}
            <>
              <option value="">Tutti i beneficiari</option>
              {enteBeneficiarios.allEnteBeneficiarios.map((ente) => (
                <option
                  key={ente.id}
                  value={ente.label ? createSlug(ente.label) : ""}
                >
                  {ente.label}
                </option>
              ))}
            </>
          </Select>
          <div id="beneficiario-description" className="visually-hidden">
            Usa questo menu per filtrare i contenuti in base al beneficiario
            selezionato
          </div>
          <div
            id="beneficiario-status"
            className="visually-hidden"
            aria-live="polite"
            aria-atomic="true"
          >
            {statusMessageBeneficiario}
          </div>
        </div>
      </div>
      <div className="row">
        <div className="col-12 it-page-sections-container">
          {items.map((item, index) => {
            // Logica per mostrare/nascondere gli accordion in base ai filtri
            if (
              selectedMisura === "" &&
              selectedBeneficiario !== "" &&
              index !== 0
            ) {
              // Mostra solo gli accordion che hanno almeno una risorsa visibile per il beneficiario selezionato
              const hasVisibleResource = item.resources?.some((resource) =>
                resource.entiBeneficiari?.some(
                  (b) => createSlug(b.label || "") === selectedBeneficiario,
                ),
              );
              if (!hasVisibleResource) {
                return null;
              }
            }
            // Gli altri casi: mostra normalmente
            const accordionId = createSlug(
              item.titleMisura?.slug ?? index.toString(),
            );
            const isActive = collapseElementOpen === accordionId;
            return (
              <Accordion
                id={accordionId}
                iconLeft
                key={item.id}
                className={cn("border-0")}
              >
                <AccordionItem>
                  {/* design-react-kit's AccordionHeader renders a <div>: use a
                      heading so the resource cards' <h3> titles follow an <h2>
                      (axe heading-order). */}
                  <h2 className="accordion-header">
                    <button
                      type="button"
                      id={`${accordionId}-heading`}
                      className={cn(
                        "custom-accordion-header",
                        "accordion-button",
                        { collapsed: !isActive },
                      )}
                      aria-expanded={isActive}
                      aria-controls={`${accordionId}-body`}
                      onClick={() => {
                        setIsUserClick(true);
                        setCollapseElement(isActive ? "" : accordionId);
                      }}
                    >
                      {item.titleMisura?.label}
                    </button>
                  </h2>
                  <AccordionBody
                    id={`${accordionId}-body`}
                    className={cn("custom-accordion-body")}
                    active={isActive}
                  >
                    {item.resources && (
                      <>
                        <ul
                          className={"row list-unstyled list-inherit-type mb-0"}
                        >
                          {item.resources.map((resource) => {
                            // Mostra solo le risorse che corrispondono al beneficiario selezionato (se presente)
                            if (
                              selectedBeneficiario !== "" &&
                              selectedMisura === "" &&
                              !resource.entiBeneficiari?.some(
                                (b) =>
                                  createSlug(b.label || "") ===
                                  selectedBeneficiario,
                              )
                            ) {
                              return null;
                            }
                            return (
                              <li
                                key={resource.id}
                                className={`col-12 col-md-6 pt-4 d-flex flex-column justify-content-stretch`}
                                data-beneficiari={resource.entiBeneficiari
                                  ?.map((b) =>
                                    b.label
                                      ?.toLowerCase()
                                      .replace(/à/g, "a")
                                      .replace(/è/g, "e")
                                      .replace(/ì/g, "i")
                                      .replace(/ò/g, "o")
                                      .replace(/ù/g, "u")
                                      .replace(/[^a-z0-9]+/g, "-")
                                      .replace(/(^-|-$)/g, ""),
                                  )
                                  .join(" ")}
                              >
                                <CardResource
                                  TitleTag={"h3"}
                                  props={resource}
                                />
                              </li>
                            );
                          })}
                        </ul>
                        {!visibleCards[accordionId] && (
                          <div className="row">
                            <div
                              className="col-12 py-1"
                              role="status"
                              aria-live="polite"
                            >
                              <p className="h5 text-muted">
                                Nessun risultato trovato con i filtri attuali
                              </p>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </AccordionBody>
                </AccordionItem>
              </Accordion>
            );
          })}
        </div>
      </div>
    </div>
  );
}
