#!/bin/bash

# Comprehensive Contract Deployment Script for Subnet Saga
# This script handles ONLY the smart contract deployment part
# Should be called from the main deploy-all.sh script

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONTRACT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

# Cross-platform timeout function
run_with_timeout() {
    local timeout_duration=$1
    shift
    local command="$@"

    # Try gtimeout first (installed via brew install coreutils on macOS)
    if command -v gtimeout >/dev/null 2>&1; then
        gtimeout "$timeout_duration" $command
    # Try timeout (Linux/some macOS versions)
    elif command -v timeout >/dev/null 2>&1; then
        timeout "$timeout_duration" $command
    else
        # Fallback: run without timeout but with background process management
        echo -e "${YELLOW}⚠️  No timeout utility available, running without timeout${NC}"
        $command &
        local pid=$!
        local count=0
        local max_wait=$((timeout_duration))

        while kill -0 $pid 2>/dev/null && [ $count -lt $max_wait ]; do
            sleep 1
            ((count++))
        done

        if kill -0 $pid 2>/dev/null; then
            kill $pid 2>/dev/null
            wait $pid 2>/dev/null
            return 124  # Timeout exit code
        else
            wait $pid
            return $?
        fi
    fi
}

echo -e "${BLUE}📜 Smart Contract Deployment${NC}"
echo "============================="
echo ""

# Ensure we're in the contract directory
cd "$CONTRACT_DIR"

# Check if we have the necessary files
if [ ! -f "hardhat.config.js" ]; then
    echo -e "${RED}❌ Error: hardhat.config.js not found${NC}"
    echo "Make sure you're running from the avalanche-contract directory"
    exit 1
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${BLUE}📦 Installing contract dependencies...${NC}"
    npm install || {
        echo -e "${YELLOW}⚠️  Some dependency conflicts exist but deployment should work${NC}"
    }
fi

# Clean and compile contracts
echo -e "${BLUE}🔨 Compiling contracts...${NC}"
npx hardhat clean
npx hardhat compile || {
    echo -e "${RED}❌ Failed to compile contracts${NC}"
    exit 1
}

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo -e "${BLUE}⚙️  Creating .env configuration...${NC}"

    # Use environment variable if provided, otherwise use test key
    if [ -z "$PRIVATE_KEY" ]; then
        echo -e "${YELLOW}⚠️  Using test private key. Set PRIVATE_KEY environment variable for production${NC}"
        USER_PRIVATE_KEY="0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027"
    else
        USER_PRIVATE_KEY="$PRIVATE_KEY"
    fi

    # Get Teleporter address from environment or use default
    TELEPORTER_ADDR="${TELEPORTER_ADDRESS:-0x253b2784c75e510dD0fF1da844684a1aC0aa5fcf}"

    cat > .env << EOF
# Subnet Saga Contract Configuration
PRIVATE_KEY=$USER_PRIVATE_KEY

# Teleporter Messenger Address (same across all subnets)
TELEPORTER_ADDRESS=$TELEPORTER_ADDR

# RPC Endpoints (updated with actual deployment URLs)
HOME_SUBNET_RPC=${HOME_SUBNET_RPC:-http://127.0.0.1:59654/ext/bc/2saMqRpYYFWxfFTpChhgqbL2b8oYkmLb3yCqrBWLccWMB6TL6g/rpc}
MINING_SUBNET_RPC=${MINING_SUBNET_RPC:-http://127.0.0.1:59758/ext/bc/2tmMa5PGohDfpDEc3gRMLmB4RJR1tK5ca5vazXxfEhN9WT4Pky/rpc}
FORGE_SUBNET_RPC=${FORGE_SUBNET_RPC:-http://127.0.0.1:59875/ext/bc/2ih8GsGQtRPQeZUUAxnzG7k5mngSXzufghvRrWVNuHVDWFQXL8/rpc}
COMBAT_SUBNET_RPC=${COMBAT_SUBNET_RPC:-http://127.0.0.1:59992/ext/bc/2CVotpjp6ypSszEZHsvZK59Na4zEVZc214QCZYnt6gWXQtDVi3/rpc}
VICTORY_SUBNET_RPC=${VICTORY_SUBNET_RPC:-http://127.0.0.1:60132/ext/bc/2nBAjbpZMsUeRrpMVqbaQo8aFUKyZ8aKM76SBYz1dC3Btc2grT/rpc}

# Blockchain IDs (will be populated by main deployment script)
HOME_BLOCKCHAIN_ID=${HOME_BLOCKCHAIN_ID:-TBD}
MINING_BLOCKCHAIN_ID=${MINING_BLOCKCHAIN_ID:-TBD}
FORGE_BLOCKCHAIN_ID=${FORGE_BLOCKCHAIN_ID:-TBD}
COMBAT_BLOCKCHAIN_ID=${COMBAT_BLOCKCHAIN_ID:-TBD}
VICTORY_BLOCKCHAIN_ID=${VICTORY_BLOCKCHAIN_ID:-TBD}
EOF

    echo -e "${GREEN}✅ .env file created${NC}"
fi

# Create deployments directory
mkdir -p deployments

# Deploy to each subnet
declare -a networks=("homeSubnet" "miningSubnet" "forgeSubnet" "combatSubnet" "victorySubnet")
declare -a network_names=("Home" "Mining" "Forge" "Combat" "Victory")

echo -e "${BLUE}🚀 Deploying contracts to all subnets...${NC}"
echo ""

deployment_results=""
success_count=0

for i in "${!networks[@]}"; do
    network="${networks[$i]}"
    name="${network_names[$i]}"

    echo -e "${BLUE}📡 Deploying to ${name} Subnet (${network})...${NC}"

    # Deploy with timeout and better error handling
    if run_with_timeout 120 npx hardhat run scripts/deploy.js --network "$network" 2>&1; then
        echo -e "${GREEN}✅ ${name} deployment successful${NC}"
        deployment_results+="✅ ${name} Subnet: SUCCESS\n"
        ((success_count++))
    else
        echo -e "${YELLOW}⚠️  ${name} deployment failed or timed out${NC}"
        deployment_results+="❌ ${name} Subnet: FAILED\n"
    fi

    echo ""
    sleep 2  # Brief pause between deployments
done

# Create deployment summary
echo -e "${BLUE}📊 Contract Deployment Summary${NC}"
echo "=============================="
echo -e "$deployment_results"
echo ""
echo -e "${GREEN}Successful deployments: ${success_count}/5${NC}"

# Save summary to file
cat > deployments/deployment-summary.txt << EOF
Subnet Saga Contract Deployment Summary
=======================================
Deployment Time: $(date)
Successful Deployments: $success_count/5

Results:
$deployment_results

Configuration:
- Teleporter Address: $TELEPORTER_ADDR
- Private Key: ${USER_PRIVATE_KEY:0:10}...${USER_PRIVATE_KEY: -4}
- Working Directory: $CONTRACT_DIR
EOF

if [ $success_count -eq 5 ]; then
    echo -e "${GREEN}🎉 All contracts deployed successfully!${NC}"
    echo -e "${GREEN}✅ Contract deployment phase complete${NC}"
    exit 0
elif [ $success_count -gt 0 ]; then
    echo -e "${YELLOW}⚠️  Partial deployment completed (${success_count}/5)${NC}"
    echo "Some deployments failed. Check logs and retry if needed."
    exit 1
else
    echo -e "${RED}❌ All contract deployments failed${NC}"
    echo "Check your configuration and network connectivity."
    exit 1
fi