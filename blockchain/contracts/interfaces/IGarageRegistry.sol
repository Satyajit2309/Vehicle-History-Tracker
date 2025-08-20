// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IGarageRegistry {
    function addGarage(address wallet, string memory name, string memory metadataURI) external;
    function setGarageStatus(address wallet, bool active) external;
    function isGarage(address wallet) external view returns (bool);
    function getGarage(address wallet) external view returns (
        address garageWallet,
        string memory name,
        string memory metadataURI,
        bool active
    );
}