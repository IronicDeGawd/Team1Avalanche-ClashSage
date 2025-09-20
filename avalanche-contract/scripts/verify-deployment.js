const hre = require("hardhat");
const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

// Network configurations
const NETWORKS = {
  homeSubnet: { name: "Home", chainId: 43214 },
  miningSubnet: { name: "Mining", chainId: 43215 },
  forgeSubnet: { name: "Forge", chainId: 43216 },
  combatSubnet: { name: "Combat", chainId: 43217 },
  victorySubnet: { name: "Victory", chainId: 43218 }
};

const TELEPORTER_ADDRESS = "0x253b2784c75e510dD0fF1da844684a1aC0aa5fcf";

async function verifyContract(networkName, contractAddress) {
  try {
    console.log(`\n🔍 Verifying ${NETWORKS[networkName].name} Subnet contract...`);

    // Get the contract instance
    const GameCrossChainMessenger = await ethers.getContractFactory("GameCrossChainMessenger");
    const contract = GameCrossChainMessenger.attach(contractAddress);

    // Verify basic contract functionality
    const teleporterAddress = await contract.teleporterMessenger();
    console.log(`   📡 Teleporter address: ${teleporterAddress}`);

    if (teleporterAddress.toLowerCase() !== TELEPORTER_ADDRESS.toLowerCase()) {
      console.log(`   ⚠️  Warning: Expected ${TELEPORTER_ADDRESS}, got ${teleporterAddress}`);
    } else {
      console.log(`   ✅ Teleporter address correct`);
    }

    // Check contract owner
    const owner = await contract.owner();
    console.log(`   👤 Contract owner: ${owner}`);

    // Verify contract has code
    const provider = contract.provider;
    const code = await provider.getCode(contractAddress);
    if (code === "0x") {
      console.log(`   ❌ No contract code found at address`);
      return false;
    } else {
      console.log(`   ✅ Contract code verified (${code.length} bytes)`);
    }

    // Test a simple read operation
    try {
      const playerState = await contract.getPlayerState(owner);
      console.log(`   ✅ Contract read operation successful`);
    } catch (error) {
      console.log(`   ⚠️  Contract read operation failed: ${error.message}`);
    }

    return true;
  } catch (error) {
    console.log(`   ❌ Verification failed: ${error.message}`);
    return false;
  }
}

async function loadDeploymentData() {
  const deploymentsDir = path.join(__dirname, '..', 'deployments');

  if (!fs.existsSync(deploymentsDir)) {
    console.log("❌ No deployments directory found");
    return null;
  }

  const deployments = {};

  for (const networkName of Object.keys(NETWORKS)) {
    const deploymentFile = path.join(deploymentsDir, `${networkName}.json`);

    if (fs.existsSync(deploymentFile)) {
      try {
        const data = JSON.parse(fs.readFileSync(deploymentFile, 'utf8'));
        deployments[networkName] = data;
      } catch (error) {
        console.log(`⚠️  Could not read deployment data for ${networkName}: ${error.message}`);
      }
    }
  }

  return deployments;
}

async function verifyNetworkConnectivity() {
  console.log("\n🌐 Verifying network connectivity...");

  const results = {};

  for (const [networkName, config] of Object.entries(NETWORKS)) {
    try {
      // Switch to the network
      await hre.changeNetwork(networkName);

      const [signer] = await ethers.getSigners();
      const balance = await signer.getBalance();

      console.log(`   ✅ ${config.name}: Connected (Balance: ${ethers.utils.formatEther(balance)} ETH)`);
      results[networkName] = true;
    } catch (error) {
      console.log(`   ❌ ${config.name}: Connection failed (${error.message})`);
      results[networkName] = false;
    }
  }

  return results;
}

async function main() {
  console.log("🔍 Subnet Saga - Deployment Verification");
  console.log("========================================");

  // Load deployment data
  const deployments = await loadDeploymentData();

  if (!deployments || Object.keys(deployments).length === 0) {
    console.log("❌ No deployment data found. Run deployment first.");
    process.exit(1);
  }

  console.log(`\n📋 Found deployments for ${Object.keys(deployments).length} networks`);

  // Verify network connectivity
  const networkResults = await verifyNetworkConnectivity();

  // Verify each deployed contract
  const verificationResults = {};

  for (const [networkName, deploymentData] of Object.entries(deployments)) {
    if (!networkResults[networkName]) {
      console.log(`\n⏭️  Skipping ${NETWORKS[networkName].name} - network not accessible`);
      verificationResults[networkName] = false;
      continue;
    }

    try {
      // Switch to the network
      await hre.changeNetwork(networkName);

      const contractAddress = deploymentData.contractAddress;
      const success = await verifyContract(networkName, contractAddress);
      verificationResults[networkName] = success;

    } catch (error) {
      console.log(`\n❌ Failed to verify ${NETWORKS[networkName].name}: ${error.message}`);
      verificationResults[networkName] = false;
    }
  }

  // Summary
  console.log("\n📊 Verification Summary");
  console.log("======================");

  let successCount = 0;
  const totalCount = Object.keys(NETWORKS).length;

  for (const [networkName, config] of Object.entries(NETWORKS)) {
    const deployed = deployments[networkName] ? "✅" : "❌";
    const verified = verificationResults[networkName] ? "✅" : "❌";
    const connected = networkResults[networkName] ? "✅" : "❌";

    console.log(`${config.name.padEnd(8)} | Deployed: ${deployed} | Connected: ${connected} | Verified: ${verified}`);

    if (verificationResults[networkName]) {
      successCount++;
    }
  }

  console.log(`\n🎯 Overall Status: ${successCount}/${totalCount} contracts verified`);

  if (successCount === totalCount) {
    console.log("🎉 All contracts deployed and verified successfully!");

    // Create verification report
    const report = {
      verifiedAt: new Date().toISOString(),
      totalNetworks: totalCount,
      successfulVerifications: successCount,
      networks: {}
    };

    for (const [networkName, config] of Object.entries(NETWORKS)) {
      report.networks[networkName] = {
        name: config.name,
        chainId: config.chainId,
        deployed: !!deployments[networkName],
        connected: networkResults[networkName],
        verified: verificationResults[networkName],
        contractAddress: deployments[networkName]?.contractAddress || null
      };
    }

    fs.writeFileSync(
      path.join(__dirname, '..', 'deployments', 'verification-report.json'),
      JSON.stringify(report, null, 2)
    );

    console.log("📄 Verification report saved to deployments/verification-report.json");

  } else if (successCount > 0) {
    console.log("⚠️  Partial verification completed. Some contracts need attention.");
  } else {
    console.log("❌ No contracts could be verified. Check your deployment and network configuration.");
    process.exit(1);
  }

  console.log("\n✅ Verification complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("💥 Verification failed:", error);
    process.exit(1);
  });