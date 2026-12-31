"use client";

import classNames from "classnames/bind";
import { Col, Container, Icon, Row, Section } from "design-react-kit";
// import { SRCImage } from "react-datocms";
import Link from "next/link";
import {
  type RenderBlockContext,
  renderNodeRule,
  StructuredText,
} from "react-datocms";
import type {
  CardsGridAttachmentRecord,
  CardsGridGenericRecord,
  CardsGridImagesFragmentFragment,
  CardsGridNewsRecord,
  CardsGridResourceRecord,
  CardsGridServiceRecord,
  ImagesGridRecord,
  ImmagineRecord,
  LayoutSidebarFragmentFragment,
  TableListFaqRecord,
  TableListRecord,
  TableListUpdateRecord,
  TableRecord,
  VideoPlayerRecord,
} from "@/graphql/generated";
import { Alert } from "@/src/components/Alert";
import { CardsGrid } from "@/src/components/CardsGrid";
import { CardsGridImages } from "@/src/components/CardsGridImages";
import { ImagesGrid } from "@/src/components/ImagesGrid";
import { LinkTargetHint } from "@/src/components/LinkTargetHint";
import { Table } from "@/src/components/Table";
import { TableListUpdates } from "@/src/components/TableListUpdates";
import { VideoPlayer } from "@/src/components/VideoPlayer";
import { Immagine } from "../Immagine";
import { TableList } from "../TableList";
import { TableListFaq } from "../TableListFaq";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

type RichTextProps = Extract<
  LayoutSidebarFragmentFragment["content"][number],
  { __typename: "RichTextRecord" }
>;
type RichTextBlock = NonNullable<
  RichTextProps["richTextContent"]
>["blocks"][number];

export function RichText({ props }: { props: RichTextProps }) {
  const { richTextContent: content, alignment = "left" } = props;

  const customNodeRules = [
    renderNodeRule(
      (node) => node.type === "link",
      ({ node, children }) => {
        const isExternal =
          node.url.startsWith("http://") || node.url.startsWith("https://");
        return (
          <Link
            prefetch={false}
            key={JSON.stringify(node.url)}
            href={node.url}
            className={isExternal ? "external-link" : ""}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
          >
            {children}
            {isExternal && (
              <Icon
                className="mt-0"
                color="primary"
                icon="it-external-link"
                size="sm"
                // Decorative: the hint below announces the external link.
                title=""
                padding
              />
            )}
            <LinkTargetHint
              href={node.url}
              target={isExternal ? "_blank" : undefined}
              external
            />
          </Link>
        );
      },
    ),
  ];

  const renderBlock = ({ record }: RenderBlockContext<RichTextBlock>) => {
    if (!record?.__typename) return null;

    switch (record.__typename) {
      case "AlertRecord":
        return <Alert key={record.id} props={record} />;
      case "ImmagineRecord":
        return <Immagine key={record.id} props={record as ImmagineRecord} />;
      case "ImagesGridRecord":
        return (
          <ImagesGrid key={record.id} props={record as ImagesGridRecord} />
        );
      case "VideoPlayerRecord":
        return (
          <VideoPlayer key={record.id} props={record as VideoPlayerRecord} />
        );
      case "LinkRecord":
        return (
          <Link
            prefetch={false}
            key={record.id}
            className="fw-bold"
            href={record.href || `/${record.cmsPage?.slug || ""}`}
            target={record.target || "_self"}
            rel={record.target === "_blank" ? "noopener noreferrer" : undefined}
          >
            {record.text}
            {record.icon && (
              <Icon
                className="my-0"
                color="primary"
                icon={record.icon}
                size="sm"
                title=""
                padding
              />
            )}
            <LinkTargetHint href={record.href} target={record.target} />
          </Link>
        );
      case "ButtonRecord":
        return (
          <Link
            prefetch={false}
            key={record.id}
            className="btn btn-sm btn-outline-primary btn-mini mt-2"
            href={record.href || `/${record.cmsPage?.slug || ""}`}
            target={record.target || "_self"}
            rel={record.target === "_blank" ? "noopener noreferrer" : undefined}
          >
            {record.text}
            {record.icon && (
              <Icon
                className="my-0"
                color="primary"
                icon={record.icon}
                size="sm"
                title=""
                padding
              />
            )}
            <LinkTargetHint href={record.href} target={record.target} />
          </Link>
        );
      case "CardsGridGenericRecord":
        return (
          <CardsGrid
            key={record.id}
            hasSidebar={true}
            props={record as CardsGridGenericRecord}
          />
        );
      case "CardsGridAttachmentRecord":
        return (
          <CardsGrid
            key={record.id}
            hasSidebar={true}
            props={record as CardsGridAttachmentRecord}
          />
        );
      case "CardsGridServiceRecord":
        return (
          <CardsGrid
            key={record.id}
            hasSidebar={true}
            props={record as CardsGridServiceRecord}
          />
        );
      case "CardsGridResourceRecord":
        return (
          <CardsGrid
            key={record.id}
            hasSidebar={true}
            props={record as CardsGridResourceRecord}
          />
        );
      case "CardsGridNewsRecord":
        return (
          <CardsGrid
            key={record.id}
            hasSidebar={true}
            props={record as CardsGridNewsRecord}
          />
        );
      case "CardsGridImageRecord":
        return (
          <CardsGridImages
            key={record.id}
            hasSidebar={true}
            props={record as CardsGridImagesFragmentFragment}
          />
        );
      case "TableListRecord":
        return (
          <TableList
            key={record.id}
            props={record as TableListRecord}
            noPadding={true}
          />
        );
      case "TableListFaqRecord":
        return (
          <TableListFaq
            key={record.id}
            props={record as TableListFaqRecord}
            noPadding={true}
          />
        );
      case "TableListUpdateRecord":
        return (
          <TableListUpdates
            hasSidebar={true}
            key={record.id}
            props={record as TableListUpdateRecord}
          />
        );
      case "TableRecord":
        return <Table key={record.id} props={record as TableRecord} />;
      default:
        return null;
    }
  };

  return (
    <Section wrapperClassName={cn("p-0")}>
      <Container
        className={cn("", {
          "text-center": alignment === "center",
          "text-end": alignment === "right",
        })}
      >
        <Row>
          <Col>
            {content && (
              <StructuredText
                key={JSON.stringify(content)}
                data={content}
                renderBlock={renderBlock}
                customNodeRules={customNodeRules}
              />
            )}
          </Col>
        </Row>
      </Container>
    </Section>
  );
}
