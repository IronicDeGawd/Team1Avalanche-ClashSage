require("@nomiclabs/hardhat-waffle");
require("@nomiclabs/hardhat-ethers");
require("hardhat-gas-reporter");
require("hardhat-contract-sizer");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.19",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
      viaIR: true, // Enable IR compilation for large contracts
    },
  },
  
  networks: {
    // Local development network
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
    
    // Avalanche Fuji Testnet (for testing)
    fuji: {
      url: "https://api.avax-test.network/ext/bc/C/rpc",
      chainId: 43113,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gasPrice: 25000000000, // 25 gwei
    },
    
    // Avalanche Mainnet
    mainnet: {
      url: "https://api.avax.network/ext/bc/C/rpc",
      chainId: 43114,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gasPrice: 25000000000, // 25 gwei
    },
    
    // Home Subnet (Chain ID: 43214)
    homeSubnet: {
      url: process.env.HOME_SUBNET_RPC || "http://127.0.0.1:59654/ext/bc/2saMqRpYYFWxfFTpChhgqbL2b8oYkmLb3yCqrBWLccWMB6TL6g/rpc",
      chainId: 43214,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : ["56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027"],
      gasPrice: 25000000000,
      timeout: 60000,
    },

    // Mining Subnet (Chain ID: 43215)
    miningSubnet: {
      url: process.env.MINING_SUBNET_RPC || "http://127.0.0.1:59758/ext/bc/2tmMa5PGohDfpDEc3gRMLmB4RJR1tK5ca5vazXxfEhN9WT4Pky/rpc",
      chainId: 43215,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : ["56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027"],
      gasPrice: 25000000000,
      timeout: 60000,
    },

    // Forge Subnet (Chain ID: 43216)
    forgeSubnet: {
      url: process.env.FORGE_SUBNET_RPC || "http://127.0.0.1:59875/ext/bc/2ih8GsGQtRPQeZUUAxnzG7k5mngSXzufghvRrWVNuHVDWFQXL8/rpc",
      chainId: 43216,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : ["56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027"],
      gasPrice: 25000000000,
      timeout: 60000,
    },

    // Combat Subnet (Chain ID: 43217)
    combatSubnet: {
      url: process.env.COMBAT_SUBNET_RPC || "http://127.0.0.1:59992/ext/bc/2CVotpjp6ypSszEZHsvZK59Na4zEVZc214QCZYnt6gWXQtDVi3/rpc",
      chainId: 43217,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : ["56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027"],
      gasPrice: 25000000000,
      timeout: 60000,
    },

    // Victory Subnet (Chain ID: 43218)
    victorySubnet: {
      url: process.env.VICTORY_SUBNET_RPC || "http://127.0.0.1:60132/ext/bc/2nBAjbpZMsUeRrpMVqbaQo8aFUKyZ8aKM76SBYz1dC3Btc2grT/rpc",
      chainId: 43218,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : ["56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027"],
      gasPrice: 25000000000,
      timeout: 60000,
    },
  },
  
  // Etherscan API configuration for contract verification
  etherscan: {
    apiKey: {
      // Avalanche networks
      avalanche: process.env.SNOWTRACE_API_KEY || "",
      avalancheFujiTestnet: process.env.SNOWTRACE_API_KEY || "",
      // Custom subnet configurations would go here
    },
    customChains: [
      {
        network: "homeSubnet",
        chainId: 43214,
        urls: {
          apiURL: process.env.HOME_SUBNET_EXPLORER_API || "",
          browserURL: process.env.HOME_SUBNET_EXPLORER || "",
        },
      },
      {
        network: "miningSubnet",
        chainId: 43215,
        urls: {
          apiURL: process.env.MINING_SUBNET_EXPLORER_API || "",
          browserURL: process.env.MINING_SUBNET_EXPLORER || "",
        },
      },
      {
        network: "forgeSubnet",
        chainId: 43216,
        urls: {
          apiURL: process.env.FORGE_SUBNET_EXPLORER_API || "",
          browserURL: process.env.FORGE_SUBNET_EXPLORER || "",
        },
      },
      {
        network: "combatSubnet",
        chainId: 43217,
        urls: {
          apiURL: process.env.COMBAT_SUBNET_EXPLORER_API || "",
          browserURL: process.env.COMBAT_SUBNET_EXPLORER || "",
        },
      },
      {
        network: "victorySubnet",
        chainId: 43218,
        urls: {
          apiURL: process.env.VICTORY_SUBNET_EXPLORER_API || "",
          browserURL: process.env.VICTORY_SUBNET_EXPLORER || "",
        },
      },
    ],
  },
  
  // Gas reporter configuration
  gasReporter: {
    enabled: process.env.REPORT_GAS === "true",
    currency: "USD",
    gasPrice: 25, // gwei
    coinmarketcap: process.env.COINMARKETCAP_API_KEY,
    excludeContracts: ["contracts/mocks/"],
  },
  
  // Contract size reporter
  contractSizer: {
    alphaSort: true,
    disambiguatePaths: false,
    runOnCompile: true,
    strict: true,
    only: [],
  },
  
  // Mocha test configuration
  mocha: {
    timeout: 120000, // 2 minutes
  },
  
  // Path configurations
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
};