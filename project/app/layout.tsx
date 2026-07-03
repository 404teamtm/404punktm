import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Press_Start_2P, VT323 } from 'next/font/google'
import './globals.css'
import { Web3Provider } from '@/components/providers/Web3Provider'
import { Header } from '@/components/layout/Header'
import { Taskbar } from '@/components/layout/Taskbar'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})
const pressStart = Press_Start_2P({ variable: '--font-press-start', weight: '400', subsets: ['latin'] })
const vt323 = VT323({ variable: '--font-vt323', weight: '400', subsets: ['latin'] })

export const metadata: Metadata = {
  title: '404 Punk — NFT Platform on Ethereum',
  description: 'Premium NFT collection with Burn Lab, Explorer, and Leaderboard on Ethereum Network.',
  generator: 'v0.app',
  openGraph: {
    title: '404 Punk',
    description: 'Premium NFT Platform with Burn Lab on Ethereum',
    url: 'https://404punk.xyz',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#080808',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${pressStart.variable} ${vt323.variable} bg-background`}>
      <body className="font-sans antialiased bg-background text-foreground min-h-screen">
        <Web3Provider>
          <Header />
          <main className="pb-20 pt-4 px-3 sm:px-4 md:px-6 max-w-7xl mx-auto w-full">
            {children}
          </main>
          <Taskbar />
        </Web3Provider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
