// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

struct TeleporterMessage {
    uint256 messageNonce;
    bytes32 sourceBlockchainID;
    address senderAddress;
    bytes32 destinationBlockchainID;
    address destinationAddress;
    uint256 requiredGasLimit;
    address[] allowedRelayerAddresses;
    bytes message;
}

interface ITeleporterMessenger {
    function sendCrossChainMessage(
        bytes32 destinationBlockchainID,
        address destinationAddress,
        address feeTokenAddress,
        uint256 feeAmount,
        uint256 requiredGasLimit,
        bytes calldata message
    ) external returns (bytes32 messageID);

    function receiveCrossChainMessage(
        uint32 messageIndex,
        address relayerRewardAddress
    ) external;

    function retryMessageExecution(
        bytes32 sourceBlockchainID,
        uint256 messageNonce
    ) external;

    function addProtocolVersion(uint32 version) external;

    function getLatestProtocolVersion() external view returns (uint32);

    function messageReceived(
        bytes32 sourceBlockchainID,
        uint256 messageNonce
    ) external view returns (bool);

    function getRelayerRewardAddress(
        bytes32 messageID
    ) external view returns (address);

    function getFeeInfo(
        bytes32 destinationBlockchainID,
        address feeTokenAddress,
        uint256 requiredGasLimit
    ) external view returns (uint256);
}