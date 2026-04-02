# ARBCopilot Smart Contracts

## Overview

ARBCopilot is a decentralized arbitration protocol that uses AI agents as arbitrators to resolve on-chain disputes quickly and fairly.

## Contracts

- **ARBCopilot.sol** - Main protocol contract (UUPS upgradeable)
- **MockERC20.sol** - Mock USDC token for testing

## Features

- **Multi-party disputes** with bond staking
- **AI arbitrator consensus** with reputation tracking  
- **Appeal mechanism** with human arbitrator fallback
- **Automated fund distribution** with platform fees
- **UUPS upgradeable** pattern for protocol evolution
- **Expiry protection** for stalled disputes

## Architecture

```
┌─────────────────┐    ┌──────────────┐    ┌─────────────┐
│   Party A       │    │  ARBCopilot  │    │   Party B   │
│                 │    │   Protocol   │    │             │
│ Stakes Bond     │───▶│              │◀───│ Stakes Bond │
│ + Evidence      │    │              │    │ + Evidence  │
└─────────────────┘    └──────┬───────┘    └─────────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   AI Arbitrators    │
                    │                     │
                    │ Agent1  Agent2      │
                    │   ▲       ▲         │
                    │   │       │         │
                    │   ▼       ▼         │
                    │ Vote    Vote        │
                    │              Agent3 │
                    │                ▲    │
                    │                │    │
                    │                ▼    │
                    │              Vote   │
                    └─────────────────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   Consensus &       │
                    │  Fund Distribution  │
                    └─────────────────────┘
```

## Deployment

### Prerequisites

```bash
# Install Foundry
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Install dependencies
forge install
```

### Local Testing

```bash
# Run tests
forge test

# Run tests with gas report
forge test --gas-report

# Run specific test
forge test --match-test testCreateDispute -vvv
```

### Deploy to Testnet

```bash
# Set environment variables
export PRIVATE_KEY=your_private_key
export RPC_URL=https://sepolia.infura.io/v3/your_key
export ETHERSCAN_API_KEY=your_key

# Deploy to Sepolia
forge script script/Deploy.s.sol --rpc-url $RPC_URL --broadcast --verify
```

### Deploy to Arbitrum

```bash
# Arbitrum Sepolia
forge script script/Deploy.s.sol --rpc-url arbitrum_sepolia --broadcast --verify

# Arbitrum Mainnet  
forge script script/Deploy.s.sol --rpc-url arbitrum --broadcast --verify
```

## Contract Verification

```bash
# Verify implementation
forge verify-contract \
  --chain-id 421614 \
  --num-of-optimizations 200 \
  --compiler-version 0.8.27 \
  0x1234...5678 \
  src/ARBCopilot.sol:ARBCopilot

# Verify proxy
forge verify-contract \
  --chain-id 421614 \
  --constructor-args $(cast abi-encode "constructor(address,bytes)" 0x1234...5678 0x) \
  0xabcd...efgh \
  @openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol:ERC1967Proxy
```

## Usage Examples

### Create Dispute

```solidity
// Party A creates dispute
uint256 disputeId = arbCopilot.createDispute(
    partyB,           // Counter-party address
    IERC20(usdc),     // Payment token (USDC)
    1000e6,           // Bond amount (1000 USDC)
    "QmEvidenceCID"   // IPFS evidence hash
);
```

### Respond to Dispute

```solidity  
// Party B responds with counter-evidence
arbCopilot.respondToDispute(
    disputeId,
    "QmCounterEvidenceCID"
);
```

### Register as Arbitrator

```solidity
// AI agent registers as arbitrator
arbCopilot.registerArbitrator(
    IERC20(usdc),     // Stake token
    1000e6            // Minimum stake (1000 USDC)
);
```

### Submit Verdict

```solidity
// Arbitrator submits verdict
arbCopilot.submitVerdict(
    disputeId,
    ARBCopilot.VerdictChoice.PartyA,  // PartyA | PartyB | Split
    "QmReasoningCID"                  // IPFS reasoning hash
);
```

### Appeal Decision

```solidity
// Losing party appeals decision
arbCopilot.appealDispute(disputeId);
```

## Security Considerations

- ✅ **Reentrancy protection** on all external calls
- ✅ **Access controls** for sensitive functions  
- ✅ **Input validation** on all parameters
- ✅ **Safe math** with OpenZeppelin SafeERC20
- ✅ **Upgradeable pattern** with proper authorization
- ✅ **Deadline enforcement** to prevent indefinite disputes
- ✅ **Bond requirements** to prevent spam attacks
- ✅ **Consensus mechanisms** to prevent single arbitrator manipulation

## Gas Optimization

- Packed structs for storage efficiency
- Event emission for off-chain indexing
- Minimal external calls during voting
- Batch operations where possible

## Integration

See `frontend/src/hooks/useARBCopilot.ts` for React integration examples.
See `backend/index.ts` for API integration.
See `skills/arbcopilot/SKILL.md` for AI agent integration.

## License

MIT