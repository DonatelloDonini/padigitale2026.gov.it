import type { BreadcrumbTitlesQuery } from "@/graphql/generated";
import { getBreadcrumbTitles } from "@/lib/datocms";

export type BreadcrumbItem = {
  title: string;
  href: string;
  isActive: boolean;
};

export function buildBreadcrumbs(
  pathname: string,
  titles: BreadcrumbTitlesQuery,
): BreadcrumbItem[] {
  const { allPages, allFaqs, allNews, allResources, allSupportos, allDatis } =
    titles;

  // Cerca prima una corrispondenza esatta, poi una parziale, tra le pagine normali
  const findPage = (segment: string) => {
    let page = allPages.find((p) => p.slug === segment);

    // Se non trova una corrispondenza esatta, cerca una corrispondenza parziale
    if (!page) {
      page = allPages.find((p) => p.slug?.endsWith(`/${segment}`));
    }

    return page;
  };

  const pathSegments = pathname.split("/").filter(Boolean);

  const items: BreadcrumbItem[] = [
    { title: "Home", href: "/", isActive: pathname === "/" },
  ];

  let currentPath = "";
  for (const segment of pathSegments) {
    currentPath += `/${segment}`;

    // Cerca la pagina in base al tipo di contenuto
    let pageTitle: string | undefined;

    // Se è l'ultimo segmento (pagina foglia), usa la logica specifica per il tipo di contenuto
    if (segment === pathSegments[pathSegments.length - 1]) {
      switch (true) {
        case currentPath.includes("domande-frequenti/"): {
          const faqPage = allFaqs.find((p) => p.slug === currentPath.slice(1));
          pageTitle = faqPage?.title || undefined;
          break;
        }

        case currentPath.includes("notizie/"): {
          const newsPage = allNews.find((p) => p.slug === currentPath.slice(1));
          pageTitle = newsPage?.title || undefined;
          break;
        }

        case currentPath.includes("guide-e-risorse/"): {
          const resourcePage = allResources.find(
            (p) => p.slug === currentPath.slice(1),
          );
          pageTitle = resourcePage?.title || undefined;
          break;
        }

        case currentPath.includes("supporto/"): {
          // Qui puoi aggiungere eccezioni future se necessario
          const supportPage = allSupportos.find(
            (p) => p.slug === currentPath.slice(1),
          );
          pageTitle = supportPage?.title || undefined;
          break;
        }

        case currentPath.includes("open-data") ||
          currentPath.includes("dati"): {
          const datiPage = allDatis.find(
            (p) => p.slug === currentPath.slice(1),
          );
          pageTitle = datiPage?.title || undefined;
          break;
        }

        default: {
          const normalPage = allPages.find(
            (p) => p.slug === currentPath.slice(1),
          );
          pageTitle = normalPage?.title || undefined;
          break;
        }
      }
    } else {
      // Per le pagine intermedie, cerca in base al contesto del percorso

      // Se siamo nel contesto di guide-e-risorse, cerca anche nelle risorse
      if (currentPath.includes("guide-e-risorse/")) {
        // Prima cerca nelle risorse
        const resource = allResources.find(
          (r) => r.slug === currentPath.slice(1),
        );

        // Se non trova nelle risorse, cerca nelle pagine normali
        if (!resource) {
          pageTitle = findPage(segment)?.title || undefined;
        } else {
          pageTitle = resource.title || undefined;
        }
      } else if (currentPath.includes("supporto/")) {
        // Qui puoi aggiungere eccezioni future se necessario
        const supportPage = allSupportos.find(
          (p) => p.slug === currentPath.slice(1),
        );
        if (!supportPage) {
          pageTitle = findPage(segment)?.title || undefined;
        } else {
          pageTitle = supportPage.title || undefined;
        }
      } else if (
        currentPath.includes("open-data") ||
        currentPath.includes("dati")
      ) {
        const datiPage = allDatis.find((p) => p.slug === currentPath.slice(1));
        pageTitle = datiPage?.title || undefined;
        if (!pageTitle) {
          pageTitle = findPage(segment)?.title || undefined;
        }
      } else {
        // Per altri contesti, usa sempre le pagine normali
        pageTitle = findPage(segment)?.title || undefined;
      }
    }

    if (pageTitle) {
      items.push({
        title: pageTitle,
        href: currentPath,
        isActive: currentPath === pathname,
      });
    } else {
      // Fallback: usa il segmento formattato se non troviamo il titolo
      const formattedSegment = segment
        .replace(/-/g, " ")
        .replace(/^\w/, (l) => l.toUpperCase())
        .toLowerCase()
        .replace(/^\w/, (l) => l.toUpperCase());
      items.push({
        title: formattedSegment,
        href: currentPath,
        isActive: currentPath === pathname,
      });
    }
  }

  return items;
}

export async function getBreadcrumbs(
  pathname: string,
): Promise<BreadcrumbItem[]> {
  const titles = await getBreadcrumbTitles();
  return buildBreadcrumbs(pathname, titles);
}
