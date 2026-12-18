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
  FooterQuery,
  HeaderQuery,
  LayoutContextQuery,
} from "@/graphql/generated";
import { getFooter, getHeader, getLayoutContext } from "@/lib/datocms";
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
  const layoutContext = (await getLayoutContext()) as LayoutContextQuery;

  return (
    <html lang="it">
      <body
        className={`${titilliumWeb.variable} ${robotoMono.variable} ${lora.variable}`}
      >
        <PagesProvider data={layoutContext}>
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
