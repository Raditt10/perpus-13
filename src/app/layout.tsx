import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { AlertProvider } from "@/context/AlertContext";
import AlertContainer from "@/components/AlertContainer";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Perpus13",
  description: "Sistem Peminjaman Buku Perpustakaan Sekolah",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${nunito.variable} h-full antialiased font-sans`}
    >
      <body className="font-sans min-h-full flex flex-col text-gray-900 bg-white">
        <AlertProvider>
          <AlertContainer />
          {children}
        </AlertProvider>
      </body>
    </html>
  );
}
