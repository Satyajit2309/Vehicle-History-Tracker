// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IVehicleToken {
    function mintVehicle(address to, bytes17 normalizedVIN) external;
    function exists(uint256 tokenId) external view returns (bool);
    function ownerOf(uint256 tokenId) external view returns (address);
    function setBaseURI(string memory baseURI) external;
    function pause() external;
    function unpause() external;
    function tokenIdToVinHash(uint256 tokenId) external view returns (bytes32);
}