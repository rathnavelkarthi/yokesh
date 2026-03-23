import type { Metadata, Viewport } from "next";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-dm-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yokeshraj Venkatesan | Official Campaign Platform",
  description:
    "Register your verified support for Yokeshraj Venkatesan. Secure, Aadhaar-verified, one person one vote.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0f1a3c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${dmSerif.variable}`}>
      <body className="font-sans min-h-screen bg-[var(--background)] text-[var(--foreground)] antialiased bg-pattern noise-overlay">
        <main className="min-h-screen">{children}</main>
        <Toaster
          position="top-center"
          toastOptions={{
            className: "glass-card !border-[var(--border)] !text-[var(--foreground)]",
          }}
        />
      </body>
    </html>
  );
}
