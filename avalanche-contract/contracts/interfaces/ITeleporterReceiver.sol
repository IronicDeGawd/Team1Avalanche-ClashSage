// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./ITeleporterMessenger.sol";

interface ITeleporterReceiver {
    function receiveTeleporterMessage(
        bytes32 sourceBlockchainID,
        address originSenderAddress,
        bytes calldata message
    ) external;
}