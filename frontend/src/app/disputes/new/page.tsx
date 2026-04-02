'use client'

import React, { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  ArrowLeft,
  AlertTriangle,
  Info,
  Upload,
  X,
  Check,
  Clock,
  DollarSign
} from 'lucide-react'
import { useAccount, useChainId } from 'wagmi'
import { parseEther } from 'viem'
import { useAppKit } from '@reown/appkit/react'
import { useARBCopilot, useUSDC, useFormatters } from '@/hooks/useARBCopilot'
import { DisputeFormData } from '@/types/dispute'
import { APP_CONFIG, contracts } from '@/config'
import EvidenceUpload from '@/components/EvidenceUpload'
import { pageTransition } from '@/lib/animations'

const NewDisputePage: React.FC = () => {
  const router = useRouter()
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const { open } = useAppKit()
  const { createDispute, isWritePending, isConfirming, isConfirmed, writeError } = useARBCopilot()
  const { useBalance, useAllowance, approve } = useUSDC(chainId)
  const { formatAddress, formatUSDC, parseUSDC } = useFormatters()

  const [formData, setFormData] = useState<DisputeFormData>({
    partyB: '',
    bondAmount: '',
    description: '',
    evidenceFiles: []
  })
  
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [evidenceCID, setEvidenceCID] = useState('')
  const [needsApproval, setNeedsApproval] = useState(false)
  const [estimatedFees, setEstimatedFees] = useState({
    platformFee: '0',
    gasFee: '0',
    total: '0'
  })

  // Get USDC balance and allowance
  const usdcBalance = useBalance(address || '0x')
  const usdcAllowance = useAllowance(address || '0x', contracts.arbCopilot)

  const steps = [
    { id: 1, title: 'Dispute Details', description: 'Basic information about the dispute' },
    { id: 2, title: 'Evidence Upload', description: 'Submit supporting documentation' },
    { id: 3, title: 'Review & Submit', description: 'Confirm details and create dispute' }
  ]

  const handleInputChange = (field: keyof DisputeFormData, value: string | File[]) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    if (field === 'bondAmount' && typeof value === 'string') {
      calculateFees(value)
    }
  }

  const calculateFees = (bondAmount: string) => {
    if (!bondAmount) {
      setEstimatedFees({ platformFee: '0', gasFee: '0', total: '0' })
      return
    }

    try {
      const amount = parseFloat(bondAmount)
      const platformFee = (amount * APP_CONFIG.PLATFORM_FEE_BASIS_POINTS) / 10000
      const gasFee = 0.5 // Estimated gas fee in USDC
      const total = amount + platformFee + gasFee

      setEstimatedFees({
        platformFee: platformFee.toFixed(2),
        gasFee: gasFee.toFixed(2),
        total: total.toFixed(2)
      })
    } catch (error) {
      setEstimatedFees({ platformFee: '0', gasFee: '0', total: '0' })
    }
  }

  const checkApprovalNeeded = () => {
    if (!formData.bondAmount || !usdcAllowance.data) return

    const bondAmountBigInt = parseUSDC(formData.bondAmount, 6)
    const allowance = usdcAllowance.data as bigint
    
    setNeedsApproval(bondAmountBigInt > allowance)
  }

  const handleApprove = async () => {
    if (!formData.bondAmount) return

    try {
      setIsSubmitting(true)
      await approve(contracts.arbCopilot, formData.bondAmount)
      setNeedsApproval(false)
    } catch (error) {
      console.error('Approval failed:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmit = async () => {
    if (!isConnected) {
      open()
      return
    }

    if (!evidenceCID) {
      alert('Please upload evidence first')
      return
    }

    if (needsApproval) {
      await handleApprove()
      return
    }

    try {
      setIsSubmitting(true)
      
      const result = await createDispute(
        formData.partyB,
        contracts.usdc[chainId as keyof typeof contracts.usdc],
        formData.bondAmount,
        evidenceCID
      )

      if (result.success && isConfirmed) {
        router.push('/disputes')
      }
    } catch (error) {
      console.error('Failed to create dispute:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1:
        return formData.partyB && formData.bondAmount && formData.description
      case 2:
        return evidenceCID
      case 3:
        return true
      default:
        return false
    }
  }

  const isValidAddress = (address: string) => {
    return /^0x[a-fA-F0-9]{40}$/.test(address)
  }

  const isValidAmount = (amount: string) => {
    const num = parseFloat(amount)
    return !isNaN(num) && num > 0 && num <= 1000000
  }

  return (
    <motion.div 
      className="min-h-screen pt-24 pb-12"
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      exit={pageTransition.exit}
      transition={pageTransition.transition}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center text-muted hover:text-foreground mb-4 transition-colors duration-200"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Disputes
          </button>
          
          <h1 className="text-4xl font-bold mb-2">
            Create New <span className="gradient-text">Dispute</span>
          </h1>
          <p className="text-muted">
            Submit a dispute for AI-powered arbitration. Ensure all information is accurate.
          </p>
        </div>

        {!isConnected && (
          <div className="card bg-warning/10 border-warning/30 p-6 mb-8">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-6 w-6 text-warning flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-foreground mb-1">
                  Wallet Connection Required
                </h3>
                <p className="text-muted mb-4">
                  You need to connect your wallet to create a dispute.
                </p>
                <button onClick={() => open()} className="btn-primary">
                  Connect Wallet
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`
                  flex items-center justify-center w-10 h-10 rounded-full font-medium text-sm
                  ${currentStep >= step.id 
                    ? 'bg-primary text-white' 
                    : 'bg-card border border-border text-muted'
                  }
                `}>
                  {currentStep > step.id ? <Check className="h-5 w-5" /> : step.id}
                </div>
                <div className="ml-3 hidden sm:block">
                  <p className={`font-medium ${currentStep >= step.id ? 'text-foreground' : 'text-muted'}`}>
                    {step.title}
                  </p>
                  <p className="text-sm text-muted">{step.description}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className={`
                    w-12 sm:w-24 h-0.5 mx-4
                    ${currentStep > step.id ? 'bg-primary' : 'bg-border'}
                  `} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card p-8">
          {/* Step 1: Dispute Details */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold mb-6">Dispute Details</h2>
              
              {/* Counterparty Address */}
              <div>
                <label className="block text-foreground font-medium mb-2">
                  Counterparty Address *
                </label>
                <input
                  type="text"
                  placeholder="0x..."
                  className={`input w-full ${
                    formData.partyB && !isValidAddress(formData.partyB) 
                      ? 'border-error focus:ring-error' 
                      : ''
                  }`}
                  value={formData.partyB}
                  onChange={(e) => handleInputChange('partyB', e.target.value)}
                />
                {formData.partyB && !isValidAddress(formData.partyB) && (
                  <p className="text-error text-sm mt-1">Please enter a valid Ethereum address</p>
                )}
              </div>

              {/* Bond Amount */}
              <div>
                <label className="block text-foreground font-medium mb-2">
                  Bond Amount (USDC) *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted" />
                  <input
                    type="number"
                    placeholder="1000"
                    min="1"
                    max="1000000"
                    step="0.01"
                    className={`input w-full pl-10 ${
                      formData.bondAmount && !isValidAmount(formData.bondAmount)
                        ? 'border-error focus:ring-error'
                        : ''
                    }`}
                    value={formData.bondAmount}
                    onChange={(e) => handleInputChange('bondAmount', e.target.value)}
                  />
                </div>
                <p className="text-muted text-sm mt-1">
                  This amount will be locked until dispute resolution
                </p>
                {formData.bondAmount && !isValidAmount(formData.bondAmount) && (
                  <p className="text-error text-sm mt-1">Amount must be between $1 and $1,000,000</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-foreground font-medium mb-2">
                  Dispute Description *
                </label>
                <textarea
                  placeholder="Provide a clear and detailed description of the dispute..."
                  className="input w-full h-32 resize-none"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                />
                <p className="text-muted text-sm mt-1">
                  {formData.description.length}/1000 characters
                </p>
              </div>

              {/* Fee Breakdown */}
              {formData.bondAmount && isValidAmount(formData.bondAmount) && (
                <div className="bg-card-hover p-4 rounded-lg">
                  <h4 className="font-medium mb-3">Fee Breakdown</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted">Bond Amount:</span>
                      <span>${formData.bondAmount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Platform Fee (2.5%):</span>
                      <span>${estimatedFees.platformFee}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Gas Fee (est.):</span>
                      <span>${estimatedFees.gasFee}</span>
                    </div>
                    <div className="border-t border-border pt-2 flex justify-between font-medium">
                      <span>Total Required:</span>
                      <span>${estimatedFees.total}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Evidence Upload */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold mb-6">Upload Evidence</h2>
              
              <div className="bg-info/10 border border-info/30 rounded-lg p-4 mb-6">
                <div className="flex items-start space-x-3">
                  <Info className="h-5 w-5 text-info flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-foreground mb-1">Evidence Guidelines</p>
                    <ul className="text-muted space-y-1">
                      <li>• Upload relevant documents, images, or communications</li>
                      <li>• Maximum file size: 10MB per file</li>
                      <li>• Supported formats: PDF, PNG, JPG, TXT, MD</li>
                      <li>• All evidence will be stored on IPFS for transparency</li>
                    </ul>
                  </div>
                </div>
              </div>

              <EvidenceUpload
                files={formData.evidenceFiles}
                onFilesChange={(files) => handleInputChange('evidenceFiles', files)}
                onCIDGenerated={setEvidenceCID}
              />
            </div>
          )}

          {/* Step 3: Review & Submit */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold mb-6">Review & Submit</h2>
              
              {/* Summary */}
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-card-hover rounded-lg">
                  <span className="text-muted">Counterparty:</span>
                  <span className="font-mono">{formatAddress(formData.partyB)}</span>
                </div>
                
                <div className="flex justify-between items-center p-4 bg-card-hover rounded-lg">
                  <span className="text-muted">Bond Amount:</span>
                  <span className="font-medium">${formData.bondAmount} USDC</span>
                </div>
                
                <div className="p-4 bg-card-hover rounded-lg">
                  <span className="text-muted block mb-2">Description:</span>
                  <p className="text-foreground">{formData.description}</p>
                </div>

                <div className="flex justify-between items-center p-4 bg-card-hover rounded-lg">
                  <span className="text-muted">Evidence Files:</span>
                  <span className="font-medium">{formData.evidenceFiles.length} files uploaded</span>
                </div>

                <div className="flex justify-between items-center p-4 bg-card-hover rounded-lg">
                  <span className="text-muted">Total Cost:</span>
                  <span className="font-medium text-primary">${estimatedFees.total} USDC</span>
                </div>
              </div>

              {/* Warnings */}
              <div className="bg-warning/10 border border-warning/30 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-foreground mb-1">Important Notes</p>
                    <ul className="text-muted space-y-1">
                      <li>• Your bond will be locked until dispute resolution</li>
                      <li>• False or frivolous disputes may result in bond forfeiture</li>
                      <li>• The AI arbitration decision is binding unless appealed</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t border-border">
            <button
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
              className="btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            <div className="flex space-x-4">
              {currentStep < 3 ? (
                <button
                  onClick={() => setCurrentStep(currentStep + 1)}
                  disabled={!canProceedToNext()}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={!isConnected || isSubmitting || isWritePending || isConfirming}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {!isConnected ? 'Connect Wallet' :
                   needsApproval ? 'Approve USDC' :
                   isSubmitting || isWritePending ? 'Creating Dispute...' :
                   isConfirming ? 'Confirming...' :
                   'Create Dispute'}
                </button>
              )}
            </div>
          </div>

          {writeError && (
            <div className="mt-4 p-4 bg-error/10 border border-error/30 rounded-lg">
              <p className="text-error text-sm">
                Failed to create dispute: {writeError.message}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default NewDisputePage