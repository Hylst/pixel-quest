import type React from "react"
import type { Metadata } from "next"
import { pressStart, vt323 } from "./fonts"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL("https://games.hylst.fr"),
  title: "Pixel Quest : le vieux geek piégé dans ses jeux",
  description:
    "Gérard, 62 ans, retraité et nostalgique, se retrouve piégé dans ses jeux préférés. Une aventure interactive rétro, textuelle et tactile, en six chapitres.",
  authors: [{ name: "Geoffroy Streit (Hylst)" }],
  creator: "Geoffroy Streit (Hylst)",
  openGraph: {
    title: "Pixel Quest : le vieux geek piégé dans ses jeux",
    description:
      "Gérard, 62 ans, retraité et nostalgique, se retrouve piégé dans ses jeux préférés. Une aventure interactive rétro en six chapitres.",
    url: "https://games.hylst.fr/pixel-quest/",
    siteName: "Hylst Games",
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: "/pixel-quest/og-image.png",
        width: 1200,
        height: 630,
        alt: "Pixel Quest, aventure interactive rétro",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pixel Quest : le vieux geek piégé dans ses jeux",
    description:
      "Gérard, 62 ans, retraité et nostalgique, se retrouve piégé dans ses jeux préférés. Une aventure interactive rétro en six chapitres.",
    images: ["/pixel-quest/og-image.png"],
  },
  alternates: {
    canonical: "https://games.hylst.fr/pixel-quest/",
  },
  icons: {
    icon: [
      {
        url: "/pixel-quest/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/pixel-quest/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    apple: "/pixel-quest/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <head>
        <meta property="og:image:type" content="image/png" />
      </head>
      <body className={`${pressStart.variable} ${vt323.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
