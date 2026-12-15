import { Inter, JetBrains_Mono } from 'next/font/google'
import localFont from 'next/font/local'

import { siteOrigin } from '@/lib/site-origin'
import '@/styles/work.css'

/* Alec's personal portfolio has its own root layout: its nav is his name,
   Work, About and Contact, not the AMWARE site header, and nothing else on
   the page competes with the work. */

const sans = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
})

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
})

const display = localFont({
  src: '../../components/asset/Layer/Layer.ttf',
  variable: '--font-display',
  display: 'swap',
})

export const metadata = {
  metadataBase: new URL(siteOrigin),
}

export const viewport = {
  themeColor: '#09090B',
  colorScheme: 'dark',
}

export default function PortfolioLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} ${display.variable}`}
    >
      <body className="wk-root" style={{ margin: 0 }}>
        <a href="#main" className="wk-skip">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
