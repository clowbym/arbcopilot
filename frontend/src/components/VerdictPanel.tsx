'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Scale, 
  FileText, 
  Clock, 
  CheckCircle, 
  Users, 
  TrendingUp,
  ChevronDown,
  ExternalLink
} from 'lucide-react'
import { AgentVote, VerdictChoice, DisputeStatus } from '@/types/dispute'
import { useFormatters } from '@/hooks/useARBCopilot'
import AgentBadge from './AgentBadge'

interface VerdictPanelProps {
  disputeId: string
  status: DisputeStatus
  votes: AgentVote[]
  consensusThreshold?: number
  isLoading?: boolean
  className?: string
}

const VerdictPanel: React.FC<VerdictPanelProps> = ({
  disputeId,
  status,
  votes,
  consensusThreshold = 66.67,
  isLoading = false,
  className = ''
}) => {
  const [expandedVote, setExpandedVote] = useState<string | null>(null)
  const { formatAddress, formatVerdictChoice } = useFormatters()

  const getVerdictCounts = () => {
    const counts = {
      [VerdictChoice.PartyA]: 0,
      [VerdictChoice.PartyB]: 0,
      [VerdictChoice.Split]: 0
    }

    votes.forEach(vote => {
      counts[vote.choice] = (counts[vote.choice] || 0) + 1
    })

    return counts
  }

  const getConsensusStatus = () => {
    if (votes.length === 0) return { hasConsensus: false, winningChoice: null, percentage: 0 }
    
    const counts = getVerdictCounts()
    const total = votes.length
    const maxVotes = Math.max(...Object.values(counts))
    const winningChoice = Object.entries(counts).find(([_, count]) => count === maxVotes)?.[0]
    const percentage = (maxVotes / total) * 100

    return {
      hasConsensus: percentage >= consensusThreshold,
      winningChoice: winningChoice ? Number(winningChoice) as VerdictChoice : null,
      percentage
    }
  }

  const getVerdictColor = (choice: VerdictChoice) => {
    switch (choice) {
      case VerdictChoice.PartyA:
        return 'text-primary'
      case VerdictChoice.PartyB:
        return 'text-secondary'
      case VerdictChoice.Split:
        return 'text-warning'
      default:
        return 'text-muted'
    }
  }

  const getVerdictBg = (choice: VerdictChoice) => {
    switch (choice) {
      case VerdictChoice.PartyA:
        return 'bg-primary/20 border-primary/30'
      case VerdictChoice.PartyB:
        return 'bg-secondary/20 border-secondary/30'
      case VerdictChoice.Split:
        return 'bg-warning/20 border-warning/30'
      default:
        return 'bg-muted/20 border-muted/30'
    }
  }

  const counts = getVerdictCounts()
  const consensus = getConsensusStatus()
  const totalVotes = votes.length

  if (isLoading) {
    return (
      <div className={`card space-y-4 ${className}`}>
        <div className="flex items-center space-x-2">
          <Scale className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Arbitrator Verdicts</h3>
        </div>
        
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-muted/20 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted/20 rounded w-3/4" />
                <div className="h-3 bg-muted/20 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={`card space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Scale className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Arbitrator Verdicts</h3>
        </div>
        
        <div className="text-right">
          <p className="text-sm text-muted">
            {totalVotes} vote{totalVotes !== 1 ? 's' : ''} submitted
          </p>
          {status === DisputeStatus.UnderReview && (
            <p className="text-xs text-warning">
              {Math.round(consensusThreshold)}% consensus needed
            </p>
          )}
        </div>
      </div>

      {/* Consensus Status */}
      {totalVotes > 0 && (
        <div className={`p-4 rounded-lg border ${
          consensus.hasConsensus 
            ? 'bg-success/10 border-success/30' 
            : 'bg-primary/10 border-primary/30'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {consensus.hasConsensus ? (
                <CheckCircle className="h-5 w-5 text-success" />
              ) : (
                <TrendingUp className="h-5 w-5 text-primary" />
              )}
              <span className="font-medium">
                {consensus.hasConsensus ? 'Consensus Reached' : 'Voting in Progress'}
              </span>
            </div>
            
            {consensus.winningChoice !== null && (
              <div className="text-right">
                <p className={`font-semibold ${getVerdictColor(consensus.winningChoice)}`}>
                  {formatVerdictChoice(consensus.winningChoice)}
                </p>
                <p className="text-xs text-muted">
                  {consensus.percentage.toFixed(1)}% consensus
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Verdict Distribution */}
      {totalVotes > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-muted">Vote Distribution</h4>
          
          <div className="grid grid-cols-3 gap-3">
            {Object.entries(counts).map(([choice, count]) => {
              const choiceNum = Number(choice) as VerdictChoice
              const percentage = totalVotes > 0 ? (count / totalVotes) * 100 : 0
              
              return (
                <div
                  key={choice}
                  className={`p-3 rounded-lg border text-center ${getVerdictBg(choiceNum)}`}
                >
                  <p className={`text-sm font-medium ${getVerdictColor(choiceNum)}`}>
                    {formatVerdictChoice(choiceNum)}
                  </p>
                  <p className="text-lg font-bold text-foreground">{count}</p>
                  <p className="text-xs text-muted">{percentage.toFixed(1)}%</p>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Individual Votes */}
      {votes.length > 0 ? (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-muted">Individual Verdicts</h4>
          
          <div className="space-y-2">
            {votes.map((vote, index) => (
              <motion.div
                key={`${vote.agent}-${vote.timestamp}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="border border-border rounded-lg p-4 hover:bg-card-hover transition-colors duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <AgentBadge 
                      agent={{
                        agent: vote.agent,
                        stake: '0',
                        totalCases: 0,
                        correctVerdicts: 0,
                        registered: true
                      }}
                      size="sm"
                    />
                    
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-muted">voted for</span>
                      <span className={`badge ${getVerdictBg(vote.choice).replace('bg-', 'badge-').replace('/20 border-', '/30 text-').replace('/30', '')}`}>
                        {formatVerdictChoice(vote.choice)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-muted">
                      {new Date(vote.timestamp * 1000).toLocaleString()}
                    </span>
                    
                    {vote.reasoningCID && (
                      <button
                        onClick={() => setExpandedVote(
                          expandedVote === vote.agent ? null : vote.agent
                        )}
                        className="p-1 text-muted hover:text-foreground transition-colors duration-200"
                      >
                        <ChevronDown 
                          className={`h-4 w-4 transition-transform duration-200 ${
                            expandedVote === vote.agent ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Expanded Reasoning */}
                <AnimatePresence>
                  {expandedVote === vote.agent && vote.reasoningCID && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="mt-3 pt-3 border-t border-border"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <FileText className="h-4 w-4 text-muted" />
                          <span className="text-sm font-medium">Reasoning</span>
                        </div>
                        
                        <a
                          href={`https://ipfs.io/ipfs/${vote.reasoningCID}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center space-x-1 text-xs text-primary hover:text-primary-dark transition-colors duration-200"
                        >
                          <span>View on IPFS</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      
                      <div className="bg-muted/10 rounded-lg p-3">
                        <p className="text-sm text-muted-light">
                          CID: <code className="text-xs">{vote.reasoningCID}</code>
                        </p>
                        <p className="text-xs text-muted mt-1">
                          Click "View on IPFS" to see the full reasoning provided by this arbitrator.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <Users className="h-12 w-12 text-muted mx-auto mb-3" />
          <p className="text-muted">No verdicts submitted yet</p>
          {status === DisputeStatus.UnderReview && (
            <p className="text-xs text-muted mt-1">
              Waiting for arbitrator agents to review the evidence
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default VerdictPanel