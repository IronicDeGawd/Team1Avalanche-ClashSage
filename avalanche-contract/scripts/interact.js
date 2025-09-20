const hre = require("hardhat");
const { ethers } = require("hardhat");

// Contract addresses - these will be populated after deployment
const CONTRACT_ADDRESSES = {
  homeSubnet: "0x4Ac1d98D9cEF99EC6546dEd4Bd550b0b287aaD6D", // Update with actual addresses
  miningSubnet: "",
  forgeSubnet: "",
  combatSubnet: "",
  victorySubnet: ""
};

const BLOCKCHAIN_IDS = {
  homeSubnet: "0x0000000000000000000000000000000000000000000000000000000000000001",
  miningSubnet: "0x0000000000000000000000000000000000000000000000000000000000000002",
  forgeSubnet: "0x0000000000000000000000000000000000000000000000000000000000000003",
  combatSubnet: "0x0000000000000000000000000000000000000000000000000000000000000004",
  victorySubnet: "0x0000000000000000000000000000000000000000000000000000000000000005"
};

async function getContract(networkName, contractAddress) {
  // Switch to the specified network
  await hre.changeNetwork(networkName);

  const GameCrossChainMessenger = await ethers.getContractFactory("GameCrossChainMessenger");
  return GameCrossChainMessenger.attach(contractAddress);
}

async function updatePlayerState(networkName, playerAddress, health, resources) {
  console.log(`\n🎮 Updating player state on ${networkName}...`);

  const contractAddress = CONTRACT_ADDRESSES[networkName];
  if (!contractAddress) {
    console.log(`❌ No contract address for ${networkName}`);
    return;
  }

  try {
    const contract = await getContract(networkName, contractAddress);
    const blockchainId = BLOCKCHAIN_IDS[networkName];

    const tx = await contract.updatePlayerState(
      playerAddress,
      health,
      resources,
      blockchainId
    );

    console.log(`   📝 Transaction sent: ${tx.hash}`);
    await tx.wait();
    console.log(`   ✅ Player state updated successfully`);

    // Read back the state
    const playerState = await contract.getPlayerState(playerAddress);
    console.log(`   📊 Current state: Health=${playerState.health}, Resources=${playerState.resources}`);

  } catch (error) {
    console.log(`   ❌ Failed to update player state: ${error.message}`);
  }
}

async function sendCrossChainMessage(fromNetwork, toNetwork, playerAddress) {
  console.log(`\n🌉 Sending cross-chain message from ${fromNetwork} to ${toNetwork}...`);

  const fromContractAddress = CONTRACT_ADDRESSES[fromNetwork];
  const toContractAddress = CONTRACT_ADDRESSES[toNetwork];

  if (!fromContractAddress || !toContractAddress) {
    console.log(`❌ Missing contract addresses`);
    return;
  }

  try {
    const contract = await getContract(fromNetwork, fromContractAddress);
    const toBlockchainId = BLOCKCHAIN_IDS[toNetwork];

    // Set up the destination contract address
    await contract.setBlockchainContract(toBlockchainId, toContractAddress);
    console.log(`   🔗 Destination contract configured`);

    // Send player state cross-chain
    const tx = await contract.sendPlayerState(toBlockchainId, playerAddress);
    console.log(`   📝 Cross-chain transaction sent: ${tx.hash}`);
    await tx.wait();
    console.log(`   ✅ Cross-chain message sent successfully`);

  } catch (error) {
    console.log(`   ❌ Failed to send cross-chain message: ${error.message}`);
  }
}

async function demonstrateGameplay() {
  console.log("🎮 Subnet Saga - Contract Interaction Demo");
  console.log("==========================================");

  const [signer] = await ethers.getSigners();
  const playerAddress = signer.address;

  console.log(`👤 Player address: ${playerAddress}`);

  // Demo scenario: Player journey through subnets
  try {
    // 1. Register on Home Subnet
    console.log("\n🏠 STEP 1: Register on Home Subnet");
    await updatePlayerState("homeSubnet", playerAddress, 100, 0);

    // 2. Mine resources on Mining Subnet
    console.log("\n⛏️  STEP 2: Mine resources on Mining Subnet");
    await updatePlayerState("miningSubnet", playerAddress, 95, 50);

    // 3. Send resources to Forge Subnet
    console.log("\n🔨 STEP 3: Transfer to Forge Subnet");
    await sendCrossChainMessage("miningSubnet", "forgeSubnet", playerAddress);

    // 4. Craft equipment on Forge Subnet
    console.log("\n🗡️  STEP 4: Craft equipment on Forge Subnet");
    await updatePlayerState("forgeSubnet", playerAddress, 95, 30); // Used 20 resources for crafting

    // 5. Prepare for combat
    console.log("\n⚔️  STEP 5: Move to Combat Subnet");
    await sendCrossChainMessage("forgeSubnet", "combatSubnet", playerAddress);

    console.log("\n🎉 Demo completed successfully!");
    console.log("Player has successfully traversed multiple subnets with state preservation.");

  } catch (error) {
    console.log(`\n💥 Demo failed: ${error.message}`);
  }
}

async function showPlayerStates(playerAddress) {
  console.log(`\n📊 Player States Across All Subnets`);
  console.log("===================================");

  for (const [networkName, contractAddress] of Object.entries(CONTRACT_ADDRESSES)) {
    if (!contractAddress) {
      console.log(`${networkName.padEnd(15)}: ❌ Not deployed`);
      continue;
    }

    try {
      const contract = await getContract(networkName, contractAddress);
      const playerState = await contract.getPlayerState(playerAddress);

      if (playerState.playerAddress === ethers.constants.AddressZero) {
        console.log(`${networkName.padEnd(15)}: 📭 No state recorded`);
      } else {
        console.log(`${networkName.padEnd(15)}: 💚 Health=${playerState.health} 💎 Resources=${playerState.resources}`);
      }
    } catch (error) {
      console.log(`${networkName.padEnd(15)}: ❌ Error: ${error.message}`);
    }
  }
}

// Command line interface
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  const [signer] = await ethers.getSigners();
  const playerAddress = signer.address;

  switch (command) {
    case "demo":
      await demonstrateGameplay();
      break;

    case "states":
      await showPlayerStates(playerAddress);
      break;

    case "update":
      const network = args[1];
      const health = parseInt(args[2]) || 100;
      const resources = parseInt(args[3]) || 0;
      if (!network) {
        console.log("Usage: npx hardhat run scripts/interact.js update <network> <health> <resources>");
        return;
      }
      await updatePlayerState(network, playerAddress, health, resources);
      break;

    case "send":
      const fromNet = args[1];
      const toNet = args[2];
      if (!fromNet || !toNet) {
        console.log("Usage: npx hardhat run scripts/interact.js send <fromNetwork> <toNetwork>");
        return;
      }
      await sendCrossChainMessage(fromNet, toNet, playerAddress);
      break;

    default:
      console.log("Subnet Saga Contract Interaction");
      console.log("================================");
      console.log("Available commands:");
      console.log("  demo    - Run full gameplay demonstration");
      console.log("  states  - Show player states across all subnets");
      console.log("  update  <network> <health> <resources> - Update player state");
      console.log("  send    <fromNetwork> <toNetwork> - Send cross-chain message");
      console.log("");
      console.log("Examples:");
      console.log("  npx hardhat run scripts/interact.js demo");
      console.log("  npx hardhat run scripts/interact.js states");
      console.log("  npx hardhat run scripts/interact.js update homeSubnet 100 0");
      console.log("  npx hardhat run scripts/interact.js send homeSubnet miningSubnet");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });