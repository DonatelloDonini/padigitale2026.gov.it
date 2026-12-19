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
  const [statusMessageMisura, setStatusMessageMisura] = useState<string>("");
  const [statusMessageBeneficiario, setStatusMessageBeneficiario] =
    useState<string>("");
  const [selectedBeneficiario, setSelectedBeneficiario] = useState<string>("");
  const [selectedMisura, setSelectedMisura] = useState<string>("");

  const matchesBeneficiario = (
    resource: AccordionsFilterRecord["items"][number]["resources"][number],
  ) =>
    selectedBeneficiario === "" ||
    resource.entiBeneficiari.some(
      (b) => createSlug(b.label || "") === selectedBeneficiario,
    );

  const handleChangeMisura = (selectedOption: string) => {
    setSelectedMisura(selectedOption);
    // Open the accordion of the selected measure, or the first one if no
    // measure is selected
    setCollapseElement(
      selectedOption || createSlug(items[0]?.titleMisura?.slug ?? ""),
    );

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
  };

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
            const accordionId = createSlug(
              item.titleMisura?.slug ?? index.toString(),
            );
            const visibleResources =
              item.resources?.filter(matchesBeneficiario);
            // Il primo accordion (risorse generali) è sempre visibile. Gli
            // altri devono corrispondere alla misura selezionata o, se non ce
            // n'è una, avere almeno una risorsa per il beneficiario.
            if (index !== 0) {
              const isVisible =
                selectedMisura !== ""
                  ? accordionId === selectedMisura
                  : selectedBeneficiario === "" || visibleResources?.length > 0;
              if (!isVisible) return null;
            }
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
                          {visibleResources.map((resource) => (
                            <li
                              key={resource.id}
                              className={`col-12 col-md-6 pt-4 d-flex flex-column justify-content-stretch`}
                            >
                              <CardResource TitleTag={"h3"} props={resource} />
                            </li>
                          ))}
                        </ul>
                        {visibleResources.length === 0 && (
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
