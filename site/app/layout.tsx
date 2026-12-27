import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Karina Alie — Chinese Restaurant Since 1992",
  description: "Authentic Chinese flavors, time-honored culinary craft, and contemporary hospitality since 1992.",
  icons: {
    icon: [{ url: "/ka-32.png", sizes: "32x32", type: "image/png" }, { url: "/ka-64.png", sizes: "64x64", type: "image/png" }],
    shortcut: "/ka-64.png",
    apple: "/ka-192.png",
  },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

const preferences = `(function () {
  try {
    var r=document.documentElement, theme=localStorage.getItem('karina-theme');
    r.dataset.theme=theme==='dark'||(!theme&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light';
    r.lang=localStorage.getItem('karina-language')==='en'?'en':'id';
  } catch(e) {}
})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferences }} />
        <link rel="preload" href="/fonts/cormorant.woff" as="font" type="font/woff" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/dm-sans.woff" as="font" type="font/woff" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
