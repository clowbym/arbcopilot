'use client'

import React, { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Upload,
  X,
  FileText,
  Image,
  File,
  CheckCircle,
  AlertTriangle,
  Loader2,
  Download,
  Eye
} from 'lucide-react'
import { APP_CONFIG } from '@/config'
import { EvidenceUploadProgress } from '@/types/dispute'

interface EvidenceUploadProps {
  files: File[]
  onFilesChange: (files: File[]) => void
  onCIDGenerated?: (cid: string) => void
  maxFiles?: number
  disabled?: boolean
}

const EvidenceUpload: React.FC<EvidenceUploadProps> = ({
  files,
  onFilesChange,
  onCIDGenerated,
  maxFiles = 10,
  disabled = false
}) => {
  const [dragActive, setDragActive] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<EvidenceUploadProgress[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const getFileIcon = (file: File) => {
    const type = file.type.toLowerCase()
    
    if (type.startsWith('image/')) {
      return <Image className="h-5 w-5 text-blue-500" />
    } else if (type === 'application/pdf') {
      return <FileText className="h-5 w-5 text-red-500" />
    } else {
      return <File className="h-5 w-5 text-muted" />
    }
  }

  const getFileTypeColor = (file: File) => {
    const type = file.type.toLowerCase()
    
    if (type.startsWith('image/')) {
      return 'border-blue-200 bg-blue-50'
    } else if (type === 'application/pdf') {
      return 'border-red-200 bg-red-50'
    } else {
      return 'border-gray-200 bg-gray-50'
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const isValidFile = (file: File) => {
    if (file.size > APP_CONFIG.MAX_EVIDENCE_SIZE) {
      return { valid: false, error: 'File size exceeds 10MB limit' }
    }
    
    if (!APP_CONFIG.SUPPORTED_EVIDENCE_TYPES.includes(file.type)) {
      return { valid: false, error: 'Unsupported file type' }
    }
    
    return { valid: true }
  }

  const handleFiles = useCallback((newFiles: FileList) => {
    const fileArray = Array.from(newFiles)
    const validFiles: File[] = []
    const errors: string[] = []

    fileArray.forEach((file) => {
      const validation = isValidFile(file)
      if (validation.valid) {
        validFiles.push(file)
      } else {
        errors.push(`${file.name}: ${validation.error}`)
      }
    })

    if (files.length + validFiles.length > maxFiles) {
      errors.push(`Maximum ${maxFiles} files allowed`)
      return
    }

    if (errors.length > 0) {
      alert('Some files could not be added:\n' + errors.join('\n'))
    }

    if (validFiles.length > 0) {
      onFilesChange([...files, ...validFiles])
    }
  }, [files, onFilesChange, maxFiles])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled && e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setDragActive(true)
    }
  }, [disabled])

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (!disabled && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files)
      e.dataTransfer.clearData()
    }
  }, [disabled, handleFiles])

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files)
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index)
    onFilesChange(newFiles)
  }

  const uploadToIPFS = async () => {
    if (files.length === 0) return

    setIsUploading(true)
    const progressArray: EvidenceUploadProgress[] = files.map(file => ({
      file,
      progress: 0,
      status: 'pending'
    }))
    setUploadProgress(progressArray)

    try {
      // Mock IPFS upload - replace with actual IPFS client
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        
        // Update progress to uploading
        progressArray[i].status = 'uploading'
        setUploadProgress([...progressArray])

        // Simulate upload progress
        for (let progress = 0; progress <= 100; progress += 20) {
          await new Promise(resolve => setTimeout(resolve, 100))
          progressArray[i].progress = progress
          setUploadProgress([...progressArray])
        }

        // Simulate successful upload
        progressArray[i].status = 'uploaded'
        progressArray[i].cid = `Qm${Math.random().toString(36).substr(2, 9)}`
        setUploadProgress([...progressArray])
      }

      // Generate combined evidence CID
      const evidenceCID = `Qm${Math.random().toString(36).substr(2, 40)}`
      onCIDGenerated?.(evidenceCID)

    } catch (error) {
      console.error('Upload failed:', error)
      progressArray.forEach(item => {
        if (item.status === 'uploading') {
          item.status = 'error'
          item.error = 'Upload failed'
        }
      })
      setUploadProgress([...progressArray])
    } finally {
      setIsUploading(false)
    }
  }

  const openFileDialog = () => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const hasUploadedFiles = uploadProgress.some(item => item.status === 'uploaded')

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div 
        className={`
          relative border-2 border-dashed rounded-xl p-8 transition-all duration-200
          ${dragActive 
            ? 'border-primary bg-primary/5' 
            : 'border-border hover:border-border-hover'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={APP_CONFIG.SUPPORTED_EVIDENCE_TYPES.join(',')}
          onChange={handleFileInputChange}
          disabled={disabled}
          className="hidden"
        />

        <div className="text-center">
          <div className={`
            inline-flex items-center justify-center w-16 h-16 rounded-full mb-4
            ${dragActive ? 'bg-primary text-white' : 'bg-primary/10 text-primary'}
          `}>
            <Upload className="h-8 w-8" />
          </div>
          
          <h3 className="text-lg font-semibold mb-2">
            {dragActive ? 'Drop files here' : 'Upload Evidence Files'}
          </h3>
          
          <p className="text-muted mb-4">
            Drag and drop your files here, or{' '}
            <span className="text-primary font-medium">browse</span> to select
          </p>
          
          <div className="text-xs text-muted space-y-1">
            <p>Supported formats: PDF, PNG, JPG, TXT, MD</p>
            <p>Maximum file size: 10MB • Maximum {maxFiles} files</p>
          </div>
        </div>
      </div>

      {/* File List */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-foreground">
                Files ({files.length}/{maxFiles})
              </h4>
              
              {files.length > 0 && !hasUploadedFiles && (
                <button
                  onClick={uploadToIPFS}
                  disabled={isUploading || disabled}
                  className="btn-primary text-sm px-4 py-2"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload to IPFS
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="space-y-2">
              {files.map((file, index) => {
                const progress = uploadProgress.find(p => p.file === file)
                
                return (
                  <motion.div
                    key={`${file.name}-${file.size}-${index}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className={`
                      flex items-center space-x-3 p-3 border rounded-lg
                      ${getFileTypeColor(file)}
                    `}
                  >
                    {getFileIcon(file)}
                    
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-muted">
                        {formatFileSize(file.size)}
                      </p>
                    </div>

                    {/* Upload Progress */}
                    {progress && (
                      <div className="flex items-center space-x-2">
                        {progress.status === 'pending' && (
                          <div className="text-muted">
                            <Clock className="h-4 w-4" />
                          </div>
                        )}
                        
                        {progress.status === 'uploading' && (
                          <div className="flex items-center space-x-2">
                            <div className="w-16 bg-border rounded-full h-2">
                              <div 
                                className="bg-primary rounded-full h-2 transition-all duration-200" 
                                style={{ width: `${progress.progress}%` }}
                              />
                            </div>
                            <Loader2 className="h-4 w-4 text-primary animate-spin" />
                          </div>
                        )}
                        
                        {progress.status === 'uploaded' && (
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="h-4 w-4 text-success" />
                            <button 
                              onClick={(e) => {
                                e.stopPropagation()
                                window.open(`https://ipfs.io/ipfs/${progress.cid}`, '_blank')
                              }}
                              className="text-primary hover:text-primary-dark"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                        
                        {progress.status === 'error' && (
                          <AlertTriangle className="h-4 w-4 text-error" />
                        )}
                      </div>
                    )}

                    {!progress && !disabled && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          removeFile(index)
                        }}
                        className="text-muted hover:text-error transition-colors duration-200"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload Success */}
      {hasUploadedFiles && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-success/10 border border-success/30 rounded-lg p-4"
        >
          <div className="flex items-start space-x-3">
            <CheckCircle className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-foreground mb-1">
                Evidence Uploaded Successfully
              </h4>
              <p className="text-muted text-sm">
                Your evidence has been uploaded to IPFS and is now ready to be submitted with your dispute.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Guidelines */}
      <div className="bg-info/10 border border-info/30 rounded-lg p-4">
        <h4 className="font-medium text-foreground mb-2">Evidence Guidelines</h4>
        <ul className="text-sm text-muted space-y-1">
          <li>• Upload clear, relevant documents that support your case</li>
          <li>• Include contracts, communications, screenshots, or other proof</li>
          <li>• Ensure all files are readable and properly formatted</li>
          <li>• All evidence will be publicly available on IPFS for transparency</li>
          <li>• Remove any sensitive information not relevant to the dispute</li>
        </ul>
      </div>
    </div>
  )
}

export default EvidenceUpload