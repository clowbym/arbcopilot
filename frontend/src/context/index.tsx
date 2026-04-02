'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { createAppKit } from '@reown/appkit/react'
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider, type Config } from 'wagmi'
import { arbitrum, arbitrumSepolia, mainnet, sepolia } from 'wagmi/chains'
import { chains, projectId, wagmiConfig } from '@/config'

// Setup queryClient
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
})

// Setup wagmi adapter
const wagmiAdapter = new WagmiAdapter({
  storage: typeof window !== 'undefined' ? localStorage : undefined,
  ssr: true,
  projectId,
  networks: chains,
})

// Create the modal
createAppKit({
  adapters: [wagmiAdapter],
  projectId,
  networks: chains,
  defaultNetwork: arbitrumSepolia,
  metadata: {
    name: 'ARBCopilot',
    description: 'AI-Powered Arbitration & Dispute Resolution Protocol',
    url: 'https://arbcopilot.xyz',
    icons: ['https://arbcopilot.xyz/favicon.ico']
  },
  themeMode: 'dark',
  themeVariables: {
    '--w3m-color-mix': '#0A1628',
    '--w3m-color-mix-strength': 20,
    '--w3m-accent': '#3B82F6',
    '--w3m-border-radius-master': '8px'
  },
  features: {
    analytics: true,
    email: false,
    socials: false
  }
})

// App Context
interface AppContextType {
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
  notifications: any[]
  addNotification: (notification: any) => void
  removeNotification: (id: string) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}

// App Provider
interface AppProviderProps {
  children: ReactNode
}

const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false)
  const [notifications, setNotifications] = useState<any[]>([])

  const addNotification = (notification: any) => {
    setNotifications(prev => [...prev, { ...notification, id: Date.now().toString() }])
  }

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  // Auto-remove notifications after 5 seconds
  useEffect(() => {
    if (notifications.length > 0) {
      const timer = setTimeout(() => {
        setNotifications(prev => prev.slice(1))
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [notifications])

  return (
    <AppContext.Provider
      value={{
        isLoading,
        setIsLoading,
        notifications,
        addNotification,
        removeNotification
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

// Root provider component
interface ProvidersProps {
  children: ReactNode
}

export const Providers: React.FC<ProvidersProps> = ({ children }) => {
  return (
    <WagmiProvider config={wagmiConfig as Config}>
      <QueryClientProvider client={queryClient}>
        <AppProvider>
          {children}
        </AppProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}

export default Providers