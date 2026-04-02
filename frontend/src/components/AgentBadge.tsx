'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Bot, Shield, Star, AlertCircle } from 'lucide-react'
import { ArbitratorAgent } from '@/types/dispute'
import { useFormatters } from '@/hooks/useARBCopilot'

interface AgentBadgeProps {
  agent: ArbitratorAgent
  size?: 'sm' | 'md' | 'lg'
  showDetails?: boolean
  className?: string
}

const AgentBadge: React.FC<AgentBadgeProps> = ({ 
  agent, 
  size = 'md', 
  showDetails = false,
  className = '' 
}) => {
  const { formatAddress, formatUSDC } = useFormatters()

  const getSizeClasses = (size: string) => {
    switch (size) {
      case 'sm':
        return {
          container: 'px-2 py-1',
          text: 'text-xs',
          icon: 'h-3 w-3'
        }
      case 'lg':
        return {
          container: 'px-4 py-3',
          text: 'text-base',
          icon: 'h-5 w-5'
        }
      default: // md
        return {
          container: 'px-3 py-2',
          text: 'text-sm',
          icon: 'h-4 w-4'
        }
    }
  }

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 80) return 'text-success'
    if (accuracy >= 60) return 'text-warning'
    return 'text-error'
  }

  const getAccuracyIcon = (accuracy: number) => {
    if (accuracy >= 80) return <Star className="h-3 w-3 fill-current" />
    if (accuracy >= 60) return <Shield className="h-3 w-3" />
    return <AlertCircle className="h-3 w-3" />
  }

  const calculateAccuracy = () => {
    if (agent.totalCases === 0) return 0
    return Math.round((agent.correctVerdicts / agent.totalCases) * 100)
  }

  const sizeClasses = getSizeClasses(size)
  const accuracy = calculateAccuracy()

  if (showDetails && size === 'lg') {
    return (
      <motion.div
        whileHover={{ scale: 1.02 }}
        className={`card p-4 space-y-3 ${className}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bot className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-muted">AI Arbitrator</span>
          </div>
          {agent.registered && (
            <div className="flex items-center space-x-1 px-2 py-1 bg-success/20 text-success text-xs font-medium rounded-full border border-success/30">
              <Shield className="h-3 w-3" />
              <span>Active</span>
            </div>
          )}
        </div>

        {/* Agent Address */}
        <div>
          <p className="text-xs text-muted mb-1">Agent Address</p>
          <code className="text-sm bg-card px-2 py-1 rounded text-primary font-mono">
            {formatAddress(agent.agent)}
          </code>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted mb-1">Stake</p>
            <p className="text-lg font-semibold text-foreground">
              {formatUSDC(agent.stake)} USDC
            </p>
          </div>
          
          <div>
            <p className="text-xs text-muted mb-1">Total Cases</p>
            <p className="text-lg font-semibold text-foreground">
              {agent.totalCases.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Accuracy */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-muted">Accuracy Rate</p>
            <div className="flex items-center space-x-1">
              {getAccuracyIcon(accuracy)}
              <span className={`text-sm font-medium ${getAccuracyColor(accuracy)}`}>
                {accuracy}%
              </span>
            </div>
          </div>
          
          <div className="w-full bg-muted/20 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                accuracy >= 80 ? 'bg-success' :
                accuracy >= 60 ? 'bg-warning' : 'bg-error'
              }`}
              style={{ width: `${accuracy}%` }}
            />
          </div>
        </div>

        {/* Reputation Score */}
        <div className="pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted">Reputation Score</span>
            <span className="text-sm font-medium text-foreground">
              {agent.totalCases > 0 ? Math.round((accuracy / 100) * agent.totalCases) : 0}
            </span>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`
        inline-flex items-center space-x-2 rounded-full border backdrop-blur-sm
        ${agent.registered 
          ? 'bg-primary/10 border-primary/30 text-primary' 
          : 'bg-muted/10 border-muted/30 text-muted'
        }
        ${sizeClasses.container} ${className}
      `}
    >
      <Bot className={sizeClasses.icon} />
      
      <div className="flex items-center space-x-2">
        <code className={`${sizeClasses.text} font-mono`}>
          {formatAddress(agent.agent)}
        </code>
        
        {showDetails && (
          <>
            <span className="text-muted/50">•</span>
            <div className="flex items-center space-x-1">
              {getAccuracyIcon(accuracy)}
              <span className={`${sizeClasses.text} font-medium ${getAccuracyColor(accuracy)}`}>
                {accuracy}%
              </span>
            </div>
          </>
        )}
      </div>

      {agent.registered && (
        <div className="relative">
          <div className="w-2 h-2 bg-success rounded-full" />
          <div className="absolute inset-0 w-2 h-2 bg-success rounded-full animate-ping opacity-75" />
        </div>
      )}
    </motion.div>
  )
}

export default AgentBadge