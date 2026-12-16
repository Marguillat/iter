import type { Metadata, Viewport } from "next"

import "./globals.css"

export const metadata: Metadata = {
  title: { default: "Iter – Digital Passport", template: "%s · Iter" },
  description: "Créez et gérez les passeports numériques de vos produits.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
}

export const viewport: Viewport = {
  themeColor: "#1c1c1c",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}
