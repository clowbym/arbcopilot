'use client'

import React, { useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  Shield, 
  Zap, 
  Users, 
  ArrowRight, 
  CheckCircle, 
  Clock, 
  DollarSign,
  FileCheck,
  Gavel,
  Bot
} from 'lucide-react'
import { useAccount } from 'wagmi'
import { useAppKit } from '@reown/appkit/react'
import { gsapAnimations } from '@/lib/animations'

const HomePage: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null)
  const statsRef = useRef<HTMLDivElement>(null)
  const featuresRef = useRef<HTMLDivElement>(null)
  const { isConnected } = useAccount()
  const { open } = useAppKit()

  useEffect(() => {
    // Hero animation
    if (heroRef.current) {
      gsapAnimations.heroEntrance([
        '.hero-title',
        '.hero-subtitle', 
        '.hero-buttons'
      ])
    }

    // Stats counter animation
    if (statsRef.current) {
      gsapAnimations.countUp('.stat-disputes', 1247, 2)
      gsapAnimations.countUp('.stat-volume', 2840000, 2.5)
      gsapAnimations.countUp('.stat-time', 8, 2)
      gsapAnimations.countUp('.stat-accuracy', 94, 2.2)
    }

    // Features stagger animation
    if (featuresRef.current) {
      gsapAnimations.staggerGrid('.feature-card', 0.5)
    }
  }, [])

  const features = [
    {
      icon: <Bot className="h-8 w-8 text-primary" />,
      title: "AI-Powered Arbitration",
      description: "Advanced AI agents analyze evidence and provide fair, unbiased verdicts in minutes, not months."
    },
    {
      icon: <Shield className="h-8 w-8 text-secondary" />,
      title: "Transparent & Secure",
      description: "All decisions are recorded on-chain with full transparency. Smart contracts ensure automatic execution."
    },
    {
      icon: <Zap className="h-8 w-8 text-primary" />,
      title: "Lightning Fast",
      description: "Resolve disputes in under 10 minutes on average. No more waiting months for traditional arbitration."
    },
    {
      icon: <DollarSign className="h-8 w-8 text-success" />,
      title: "Cost Effective",
      description: "Lower fees than traditional arbitration. Pay only what's fair with automated fee distribution."
    }
  ]

  const howItWorks = [
    {
      step: 1,
      title: "Create Dispute",
      description: "Submit your dispute with evidence and bond amount",
      icon: <FileCheck className="h-6 w-6 text-primary" />
    },
    {
      step: 2,
      title: "AI Analysis", 
      description: "AI agents review evidence and deliberate",
      icon: <Bot className="h-6 w-6 text-secondary" />
    },
    {
      step: 3,
      title: "Resolution",
      description: "Get your verdict and automatic fund distribution",
      icon: <Gavel className="h-6 w-6 text-success" />
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section ref={heroRef} className="relative pt-20 pb-20 lg:pt-32 lg:pb-32 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-secondary/10" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center">
            <motion.h1 
              className="hero-title text-5xl lg:text-7xl font-bold leading-tight mb-8"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <span className="gradient-text">Decentralized disputes,</span>
              <br />
              <span className="text-foreground">resolved in minutes</span>
            </motion.h1>
            
            <motion.p 
              className="hero-subtitle text-xl lg:text-2xl text-muted max-w-3xl mx-auto mb-12 leading-relaxed"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              AI-powered arbitration protocol that brings speed, transparency, and fairness 
              to Web3 disputes. No more waiting months for resolution.
            </motion.p>
            
            <motion.div 
              className="hero-buttons flex flex-col sm:flex-row gap-4 justify-center items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
            >
              {isConnected ? (
                <Link href="/disputes/new" className="btn-primary text-lg px-8 py-4">
                  Create Dispute
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              ) : (
                <button onClick={() => open()} className="btn-primary text-lg px-8 py-4">
                  Connect Wallet
                  <ArrowRight className="ml-2 h-5 w-5" />
                </button>
              )}
              
              <Link href="/disputes" className="btn-outline text-lg px-8 py-4">
                Browse Disputes
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section ref={statsRef} className="py-20 bg-card/30 backdrop-blur-sm border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl lg:text-5xl font-bold gradient-text mb-2">
                <span className="stat-disputes">0</span>
              </div>
              <div className="text-muted font-medium">Disputes Resolved</div>
            </div>
            
            <div className="text-center">
              <div className="text-4xl lg:text-5xl font-bold gradient-text mb-2">
                $<span className="stat-volume">0</span>K
              </div>
              <div className="text-muted font-medium">Total Volume</div>
            </div>
            
            <div className="text-center">
              <div className="text-4xl lg:text-5xl font-bold gradient-text mb-2">
                <span className="stat-time">0</span>min
              </div>
              <div className="text-muted font-medium">Avg Resolution Time</div>
            </div>
            
            <div className="text-center">
              <div className="text-4xl lg:text-5xl font-bold gradient-text mb-2">
                <span className="stat-accuracy">0</span>%
              </div>
              <div className="text-muted font-medium">AI Accuracy</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section ref={featuresRef} className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Why Choose <span className="gradient-text">ARBCopilot</span>
            </h2>
            <p className="text-xl text-muted max-w-2xl mx-auto">
              Experience the future of dispute resolution with our cutting-edge AI arbitration platform
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <motion.div 
                key={feature.title}
                className="feature-card card-glow p-8"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="p-3 bg-primary/10 rounded-xl">
                      {feature.icon}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-3 text-foreground">
                      {feature.title}
                    </h3>
                    <p className="text-muted leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-card/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-xl text-muted max-w-2xl mx-auto">
              Simple, transparent, and efficient dispute resolution in just three steps
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {howItWorks.map((item, index) => (
              <motion.div 
                key={item.step}
                className="text-center"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 + index * 0.2 }}
              >
                <div className="relative mb-8">
                  <div className="w-20 h-20 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                    {item.icon}
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {item.step}
                  </div>
                  {index < howItWorks.length - 1 && (
                    <div className="hidden md:block absolute top-10 left-full w-full h-0.5 bg-gradient-to-r from-primary to-secondary transform translate-x-4" />
                  )}
                </div>
                
                <h3 className="text-xl font-semibold mb-4 text-foreground">
                  {item.title}
                </h3>
                <p className="text-muted leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card-glow p-12 lg:p-16 text-center">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Ready to Resolve Your <span className="gradient-text">Dispute</span>?
            </h2>
            <p className="text-xl text-muted mb-8 max-w-2xl mx-auto leading-relaxed">
              Join thousands of users who trust ARBCopilot for fast, fair, and transparent 
              dispute resolution.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {isConnected ? (
                <>
                  <Link href="/disputes/new" className="btn-primary text-lg px-8 py-4">
                    Create Your First Dispute
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                  <Link href="/disputes" className="btn-outline text-lg px-8 py-4">
                    Explore Existing Disputes
                  </Link>
                </>
              ) : (
                <>
                  <button onClick={() => open()} className="btn-primary text-lg px-8 py-4">
                    Get Started Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </button>
                  <Link href="/disputes" className="btn-outline text-lg px-8 py-4">
                    Learn More
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage