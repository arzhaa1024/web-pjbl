import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PJBL Campus — Smart Project-Based Learning Monitoring",
  description:
    "Platform modern pemantauan Project-Based Learning (PjBL) kampus dengan Logbook harian, Smart Link Resource Vault, absensi mingguan, dan Streak Api motivasi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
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
        className="bg-white text-[#111318] antialiased selection:bg-[#D4FF4F] selection:text-[#111318]"
      >
        {children}
      </body>
    </html>
  );
}
