'use client'

import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther, formatEther } from 'viem'
import { useState, useEffect, useMemo } from 'react'
import { contracts } from '@/config'
import { Dispute, DisputeStatus, VerdictChoice, AgentVote, ArbitratorAgent } from '@/types/dispute'
import ARBCopilotABI from '@/abi/ARBCopilot.json'

export const useARBCopilot = () => {
  const { writeContract, data: hash, isPending: isWritePending, error: writeError } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash })
  
  // Read contract functions
  const useDisputeById = (disputeId: number) => {
    return useReadContract({
      address: contracts.arbCopilot,
      abi: ARBCopilotABI,
      functionName: 'disputes',
      args: [disputeId],
      query: {
        enabled: !!disputeId
      }
    })
  }

  const useDisputeVotes = (disputeId: number) => {
    return useReadContract({
      address: contracts.arbCopilot,
      abi: ARBCopilotABI,
      functionName: 'getDisputeVotes',
      args: [disputeId],
      query: {
        enabled: !!disputeId
      }
    })
  }

  const useArbitrator = (address: string) => {
    return useReadContract({
      address: contracts.arbCopilot,
      abi: ARBCopilotABI,
      functionName: 'arbitrators',
      args: [address],
      query: {
        enabled: !!address
      }
    })
  }

  const useActiveArbitrators = () => {
    return useReadContract({
      address: contracts.arbCopilot,
      abi: ARBCopilotABI,
      functionName: 'getActiveArbitrators'
    })
  }

  const useArbitratorCount = () => {
    return useReadContract({
      address: contracts.arbCopilot,
      abi: ARBCopilotABI,
      functionName: 'getArbitratorCount'
    })
  }

  const usePlatformConstants = () => {
    const platformFee = useReadContract({
      address: contracts.arbCopilot,
      abi: ARBCopilotABI,
      functionName: 'PLATFORM_FEE_BASIS_POINTS'
    })

    const consensusThreshold = useReadContract({
      address: contracts.arbCopilot,
      abi: ARBCopilotABI,
      functionName: 'CONSENSUS_THRESHOLD_BASIS_POINTS'
    })

    const reviewPeriod = useReadContract({
      address: contracts.arbCopilot,
      abi: ARBCopilotABI,
      functionName: 'REVIEW_PERIOD'
    })

    const appealPeriod = useReadContract({
      address: contracts.arbCopilot,
      abi: ARBCopilotABI,
      functionName: 'APPEAL_PERIOD'
    })

    const minStake = useReadContract({
      address: contracts.arbCopilot,
      abi: ARBCopilotABI,
      functionName: 'MIN_ARBITRATOR_STAKE'
    })

    return {
      platformFee: platformFee.data ? Number(platformFee.data) : 250,
      consensusThreshold: consensusThreshold.data ? Number(consensusThreshold.data) : 6667,
      reviewPeriod: reviewPeriod.data ? Number(reviewPeriod.data) : 259200,
      appealPeriod: appealPeriod.data ? Number(appealPeriod.data) : 604800,
      minArbitratorStake: minStake.data ? minStake.data.toString() : '1000000000',
      isLoading: platformFee.isLoading || consensusThreshold.isLoading || reviewPeriod.isLoading
    }
  }

  // Write contract functions
  const createDispute = async (
    partyB: string,
    paymentToken: string,
    bondAmount: string,
    evidenceCID: string
  ) => {
    try {
      await writeContract({
        address: contracts.arbCopilot,
        abi: ARBCopilotABI,
        functionName: 'createDispute',
        args: [partyB, paymentToken, parseEther(bondAmount), evidenceCID]
      })
      return { success: true }
    } catch (error) {
      console.error('Failed to create dispute:', error)
      return { success: false, error }
    }
  }

  const respondToDispute = async (disputeId: number, evidenceCID: string) => {
    try {
      await writeContract({
        address: contracts.arbCopilot,
        abi: ARBCopilotABI,
        functionName: 'respondToDispute',
        args: [disputeId, evidenceCID]
      })
      return { success: true }
    } catch (error) {
      console.error('Failed to respond to dispute:', error)
      return { success: false, error }
    }
  }

  const submitVerdict = async (
    disputeId: number,
    choice: VerdictChoice,
    reasoningCID: string
  ) => {
    try {
      await writeContract({
        address: contracts.arbCopilot,
        abi: ARBCopilotABI,
        functionName: 'submitVerdict',
        args: [disputeId, choice, reasoningCID]
      })
      return { success: true }
    } catch (error) {
      console.error('Failed to submit verdict:', error)
      return { success: false, error }
    }
  }

  const appealDispute = async (disputeId: number) => {
    try {
      await writeContract({
        address: contracts.arbCopilot,
        abi: ARBCopilotABI,
        functionName: 'appealDispute',
        args: [disputeId]
      })
      return { success: true }
    } catch (error) {
      console.error('Failed to appeal dispute:', error)
      return { success: false, error }
    }
  }

  const registerArbitrator = async (stakeToken: string, stakeAmount: string) => {
    try {
      await writeContract({
        address: contracts.arbCopilot,
        abi: ARBCopilotABI,
        functionName: 'registerArbitrator',
        args: [stakeToken, parseEther(stakeAmount)]
      })
      return { success: true }
    } catch (error) {
      console.error('Failed to register arbitrator:', error)
      return { success: false, error }
    }
  }

  const unregisterArbitrator = async () => {
    try {
      await writeContract({
        address: contracts.arbCopilot,
        abi: ARBCopilotABI,
        functionName: 'unregisterArbitrator'
      })
      return { success: true }
    } catch (error) {
      console.error('Failed to unregister arbitrator:', error)
      return { success: false, error }
    }
  }

  const expireDispute = async (disputeId: number) => {
    try {
      await writeContract({
        address: contracts.arbCopilot,
        abi: ARBCopilotABI,
        functionName: 'expireDispute',
        args: [disputeId]
      })
      return { success: true }
    } catch (error) {
      console.error('Failed to expire dispute:', error)
      return { success: false, error }
    }
  }

  return {
    // Read functions
    useDisputeById,
    useDisputeVotes,
    useArbitrator,
    useActiveArbitrators,
    useArbitratorCount,
    usePlatformConstants,
    
    // Write functions
    createDispute,
    respondToDispute,
    submitVerdict,
    appealDispute,
    registerArbitrator,
    unregisterArbitrator,
    expireDispute,
    
    // Transaction state
    hash,
    isWritePending,
    isConfirming,
    isConfirmed,
    writeError
  }
}

// Hook for USDC operations
export const useUSDC = (chainId: number) => {
  const usdcAddress = contracts.usdc[chainId as keyof typeof contracts.usdc]
  
  const useBalance = (address: string) => {
    return useReadContract({
      address: usdcAddress,
      abi: [
        {
          name: 'balanceOf',
          type: 'function',
          stateMutability: 'view',
          inputs: [{ name: 'account', type: 'address' }],
          outputs: [{ name: '', type: 'uint256' }]
        }
      ],
      functionName: 'balanceOf',
      args: [address],
      query: {
        enabled: !!address && !!usdcAddress
      }
    })
  }

  const useAllowance = (owner: string, spender: string) => {
    return useReadContract({
      address: usdcAddress,
      abi: [
        {
          name: 'allowance',
          type: 'function',
          stateMutability: 'view',
          inputs: [
            { name: 'owner', type: 'address' },
            { name: 'spender', type: 'address' }
          ],
          outputs: [{ name: '', type: 'uint256' }]
        }
      ],
      functionName: 'allowance',
      args: [owner, spender],
      query: {
        enabled: !!owner && !!spender && !!usdcAddress
      }
    })
  }

  const { writeContract } = useWriteContract()

  const approve = async (spender: string, amount: string) => {
    try {
      await writeContract({
        address: usdcAddress,
        abi: [
          {
            name: 'approve',
            type: 'function',
            stateMutability: 'nonpayable',
            inputs: [
              { name: 'spender', type: 'address' },
              { name: 'amount', type: 'uint256' }
            ],
            outputs: [{ name: '', type: 'bool' }]
          }
        ],
        functionName: 'approve',
        args: [spender, parseEther(amount)]
      })
      return { success: true }
    } catch (error) {
      console.error('Failed to approve USDC:', error)
      return { success: false, error }
    }
  }

  return {
    useBalance,
    useAllowance,
    approve,
    address: usdcAddress
  }
}

// Utility hook for formatting and parsing
export const useFormatters = () => {
  const formatUSDC = (amount: bigint | string, decimals: number = 6): string => {
    const value = typeof amount === 'string' ? BigInt(amount) : amount
    return formatEther(value * BigInt(10 ** (18 - decimals)))
  }

  const parseUSDC = (amount: string, decimals: number = 6): bigint => {
    return parseEther(amount) / BigInt(10 ** (18 - decimals))
  }

  const formatAddress = (address: string): string => {
    if (!address) return ''
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const formatTimeRemaining = (timestamp: number): string => {
    const now = Math.floor(Date.now() / 1000)
    const remaining = timestamp - now
    
    if (remaining <= 0) return 'Expired'
    
    const days = Math.floor(remaining / 86400)
    const hours = Math.floor((remaining % 86400) / 3600)
    const minutes = Math.floor((remaining % 3600) / 60)
    
    if (days > 0) return `${days}d ${hours}h`
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  const formatDisputeStatus = (status: DisputeStatus): string => {
    const statusMap = {
      [DisputeStatus.Open]: 'Open',
      [DisputeStatus.Responded]: 'Responded',
      [DisputeStatus.UnderReview]: 'Under Review',
      [DisputeStatus.Resolved]: 'Resolved',
      [DisputeStatus.Appealed]: 'Appealed',
      [DisputeStatus.FinalResolved]: 'Final Resolved',
      [DisputeStatus.Expired]: 'Expired'
    }
    return statusMap[status] || 'Unknown'
  }

  const formatVerdictChoice = (choice: VerdictChoice): string => {
    const choiceMap = {
      [VerdictChoice.PartyA]: 'Party A',
      [VerdictChoice.PartyB]: 'Party B',
      [VerdictChoice.Split]: 'Split'
    }
    return choiceMap[choice] || 'Unknown'
  }

  return {
    formatUSDC,
    parseUSDC,
    formatAddress,
    formatTimeRemaining,
    formatDisputeStatus,
    formatVerdictChoice
  }
}

export default useARBCopilot