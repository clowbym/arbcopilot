'use client'

import React from 'react'
import Link from 'next/link'
import { Clock, Users, DollarSign, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { Dispute, DisputeStatus } from '@/types/dispute'
import { useFormatters } from '@/hooks/useARBCopilot'
import ChainBadge from './ChainBadge'

interface DisputeCardProps {
  dispute: Dispute
  chainId?: number
  className?: string
}

const DisputeCard: React.FC<DisputeCardProps> = ({ dispute, chainId = 42161, className = '' }) => {
  const { formatUSDC, formatAddress, formatTimeRemaining, formatDisputeStatus } = useFormatters()

  const getStatusIcon = (status: DisputeStatus) => {
    switch (status) {
      case DisputeStatus.Open:
        return <AlertTriangle className="h-4 w-4 text-warning" />
      case DisputeStatus.Responded:
      case DisputeStatus.UnderReview:
        return <Clock className="h-4 w-4 text-primary" />
      case DisputeStatus.Resolved:
      case DisputeStatus.FinalResolved:
        return <CheckCircle className="h-4 w-4 text-success" />
      case DisputeStatus.Appealed:
        return <AlertTriangle className="h-4 w-4 text-warning" />
      case DisputeStatus.Expired:
        return <XCircle className="h-4 w-4 text-error" />
      default:
        return <Clock className="h-4 w-4 text-muted" />
    }
  }

  const getStatusColor = (status: DisputeStatus): string => {
    switch (status) {
      case DisputeStatus.Open:
        return 'badge-warning'
      case DisputeStatus.Responded:
      case DisputeStatus.UnderReview:
        return 'badge-primary'
      case DisputeStatus.Resolved:
      case DisputeStatus.FinalResolved:
        return 'badge-success'
      case DisputeStatus.Appealed:
        return 'badge-warning'
      case DisputeStatus.Expired:
        return 'badge-error'
      default:
        return 'badge-muted'
    }
  }

  const getTimeInfo = () => {
    const now = Math.floor(Date.now() / 1000)
    
    if (dispute.status === DisputeStatus.UnderReview && dispute.deadline > now) {
      return {
        label: 'Review ends in',
        time: formatTimeRemaining(dispute.deadline),
        urgent: (dispute.deadline - now) < 86400 // Less than 1 day
      }
    }
    
    if (dispute.status === DisputeStatus.Resolved && dispute.appealDeadline > now) {
      return {
        label: 'Appeal deadline',
        time: formatTimeRemaining(dispute.appealDeadline),
        urgent: (dispute.appealDeadline - now) < 172800 // Less than 2 days
      }
    }
    
    return {
      label: 'Created',
      time: new Date(dispute.createdAt * 1000).toLocaleDateString(),
      urgent: false
    }
  }

  const timeInfo = getTimeInfo()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className={`group ${className}`}
    >
      <Link href={`/disputes/${dispute.id}`}>
        <div className="card-glow h-full p-6 cursor-pointer transition-all duration-300 hover:shadow-glow">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                {getStatusIcon(dispute.status)}
                <span className={`badge ${getStatusColor(dispute.status)}`}>
                  {formatDisputeStatus(dispute.status)}
                </span>
              </div>
              <ChainBadge chainId={chainId} size="sm" />
            </div>
            
            <div className="text-right">
              <p className="text-sm text-muted">Dispute #{dispute.id}</p>
            </div>
          </div>

          {/* Bond Amount */}
          <div className="mb-4">
            <div className="flex items-center space-x-2 mb-2">
              <DollarSign className="h-4 w-4 text-muted" />
              <span className="text-sm text-muted">Bond Amount</span>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {formatUSDC(dispute.bondAmount)} USDC
            </p>
            <p className="text-sm text-muted">
              Total at stake: {formatUSDC(BigInt(dispute.bondAmount) * 2n)} USDC
            </p>
          </div>

          {/* Parties */}
          <div className="mb-4">
            <div className="flex items-center space-x-2 mb-2">
              <Users className="h-4 w-4 text-muted" />
              <span className="text-sm text-muted">Parties</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">Party A:</span>
                <code className="text-xs bg-card px-2 py-1 rounded text-primary">
                  {formatAddress(dispute.partyA)}
                </code>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">Party B:</span>
                <code className="text-xs bg-card px-2 py-1 rounded text-secondary">
                  {formatAddress(dispute.partyB)}
                </code>
              </div>
            </div>
          </div>

          {/* Timing Info */}
          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-muted" />
                <span className="text-sm text-muted">{timeInfo.label}</span>
              </div>
              <span className={`text-sm font-medium ${
                timeInfo.urgent ? 'text-warning' : 'text-foreground'
              }`}>
                {timeInfo.time}
              </span>
            </div>
          </div>

          {/* Progress Indicator */}
          {(dispute.status === DisputeStatus.UnderReview || dispute.status === DisputeStatus.Resolved) && (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted">
                  {dispute.status === DisputeStatus.UnderReview ? 'Review Progress' : 'Appeal Window'}
                </span>
                <span className="text-xs text-muted">
                  {dispute.status === DisputeStatus.UnderReview ? '66.7% consensus needed' : '7 days to appeal'}
                </span>
              </div>
              <div className="w-full bg-muted/20 rounded-full h-1">
                <div 
                  className={`h-1 rounded-full transition-all duration-300 ${
                    dispute.status === DisputeStatus.UnderReview 
                      ? 'bg-primary' 
                      : 'bg-success'
                  }`}
                  style={{ 
                    width: dispute.status === DisputeStatus.UnderReview ? '45%' : '100%'
                  }}
                />
              </div>
            </div>
          )}

          {/* Hover Effect */}
          <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/10 to-secondary/10" />
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

export default DisputeCard