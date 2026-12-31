"use client";

import classNames from "classnames/bind";
import { Accordion, AccordionBody, AccordionItem } from "design-react-kit";
import { useEffect, useRef, useState } from "react";
import type { StepperFragmentFragment } from "@/graphql/generated";
import { RichTextStepper } from "@/src/components/RichTextStepper";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

export function StepperAccordion({
  props,
}: {
  props: StepperFragmentFragment;
}) {
  const [collapseElementOpen, setCollapseElementOpen] = useState<Array<string>>(
    [],
  );
  const [allIndexes, setAllIndexes] = useState<Array<string>>([]);
  const { steps, layout } = props;

  // Ref per i bottoni delle intestazioni
  const headerButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Stato per annuncio aria-live
  const [liveMessage, setLiveMessage] = useState("");

  const getFreshCollapsedArray = (elId: string, arrayEl: Array<string>) => {
    if (arrayEl.includes(elId)) {
      return arrayEl.filter((id) => id !== elId);
    } else {
      return [...arrayEl, elId];
    }
  };

  const accord = (
    <Accordion
      className={cn("num-accordion", "border-bottom-0")}
      tag={"section"}
    >
      {steps?.map((stepperStepRecord, idx) => {
        const isOpen = collapseElementOpen.includes(stepperStepRecord.id);
        const toggleLabel = isOpen ? "Nascondi dettagli" : "Mostra dettagli";

        return (
          <AccordionItem
            key={stepperStepRecord.id}
            tag={"article"}
            id={stepperStepRecord.id}
          >
            <div className="accordion-header">
              <h3
                className={cn("accordion-button", {
                  collapsed: !layout || layout !== "exploded",
                })}
                id={`label${stepperStepRecord.id}`}
              >
                <span className={"accordion-button-order lh-sm"}>
                  {idx + 1}
                </span>
                <span className={"accordion-button-text lh-sm"}>
                  {stepperStepRecord.stepTitle}
                </span>
              </h3>
              {/* Bottone per espandere/collassare la sezione, con gestione tastiera */}
              <button
                type="button"
                ref={(el) => {
                  headerButtonRefs.current[idx] = el;
                }}
                aria-expanded={isOpen}
                aria-controls={`content${stepperStepRecord.id}`}
                onClick={() => {
                  setCollapseElementOpen(
                    getFreshCollapsedArray(
                      stepperStepRecord.id,
                      collapseElementOpen,
                    ),
                  );
                  setLiveMessage(
                    `${stepperStepRecord.stepTitle}: ${
                      isOpen ? "chiuso" : "aperto"
                    }`,
                  );
                }}
                className={
                  "accordion-body-hide neutral-1-color-a9 p-0 border-0 bg-transparent small fw-semibold"
                }
                onKeyDown={(e) => {
                  if (!steps) return;
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    const nextIdx = (idx + 1) % steps.length;
                    headerButtonRefs.current[nextIdx]?.focus();
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    const prevIdx = (idx - 1 + steps.length) % steps.length;
                    headerButtonRefs.current[prevIdx]?.focus();
                  } else if (e.key === "Home") {
                    e.preventDefault();
                    headerButtonRefs.current[0]?.focus();
                  } else if (e.key === "End") {
                    e.preventDefault();
                    headerButtonRefs.current[steps.length - 1]?.focus();
                  }
                }}
              >
                {toggleLabel}
                {stepperStepRecord.stepTitle && (
                  <span className="visually-hidden">
                    {` — ${stepperStepRecord.stepTitle}`}
                  </span>
                )}
              </button>
            </div>
            {(!layout || layout !== "exploded") && <br />}
            <AccordionBody
              role="region"
              id={`content${stepperStepRecord.id}`}
              aria-labelledby={`label${stepperStepRecord.id}`}
              active={isOpen}
              tabIndex={-1}
            >
              {stepperStepRecord.stepBody?.__typename ===
                "RichTextStepperRecord" && (
                <RichTextStepper props={stepperStepRecord.stepBody} />
              )}
            </AccordionBody>
          </AccordionItem>
        );
      })}
    </Accordion>
  );

  useEffect(() => {
    const bindAllIndexes = steps.map((step) => step.id) || [];
    setAllIndexes(bindAllIndexes);
    setCollapseElementOpen(bindAllIndexes);
  }, [steps]);

  return (
    <>
      {/* Annuncio aria-live per screen reader */}
      <div aria-live="polite" style={{ position: "absolute", left: "-9999px" }}>
        {liveMessage}
      </div>
      {(!layout || layout !== "exploded") && (
        <button
          type="button"
          aria-expanded={collapseElementOpen.length > 0}
          aria-controls={allIndexes
            .map((itemid) => `content${itemid}`)
            .join(" ")}
          onClick={() =>
            collapseElementOpen.length
              ? setCollapseElementOpen([])
              : setCollapseElementOpen(allIndexes)
          }
          className={cn(
            "neutral-1-color-a9 mt-3 m-0 mb-3 p-0 border-0 bg-transparent small fw-semibold",
            "accordion-all-hide",
          )}
        >
          {collapseElementOpen.length > 0 ? "Nascondi tutto" : "Mostra tutto"}
        </button>
      )}
      {accord}
    </>
  );
}
