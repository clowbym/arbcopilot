'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  QrCode,
  Shield,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  User,
  Clock,
  Camera,
  Smartphone
} from 'lucide-react'
import { useAccount } from 'wagmi'

interface SelfVerifyProps {
  onVerificationComplete?: (verificationData: any) => void
  required?: boolean
  className?: string
}

const SelfVerify: React.FC<SelfVerifyProps> = ({
  onVerificationComplete,
  required = false,
  className = ''
}) => {
  const { address } = useAccount()
  const [verificationState, setVerificationState] = useState<'idle' | 'pending' | 'verified' | 'failed'>('idle')
  const [qrCode, setQrCode] = useState('')
  const [verificationId, setVerificationId] = useState('')
  const [timeRemaining, setTimeRemaining] = useState(300) // 5 minutes
  const [retryCount, setRetryCount] = useState(0)
  const maxRetries = 3

  const generateVerificationRequest = async () => {
    try {
      setVerificationState('pending')
      setTimeRemaining(300)
      setRetryCount(retryCount + 1)

      // Generate a unique verification ID
      const newVerificationId = `verify_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      setVerificationId(newVerificationId)

      // Create Self Protocol verification request
      const verificationData = {
        id: newVerificationId,
        address: address,
        timestamp: Date.now(),
        type: 'arbitrator_verification',
        requirements: {
          humanVerification: true,
          identityCheck: true,
          addressOwnership: true
        }
      }

      // Generate QR code data (in real implementation, this would be a proper Self Protocol URL)
      const qrData = {
        protocol: 'self',
        action: 'verify',
        verificationId: newVerificationId,
        data: verificationData,
        callbackUrl: `${window.location.origin}/api/verification/callback`
      }

      // Mock QR code generation - in real implementation, use proper QR library
      const qrCodeData = `self://verify/${btoa(JSON.stringify(qrData))}`
      setQrCode(qrCodeData)

      // Start countdown timer
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timer)
            setVerificationState('failed')
            return 0
          }
          return prev - 1
        })
      }, 1000)

      // Simulate verification result after random delay (for demo)
      setTimeout(() => {
        const success = Math.random() > 0.3 // 70% success rate for demo
        if (success) {
          setVerificationState('verified')
          clearInterval(timer)
          
          const verificationResult = {
            id: newVerificationId,
            address: address,
            verified: true,
            timestamp: Date.now(),
            score: 95,
            attributes: {
              humanVerified: true,
              identityVerified: true,
              addressOwnership: true,
              reputation: 'high'
            }
          }
          
          onVerificationComplete?.(verificationResult)
        } else {
          setVerificationState('failed')
          clearInterval(timer)
        }
      }, Math.random() * 10000 + 5000) // 5-15 seconds

    } catch (error) {
      console.error('Failed to generate verification request:', error)
      setVerificationState('failed')
    }
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  const resetVerification = () => {
    setVerificationState('idle')
    setQrCode('')
    setVerificationId('')
    setTimeRemaining(300)
  }

  const canRetry = retryCount < maxRetries && verificationState === 'failed'

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="bg-info/10 border border-info/30 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Shield className="h-5 w-5 text-info flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-medium text-foreground mb-1">
              Human Arbitrator Verification
              {required && <span className="text-error ml-1">*</span>}
            </h3>
            <p className="text-muted text-sm">
              Verify your identity using Self Protocol to become a trusted arbitrator. 
              This ensures only verified humans can participate in dispute resolution.
            </p>
          </div>
        </div>
      </div>

      {/* Verification Status */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-semibold">Verification Status</h4>
          
          {verificationState === 'verified' && (
            <div className="flex items-center space-x-2 text-success">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">Verified</span>
            </div>
          )}
          
          {verificationState === 'pending' && (
            <div className="flex items-center space-x-2 text-warning">
              <Clock className="h-5 w-5" />
              <span className="font-medium">Pending ({formatTime(timeRemaining)})</span>
            </div>
          )}
          
          {verificationState === 'failed' && (
            <div className="flex items-center space-x-2 text-error">
              <AlertTriangle className="h-5 w-5" />
              <span className="font-medium">Failed</span>
            </div>
          )}
        </div>

        {/* Idle State - Start Verification */}
        {verificationState === 'idle' && (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <QrCode className="h-10 w-10 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Ready to Verify</h3>
            <p className="text-muted mb-6 max-w-sm mx-auto">
              Start the verification process to confirm your identity and become a trusted arbitrator.
            </p>
            <button
              onClick={generateVerificationRequest}
              className="btn-primary"
            >
              <Shield className="h-5 w-5 mr-2" />
              Start Verification
            </button>
          </div>
        )}

        {/* Pending State - QR Code */}
        {verificationState === 'pending' && qrCode && (
          <div className="text-center py-6">
            <div className="max-w-xs mx-auto">
              {/* QR Code Placeholder */}
              <div className="w-64 h-64 bg-gradient-to-br from-primary/10 to-secondary/10 border-2 border-dashed border-primary/30 rounded-lg flex items-center justify-center mx-auto mb-4">
                <div className="text-center">
                  <QrCode className="h-16 w-16 text-primary mx-auto mb-2" />
                  <p className="text-sm text-muted">QR Code</p>
                  <p className="text-xs text-muted font-mono break-all">
                    {verificationId}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Scan with Self Protocol App</h3>
                  <p className="text-sm text-muted">
                    Open the Self Protocol app on your phone and scan this QR code to complete verification.
                  </p>
                </div>

                <div className="text-center">
                  <p className="text-sm font-medium text-warning">
                    Time remaining: {formatTime(timeRemaining)}
                  </p>
                </div>

                <div className="flex justify-center space-x-4">
                  <button
                    onClick={resetVerification}
                    className="btn-outline text-sm"
                  >
                    Cancel
                  </button>
                  
                  <a
                    href="https://selfprotocol.xyz/app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost text-sm"
                  >
                    <Smartphone className="h-4 w-4 mr-2" />
                    Get App
                    <ExternalLink className="h-3 w-3 ml-1" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Verified State */}
        {verificationState === 'verified' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-10 w-10 text-success" />
            </div>
            <h3 className="text-xl font-semibold text-success mb-2">Verification Complete!</h3>
            <p className="text-muted mb-4">
              Your identity has been successfully verified. You can now participate as a trusted arbitrator.
            </p>
            
            <div className="bg-success/10 border border-success/30 rounded-lg p-4 max-w-sm mx-auto">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Verification ID:</span>
                  <span className="font-mono text-xs">{verificationId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Score:</span>
                  <span className="font-medium text-success">95/100</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Status:</span>
                  <span className="font-medium text-success">Trusted Arbitrator</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Failed State */}
        {verificationState === 'failed' && (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="h-10 w-10 text-error" />
            </div>
            <h3 className="text-xl font-semibold text-error mb-2">Verification Failed</h3>
            <p className="text-muted mb-4">
              {timeRemaining === 0 
                ? "Verification timed out. Please try again."
                : "Unable to complete verification. Please try again."
              }
            </p>
            
            {canRetry ? (
              <div className="space-y-4">
                <p className="text-sm text-muted">
                  Attempts remaining: {maxRetries - retryCount}
                </p>
                <button
                  onClick={generateVerificationRequest}
                  className="btn-primary"
                >
                  <RefreshCw className="h-5 w-5 mr-2" />
                  Try Again
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-error">
                  Maximum attempts reached. Please contact support.
                </p>
                <button
                  onClick={resetVerification}
                  className="btn-outline"
                >
                  Reset
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-card-hover rounded-lg p-4">
        <h4 className="font-medium text-foreground mb-3">How Self Protocol Verification Works</h4>
        <div className="space-y-3 text-sm text-muted">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0 mt-0.5">
              1
            </div>
            <div>
              <p className="font-medium text-foreground">Generate QR Code</p>
              <p>A unique verification request is created for your wallet address.</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0 mt-0.5">
              2
            </div>
            <div>
              <p className="font-medium text-foreground">Scan with Self App</p>
              <p>Use the Self Protocol mobile app to scan the QR code.</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0 mt-0.5">
              3
            </div>
            <div>
              <p className="font-medium text-foreground">Complete Verification</p>
              <p>Provide biometric proof and sign the verification with your wallet.</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-success rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0 mt-0.5">
              ✓
            </div>
            <div>
              <p className="font-medium text-foreground">Become Trusted Arbitrator</p>
              <p>Your verification is recorded on-chain and you can now arbitrate disputes.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="bg-warning/10 border border-warning/30 rounded-lg p-4">
        <h4 className="font-medium text-foreground mb-2">Privacy & Security</h4>
        <ul className="text-sm text-muted space-y-1">
          <li>• Your biometric data is processed locally on your device</li>
          <li>• Only a cryptographic proof of verification is stored on-chain</li>
          <li>• No personal information is shared with ARBCopilot</li>
          <li>• Verification can be revoked at any time through Self Protocol</li>
        </ul>
      </div>
    </div>
  )
}

export default SelfVerify