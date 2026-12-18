import type { Metadata } from "next";
import { type SeoOrFaviconTag, toNextMetadata } from "react-datocms";
import type { PageQuery } from "@/graphql/generated";
import { getBlockData } from "@/lib/blockData";
import { getBreadcrumbs } from "@/lib/breadcrumbs";
import { page } from "@/lib/datocms";
import { ModularContent } from "@/src/components/ModularContent";

export async function generateMetadata(): Promise<Metadata> {
  const content = (await page("homepage")) as PageQuery;
  const seo = content.page?.seo;

  const nextSeo = toNextMetadata(seo as SeoOrFaviconTag[]);

  return nextSeo;
}

export default async function Page() {
  const content = (await page("homepage")) as PageQuery;

  return (
    <ModularContent
      content={content}
      blockData={await getBlockData(content)}
      pageContentType="page"
      breadcrumbs={await getBreadcrumbs("/")}
    />
  );
}
