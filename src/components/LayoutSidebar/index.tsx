"use client";

import { Col } from "design-react-kit";
import { Fragment } from "react";
import type { LayoutSidebarFragmentFragment } from "@/graphql/generated";
import { NavScroll } from "@/src/components/NavScroll";
import { RichText } from "@/src/components/RichText";
import { StepperAccordion } from "@/src/components/StepperAccordion";

type NavSubsection = {
  id: string;
  title: string;
};

export function LayoutSidebar({
  props,
}: {
  props: LayoutSidebarFragmentFragment;
}) {
  const { sidebar, content } = props;
  const subsectionsBySection = content.reduce<Record<string, NavSubsection[]>>(
    (subsections, item) => {
      if (item.__typename !== "RichTextRecord" || !item.anchorId) {
        return subsections;
      }

      const sectionId = item.anchorId;
      const subsectionsForSection =
        item.richTextContent?.blocks.flatMap((block) => {
          if (block.__typename !== "TableListFaqRecord" || !block.title) {
            return [];
          }

          return [{ id: `${block.id}-title`, title: block.title }];
        }) || [];

      if (subsectionsForSection.length > 0) {
        subsections[sectionId] = subsectionsForSection;
      }

      return subsections;
    },
    {},
  );

  return (
    <div className="container-xxl px-md-4 py-lg-5">
      <div className="row">
        <div className="col-12 col-lg-4">
          <div data-bs-toggle="sticky" data-bs-stackable="true">
            {sidebar && (
              <NavScroll props={sidebar} subsections={subsectionsBySection} />
            )}
          </div>
        </div>
        <div className="col-12 col-lg-8 it-page-sections-container">
          {content.map((item) => (
            <Fragment key={item.id}>
              {item.__typename === "RichTextRecord" && (
                <section
                  className="row it-page-section pb-4"
                  id={item.anchorId || undefined}
                  aria-label={
                    item.anchorId ? `Sezione ${item.anchorId}` : undefined
                  }
                >
                  <RichText props={item} />
                </section>
              )}
              {item.__typename === "StepperRecord" && (
                <section
                  className="row it-page-section"
                  id={item?.anchorId || undefined}
                  aria-label={
                    item?.anchorId ? `Sezione ${item.anchorId}` : undefined
                  }
                >
                  <Col>
                    <StepperAccordion props={item} />
                  </Col>
                </section>
              )}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
