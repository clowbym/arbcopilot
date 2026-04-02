import { http, createConfig } from 'wagmi'
import { arbitrum, arbitrumSepolia, mainnet, sepolia } from 'wagmi/chains'

export const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!

if (!projectId) {
  throw new Error('NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is not set')
}

// Contract addresses
export const contracts = {
  arbCopilot: process.env.NEXT_PUBLIC_ARBCOPILOT_ADDRESS as `0x${string}`,
  usdc: {
    [mainnet.id]: '0xA0b86a33E6417385De481e91cC6Dcc6af3C4fbb6' as `0x${string}`,
    [arbitrum.id]: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831' as `0x${string}`,
    [sepolia.id]: process.env.NEXT_PUBLIC_USDC_ADDRESS as `0x${string}`,
    [arbitrumSepolia.id]: process.env.NEXT_PUBLIC_USDC_ADDRESS as `0x${string}`,
  }
}

// Supported chains
export const chains = [arbitrumSepolia, sepolia, arbitrum, mainnet] as const

// Wagmi config
export const wagmiConfig = createConfig({
  chains,
  transports: {
    [mainnet.id]: http(),
    [arbitrum.id]: http(),
    [sepolia.id]: http(),
    [arbitrumSepolia.id]: http(),
  },
})

// Backend API URL
export const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'

// App constants
export const APP_CONFIG = {
  name: 'ARBCopilot',
  description: 'AI-Powered Arbitration & Dispute Resolution Protocol',
  url: 'https://arbcopilot.xyz',
  icon: '/favicon.ico',
  
  // Protocol constants (match smart contract)
  PLATFORM_FEE_BASIS_POINTS: 250, // 2.5%
  CONSENSUS_THRESHOLD_BASIS_POINTS: 6667, // 66.67%
  REVIEW_PERIOD: 3 * 24 * 60 * 60, // 3 days in seconds
  APPEAL_PERIOD: 7 * 24 * 60 * 60, // 7 days in seconds
  MIN_ARBITRATOR_STAKE: 1000_000_000, // 1000 USDC (6 decimals)
  
  // UI constants
  ITEMS_PER_PAGE: 12,
  MAX_EVIDENCE_SIZE: 10 * 1024 * 1024, // 10MB
  SUPPORTED_EVIDENCE_TYPES: [
    'image/jpeg',
    'image/png', 
    'image/webp',
    'application/pdf',
    'text/plain',
    'text/markdown'
  ]
}

// Dispute status mapping
export const DISPUTE_STATUS = {
  0: 'Open',
  1: 'Responded', 
  2: 'UnderReview',
  3: 'Resolved',
  4: 'Appealed',
  5: 'FinalResolved',
  6: 'Expired'
} as const

// Verdict choice mapping
export const VERDICT_CHOICE = {
  0: 'Party A',
  1: 'Party B', 
  2: 'Split'
} as const

// Status colors
export const STATUS_COLORS = {
  Open: 'warning',
  Responded: 'primary',
  UnderReview: 'secondary', 
  Resolved: 'success',
  Appealed: 'warning',
  FinalResolved: 'success',
  Expired: 'muted'
} as const

// IPFS Gateway URLs (fallbacks)
export const IPFS_GATEWAYS = [
  'https://gateway.pinata.cloud/ipfs/',
  'https://ipfs.io/ipfs/',
  'https://dweb.link/ipfs/'
]

// Social links
export const SOCIAL_LINKS = {
  twitter: 'https://twitter.com/arbcopilot',
  github: 'https://github.com/arbcopilot/protocol',
  discord: 'https://discord.gg/arbcopilot',
  docs: 'https://docs.arbcopilot.xyz'
}