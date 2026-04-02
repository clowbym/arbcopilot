export interface Dispute {
  id: string
  partyA: string
  partyB: string
  paymentToken: string
  bondAmount: string
  evidenceCID_A: string
  evidenceCID_B: string
  status: DisputeStatus
  deadline: number
  createdAt: number
  resolvedAt: number
  verdict: VerdictChoice
  appealDeadline: number
}

export enum DisputeStatus {
  Open = 0,
  Responded = 1,
  UnderReview = 2,
  Resolved = 3,
  Appealed = 4,
  FinalResolved = 5,
  Expired = 6
}

export enum VerdictChoice {
  PartyA = 0,
  PartyB = 1,
  Split = 2
}

export interface AgentVote {
  agent: string
  choice: VerdictChoice
  reasoningCID: string
  timestamp: number
}

export interface ArbitratorAgent {
  agent: string
  stake: string
  totalCases: number
  correctVerdicts: number
  registered: boolean
}

// Frontend-specific types
export interface DisputeFormData {
  partyB: string
  bondAmount: string
  description: string
  evidenceFiles: File[]
}

export interface EvidenceItem {
  type: 'text' | 'image' | 'pdf' | 'link'
  content: string
  title?: string
  description?: string
}

export interface Evidence {
  description: string
  items: EvidenceItem[]
  submittedAt: number
  submittedBy: string
}

export interface DisputeFilters {
  status?: DisputeStatus[]
  partyA?: string
  partyB?: string
  minBond?: string
  maxBond?: string
  createdAfter?: number
  createdBefore?: number
  chain?: number
}

export interface DisputeStats {
  total: number
  resolved: number
  averageResolutionTime: number
  totalVolume: string
  avgAccuracy: number
}

export interface UserStats {
  totalDisputes: number
  disputesAsPartyA: number
  disputesAsPartyB: number
  disputesAsArbitrator: number
  winRate: number
  reputation: number
}

// API Response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}

// Evidence upload types
export interface IPFSUploadResponse {
  cid: string
  url: string
  size: number
}

export interface EvidenceUploadProgress {
  file: File
  progress: number
  status: 'pending' | 'uploading' | 'uploaded' | 'error'
  cid?: string
  error?: string
}

// Notification types
export interface DisputeNotification {
  id: string
  type: 'dispute_created' | 'dispute_responded' | 'verdict_submitted' | 'dispute_resolved' | 'dispute_appealed'
  disputeId: string
  message: string
  timestamp: number
  read: boolean
}