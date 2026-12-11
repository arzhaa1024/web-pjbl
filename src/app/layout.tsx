import type { Metadata } from "next";
import "./globals.css";
import { PreferencesProvider } from "@/components/PreferencesProvider";

export const metadata: Metadata = {
  title: "PjBL.id — Jurusan Teknik Informatika dan Komputer",
  description:
    "Platform pemantauan Project-Based Learning (PjBL) khusus Jurusan Teknik Informatika dan Komputer (Prodi Teknik Komputer dan Jaringan & Teknik Multimedia dan Jaringan).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
        className="bg-white text-[#111318] antialiased selection:bg-[#D4FF4F] selection:text-[#111318] transition-colors duration-200"
      >
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
