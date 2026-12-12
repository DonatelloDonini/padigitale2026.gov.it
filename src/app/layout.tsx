import type { Metadata } from "next";
import { Lora, Roboto_Mono, Titillium_Web } from "next/font/google";

import "./globals.scss";

// Configurazione font ottimizzata
const titilliumWeb = Titillium_Web({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
  display: "swap",
  preload: true,
  variable: "--font-titillium-web",
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-roboto-mono",
});

const lora = Lora({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-lora",
});

import type {
  AllDatisQuery,
  AllEnteBeneficiariosQuery,
  AllEntePromotoresQuery,
  AllFaqsQuery,
  AllGuidelinesQuery,
  AllMisurasQuery,
  AllNewsQuery,
  AllPagesQuery,
  AllResourcesQuery,
  AllSupportosQuery,
  AllUpdatesQuery,
  FooterQuery,
  HeaderQuery,
} from "@/graphql/generated";
import {
  getAllDatis,
  getAllEnteBeneficiarios,
  getAllEntePromotores,
  getAllFaqs,
  getAllGuidelines,
  getAllMisuras,
  getAllNews,
  getAllPages,
  getAllResources,
  getAllSupportos,
  getAllUpdates,
  getFooter,
  getHeader,
} from "@/lib/datocms";
import AgentforceMessaging from "@/src/components/AgentforceMessaging";
import Footer from "@/src/components/footer";
import Header from "@/src/components/header";
import WebAnalyticsItalia from "@/src/components/WebAnalyticsItalia";
import { PagesProvider } from "@/src/contexts/PagesContext";

export const metadata: Metadata = {
  title: "PA digitale 2026",
  description:
    "Trova gli avvisi di finanziamento per la transizione digitale della tua amministrazione, gestisci i progetti e richiedi assistenza in modo semplice e rapido.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const footerProps = (await getFooter()) as FooterQuery;
  const headerProps = (await getHeader()) as HeaderQuery;
  const pages = (await getAllPages()) as AllPagesQuery;
  const faqs = (await getAllFaqs()) as AllFaqsQuery;
  const supportos = (await getAllSupportos()) as AllSupportosQuery;
  const news = (await getAllNews()) as AllNewsQuery;
  const resources = (await getAllResources()) as AllResourcesQuery;
  const misuras = (await getAllMisuras()) as AllMisurasQuery;
  const enteBeneficiarios =
    (await getAllEnteBeneficiarios()) as AllEnteBeneficiariosQuery;
  const entePromotores =
    (await getAllEntePromotores()) as AllEntePromotoresQuery;
  const updates = (await getAllUpdates()) as AllUpdatesQuery;
  const datis = (await getAllDatis()) as AllDatisQuery;
  const guidelines = (await getAllGuidelines()) as AllGuidelinesQuery;

  return (
    <html lang="it">
      <body
        className={`${titilliumWeb.variable} ${robotoMono.variable} ${lora.variable}`}
      >
        <PagesProvider
          pages={pages}
          faqs={faqs}
          supportos={supportos}
          news={news}
          resources={resources}
          enteBeneficiarios={enteBeneficiarios}
          entePromotores={entePromotores}
          misuras={misuras}
          updates={updates}
          datis={datis}
          guidelines={guidelines}
        >
          <Header props={headerProps} />
          <main id={"main"}>{children}</main>
          <Footer props={footerProps} />
        </PagesProvider>
        <AgentforceMessaging />
        <WebAnalyticsItalia />
      </body>
    </html>
  );
}
