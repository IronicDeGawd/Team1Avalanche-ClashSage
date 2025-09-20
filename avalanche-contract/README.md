# Subnet Saga Smart Contracts

Smart contracts for the Subnet Saga cross-chain survival game, deployed across 5 Avalanche subnets.

## 🚀 Quick Start

### Deploy All Contracts
```bash
# Deploy to all 5 subnets (from contract directory)
./scripts/deploy-all-contracts.sh

# Or use npm script
npm run deploy:all
npm run deploy:contracts  # Alternative
```

### Deploy to Specific Subnet
```bash
# Individual subnet deployment
npm run deploy:home
npm run deploy:mining
npm run deploy:forge
npm run deploy:combat
npm run deploy:victory
```

### Verify Deployment
```bash
# Verify all deployed contracts
npm run verify:deployment
```

### Interact with Contracts
```bash
# Run interactive demo
npm run interact demo

# Show player states across subnets
npm run interact states

# Update player state
npm run interact update homeSubnet 100 50

# Send cross-chain message
npm run interact send homeSubnet miningSubnet
```

## 📁 Contract Structure

```
contracts/
├── GameCrossChainMessenger.sol    # Main cross-chain game contract
└── interfaces/
    ├── ITeleporterMessenger.sol   # ICM Teleporter interface
    └── ITeleporterReceiver.sol    # ICM Receiver interface
```

## 🌐 Network Configuration

| Subnet | Chain ID | RPC Endpoint |
|--------|----------|--------------|
| Home | 43214 | http://127.0.0.1:59654/ext/bc/.../rpc |
| Mining | 43215 | http://127.0.0.1:59758/ext/bc/.../rpc |
| Forge | 43216 | http://127.0.0.1:59875/ext/bc/.../rpc |
| Combat | 43217 | http://127.0.0.1:59992/ext/bc/.../rpc |
| Victory | 43218 | http://127.0.0.1:60132/ext/bc/.../rpc |

## 🔧 Development Commands

```bash
# Install dependencies
npm install

# Compile contracts
npm run compile

# Clean build artifacts
npm run clean

# Run tests
npm run test

# Lint Solidity code
npm run lint

# Format code
npm run format

# Check contract sizes
npm run size
```

## 📄 Scripts

### `scripts/deploy-all-contracts.sh`
- Automated deployment to all 5 subnets
- Creates .env file if needed
- Provides deployment summary
- Handles failures gracefully
- Called by main infrastructure deployment script

### `scripts/deploy.js`
- Core deployment script for individual networks
- Deploys GameCrossChainMessenger contract
- Configures with Teleporter integration

### `scripts/verify-deployment.js`
- Verifies all deployed contracts
- Tests network connectivity
- Generates verification report

### `scripts/interact.js`
- Interactive contract testing
- Cross-chain message simulation
- Player state management demo

## ⚙️ Configuration

### Environment Variables
Create `.env` file with:
```env
PRIVATE_KEY=your_private_key_here
TELEPORTER_ADDRESS=0x253b2784c75e510dD0fF1da844684a1aC0aa5fcf
```

### Network Configuration
See `hardhat.config.js` for complete network setup with:
- RPC endpoints
- Chain IDs
- Gas configurations
- Account management

## 🎮 Game Contract Features

### Player State Management
- Health, resources, equipment tracking
- Cross-chain state synchronization
- Persistent game progress

### Cross-Chain Messaging
- ICM Teleporter integration
- State transfer between subnets
- Message type handling (player updates, resource transfers, combat results)

### Security Features
- Owner-only administrative functions
- Reentrancy protection
- Access control for state updates

## 🔍 Deployment Verification

After deployment, contracts are automatically verified for:
- ✅ Contract code deployment
- ✅ Teleporter integration
- ✅ Owner configuration
- ✅ Basic functionality
- ✅ Network connectivity

Results are saved to `deployments/verification-report.json`.

## 🐛 Troubleshooting

### Common Issues

**Contract compilation fails**
```bash
npm run clean
npm run compile
```

**Deployment timeout**
- Check subnet nodes are running
- Verify RPC endpoints in hardhat.config.js
- Increase timeout in deploy script

**Cross-chain messages not working**
- Verify ICM relayer is running
- Check Teleporter addresses match
- Confirm blockchain IDs are correct

### Logs and Debugging
- Check `deployments/` directory for deployment artifacts
- Use `npm run interact states` to check contract states
- Verify network connectivity with `npm run verify:deployment`

## 📊 Contract Sizes

Current deployment sizes:
- GameCrossChainMessenger: ~3.6 KB
- Total deployment: <5 KB per subnet

## 🚀 Next Steps

1. **Enhanced Game Logic**: Implement subnet-specific mechanics
2. **NFT Integration**: Add equipment and collectibles
3. **Advanced Combat**: Complex battle systems
4. **Governance**: DAO features for game parameters

---

For complete project documentation, see the main [README](../README.md).