"use client";

import classNames from "classnames/bind";
import { Col, Container, Icon, Row, Section } from "design-react-kit";
import Link from "next/link";
import {
  type RenderBlockContext,
  renderNodeRule,
  StructuredText,
} from "react-datocms";
import type {
  AlertFragmentFragment,
  CardAttachmentRecord,
  ImagesGridRecord,
  ImmagineRecord,
  StepperFragmentFragment,
  VideoPlayerRecord,
} from "@/graphql/generated";
import { Alert } from "@/src/components/Alert";
import { CardAttachment } from "@/src/components/CardAttachment";
import { ImagesGrid } from "@/src/components/ImagesGrid";
import { LinkTargetHint } from "@/src/components/LinkTargetHint";
import { VideoPlayer } from "@/src/components/VideoPlayer";
import { Immagine } from "../Immagine";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

type RichTextStepperProps = NonNullable<
  StepperFragmentFragment["steps"][number]["stepBody"]
>;
type StepperContent = NonNullable<RichTextStepperProps["content"]>;
type StepperBlockWithId = Extract<
  StepperContent["blocks"][number],
  { id: string }
>;
type RichTextBlock =
  | StepperBlockWithId
  | AlertFragmentFragment
  | (ImagesGridRecord & { __typename: "ImagesGridRecord" })
  | (ImmagineRecord & { __typename: "ImmagineRecord" })
  | (VideoPlayerRecord & { __typename: "VideoPlayerRecord" });

export function RichTextStepper({ props }: { props: RichTextStepperProps }) {
  const { content, alignment = "left" } = props;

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
      case "CardAttachmentRecord":
        return (
          <div key={record.id} className={"pt-5 d-block"}>
            <CardAttachment props={record as CardAttachmentRecord} />
          </div>
        );
      case "ButtonRecord":
        return (
          <Link
            prefetch={false}
            key={record.id}
            className="btn btn-sm btn-outline-primary btn-mini"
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
      case "VideoPlayerRecord":
        return (
          <VideoPlayer key={record.id} props={record as VideoPlayerRecord} />
        );
      default:
        return null;
    }
  };

  return (
    <Section wrapperClassName={cn("p-0")}>
      <Container
        className={cn("p-0", {
          "text-center": alignment === "center",
          "text-end": alignment === "right",
        })}
      >
        <Row>
          <Col>
            {content && (
              <StructuredText
                key={JSON.stringify(content)}
                data={{
                  ...content,
                  // La query può restituire blocchi senza ID, che il renderer non può associare al testo.
                  blocks: content.blocks?.filter(
                    (block): block is StepperBlockWithId =>
                      "id" in block && typeof block.id === "string",
                  ),
                }}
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
