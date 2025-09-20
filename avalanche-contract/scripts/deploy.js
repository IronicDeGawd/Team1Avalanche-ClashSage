const hre = require("hardhat");
const { ethers } = require("hardhat");

// Teleporter Messenger address (deployed on all subnets)
const TELEPORTER_MESSENGER_ADDRESS = "0x253b2784c75e510dD0fF1da844684a1aC0aa5fcf";

async function main() {
  console.log(`Deploying to network: ${hre.network.name}`);
  console.log(`Chain ID: ${hre.network.config.chainId}`);

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log(`Deploying contracts with account: ${deployer.address}`);

  // Check deployer balance
  const balance = await deployer.getBalance();
  console.log(`Account balance: ${ethers.utils.formatEther(balance)} ETH`);

  try {
    // Deploy GameCrossChainMessenger contract
    console.log("\nDeploying GameCrossChainMessenger...");
    const GameCrossChainMessenger = await ethers.getContractFactory("GameCrossChainMessenger");

    const gameCrossChainMessenger = await GameCrossChainMessenger.deploy(
      TELEPORTER_MESSENGER_ADDRESS,
      {
        gasLimit: 2000000, // Set a reasonable gas limit
      }
    );

    await gameCrossChainMessenger.deployed();

    console.log(`✅ GameCrossChainMessenger deployed to: ${gameCrossChainMessenger.address}`);
    console.log(`   Transaction hash: ${gameCrossChainMessenger.deployTransaction.hash}`);

    // Save deployment info
    const deploymentInfo = {
      network: hre.network.name,
      chainId: hre.network.config.chainId,
      contractAddress: gameCrossChainMessenger.address,
      deployerAddress: deployer.address,
      teleporterMessengerAddress: TELEPORTER_MESSENGER_ADDRESS,
      transactionHash: gameCrossChainMessenger.deployTransaction.hash,
      timestamp: new Date().toISOString(),
    };

    console.log("\n📄 Deployment Summary:");
    console.log(JSON.stringify(deploymentInfo, null, 2));

    // Wait for confirmation with timeout
    console.log("\n⏳ Waiting for confirmation...");
    try {
      // Wait for 1 confirmation with a reasonable timeout
      await Promise.race([
        gameCrossChainMessenger.deployTransaction.wait(1),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Confirmation timeout')), 30000)
        )
      ]);
      console.log("✅ Contract confirmed!");
    } catch (confirmError) {
      console.log("⚠️  Confirmation timeout (contract likely deployed successfully)");
      // Don't fail the deployment due to confirmation timeout
    }

    return deploymentInfo;

  } catch (error) {
    console.error("❌ Deployment failed:", error.message);

    if (error.code === 'INSUFFICIENT_FUNDS') {
      console.error("💰 Insufficient funds. Please ensure the deployer account has enough tokens.");
    } else if (error.code === 'NETWORK_ERROR') {
      console.error("🌐 Network error. Please check your RPC endpoint and network connectivity.");
    } else if (error.reason) {
      console.error("📝 Reason:", error.reason);
    }

    throw error;
  }
}

// Handle script execution
if (require.main === module) {
  main()
    .then((deploymentInfo) => {
      console.log("\n🎉 Deployment completed successfully!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("\n💥 Deployment failed!");
      console.error(error);
      process.exit(1);
    });
}

module.exports = main;