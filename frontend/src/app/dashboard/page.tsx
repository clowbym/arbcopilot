'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  User,
  Scale,
  Trophy,
  TrendingUp,
  Plus,
  Filter,
  Calendar,
  DollarSign,
  Clock,
  Target,
  Award,
  Activity,
  BarChart3,
  PieChart
} from 'lucide-react'
import { useAccount, useChainId } from 'wagmi'
import { useAppKit } from '@reown/appkit/react'
import { DisputeStatus, VerdictChoice, UserStats } from '@/types/dispute'
import { useARBCopilot, useFormatters } from '@/hooks/useARBCopilot'
import DisputeCard from '@/components/DisputeCard'
import { pageTransition } from '@/lib/animations'

const DashboardPage: React.FC = () => {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const { open } = useAppKit()
  const { formatAddress, formatDisputeStatus, formatUSDC } = useFormatters()
  
  const [activeTab, setActiveTab] = useState<'party-a' | 'party-b' | 'arbitrator'>('party-a')
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d')

  // Mock user stats - replace with actual data
  const userStats: UserStats = {
    totalDisputes: 12,
    disputesAsPartyA: 8,
    disputesAsPartyB: 3,
    disputesAsArbitrator: 1,
    winRate: 75,
    reputation: 850
  }

  // Mock dispute data - replace with actual contract calls
  const partyADisputes = [
    {
      id: '1',
      partyA: address || '0x',
      partyB: '0x0987654321098765432109876543210987654321',
      paymentToken: '0xA0b86a33E6417385De481e91cC6Dcc6af3C4fbb6',
      bondAmount: '1000000000',
      evidenceCID_A: 'QmHash1',
      evidenceCID_B: 'QmHash2',
      status: DisputeStatus.Resolved,
      deadline: Date.now() / 1000 + 86400 * 3,
      createdAt: Date.now() / 1000 - 86400 * 5,
      resolvedAt: Date.now() / 1000 - 86400 * 1,
      verdict: VerdictChoice.PartyA,
      appealDeadline: 0
    },
    {
      id: '2',
      partyA: address || '0x',
      partyB: '0x1987654321098765432109876543210987654321',
      paymentToken: '0xA0b86a33E6417385De481e91cC6Dcc6af3C4fbb6',
      bondAmount: '2500000000',
      evidenceCID_A: 'QmHash3',
      evidenceCID_B: '',
      status: DisputeStatus.Open,
      deadline: Date.now() / 1000 + 86400 * 2,
      createdAt: Date.now() / 1000 - 86400 * 2,
      resolvedAt: 0,
      verdict: 0,
      appealDeadline: 0
    }
  ]

  const partyBDisputes = [
    {
      id: '3',
      partyA: '0x3456789012345678901234567890123456789012',
      partyB: address || '0x',
      paymentToken: '0xA0b86a33E6417385De481e91cC6Dcc6af3C4fbb6',
      bondAmount: '5000000000',
      evidenceCID_A: 'QmHash5',
      evidenceCID_B: 'QmHash6',
      status: DisputeStatus.UnderReview,
      deadline: Date.now() / 1000 + 86400,
      createdAt: Date.now() / 1000 - 86400 * 3,
      resolvedAt: 0,
      verdict: 0,
      appealDeadline: 0
    }
  ]

  const arbitratorDisputes = [
    // Would be populated if user is registered as an arbitrator
  ]

  const getCurrentDisputes = () => {
    switch (activeTab) {
      case 'party-a': return partyADisputes
      case 'party-b': return partyBDisputes
      case 'arbitrator': return arbitratorDisputes
      default: return []
    }
  }

  const getTabStats = () => {
    const disputes = getCurrentDisputes()
    const active = disputes.filter(d => d.status < DisputeStatus.Resolved).length
    const resolved = disputes.filter(d => d.status >= DisputeStatus.Resolved).length
    const won = disputes.filter(d => 
      d.status >= DisputeStatus.Resolved && 
      ((activeTab === 'party-a' && d.verdict === VerdictChoice.PartyA) ||
       (activeTab === 'party-b' && d.verdict === VerdictChoice.PartyB))
    ).length
    
    return { total: disputes.length, active, resolved, won }
  }

  const tabStats = getTabStats()

  if (!isConnected) {
    return (
      <motion.div 
        className="min-h-screen pt-24 pb-12 flex items-center justify-center"
        initial={pageTransition.initial}
        animate={pageTransition.animate}
        exit={pageTransition.exit}
        transition={pageTransition.transition}
      >
        <div className="text-center max-w-md">
          <User className="h-24 w-24 text-muted mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-4">Connect Your Wallet</h1>
          <p className="text-muted mb-6">
            Connect your wallet to view your dispute dashboard and track your activity.
          </p>
          <button onClick={() => open()} className="btn-primary">
            Connect Wallet
          </button>
        </div>
      </motion.div>
    )
  }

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
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                My <span className="gradient-text">Dashboard</span>
              </h1>
              <p className="text-muted">
                Track your disputes, earnings, and arbitration activity
              </p>
            </div>
            
            <div className="flex items-center space-x-4 mt-4 lg:mt-0">
              <select
                className="input text-sm"
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as typeof timeRange)}
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="all">All time</option>
              </select>
              
              <Link href="/disputes/new" className="btn-primary">
                <Plus className="h-5 w-5 mr-2" />
                New Dispute
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-sm mb-1">Total Disputes</p>
                <p className="text-3xl font-bold">{userStats.totalDisputes}</p>
              </div>
              <Scale className="h-10 w-10 text-primary" />
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-sm mb-1">Win Rate</p>
                <p className="text-3xl font-bold text-success">{userStats.winRate}%</p>
              </div>
              <Trophy className="h-10 w-10 text-success" />
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-sm mb-1">Reputation</p>
                <p className="text-3xl font-bold text-primary">{userStats.reputation}</p>
              </div>
              <Award className="h-10 w-10 text-primary" />
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-sm mb-1">This Month</p>
                <p className="text-3xl font-bold text-secondary">+{Math.floor(Math.random() * 5) + 1}</p>
              </div>
              <TrendingUp className="h-10 w-10 text-secondary" />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Disputes List */}
          <div className="lg:col-span-2">
            <div className="card">
              {/* Tabs */}
              <div className="border-b border-border mb-6">
                <nav className="flex space-x-8">
                  <button
                    onClick={() => setActiveTab('party-a')}
                    className={`
                      flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200
                      ${activeTab === 'party-a'
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted hover:text-foreground'
                      }
                    `}
                  >
                    <User className="h-4 w-4" />
                    <span>As Claimant</span>
                    <span className="badge badge-primary text-xs">{userStats.disputesAsPartyA}</span>
                  </button>
                  
                  <button
                    onClick={() => setActiveTab('party-b')}
                    className={`
                      flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200
                      ${activeTab === 'party-b'
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted hover:text-foreground'
                      }
                    `}
                  >
                    <Scale className="h-4 w-4" />
                    <span>As Respondent</span>
                    <span className="badge badge-secondary text-xs">{userStats.disputesAsPartyB}</span>
                  </button>
                  
                  <button
                    onClick={() => setActiveTab('arbitrator')}
                    className={`
                      flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200
                      ${activeTab === 'arbitrator'
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted hover:text-foreground'
                      }
                    `}
                  >
                    <Award className="h-4 w-4" />
                    <span>As Arbitrator</span>
                    <span className="badge badge-warning text-xs">{userStats.disputesAsArbitrator}</span>
                  </button>
                </nav>
              </div>

              {/* Tab Stats */}
              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">{tabStats.total}</p>
                  <p className="text-sm text-muted">Total</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-warning">{tabStats.active}</p>
                  <p className="text-sm text-muted">Active</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-success">{tabStats.resolved}</p>
                  <p className="text-sm text-muted">Resolved</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{tabStats.won}</p>
                  <p className="text-sm text-muted">Won</p>
                </div>
              </div>

              {/* Disputes List */}
              <div className="space-y-4">
                {getCurrentDisputes().length > 0 ? (
                  getCurrentDisputes().map((dispute) => (
                    <DisputeCard 
                      key={dispute.id}
                      dispute={dispute}
                      viewMode="list"
                      showRole={true}
                      currentUserAddress={address}
                    />
                  ))
                ) : (
                  <div className="text-center py-12">
                    <Scale className="h-16 w-16 text-muted mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No Disputes Found</h3>
                    <p className="text-muted mb-4">
                      {activeTab === 'party-a' 
                        ? "You haven't created any disputes yet"
                        : activeTab === 'party-b'
                        ? "You haven't been involved in any disputes as a respondent"
                        : "You haven't participated as an arbitrator yet"
                      }
                    </p>
                    {activeTab === 'party-a' && (
                      <Link href="/disputes/new" className="btn-primary">
                        Create Your First Dispute
                      </Link>
                    )}
                    {activeTab === 'arbitrator' && (
                      <button className="btn-primary">
                        Become an Arbitrator
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link href="/disputes/new" className="btn-primary w-full justify-center">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Dispute
                </Link>
                
                <Link href="/disputes" className="btn-outline w-full justify-center">
                  <Scale className="h-4 w-4 mr-2" />
                  Browse Disputes
                </Link>
                
                <button className="btn-outline w-full justify-center">
                  <Award className="h-4 w-4 mr-2" />
                  Become Arbitrator
                </button>
              </div>
            </div>

            {/* Performance Chart */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Performance Trends</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted">Win Rate Trend</span>
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-4 w-4 text-success" />
                    <span className="text-success font-medium">+5%</span>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-muted">Avg Resolution Time</span>
                  <span className="font-medium">2.3 days</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-muted">Reputation Growth</span>
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    <span className="text-primary font-medium">+50</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-success rounded-full mt-2" />
                  <div className="text-sm">
                    <p className="font-medium">Dispute #1 resolved</p>
                    <p className="text-muted">Won in your favor • 2 hours ago</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                  <div className="text-sm">
                    <p className="font-medium">New dispute created</p>
                    <p className="text-muted">Dispute #2 • 1 day ago</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-warning rounded-full mt-2" />
                  <div className="text-sm">
                    <p className="font-medium">Response required</p>
                    <p className="text-muted">Dispute #3 • 3 days ago</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Account Info */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Account Info</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted">Address:</span>
                  <span className="font-mono text-sm">{formatAddress(address!)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted">Member Since:</span>
                  <span>Jan 2024</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted">Network:</span>
                  <span>Arbitrum One</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default DashboardPage