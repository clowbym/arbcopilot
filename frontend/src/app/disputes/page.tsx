'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  Search, 
  Filter, 
  Plus, 
  ChevronDown,
  Grid,
  List,
  SortAsc,
  SortDesc
} from 'lucide-react'
import { useAccount, useChainId } from 'wagmi'
import { DisputeStatus } from '@/types/dispute'
import { useARBCopilot, useFormatters } from '@/hooks/useARBCopilot'
import DisputeCard from '@/components/DisputeCard'
import ChainBadge from '@/components/ChainBadge'
import { pageTransition } from '@/lib/animations'

const DisputesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<DisputeStatus | 'all'>('all')
  const [chainFilter, setChainFilter] = useState<number | 'all'>('all')
  const [sortBy, setSortBy] = useState<'created' | 'amount' | 'deadline'>('created')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  
  const { isConnected } = useAccount()
  const chainId = useChainId()
  const { formatAddress, formatDisputeStatus, formatUSDC } = useFormatters()
  
  // Mock dispute data - replace with actual contract calls
  const [disputes] = useState([
    {
      id: '1',
      partyA: '0x1234567890123456789012345678901234567890',
      partyB: '0x0987654321098765432109876543210987654321',
      paymentToken: '0xA0b86a33E6417385De481e91cC6Dcc6af3C4fbb6',
      bondAmount: '1000000000',
      evidenceCID_A: 'QmHash1',
      evidenceCID_B: 'QmHash2',
      status: DisputeStatus.Open,
      deadline: Date.now() / 1000 + 86400 * 3, // 3 days from now
      createdAt: Date.now() / 1000 - 86400, // 1 day ago
      resolvedAt: 0,
      verdict: 0,
      appealDeadline: 0
    },
    {
      id: '2',
      partyA: '0x2345678901234567890123456789012345678901',
      partyB: '0x1987654321098765432109876543210987654321',
      paymentToken: '0xA0b86a33E6417385De481e91cC6Dcc6af3C4fbb6',
      bondAmount: '2500000000',
      evidenceCID_A: 'QmHash3',
      evidenceCID_B: 'QmHash4',
      status: DisputeStatus.UnderReview,
      deadline: Date.now() / 1000 + 86400 * 2,
      createdAt: Date.now() / 1000 - 86400 * 2,
      resolvedAt: 0,
      verdict: 0,
      appealDeadline: 0
    },
    {
      id: '3',
      partyA: '0x3456789012345678901234567890123456789012',
      partyB: '0x2987654321098765432109876543210987654321',
      paymentToken: '0xA0b86a33E6417385De481e91cC6Dcc6af3C4fbb6',
      bondAmount: '5000000000',
      evidenceCID_A: 'QmHash5',
      evidenceCID_B: 'QmHash6',
      status: DisputeStatus.Resolved,
      deadline: Date.now() / 1000 - 86400,
      createdAt: Date.now() / 1000 - 86400 * 5,
      resolvedAt: Date.now() / 1000 - 86400,
      verdict: 1,
      appealDeadline: Date.now() / 1000 + 86400 * 6
    }
  ])

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: DisputeStatus.Open, label: 'Open' },
    { value: DisputeStatus.Responded, label: 'Responded' },
    { value: DisputeStatus.UnderReview, label: 'Under Review' },
    { value: DisputeStatus.Resolved, label: 'Resolved' },
    { value: DisputeStatus.Appealed, label: 'Appealed' },
    { value: DisputeStatus.FinalResolved, label: 'Final Resolved' },
    { value: DisputeStatus.Expired, label: 'Expired' }
  ]

  const chainOptions = [
    { value: 'all', label: 'All Chains' },
    { value: 1, label: 'Ethereum' },
    { value: 42161, label: 'Arbitrum One' },
    { value: 11155111, label: 'Sepolia' },
    { value: 421614, label: 'Arbitrum Sepolia' }
  ]

  const filteredDisputes = disputes.filter(dispute => {
    const matchesSearch = !searchTerm || 
      dispute.id.includes(searchTerm.toLowerCase()) ||
      dispute.partyA.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dispute.partyB.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || dispute.status === statusFilter
    const matchesChain = chainFilter === 'all' // For now, assume all disputes are on current chain
    
    return matchesSearch && matchesStatus && matchesChain
  })

  const sortedDisputes = [...filteredDisputes].sort((a, b) => {
    let aValue: number
    let bValue: number
    
    switch (sortBy) {
      case 'created':
        aValue = a.createdAt
        bValue = b.createdAt
        break
      case 'amount':
        aValue = parseInt(a.bondAmount)
        bValue = parseInt(b.bondAmount)
        break
      case 'deadline':
        aValue = a.deadline
        bValue = b.deadline
        break
      default:
        return 0
    }
    
    return sortOrder === 'desc' ? bValue - aValue : aValue - bValue
  })

  const toggleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')
    } else {
      setSortBy(field)
      setSortOrder('desc')
    }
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
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                Dispute <span className="gradient-text">Marketplace</span>
              </h1>
              <p className="text-muted">
                Browse and participate in active disputes across the network
              </p>
            </div>
            
            {isConnected && (
              <Link href="/disputes/new" className="btn-primary mt-4 lg:mt-0">
                <Plus className="h-5 w-5 mr-2" />
                Create Dispute
              </Link>
            )}
          </div>

          {/* Search and Filters */}
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted" />
              <input
                type="text"
                placeholder="Search disputes by ID, party address..."
                className="input pl-10 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Filters and Controls */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
              <div className="flex flex-wrap gap-3">
                {/* Status Filter */}
                <div className="relative">
                  <select
                    className="input pr-8 appearance-none cursor-pointer"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as DisputeStatus | 'all')}
                  >
                    {statusOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
                </div>

                {/* Chain Filter */}
                <div className="relative">
                  <select
                    className="input pr-8 appearance-none cursor-pointer"
                    value={chainFilter}
                    onChange={(e) => setChainFilter(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
                  >
                    {chainOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
                </div>
              </div>

              <div className="flex gap-3">
                {/* Sort Controls */}
                <div className="flex gap-1">
                  <button
                    onClick={() => toggleSort('created')}
                    className={`btn-ghost px-3 py-2 text-sm ${sortBy === 'created' ? 'bg-primary/10 text-primary' : ''}`}
                  >
                    Created
                    {sortBy === 'created' && (sortOrder === 'desc' ? <SortDesc className="ml-1 h-3 w-3" /> : <SortAsc className="ml-1 h-3 w-3" />)}
                  </button>
                  <button
                    onClick={() => toggleSort('amount')}
                    className={`btn-ghost px-3 py-2 text-sm ${sortBy === 'amount' ? 'bg-primary/10 text-primary' : ''}`}
                  >
                    Amount
                    {sortBy === 'amount' && (sortOrder === 'desc' ? <SortDesc className="ml-1 h-3 w-3" /> : <SortAsc className="ml-1 h-3 w-3" />)}
                  </button>
                  <button
                    onClick={() => toggleSort('deadline')}
                    className={`btn-ghost px-3 py-2 text-sm ${sortBy === 'deadline' ? 'bg-primary/10 text-primary' : ''}`}
                  >
                    Deadline
                    {sortBy === 'deadline' && (sortOrder === 'desc' ? <SortDesc className="ml-1 h-3 w-3" /> : <SortAsc className="ml-1 h-3 w-3" />)}
                  </button>
                </div>

                {/* View Mode Toggle */}
                <div className="flex rounded-lg border border-border overflow-hidden">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 ${viewMode === 'grid' ? 'bg-primary text-white' : 'bg-card hover:bg-card-hover'}`}
                  >
                    <Grid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 ${viewMode === 'list' ? 'bg-primary text-white' : 'bg-card hover:bg-card-hover'}`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mb-6">
          <p className="text-muted">
            Showing {sortedDisputes.length} of {disputes.length} disputes
          </p>
        </div>

        {/* Disputes Grid/List */}
        {sortedDisputes.length > 0 ? (
          <motion.div 
            className={`
              ${viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
                : 'space-y-4'
              }
            `}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {sortedDisputes.map((dispute, index) => (
              <motion.div
                key={dispute.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <DisputeCard 
                  dispute={dispute} 
                  viewMode={viewMode}
                  showChainBadge={true}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-12">
            <div className="w-64 h-64 mx-auto mb-8 opacity-20">
              <svg viewBox="0 0 200 200" className="w-full h-full">
                <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M70 100 L100 130 L130 70" stroke="currentColor" strokeWidth="3" fill="none" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold mb-2">No Disputes Found</h3>
            <p className="text-muted mb-6">
              {searchTerm || statusFilter !== 'all' || chainFilter !== 'all'
                ? "Try adjusting your filters or search terms"
                : "Be the first to create a dispute on the platform"
              }
            </p>
            {isConnected && (
              <Link href="/disputes/new" className="btn-primary">
                <Plus className="h-5 w-5 mr-2" />
                Create First Dispute
              </Link>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default DisputesPage