import type { Metadata } from "next";


import "@/app/globals.css";

import { QueryProvider } from "@/components/providers/query-provider";
import { ToasterProvider } from "@/components/providers/toaster-provider";
import { PwaRegister } from "@/components/pwa-register";


export const metadata: Metadata = {
  title: {
    default: "KD POS",
    template: "%s | KD POS",
  },

  description:
    "Kitchen Diaries restaurant management and POS system.",
};

type RootLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function RootLayout({
  children,
}: RootLayoutProps) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <QueryProvider>

          <PwaRegister />

          {children}

          <ToasterProvider />
        </QueryProvider>

      </body>
    </html>
  );
}