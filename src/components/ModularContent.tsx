import type {
  AccordionsFilterRecord,
  BannerRecord,
  BloccoGraficoRecord,
  CardsGridAnnouncementRecord,
  CardsGridAttachmentRecord,
  CardsGridGenericRecord,
  CardsGridGuidelineRecord,
  CardsGridImagesFragmentFragment,
  CardsGridNewsRecord,
  CardsGridResourceRecord,
  CardsGridServiceRecord,
  CardsListFilterRecord,
  DatiContentFragment,
  FaqContentFragment,
  FormAssistanceRecord,
  FormNewsletterRecord,
  FormToRecord,
  HeroRecord,
  HeroSearchRecord,
  ImageTextColumnRecord,
  ImmagineRecord,
  InstantSearchFaqRecord,
  LayoutSidebarFilterFragmentFragment,
  LayoutSidebarFragmentFragment,
  NewsContentFragment,
  PageContentFragment,
  ResourceContentFragment,
  RichTextSectionFragmentFragment,
  SelectGraficoRecord,
  SplitBannerRecord,
  SupportoContentFragment,
  TableListFaqRecord,
  TableListRecord,
  TableListUpdateRecord,
  TabsWrapRecord,
  TextBicolumnRecord,
  TextColumnRecord,
  TimelineRecord,
  VideoPlayerRecord,
} from "@/graphql/generated";
import type { BlockData } from "@/lib/blockData";
import type { BreadcrumbItem } from "@/lib/breadcrumbs";
import { AccordionsFilter } from "@/src/components/AccordionsFilter";
import { Banner } from "@/src/components/Banner";
import { BloccoGrafico } from "@/src/components/BloccoGrafico";
import { CardsGrid } from "@/src/components/CardsGrid";
import { CardsGridImages } from "@/src/components/CardsGridImages";
import { CardsListFilter } from "@/src/components/CardsListFilter";
import { FormNewsletter } from "@/src/components/FormNewsletter";
import { FormTo } from "@/src/components/FormTo";
import { Hero } from "@/src/components/Hero";
import { HeroSearch } from "@/src/components/HeroSearch";
import { HeroWithData } from "@/src/components/HeroWithData";
import { ImageTextColumn } from "@/src/components/ImageTextColumn";
import { Immagine } from "@/src/components/Immagine";
import { InstantSearchFaq } from "@/src/components/InstantSearchFaq";
import { LayoutSidebar } from "@/src/components/LayoutSidebar";
import { LayoutSidebarFilter } from "@/src/components/LayoutSidebarFilter";
import { RichTextSection } from "@/src/components/RichTextSection";
import { SelectGrafico } from "@/src/components/SelectGrafico";
import { SplitBanner } from "@/src/components/SplitBanner";
import { TableList } from "@/src/components/TableList";
import { TableListFaq } from "@/src/components/TableListFaq";
import { TableListUpdates } from "@/src/components/TableListUpdates";
import { TabsWrap } from "@/src/components/TabsWrap";
import { TextBicolumn } from "@/src/components/TextBicolumn";
import { TextColumn } from "@/src/components/TextColumn";
import { Timeline } from "@/src/components/Timeline";
import { UpdateDate } from "@/src/components/UpdateDate";
import { VideoPlayer } from "@/src/components/VideoPlayer";
import { BreadcrumbsProvider } from "@/src/contexts/BreadcrumbsContext";
import { PageContentTypeProvider } from "@/src/contexts/PageContentTypeContext";
import { PagesProvider } from "@/src/contexts/PagesContext";
import { FormAssistenza } from "./FormAssistenza";
import { FormValutazione } from "./FormValutazione";
import FragmentRedirect from "./FragmentRedirect";

type ModularContentProps =
  | {
      content: { page: PageContentFragment | null };
      pageContentType: "page";
      breadcrumbs: BreadcrumbItem[];
      blockData: BlockData;
    }
  | {
      content: { page: FaqContentFragment };
      pageContentType: "faq";
      breadcrumbs: BreadcrumbItem[];
      blockData: BlockData;
    }
  | {
      content: { page: NewsContentFragment };
      pageContentType: "news";
      breadcrumbs: BreadcrumbItem[];
      blockData: BlockData;
    }
  | {
      content: { page: ResourceContentFragment };
      pageContentType: "resource";
      breadcrumbs: BreadcrumbItem[];
      blockData: BlockData;
    }
  | {
      content: {
        page: SupportoContentFragment | PageContentFragment;
      };
      pageContentType: "supporto";
      breadcrumbs: BreadcrumbItem[];
      blockData: BlockData;
    }
  | {
      content: { page: DatiContentFragment };
      pageContentType: "dati";
      breadcrumbs: BreadcrumbItem[];
      blockData: BlockData;
    };

// Server Component: each client block is a separate client reference, so a
// page only loads the JavaScript of the blocks it renders. Do not add
// "use client" here; mark the individual blocks instead.
export function ModularContent({
  content,
  pageContentType,
  breadcrumbs,
  blockData,
}: ModularContentProps) {
  const { page } = content;
  const faq = pageContentType === "faq" ? content.page : null;
  const customUpdateDate =
    page && "customUpdateDate" in page ? page.customUpdateDate : null;

  return (
    <BreadcrumbsProvider value={breadcrumbs}>
      <PagesProvider value={blockData}>
        <PageContentTypeProvider value={pageContentType}>
          <FragmentRedirect />
          {/* 
        FAQ pages ALWAYS have a HeroWithData as first element in the body 
        that is populated by the CMS page data automatically 
      */}
          {faq && (
            <HeroWithData
              props={{
                _createdAt: faq._createdAt,
                _updatedAt: faq._updatedAt,
                title: faq.title,
                updateDate: faq.customUpdateDate,
                argomento: faq.category,
                misura: faq.misura,
                beneficiari: faq.beneficiari,
              }}
            />
          )}
          {page?.body.map((el) => {
            switch (el.__typename) {
              case "HeroRecord":
                return <Hero key={el.id} props={el as HeroRecord} />;
              case "SplitBannerRecord":
                return (
                  <SplitBanner key={el.id} props={el as SplitBannerRecord} />
                );
              case "BannerRecord":
                return <Banner key={el.id} props={el as BannerRecord} />;
              case "RichTextSectionRecord":
                return (
                  <RichTextSection
                    key={el.id}
                    props={el as RichTextSectionFragmentFragment}
                  />
                );
              case "VideoPlayerRecord":
                return (
                  <VideoPlayer key={el.id} props={el as VideoPlayerRecord} />
                );
              case "CardsGridGenericRecord":
                return (
                  <CardsGrid key={el.id} props={el as CardsGridGenericRecord} />
                );
              case "CardsGridAttachmentRecord":
                return (
                  <CardsGrid
                    key={el.id}
                    props={el as CardsGridAttachmentRecord}
                  />
                );
              case "CardsGridServiceRecord":
                return (
                  <CardsGrid key={el.id} props={el as CardsGridServiceRecord} />
                );
              case "CardsGridResourceRecord":
                return (
                  <CardsGrid
                    key={el.id}
                    props={el as CardsGridResourceRecord}
                  />
                );
              case "CardsGridAnnouncementRecord":
                return (
                  <CardsGrid
                    key={el.id}
                    props={el as CardsGridAnnouncementRecord}
                  />
                );
              case "CardsGridNewsRecord":
                return (
                  <CardsGrid key={el.id} props={el as CardsGridNewsRecord} />
                );
              case "CardsGridGuidelineRecord":
                return (
                  <CardsGrid
                    key={el.id}
                    props={el as CardsGridGuidelineRecord}
                  />
                );
              case "CardsGridImageRecord":
                return (
                  <CardsGridImages
                    key={el.id}
                    props={el as CardsGridImagesFragmentFragment}
                  />
                );
              case "LayoutSidebarRecord":
                return (
                  <LayoutSidebar
                    key={el.id}
                    props={el as LayoutSidebarFragmentFragment}
                  />
                );
              case "LayoutSidebarFilterRecord":
                return (
                  <LayoutSidebarFilter
                    key={el.id}
                    props={el as LayoutSidebarFilterFragmentFragment}
                  />
                );
              case "TableListRecord":
                return <TableList key={el.id} props={el as TableListRecord} />;
              case "TableListFaqRecord":
                return (
                  <TableListFaq key={el.id} props={el as TableListFaqRecord} />
                );
              case "AccordionsFilterRecord":
                return (
                  <AccordionsFilter
                    key={el.id}
                    props={el as AccordionsFilterRecord}
                  />
                );
              case "TableListUpdateRecord":
                return (
                  <TableListUpdates
                    key={el.id}
                    props={el as TableListUpdateRecord}
                  />
                );
              case "CardsListFilterRecord":
                return (
                  <CardsListFilter
                    key={el.id}
                    props={el as CardsListFilterRecord}
                  />
                );
              case "HeroSearchRecord":
                return (
                  <HeroSearch key={el.id} props={el as HeroSearchRecord} />
                );
              case "InstantSearchFaqRecord":
                return (
                  <InstantSearchFaq
                    key={el.id}
                    props={el as InstantSearchFaqRecord}
                  />
                );
              case "BloccoGraficoRecord":
                return (
                  <BloccoGrafico
                    key={el.id}
                    props={el as BloccoGraficoRecord}
                  />
                );
              case "SelectGraficoRecord":
                return (
                  <SelectGrafico
                    key={el.id}
                    props={el as SelectGraficoRecord}
                  />
                );
              case "TabsWrapRecord":
                return <TabsWrap key={el.id} props={el as TabsWrapRecord} />;
              case "FormNewsletterRecord":
                return (
                  <FormNewsletter
                    key={el.id}
                    props={el as FormNewsletterRecord}
                  />
                );
              case "FormToRecord":
                return <FormTo key={el.id} props={el as FormToRecord} />;
              case "FormAssistanceRecord":
                return (
                  <FormAssistenza
                    key={el.id}
                    props={el as FormAssistanceRecord}
                  />
                );
              case "ImageTextColumnRecord":
                return (
                  <ImageTextColumn
                    key={el.id}
                    props={el as ImageTextColumnRecord}
                  />
                );
              case "TextColumnRecord":
                return (
                  <TextColumn key={el.id} props={el as TextColumnRecord} />
                );
              case "TextBicolumnRecord":
                return (
                  <TextBicolumn key={el.id} props={el as TextBicolumnRecord} />
                );
              case "TimelineRecord":
                return <Timeline key={el.id} props={el as TimelineRecord} />;
              case "ImmagineRecord":
                return <Immagine key={el.id} props={el as ImmagineRecord} />;
              default:
                return null;
            }
          })}
          {customUpdateDate && <UpdateDate date={customUpdateDate} />}
          {page?.nascondiValutazione === false && page.id && (
            <FormValutazione id={page.id} />
          )}
        </PageContentTypeProvider>
      </PagesProvider>
    </BreadcrumbsProvider>
  );
}
