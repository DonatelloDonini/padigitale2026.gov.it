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

import type { FooterQuery, HeaderQuery } from "@/graphql/generated";
import { getFooter, getHeader } from "@/lib/datocms";
import AgentforceMessaging from "@/src/components/AgentforceMessaging";
import Footer from "@/src/components/footer";
import Header from "@/src/components/header";
import WebAnalyticsItalia from "@/src/components/WebAnalyticsItalia";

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

  return (
    // Bootstrap Italia sets `scroll-behavior: smooth` on :root; this attribute
    // lets Next.js turn it off during route transitions, so client-side
    // navigations land on the new page (or its #anchor) without animating.
    <html lang="it" data-scroll-behavior="smooth">
      <body
        className={`${titilliumWeb.variable} ${robotoMono.variable} ${lora.variable}`}
      >
        <Header props={headerProps} />
        <main id={"main"}>{children}</main>
        <Footer props={footerProps} />
        <AgentforceMessaging />
        <WebAnalyticsItalia />
      </body>
    </html>
  );
}
