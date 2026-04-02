import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/context'
import Header from '@/components/Header'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: {
    default: 'ARBCopilot - AI-Powered Arbitration',
    template: '%s | ARBCopilot'
  },
  description: 'Decentralized disputes, resolved in minutes. AI-powered arbitration protocol for Web3.',
  keywords: ['arbitration', 'web3', 'disputes', 'AI', 'blockchain', 'ethereum', 'arbitrum'],
  authors: [{ name: 'ARBCopilot Team' }],
  creator: 'ARBCopilot',
  publisher: 'ARBCopilot',
  metadataBase: new URL('https://arbcopilot.xyz'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://arbcopilot.xyz',
    title: 'ARBCopilot - AI-Powered Arbitration',
    description: 'Decentralized disputes, resolved in minutes. AI-powered arbitration protocol for Web3.',
    siteName: 'ARBCopilot',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ARBCopilot - AI-Powered Arbitration',
      }
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ARBCopilot - AI-Powered Arbitration',
    description: 'Decentralized disputes, resolved in minutes. AI-powered arbitration protocol for Web3.',
    creator: '@arbcopilot',
    images: ['/og-image.png'],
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
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0A1628' },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-inter antialiased`}>
        <Providers>
          <div className="relative min-h-screen bg-background">
            {/* Background pattern */}
            <div className="absolute inset-0 bg-grid-pattern opacity-5" />
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
            
            {/* Header */}
            <Header />
            
            {/* Main content */}
            <main className="relative">
              {children}
            </main>
            
            {/* Footer */}
            <footer className="relative border-t border-border bg-card/50 backdrop-blur-sm">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold gradient-text">ARBCopilot</h3>
                    <p className="text-muted text-sm leading-relaxed">
                      AI-powered arbitration protocol for Web3. Resolving disputes with speed, 
                      transparency, and fairness.
                    </p>
                    <div className="flex space-x-4">
                      <a 
                        href="https://twitter.com/arbcopilot" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-muted hover:text-primary transition-colors duration-200"
                      >
                        Twitter
                      </a>
                      <a 
                        href="https://github.com/arbcopilot" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-muted hover:text-primary transition-colors duration-200"
                      >
                        GitHub
                      </a>
                      <a 
                        href="https://discord.gg/arbcopilot" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-muted hover:text-primary transition-colors duration-200"
                      >
                        Discord
                      </a>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="text-foreground font-medium">Protocol</h4>
                    <ul className="space-y-2 text-sm text-muted">
                      <li>
                        <a href="/disputes" className="hover:text-primary transition-colors duration-200">
                          Browse Disputes
                        </a>
                      </li>
                      <li>
                        <a href="/disputes/new" className="hover:text-primary transition-colors duration-200">
                          Create Dispute
                        </a>
                      </li>
                      <li>
                        <a href="/dashboard" className="hover:text-primary transition-colors duration-200">
                          Dashboard
                        </a>
                      </li>
                    </ul>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="text-foreground font-medium">Resources</h4>
                    <ul className="space-y-2 text-sm text-muted">
                      <li>
                        <a 
                          href="https://docs.arbcopilot.xyz" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="hover:text-primary transition-colors duration-200"
                        >
                          Documentation
                        </a>
                      </li>
                      <li>
                        <a 
                          href="https://github.com/arbcopilot/protocol" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="hover:text-primary transition-colors duration-200"
                        >
                          Smart Contracts
                        </a>
                      </li>
                      <li>
                        <a href="/privacy" className="hover:text-primary transition-colors duration-200">
                          Privacy Policy
                        </a>
                      </li>
                      <li>
                        <a href="/terms" className="hover:text-primary transition-colors duration-200">
                          Terms of Service
                        </a>
                      </li>
                    </ul>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="text-foreground font-medium">Network</h4>
                    <ul className="space-y-2 text-sm text-muted">
                      <li className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                        <span>Arbitrum One</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-secondary rounded-full animate-pulse" />
                        <span>Ethereum</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-muted rounded-full" />
                        <span>More chains soon</span>
                      </li>
                    </ul>
                  </div>
                </div>
                
                <div className="border-t border-border mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
                  <p className="text-sm text-muted">
                    © 2024 ARBCopilot. All rights reserved.
                  </p>
                  <p className="text-sm text-muted">
                    Built on Arbitrum with ❤️
                  </p>
                </div>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  )
}