// frontend/src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";
import { Header } from "@/components/layout/Header";
// import Header from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "EzGadgets — Gaming Accessories Store",
    template: "%s | EzGadgets",
  },
  description:
    "Bangladesh's trusted gaming accessories store. Shop keyboards, mice, headsets, monitors and more.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className} style={{ backgroundColor: "#0A0A0A", color: "#FFFFFF" }}>
        <Providers>
          <Header />
          <CartDrawer />
          <main style={{ minHeight: "100vh" }}>{children}</main>
          <Footer />
          <Toaster
            position="bottom-right"
            theme="dark"
            toastOptions={{
              style: {
                background: "#1A1A1A",
                border: "1px solid #27272A",
                color: "#FFFFFF",
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}