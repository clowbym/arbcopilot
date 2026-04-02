import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { x402 } from '@x402/hono';
import { createPublicClient, createWalletClient, http, parseEther, formatEther } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { baseSepolia, celoAlfajores } from 'viem/chains';
import { SelfProtocol } from '@selfxyz/core';
import { AgentSDK } from '@selfxyz/agent-sdk';
import * as dotenv from 'dotenv';

dotenv.config();

const app = new Hono();

// Middleware
app.use('*', cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'Authorization', 'x-payment-token'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}));

// Environment variables validation
const requiredEnvVars = ['PRIVATE_KEY', 'ARBCOPILOT_ADDRESS', 'PINATA_JWT', 'WALLET_ADDRESS', 'BASE_SEPOLIA_RPC'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

// Blockchain setup
const account = privateKeyToAccount(process.env.PRIVATE_KEY as `0x${string}`);

const publicClient = createPublicClient({
  chain: baseSepolia,
  transport: http(process.env.BASE_SEPOLIA_RPC),
});

const walletClient = createWalletClient({
  account,
  chain: baseSepolia,
  transport: http(process.env.BASE_SEPOLIA_RPC),
});

const celoClient = createPublicClient({
  chain: celoAlfajores,
  transport: http('https://alfajores-forno.celo-testnet.org'),
});

// ARBCopilot Contract ABI
const ARB_COPILOT_ABI = [
  {
    "inputs": [
      {"name": "paymentToken", "type": "address"},
      {"name": "bondAmount", "type": "uint256"},
      {"name": "deadline", "type": "uint256"},
      {"name": "title", "type": "string"},
      {"name": "description", "type": "string"},
      {"name": "evidenceCID", "type": "string"}
    ],
    "name": "createDispute",
    "outputs": [{"name": "", "type": "uint256"}],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      {"name": "disputeId", "type": "uint256"},
      {"name": "evidenceCID", "type": "string"}
    ],
    "name": "respondToDispute", 
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"name": "disputeId", "type": "uint256"},
      {"name": "choice", "type": "uint8"},
      {"name": "reasoningCID", "type": "string"}
    ],
    "name": "submitVote",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"name": "disputeId", "type": "uint256"},
      {"name": "appealEvidenceCID", "type": "string"}
    ],
    "name": "appealDispute",
    "outputs": [],
    "stateMutability": "payable", 
    "type": "function"
  },
  {
    "inputs": [{"name": "disputeId", "type": "uint256"}],
    "name": "getDispute",
    "outputs": [
      {
        "components": [
          {"name": "id", "type": "uint256"},
          {"name": "partyA", "type": "address"},
          {"name": "partyB", "type": "address"},
          {"name": "paymentToken", "type": "address"},
          {"name": "bondAmount", "type": "uint256"},
          {"name": "deadline", "type": "uint256"},
          {"name": "title", "type": "string"},
          {"name": "description", "type": "string"},
          {"name": "evidenceCID", "type": "string"},
          {"name": "responseEvidenceCID", "type": "string"},
          {"name": "status", "type": "uint8"},
          {"name": "verdict", "type": "uint8"},
          {"name": "reasoningCID", "type": "string"},
          {"name": "createdAt", "type": "uint256"},
          {"name": "respondedAt", "type": "uint256"},
          {"name": "resolvedAt", "type": "uint256"}
        ],
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "disputeCount",
    "outputs": [{"name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

// ERC-8004 Agent Identity ABI
const ERC8004_ABI = [
  {
    "inputs": [
      {"name": "agentId", "type": "bytes32"},
      {"name": "metadataCID", "type": "string"}
    ],
    "name": "registerAgent",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"name": "agentId", "type": "bytes32"}],
    "name": "getAgentMetadata",
    "outputs": [{"name": "", "type": "string"}],
    "stateMutability": "view", 
    "type": "function"
  }
] as const;

// Self Protocol instance
const selfProtocol = new SelfProtocol({
  apiKey: process.env.SELF_API_KEY || '',
  environment: 'testnet'
});

const agentSDK = new AgentSDK({
  privateKey: process.env.PRIVATE_KEY,
  rpcUrl: process.env.BASE_SEPOLIA_RPC
});

// IPFS Upload helper
async function uploadToIPFS(data: any): Promise<string> {
  const response = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.PINATA_JWT}`,
    },
    body: JSON.stringify({
      pinataContent: data,
      pinataMetadata: {
        name: `arbcopilot-${Date.now()}`,
      },
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to upload to IPFS');
  }

  const result = await response.json();
  return result.IpfsHash;
}

// Health check
app.get('/', (c) => {
  return c.json({
    status: 'healthy',
    service: 'ARBCopilot Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    chains: ['base-sepolia', 'celo-alfajores'],
    features: ['disputes', 'arbitration', 'x402-payments', 'erc8004-identity', 'self-protocol']
  });
});

// POST /api/disputes - Create dispute on-chain (x402 $0.01)
app.post('/api/disputes', x402({ amount: 1000000 }), async (c) => {
  try {
    const body = await c.req.json();
    const { paymentToken, bondAmount, deadline, title, description, evidence } = body;

    // Validate input
    if (!paymentToken || !bondAmount || !deadline || !title || !description) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // Upload evidence to IPFS
    const evidenceCID = evidence ? await uploadToIPFS(evidence) : '';

    // Create dispute on-chain
    const hash = await walletClient.writeContract({
      address: process.env.ARBCOPILOT_ADDRESS as `0x${string}`,
      abi: ARB_COPILOT_ABI,
      functionName: 'createDispute',
      args: [
        paymentToken as `0x${string}`,
        BigInt(bondAmount),
        BigInt(deadline),
        title,
        description,
        evidenceCID
      ],
      value: parseEther('0.001'), // Small creation fee
    });

    const receipt = await publicClient.waitForTransactionReceipt({ hash });
    
    // Get dispute ID from logs
    const disputeId = receipt.logs[0]?.topics[1] || '0';

    return c.json({
      success: true,
      disputeId: disputeId.toString(),
      transactionHash: hash,
      evidenceCID,
      blockNumber: receipt.blockNumber.toString()
    });
  } catch (error) {
    console.error('Create dispute error:', error);
    return c.json({ error: 'Failed to create dispute' }, 500);
  }
});

// GET /api/disputes - List all disputes (free)
app.get('/api/disputes', async (c) => {
  try {
    const count = await publicClient.readContract({
      address: process.env.ARBCOPILOT_ADDRESS as `0x${string}`,
      abi: ARB_COPILOT_ABI,
      functionName: 'disputeCount',
    });

    const disputes = [];
    const limit = Math.min(Number(count), 100); // Limit to 100 for performance
    
    for (let i = 1; i <= limit; i++) {
      try {
        const dispute = await publicClient.readContract({
          address: process.env.ARBCOPILOT_ADDRESS as `0x${string}`,
          abi: ARB_COPILOT_ABI,
          functionName: 'getDispute',
          args: [BigInt(i)],
        });
        disputes.push({
          id: dispute.id.toString(),
          partyA: dispute.partyA,
          partyB: dispute.partyB,
          title: dispute.title,
          status: dispute.status,
          bondAmount: formatEther(dispute.bondAmount),
          deadline: new Date(Number(dispute.deadline) * 1000).toISOString(),
          createdAt: new Date(Number(dispute.createdAt) * 1000).toISOString()
        });
      } catch (err) {
        // Skip invalid disputes
        console.warn(`Failed to fetch dispute ${i}:`, err);
      }
    }

    return c.json({
      disputes: disputes.reverse(), // Most recent first
      total: count.toString(),
      page: 1,
      limit: 100
    });
  } catch (error) {
    console.error('List disputes error:', error);
    return c.json({ error: 'Failed to fetch disputes' }, 500);
  }
});

// GET /api/disputes/:id - Get dispute detail (free)  
app.get('/api/disputes/:id', async (c) => {
  try {
    const disputeId = c.req.param('id');
    
    const dispute = await publicClient.readContract({
      address: process.env.ARBCOPILOT_ADDRESS as `0x${string}`,
      abi: ARB_COPILOT_ABI,
      functionName: 'getDispute',
      args: [BigInt(disputeId)],
    });

    return c.json({
      id: dispute.id.toString(),
      partyA: dispute.partyA,
      partyB: dispute.partyB,
      paymentToken: dispute.paymentToken,
      bondAmount: formatEther(dispute.bondAmount),
      deadline: new Date(Number(dispute.deadline) * 1000).toISOString(),
      title: dispute.title,
      description: dispute.description,
      evidenceCID: dispute.evidenceCID,
      responseEvidenceCID: dispute.responseEvidenceCID,
      status: dispute.status,
      verdict: dispute.verdict,
      reasoningCID: dispute.reasoningCID,
      createdAt: new Date(Number(dispute.createdAt) * 1000).toISOString(),
      respondedAt: dispute.respondedAt > 0 ? new Date(Number(dispute.respondedAt) * 1000).toISOString() : null,
      resolvedAt: dispute.resolvedAt > 0 ? new Date(Number(dispute.resolvedAt) * 1000).toISOString() : null
    });
  } catch (error) {
    console.error('Get dispute error:', error);
    return c.json({ error: 'Dispute not found' }, 404);
  }
});

// POST /api/disputes/:id/respond - Respond to dispute (x402 $0.01)
app.post('/api/disputes/:id/respond', x402({ amount: 1000000 }), async (c) => {
  try {
    const disputeId = c.req.param('id');
    const body = await c.req.json();
    const { evidence } = body;

    // Upload response evidence to IPFS
    const evidenceCID = evidence ? await uploadToIPFS(evidence) : '';

    const hash = await walletClient.writeContract({
      address: process.env.ARBCOPILOT_ADDRESS as `0x${string}`,
      abi: ARB_COPILOT_ABI,
      functionName: 'respondToDispute',
      args: [BigInt(disputeId), evidenceCID],
    });

    const receipt = await publicClient.waitForTransactionReceipt({ hash });

    return c.json({
      success: true,
      disputeId,
      evidenceCID,
      transactionHash: hash,
      blockNumber: receipt.blockNumber.toString()
    });
  } catch (error) {
    console.error('Respond to dispute error:', error);
    return c.json({ error: 'Failed to respond to dispute' }, 500);
  }
});

// POST /api/disputes/:id/vote - Submit agent verdict (x402 $0.005)
app.post('/api/disputes/:id/vote', x402({ amount: 500000 }), async (c) => {
  try {
    const disputeId = c.req.param('id');
    const body = await c.req.json();
    const { choice, reasoning } = body;

    // Validate choice (0=PartyA, 1=PartyB, 2=Split)
    if (![0, 1, 2].includes(choice)) {
      return c.json({ error: 'Invalid choice. Must be 0 (PartyA), 1 (PartyB), or 2 (Split)' }, 400);
    }

    // Upload reasoning to IPFS
    const reasoningCID = reasoning ? await uploadToIPFS({ reasoning, timestamp: new Date().toISOString() }) : '';

    const hash = await walletClient.writeContract({
      address: process.env.ARBCOPILOT_ADDRESS as `0x${string}`,
      abi: ARB_COPILOT_ABI,
      functionName: 'submitVote',
      args: [BigInt(disputeId), choice, reasoningCID],
    });

    const receipt = await publicClient.waitForTransactionReceipt({ hash });

    return c.json({
      success: true,
      disputeId,
      choice,
      choiceName: ['PartyA', 'PartyB', 'Split'][choice],
      reasoningCID,
      transactionHash: hash,
      blockNumber: receipt.blockNumber.toString()
    });
  } catch (error) {
    console.error('Submit vote error:', error);
    return c.json({ error: 'Failed to submit vote' }, 500);
  }
});

// POST /api/disputes/:id/appeal - Appeal dispute (x402 $0.01)
app.post('/api/disputes/:id/appeal', x402({ amount: 1000000 }), async (c) => {
  try {
    const disputeId = c.req.param('id');
    const body = await c.req.json();
    const { evidence } = body;

    // Upload appeal evidence to IPFS
    const appealEvidenceCID = evidence ? await uploadToIPFS(evidence) : '';

    const hash = await walletClient.writeContract({
      address: process.env.ARBCOPILOT_ADDRESS as `0x${string}`,
      abi: ARB_COPILOT_ABI,
      functionName: 'appealDispute',
      args: [BigInt(disputeId), appealEvidenceCID],
      value: parseEther('0.001'), // Appeal fee
    });

    const receipt = await publicClient.waitForTransactionReceipt({ hash });

    return c.json({
      success: true,
      disputeId,
      appealEvidenceCID,
      transactionHash: hash,
      blockNumber: receipt.blockNumber.toString()
    });
  } catch (error) {
    console.error('Appeal dispute error:', error);
    return c.json({ error: 'Failed to appeal dispute' }, 500);
  }
});

// POST /api/ipfs/upload - Upload evidence to IPFS (x402 $0.001)
app.post('/api/ipfs/upload', x402({ amount: 100000 }), async (c) => {
  try {
    const body = await c.req.json();
    const { data } = body;

    if (!data) {
      return c.json({ error: 'No data provided' }, 400);
    }

    const cid = await uploadToIPFS(data);

    return c.json({
      success: true,
      cid,
      url: `https://gateway.pinata.cloud/ipfs/${cid}`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('IPFS upload error:', error);
    return c.json({ error: 'Failed to upload to IPFS' }, 500);
  }
});

// GET /api/erc8004/status - Agent identity status on Celo Sepolia (free)
app.get('/api/erc8004/status', async (c) => {
  try {
    const agentId = process.env.AGENT_ID || '0x' + Buffer.from('arbcopilot-agent').toString('hex').padEnd(64, '0');
    
    // Check if agent is registered on Celo
    try {
      const metadata = await celoClient.readContract({
        address: '0x1234567890123456789012345678901234567890', // Placeholder ERC-8004 contract
        abi: ERC8004_ABI,
        functionName: 'getAgentMetadata',
        args: [agentId as `0x${string}`],
      });

      return c.json({
        registered: true,
        agentId,
        metadataCID: metadata,
        network: 'celo-alfajores'
      });
    } catch {
      return c.json({
        registered: false,
        agentId,
        network: 'celo-alfajores'
      });
    }
  } catch (error) {
    console.error('ERC-8004 status error:', error);
    return c.json({ error: 'Failed to check agent status' }, 500);
  }
});

// POST /api/erc8004/register - Register agent identity (free)
app.post('/api/erc8004/register', async (c) => {
  try {
    const body = await c.req.json();
    const { metadata } = body;

    const agentId = process.env.AGENT_ID || '0x' + Buffer.from('arbcopilot-agent').toString('hex').padEnd(64, '0');
    
    // Upload metadata to IPFS
    const metadataCID = await uploadToIPFS(metadata || {
      name: 'ARBCopilot Agent',
      description: 'AI-powered arbitration agent',
      capabilities: ['dispute-resolution', 'evidence-analysis', 'voting'],
      version: '1.0.0'
    });

    // Note: This would register on Celo in production
    // For now, we'll simulate the registration
    
    return c.json({
      success: true,
      agentId,
      metadataCID,
      network: 'celo-alfajores',
      registered: true
    });
  } catch (error) {
    console.error('ERC-8004 register error:', error);
    return c.json({ error: 'Failed to register agent' }, 500);
  }
});

// POST /api/self/verify - Self Protocol ZK proof verification (free)
app.post('/api/self/verify', async (c) => {
  try {
    const body = await c.req.json();
    const { proof, publicInputs } = body;

    if (!proof || !publicInputs) {
      return c.json({ error: 'Missing proof or publicInputs' }, 400);
    }

    // Verify ZK proof using Self Protocol
    const verified = await selfProtocol.verifyProof({
      proof,
      publicInputs,
      verificationKey: process.env.SELF_VERIFICATION_KEY || ''
    });

    return c.json({
      verified,
      timestamp: new Date().toISOString(),
      proofHash: proof.slice(0, 10) + '...'
    });
  } catch (error) {
    console.error('Self Protocol verification error:', error);
    return c.json({ 
      verified: false, 
      error: 'Verification failed',
      timestamp: new Date().toISOString()
    }, 400);
  }
});

// Webhook for dispute status changes (would be called by contract events)
app.post('/webhook/dispute-status', async (c) => {
  try {
    const body = await c.req.json();
    const { disputeId, status, eventType } = body;

    // Log the webhook event
    console.log(`Dispute ${disputeId} status changed:`, { status, eventType });

    // Here you could implement notifications to subscribed agents/parties
    // For example: send to Discord, email, or other messaging platforms

    return c.json({ 
      received: true,
      disputeId,
      status,
      eventType,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Webhook error:', error);
    return c.json({ error: 'Webhook processing failed' }, 500);
  }
});

// Error handling
app.onError((err, c) => {
  console.error('Server error:', err);
  return c.json({ 
    error: 'Internal server error',
    timestamp: new Date().toISOString()
  }, 500);
});

// 404 handler
app.notFound((c) => {
  return c.json({ error: 'Not found' }, 404);
});

const port = process.env.PORT || 3000;

console.log(`🚀 ARBCopilot Backend running on port ${port}`);
console.log(`💰 x402 micropayments enabled`);
console.log(`🔗 Connected to Base Sepolia`);
console.log(`🏛️ Contract: ${process.env.ARBCOPILOT_ADDRESS}`);

export default {
  port,
  fetch: app.fetch,
};