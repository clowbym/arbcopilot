'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAccount, useChainId } from 'wagmi'
import { Scale, Menu, X, ChevronDown, ExternalLink } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppKit } from '@reown/appkit/react'

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const pathname = usePathname()
  const { isConnected } = useAccount()
  const chainId = useChainId()
  const { open } = useAppKit()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Disputes', href: '/disputes' },
    { name: 'Dashboard', href: '/dashboard' },
    { 
      name: 'Resources',
      href: '#',
      submenu: [
        { name: 'Documentation', href: 'https://docs.arbcopilot.xyz', external: true },
        { name: 'GitHub', href: 'https://github.com/arbcopilot', external: true },
        { name: 'Discord', href: 'https://discord.gg/arbcopilot', external: true }
      ]
    }
  ]

  const isActivePath = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-background/80 backdrop-blur-xl border-b border-border' : 'bg-transparent'
    }`}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="relative">
              <Scale className="h-8 w-8 text-primary group-hover:scale-110 transition-transform duration-200" />
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl group-hover:bg-primary/30 transition-colors duration-200" />
            </div>
            <span className="text-xl font-bold gradient-text hidden sm:block">
              ARBCopilot
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navigation.map((item) => (
              <div key={item.name} className="relative group">
                {item.submenu ? (
                  <div>
                    <button className="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-muted hover:text-foreground transition-colors duration-200">
                      <span>{item.name}</span>
                      <ChevronDown className="h-4 w-4 group-hover:rotate-180 transition-transform duration-200" />
                    </button>
                    
                    {/* Submenu */}
                    <div className="absolute top-full left-0 mt-1 w-48 bg-card border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                      <div className="p-1">
                        {item.submenu.map((subItem) => (
                          <Link
                            key={subItem.name}
                            href={subItem.href}
                            target={subItem.external ? '_blank' : '_self'}
                            rel={subItem.external ? 'noopener noreferrer' : ''}
                            className="flex items-center justify-between w-full px-3 py-2 text-sm text-muted hover:text-foreground hover:bg-card-hover rounded transition-colors duration-200"
                          >
                            <span>{subItem.name}</span>
                            {subItem.external && <ExternalLink className="h-3 w-3" />}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <Link
                    href={item.href}
                    className={`px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                      isActivePath(item.href)
                        ? 'text-primary'
                        : 'text-muted hover:text-foreground'
                    }`}
                  >
                    {item.name}
                  </Link>
                )}
              </div>
            ))}
          </div>

          {/* Wallet Connection */}
          <div className="flex items-center space-x-4">
            {isConnected ? (
              <div className="flex items-center space-x-3">
                {/* Network Badge */}
                <div className="hidden sm:flex items-center px-3 py-1 bg-primary/20 text-primary text-xs font-medium rounded-full border border-primary/30">
                  <div className="w-2 h-2 bg-primary rounded-full mr-2 animate-pulse" />
                  {chainId === 42161 ? 'Arbitrum' : 
                   chainId === 421614 ? 'Arbitrum Sepolia' :
                   chainId === 1 ? 'Ethereum' : 
                   chainId === 11155111 ? 'Sepolia' : 'Unknown'}
                </div>
                
                {/* Wallet Button */}
                <button
                  onClick={() => open()}
                  className="btn-primary px-4 py-2 text-sm"
                >
                  Wallet
                </button>
              </div>
            ) : (
              <button
                onClick={() => open()}
                className="btn-primary px-6 py-2 text-sm"
              >
                Connect Wallet
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-muted hover:text-foreground transition-colors duration-200"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden border-t border-border"
            >
              <div className="py-4 space-y-2">
                {navigation.map((item) => (
                  <div key={item.name}>
                    {item.submenu ? (
                      <div className="space-y-2">
                        <div className="px-3 py-2 text-sm font-medium text-muted">
                          {item.name}
                        </div>
                        <div className="pl-6 space-y-1">
                          {item.submenu.map((subItem) => (
                            <Link
                              key={subItem.name}
                              href={subItem.href}
                              target={subItem.external ? '_blank' : '_self'}
                              rel={subItem.external ? 'noopener noreferrer' : ''}
                              className="flex items-center justify-between px-3 py-2 text-sm text-muted hover:text-foreground transition-colors duration-200"
                              onClick={() => setIsMenuOpen(false)}
                            >
                              <span>{subItem.name}</span>
                              {subItem.external && <ExternalLink className="h-3 w-3" />}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <Link
                        href={item.href}
                        className={`block px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                          isActivePath(item.href)
                            ? 'text-primary'
                            : 'text-muted hover:text-foreground'
                        }`}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        {item.name}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  )
}

export default Header