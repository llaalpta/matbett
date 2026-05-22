import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

import { Providers } from "@/components/providers";
import { AppMainScrollArea } from "@/components/ui/app-main-scroll-area";
import { AppNavigation } from "@/components/ui/app-navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MatBett - Matched Betting Manager",
  description: "Administra tus promociones y apuestas de matched betting",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MatBett",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    apple: "/icon-192x192.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-dvh overflow-hidden">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-background text-foreground h-dvh overflow-hidden antialiased`}
      >
        <Providers>
          <div className="flex h-dvh min-h-0 flex-col overflow-hidden lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
            <AppNavigation />
            <main className="min-h-0 min-w-0 flex-1 overflow-hidden bg-muted/20">
              <AppMainScrollArea>
                <div className="flex h-full min-h-0 w-full min-w-0 max-w-[1600px] flex-col px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
                  {children}
                </div>
              </AppMainScrollArea>
            </main>
          </div>
        </Providers>
        <Script id="sw-register" strategy="afterInteractive">
          {`
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', function() {
                navigator.serviceWorker.register('/sw.js')
                  .then(function(registration) {
                    console.log('SW registered: ', registration);
                  }, function(registrationError) {
                    console.log('SW registration failed: ', registrationError);
                  });
              });
            }
          `}
        </Script>
      </body>
    </html>
  );
}
