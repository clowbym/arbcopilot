'use client'

import React from 'react'
import { motion } from 'framer-motion'

interface ChainBadgeProps {
  chainId: number
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
  className?: string
}

const ChainBadge: React.FC<ChainBadgeProps> = ({ 
  chainId, 
  size = 'md', 
  showIcon = true, 
  className = '' 
}) => {
  const getChainInfo = (id: number) => {
    switch (id) {
      case 1:
        return {
          name: 'Ethereum',
          shortName: 'ETH',
          color: 'from-blue-400 to-blue-600',
          icon: '⟠'
        }
      case 42161:
        return {
          name: 'Arbitrum',
          shortName: 'ARB',
          color: 'from-blue-500 to-cyan-400',
          icon: '◊'
        }
      case 11155111:
        return {
          name: 'Sepolia',
          shortName: 'SEP',
          color: 'from-purple-400 to-purple-600',
          icon: '◇'
        }
      case 421614:
        return {
          name: 'Arbitrum Sepolia',
          shortName: 'ARB-SEP',
          color: 'from-cyan-400 to-blue-500',
          icon: '◈'
        }
      default:
        return {
          name: 'Unknown',
          shortName: 'UNK',
          color: 'from-gray-400 to-gray-600',
          icon: '?'
        }
    }
  }

  const getSizeClasses = (size: string) => {
    switch (size) {
      case 'sm':
        return {
          container: 'px-2 py-1 text-xs',
          icon: 'text-xs',
          text: 'text-xs font-medium'
        }
      case 'lg':
        return {
          container: 'px-4 py-2 text-sm',
          icon: 'text-base',
          text: 'text-sm font-semibold'
        }
      default: // md
        return {
          container: 'px-3 py-1.5 text-sm',
          icon: 'text-sm',
          text: 'text-sm font-medium'
        }
    }
  }

  const chainInfo = getChainInfo(chainId)
  const sizeClasses = getSizeClasses(size)

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`
        inline-flex items-center space-x-1.5 rounded-full border backdrop-blur-sm
        bg-gradient-to-r ${chainInfo.color} text-white shadow-sm
        ${sizeClasses.container} ${className}
      `}
    >
      {showIcon && (
        <span className={sizeClasses.icon} role="img" aria-label={chainInfo.name}>
          {chainInfo.icon}
        </span>
      )}
      <span className={sizeClasses.text}>
        {size === 'lg' ? chainInfo.name : chainInfo.shortName}
      </span>
      
      {/* Pulse indicator for active networks */}
      {(chainId === 42161 || chainId === 421614) && (
        <div className="relative">
          <div className="w-2 h-2 bg-white rounded-full" />
          <div className="absolute inset-0 w-2 h-2 bg-white rounded-full animate-ping opacity-75" />
        </div>
      )}
    </motion.div>
  )
}

export default ChainBadge