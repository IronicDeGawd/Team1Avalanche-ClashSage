// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "./interfaces/ITeleporterMessenger.sol";
import "./interfaces/ITeleporterReceiver.sol";

contract GameCrossChainMessenger is Ownable, ReentrancyGuard, ITeleporterReceiver {
    ITeleporterMessenger public immutable teleporterMessenger;

    // Supported blockchain IDs
    bytes32 public constant HOME_BLOCKCHAIN_ID = 0x0000000000000000000000000000000000000000000000000000000000000001;
    bytes32 public constant MINING_BLOCKCHAIN_ID = 0x0000000000000000000000000000000000000000000000000000000000000002;
    bytes32 public constant FORGE_BLOCKCHAIN_ID = 0x0000000000000000000000000000000000000000000000000000000000000003;
    bytes32 public constant COMBAT_BLOCKCHAIN_ID = 0x0000000000000000000000000000000000000000000000000000000000000004;
    bytes32 public constant VICTORY_BLOCKCHAIN_ID = 0x0000000000000000000000000000000000000000000000000000000000000005;

    // Message types
    enum MessageType {
        PLAYER_STATE_UPDATE,
        RESOURCE_TRANSFER,
        COMBAT_RESULT,
        VICTORY_CLAIM
    }

    // Player state structure
    struct PlayerState {
        address playerAddress;
        uint256 health;
        uint256 resources;
        uint256 lastUpdate;
        bytes32 currentBlockchain;
    }

    // Mapping from player address to their state
    mapping(address => PlayerState) public playerStates;

    // Mapping from blockchain ID to contract address
    mapping(bytes32 => address) public blockchainContracts;

    // Events
    event PlayerStateUpdated(address indexed player, bytes32 indexed blockchain, uint256 health, uint256 resources);
    event CrossChainMessageSent(bytes32 indexed destinationBlockchain, address indexed recipient, MessageType messageType);
    event CrossChainMessageReceived(bytes32 indexed sourceBlockchain, address indexed sender, MessageType messageType);

    constructor(address _teleporterMessenger) {
        teleporterMessenger = ITeleporterMessenger(_teleporterMessenger);
    }

    /**
     * @notice Set the contract address for a specific blockchain
     * @param blockchainID The blockchain identifier
     * @param contractAddress The contract address on that blockchain
     */
    function setBlockchainContract(bytes32 blockchainID, address contractAddress) external onlyOwner {
        blockchainContracts[blockchainID] = contractAddress;
    }

    /**
     * @notice Update player state locally
     * @param player The player address
     * @param health The player's health
     * @param resources The player's resources
     * @param currentBlockchain The blockchain the player is currently on
     */
    function updatePlayerState(
        address player,
        uint256 health,
        uint256 resources,
        bytes32 currentBlockchain
    ) external {
        // Only allow the player themselves or the owner to update state
        require(msg.sender == player || msg.sender == owner(), "Unauthorized");

        playerStates[player] = PlayerState({
            playerAddress: player,
            health: health,
            resources: resources,
            lastUpdate: block.timestamp,
            currentBlockchain: currentBlockchain
        });

        emit PlayerStateUpdated(player, currentBlockchain, health, resources);
    }

    /**
     * @notice Send player state to another blockchain
     * @param destinationBlockchain The target blockchain
     * @param player The player whose state to send
     */
    function sendPlayerState(bytes32 destinationBlockchain, address player) external payable nonReentrant {
        require(blockchainContracts[destinationBlockchain] != address(0), "Destination contract not set");

        PlayerState memory state = playerStates[player];
        require(state.playerAddress != address(0), "Player state not found");

        bytes memory message = abi.encode(
            MessageType.PLAYER_STATE_UPDATE,
            state.playerAddress,
            state.health,
            state.resources,
            state.currentBlockchain
        );

        teleporterMessenger.sendCrossChainMessage(
            destinationBlockchain,
            blockchainContracts[destinationBlockchain],
            address(0), // No fee token
            0, // No fee
            100000, // Gas limit
            message
        );

        emit CrossChainMessageSent(destinationBlockchain, blockchainContracts[destinationBlockchain], MessageType.PLAYER_STATE_UPDATE);
    }

    /**
     * @notice Send resource transfer message to another blockchain
     * @param destinationBlockchain The target blockchain
     * @param recipient The recipient address
     * @param amount The amount to transfer
     */
    function sendResourceTransfer(
        bytes32 destinationBlockchain,
        address recipient,
        uint256 amount
    ) external payable nonReentrant {
        require(blockchainContracts[destinationBlockchain] != address(0), "Destination contract not set");

        bytes memory message = abi.encode(
            MessageType.RESOURCE_TRANSFER,
            msg.sender,
            recipient,
            amount
        );

        teleporterMessenger.sendCrossChainMessage(
            destinationBlockchain,
            blockchainContracts[destinationBlockchain],
            address(0), // No fee token
            0, // No fee
            100000, // Gas limit
            message
        );

        emit CrossChainMessageSent(destinationBlockchain, blockchainContracts[destinationBlockchain], MessageType.RESOURCE_TRANSFER);
    }

    /**
     * @notice Receive cross-chain messages from Teleporter
     * @param sourceBlockchainID The source blockchain
     * @param originSenderAddress The original sender address
     * @param message The message payload
     */
    function receiveTeleporterMessage(
        bytes32 sourceBlockchainID,
        address originSenderAddress,
        bytes calldata message
    ) external override {
        require(msg.sender == address(teleporterMessenger), "Only Teleporter can call this function");

        (MessageType messageType) = abi.decode(message, (MessageType));

        if (messageType == MessageType.PLAYER_STATE_UPDATE) {
            _handlePlayerStateUpdate(sourceBlockchainID, message);
        } else if (messageType == MessageType.RESOURCE_TRANSFER) {
            _handleResourceTransfer(sourceBlockchainID, message);
        } else if (messageType == MessageType.COMBAT_RESULT) {
            _handleCombatResult(sourceBlockchainID, message);
        } else if (messageType == MessageType.VICTORY_CLAIM) {
            _handleVictoryClaim(sourceBlockchainID, message);
        }

        emit CrossChainMessageReceived(sourceBlockchainID, originSenderAddress, messageType);
    }

    /**
     * @notice Handle player state update messages
     */
    function _handlePlayerStateUpdate(bytes32 /* sourceBlockchainID */, bytes calldata message) internal {
        (
            ,
            address playerAddress,
            uint256 health,
            uint256 resources,
            bytes32 currentBlockchain
        ) = abi.decode(message, (MessageType, address, uint256, uint256, bytes32));

        // Update the player's state
        playerStates[playerAddress] = PlayerState({
            playerAddress: playerAddress,
            health: health,
            resources: resources,
            lastUpdate: block.timestamp,
            currentBlockchain: currentBlockchain
        });

        emit PlayerStateUpdated(playerAddress, currentBlockchain, health, resources);
    }

    /**
     * @notice Handle resource transfer messages
     */
    function _handleResourceTransfer(bytes32 /* sourceBlockchainID */, bytes calldata message) internal {
        (
            ,
            address sender,
            address recipient,
            uint256 amount
        ) = abi.decode(message, (MessageType, address, address, uint256));

        // Validate sender exists (basic check for valid transfer)
        require(playerStates[sender].playerAddress != address(0), "Invalid sender");

        // Add resources to recipient
        PlayerState storage recipientState = playerStates[recipient];
        if (recipientState.playerAddress == address(0)) {
            // Initialize new player state
            recipientState.playerAddress = recipient;
            recipientState.health = 100; // Default health
            recipientState.lastUpdate = block.timestamp;
        }
        recipientState.resources += amount;

        emit PlayerStateUpdated(recipient, recipientState.currentBlockchain, recipientState.health, recipientState.resources);
    }

    /**
     * @notice Handle combat result messages
     */
    function _handleCombatResult(bytes32 sourceBlockchainID, bytes calldata message) internal {
        // Implementation for combat results
        // This would update player health, resources, etc. based on combat outcome
    }

    /**
     * @notice Handle victory claim messages
     */
    function _handleVictoryClaim(bytes32 sourceBlockchainID, bytes calldata message) internal {
        // Implementation for victory claims
        // This would handle end-game logic and rewards
    }

    /**
     * @notice Get player state
     * @param player The player address
     * @return The player's current state
     */
    function getPlayerState(address player) external view returns (PlayerState memory) {
        return playerStates[player];
    }
}