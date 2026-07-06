import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: 'Nexcart - AI-Powered Shopping for India',
  description: 'Shop curated Indian marketplace products with AI assistance, INR pricing, UPI-ready checkout, and fast local delivery.',
  keywords: 'india ecommerce, ai shopping, online store india, upi checkout, customer service',
  authors: [{ name: 'Nexcart Team' }],
  creator: 'Nexcart',
  publisher: 'Nexcart',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://nexcart.com',
    title: 'Nexcart - AI-Powered Shopping for India',
    description: 'Shop curated Indian marketplace products with AI assistance, INR pricing, UPI-ready checkout, and fast local delivery.',
    siteName: 'Nexcart',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nexcart - AI-Powered Shopping for India',
    description: 'Shop curated Indian marketplace products with AI assistance, INR pricing, UPI-ready checkout, and fast local delivery.',
    creator: '@nexcart',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans" suppressHydrationWarning>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
