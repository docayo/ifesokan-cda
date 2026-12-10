import type { Metadata } from "next";
import "./globals.css";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ifesokan CDA",
  description: "Ifesokan Community Development Association Portal",
  icons: {
    icon: "/banner.png",
    shortcut: "/banner.png",
    apple: "/banner.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <link rel="manifest" href="/manifest.json" />
<meta name="theme-color" content="#fbbf24" />      <script dangerouslySetInnerHTML={{__html: `
        if ('serviceWorker' in navigator) {
          window.addEventListener('load', function() {
            navigator.serviceWorker.register('/sw.js').then(
              function(registration) {
                console.log('Service Worker registration successful');
              },
              function(err) {
                console.log('Service Worker registration failed: ', err);
              }
            );
          });
        }
      `}} />
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}




