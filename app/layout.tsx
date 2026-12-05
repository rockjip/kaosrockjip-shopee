import type { Metadata, Viewport } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"
import "./globals.css"

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Gudang Kaos Rockjip — Katalog Kaos Band, Topi & Hoodie",
  description:
    "Katalog kaos musik, adventure, anime, racing, topi, dan hoodie Gudang Kaos Rockjip. Pesan langsung via WhatsApp atau checkout di Shopee.",
}

export const viewport: Viewport = {
  themeColor: "#0b1220",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} bg-background antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  )
}
