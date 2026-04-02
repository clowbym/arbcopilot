'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  ArrowLeft,
  Clock,
  DollarSign,
  FileText,
  Gavel,
  AlertTriangle,
  CheckCircle,
  Eye,
  Scale,
  Calendar,
  ExternalLink,
  Download,
  Users,
  Timer
} from 'lucide-react'
import { useAccount } from 'wagmi'
import { useAppKit } from '@reown/appkit/react'
import { DisputeStatus, VerdictChoice, Dispute, AgentVote } from '@/types/dispute'
import { useARBCopilot, useFormatters } from '@/hooks/useARBCopilot'
import VerdictPanel from '@/components/VerdictPanel'
import AgentBadge from '@/components/AgentBadge'
import ChainBadge from '@/components/ChainBadge'
import { pageTransition } from '@/lib/animations'

const DisputeDetailPage: React.FC = () => {
  const params = useParams()
  const router = useRouter()
  const disputeId = params.id as string
  const { address, isConnected } = useAccount()
  const { open } = useAppKit()
  const { 
    useDisputeById, 
    useDisputeVotes,
    respondToDispute, 
    submitVerdict,
    appealDispute,
    isWritePending,
    isConfirming
  } = useARBCopilot()
  const { formatAddress, formatTimeRemaining, formatDisputeStatus, formatVerdictChoice, formatUSDC } = useFormatters()

  const [activeTab, setActiveTab] = useState<'overview' | 'evidence' | 'verdicts'>('overview')
  const [evidenceA, setEvidenceA] = useState<any>(null)
  const [evidenceB, setEvidenceB] = useState<any>(null)
  const [isRespondModalOpen, setIsRespondModalOpen] = useState(false)
  const [respondEvidenceFiles, setRespondEvidenceFiles] = useState<File[]>([])

  // Mock data - replace with actual contract calls
  const dispute: Dispute = {
    id: disputeId,
    partyA: '0x1234567890123456789012345678901234567890',
    partyB: '0x0987654321098765432109876543210987654321',
    paymentToken: '0xA0b86a33E6417385De481e91cC6Dcc6af3C4fbb6',
    bondAmount: '1000000000', // 1000 USDC
    evidenceCID_A: 'QmHash1',
    evidenceCID_B: 'QmHash2',
    status: DisputeStatus.UnderReview,
    deadline: Date.now() / 1000 + 86400 * 2, // 2 days from now
    createdAt: Date.now() / 1000 - 86400 * 3, // 3 days ago
    resolvedAt: 0,
    verdict: VerdictChoice.PartyA,
    appealDeadline: 0
  }

  const agentVotes: AgentVote[] = [
    {
      agent: '0xAgent1',
      choice: VerdictChoice.PartyA,
      reasoningCID: 'QmReasoning1',
      timestamp: Date.now() / 1000 - 3600
    },
    {
      agent: '0xAgent2',
      choice: VerdictChoice.PartyA,
      reasoningCID: 'QmReasoning2',
      timestamp: Date.now() / 1000 - 1800
    },
    {
      agent: '0xAgent3',
      choice: VerdictChoice.PartyB,
      reasoningCID: 'QmReasoning3',
      timestamp: Date.now() / 1000 - 900
    }
  ]

  const isPartyA = address?.toLowerCase() === dispute.partyA.toLowerCase()
  const isPartyB = address?.toLowerCase() === dispute.partyB.toLowerCase()
  const isParticipant = isPartyA || isPartyB
  const canRespond = isPartyB && dispute.status === DisputeStatus.Open
  const canAppeal = isParticipant && dispute.status === DisputeStatus.Resolved && 
    dispute.appealDeadline > Date.now() / 1000

  const getStatusColor = (status: DisputeStatus) => {
    switch (status) {
      case DisputeStatus.Open: return 'warning'
      case DisputeStatus.Responded: return 'primary'
      case DisputeStatus.UnderReview: return 'secondary'
      case DisputeStatus.Resolved: return 'success'
      case DisputeStatus.Appealed: return 'warning'
      case DisputeStatus.FinalResolved: return 'success'
      case DisputeStatus.Expired: return 'muted'
      default: return 'muted'
    }
  }

  const getVerdictCounts = () => {
    const counts = { partyA: 0, partyB: 0, split: 0 }
    agentVotes.forEach(vote => {
      if (vote.choice === VerdictChoice.PartyA) counts.partyA++
      else if (vote.choice === VerdictChoice.PartyB) counts.partyB++
      else counts.split++
    })
    return counts
  }

  const verdictCounts = getVerdictCounts()

  const handleRespond = async () => {
    if (!isConnected) {
      open()
      return
    }

    // TODO: Upload evidence to IPFS and get CID
    const evidenceCID = 'QmNewEvidenceHash'
    
    try {
      const result = await respondToDispute(parseInt(disputeId), evidenceCID)
      if (result.success) {
        setIsRespondModalOpen(false)
        // Refresh dispute data
      }
    } catch (error) {
      console.error('Failed to respond:', error)
    }
  }

  const handleAppeal = async () => {
    if (!isConnected) {
      open()
      return
    }

    try {
      const result = await appealDispute(parseInt(disputeId))
      if (result.success) {
        // Refresh dispute data
      }
    } catch (error) {
      console.error('Failed to appeal:', error)
    }
  }

  useEffect(() => {
    // Load evidence data from IPFS
    // Mock evidence for now
    setEvidenceA({
      description: "Initial contract violation claim with supporting documents",
      files: [
        { name: "contract.pdf", size: 245760, type: "application/pdf" },
        { name: "communication.png", size: 89340, type: "image/png" }
      ],
      submittedAt: dispute.createdAt
    })

    if (dispute.evidenceCID_B) {
      setEvidenceB({
        description: "Counter-evidence showing compliance with terms",
        files: [
          { name: "compliance_proof.pdf", size: 156890, type: "application/pdf" },
          { name: "transaction_history.csv", size: 45230, type: "text/csv" }
        ],
        submittedAt: dispute.createdAt + 86400
      })
    }
  }, [dispute])

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <Eye className="h-4 w-4" /> },
    { id: 'evidence', label: 'Evidence', icon: <FileText className="h-4 w-4" /> },
    { id: 'verdicts', label: 'AI Verdicts', icon: <Gavel className="h-4 w-4" /> }
  ]

  return (
    <motion.div 
      className="min-h-screen pt-24 pb-12"
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      exit={pageTransition.exit}
      transition={pageTransition.transition}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/disputes"
            className="flex items-center text-muted hover:text-foreground mb-4 transition-colors duration-200"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Disputes
          </Link>
          
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                Dispute <span className="gradient-text">#{dispute.id}</span>
              </h1>
              <div className="flex items-center space-x-4 text-muted">
                <span>Created {new Date(dispute.createdAt * 1000).toLocaleDateString()}</span>
                <span>•</span>
                <ChainBadge chainId={42161} />
              </div>
            </div>
            
            <div className="flex items-center space-x-4 mt-4 lg:mt-0">
              <div className={`badge badge-${getStatusColor(dispute.status)} text-sm px-3 py-1`}>
                {formatDisputeStatus(dispute.status)}
              </div>
              
              {canRespond && (
                <button
                  onClick={() => setIsRespondModalOpen(true)}
                  className="btn-primary"
                  disabled={isWritePending || isConfirming}
                >
                  Respond to Dispute
                </button>
              )}
              
              {canAppeal && (
                <button
                  onClick={handleAppeal}
                  className="btn-secondary"
                  disabled={isWritePending || isConfirming}
                >
                  Appeal Decision
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Status Alert */}
            {dispute.status === DisputeStatus.Open && (
              <div className="bg-warning/10 border border-warning/30 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Clock className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-foreground mb-1">
                      Waiting for Response
                    </h4>
                    <p className="text-muted text-sm">
                      Party B has {formatTimeRemaining(dispute.deadline)} to respond to this dispute.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {dispute.status === DisputeStatus.UnderReview && (
              <div className="bg-info/10 border border-info/30 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Scale className="h-5 w-5 text-info flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-foreground mb-1">
                      Under AI Review
                    </h4>
                    <p className="text-muted text-sm">
                      AI agents are analyzing the evidence and deliberating on the verdict.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {dispute.status === DisputeStatus.Resolved && (
              <div className="bg-success/10 border border-success/30 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-foreground mb-1">
                      Dispute Resolved
                    </h4>
                    <p className="text-muted text-sm">
                      Verdict: {formatVerdictChoice(dispute.verdict)}
                      {canAppeal && ` • Appeal deadline: ${formatTimeRemaining(dispute.appealDeadline)}`}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tabs */}
            <div className="border-b border-border">
              <nav className="flex space-x-8">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
                    className={`
                      flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200
                      ${activeTab === tab.id
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted hover:text-foreground'
                      }
                    `}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="card">
                    <h3 className="text-lg font-semibold mb-4">Dispute Summary</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-muted">Party A (Claimant):</span>
                        <span className="font-mono">{formatAddress(dispute.partyA)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted">Party B (Respondent):</span>
                        <span className="font-mono">{formatAddress(dispute.partyB)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted">Bond Amount:</span>
                        <span className="font-medium">${formatUSDC(dispute.bondAmount, 6)} USDC</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted">Deadline:</span>
                        <span>{formatTimeRemaining(dispute.deadline)}</span>
                      </div>
                    </div>
                  </div>

                  {dispute.status >= DisputeStatus.UnderReview && (
                    <div className="card">
                      <h3 className="text-lg font-semibold mb-4">Verdict Progress</h3>
                      <VerdictPanel 
                        votes={agentVotes}
                        totalAgents={5}
                        consensusThreshold={67}
                      />
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'evidence' && (
                <div className="space-y-6">
                  {/* Party A Evidence */}
                  <div className="card">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold">
                        Party A Evidence
                        {isPartyA && <span className="text-primary ml-2">(You)</span>}
                      </h3>
                      <span className="text-sm text-muted">
                        Submitted {new Date(evidenceA?.submittedAt * 1000).toLocaleDateString()}
                      </span>
                    </div>
                    
                    {evidenceA ? (
                      <div className="space-y-4">
                        <p className="text-muted">{evidenceA.description}</p>
                        <div className="space-y-2">
                          {evidenceA.files.map((file: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-card-hover rounded-lg">
                              <div className="flex items-center space-x-3">
                                <FileText className="h-5 w-5 text-muted" />
                                <div>
                                  <p className="font-medium">{file.name}</p>
                                  <p className="text-sm text-muted">{(file.size / 1024).toFixed(1)} KB</p>
                                </div>
                              </div>
                              <button className="text-primary hover:text-primary-dark">
                                <Download className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted">No evidence submitted</p>
                    )}
                  </div>

                  {/* Party B Evidence */}
                  <div className="card">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold">
                        Party B Evidence
                        {isPartyB && <span className="text-primary ml-2">(You)</span>}
                      </h3>
                      {evidenceB && (
                        <span className="text-sm text-muted">
                          Submitted {new Date(evidenceB.submittedAt * 1000).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    
                    {evidenceB ? (
                      <div className="space-y-4">
                        <p className="text-muted">{evidenceB.description}</p>
                        <div className="space-y-2">
                          {evidenceB.files.map((file: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-card-hover rounded-lg">
                              <div className="flex items-center space-x-3">
                                <FileText className="h-5 w-5 text-muted" />
                                <div>
                                  <p className="font-medium">{file.name}</p>
                                  <p className="text-sm text-muted">{(file.size / 1024).toFixed(1)} KB</p>
                                </div>
                              </div>
                              <button className="text-primary hover:text-primary-dark">
                                <Download className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <FileText className="h-12 w-12 text-muted mx-auto mb-2" />
                        <p className="text-muted">No evidence submitted yet</p>
                        {canRespond && (
                          <button 
                            onClick={() => setIsRespondModalOpen(true)}
                            className="btn-primary mt-4"
                          >
                            Submit Evidence
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'verdicts' && (
                <div className="space-y-6">
                  <div className="card">
                    <h3 className="text-lg font-semibold mb-4">AI Agent Verdicts</h3>
                    
                    {agentVotes.length > 0 ? (
                      <div className="space-y-4">
                        {agentVotes.map((vote, index) => (
                          <div key={index} className="border border-border rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                              <AgentBadge 
                                address={vote.agent}
                                reputation={85 + Math.random() * 10}
                                caseCount={120 + Math.floor(Math.random() * 100)}
                              />
                              <div className="flex items-center space-x-2">
                                <div className={`
                                  badge text-xs px-2 py-1
                                  ${vote.choice === VerdictChoice.PartyA ? 'badge-primary' :
                                    vote.choice === VerdictChoice.PartyB ? 'badge-secondary' :
                                    'badge-warning'}
                                `}>
                                  {formatVerdictChoice(vote.choice)}
                                </div>
                                <span className="text-sm text-muted">
                                  {formatTimeRemaining(vote.timestamp)}
                                </span>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <FileText className="h-4 w-4 text-muted" />
                              <a 
                                href={`https://ipfs.io/ipfs/${vote.reasoningCID}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:text-primary-dark text-sm"
                              >
                                View Reasoning
                                <ExternalLink className="h-3 w-3 ml-1 inline" />
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Scale className="h-12 w-12 text-muted mx-auto mb-2" />
                        <p className="text-muted">No verdicts submitted yet</p>
                        <p className="text-sm text-muted mt-1">
                          AI agents will review once both parties submit evidence
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted">Bond Amount:</span>
                  <span className="font-medium">${formatUSDC(dispute.bondAmount, 6)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Status:</span>
                  <div className={`badge badge-${getStatusColor(dispute.status)} text-xs`}>
                    {formatDisputeStatus(dispute.status)}
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Time Remaining:</span>
                  <span className="font-medium">{formatTimeRemaining(dispute.deadline)}</span>
                </div>
                {dispute.status >= DisputeStatus.UnderReview && (
                  <div className="flex justify-between">
                    <span className="text-muted">AI Consensus:</span>
                    <span className="font-medium">
                      {Math.max(verdictCounts.partyA, verdictCounts.partyB, verdictCounts.split)}/5 agents
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Verdict Breakdown */}
            {dispute.status >= DisputeStatus.UnderReview && (
              <div className="card">
                <h3 className="text-lg font-semibold mb-4">Verdict Breakdown</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted">Party A:</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-border rounded-full h-2">
                        <div 
                          className="bg-primary rounded-full h-2" 
                          style={{ width: `${(verdictCounts.partyA / agentVotes.length) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{verdictCounts.partyA}</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-muted">Party B:</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-border rounded-full h-2">
                        <div 
                          className="bg-secondary rounded-full h-2" 
                          style={{ width: `${(verdictCounts.partyB / agentVotes.length) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{verdictCounts.partyB}</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-muted">Split:</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-border rounded-full h-2">
                        <div 
                          className="bg-warning rounded-full h-2" 
                          style={{ width: `${(verdictCounts.split / agentVotes.length) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{verdictCounts.split}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Timeline */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Timeline</h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                  <div>
                    <p className="text-sm font-medium">Dispute Created</p>
                    <p className="text-xs text-muted">
                      {new Date(dispute.createdAt * 1000).toLocaleString()}
                    </p>
                  </div>
                </div>
                
                {dispute.status >= DisputeStatus.Responded && (
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-secondary rounded-full mt-2" />
                    <div>
                      <p className="text-sm font-medium">Party B Responded</p>
                      <p className="text-xs text-muted">
                        {new Date((dispute.createdAt + 86400) * 1000).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
                
                {agentVotes.length > 0 && (
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-info rounded-full mt-2" />
                    <div>
                      <p className="text-sm font-medium">AI Review Started</p>
                      <p className="text-xs text-muted">
                        {new Date(agentVotes[0].timestamp * 1000).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
                
                {dispute.status >= DisputeStatus.Resolved && (
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-success rounded-full mt-2" />
                    <div>
                      <p className="text-sm font-medium">Dispute Resolved</p>
                      <p className="text-xs text-muted">
                        {new Date(dispute.resolvedAt * 1000).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default DisputeDetailPage