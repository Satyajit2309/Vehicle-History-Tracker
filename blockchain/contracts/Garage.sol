// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/** 
 * @title Garage
 * @dev This contract manages a list of verified garages. Only a designated
 * owner (e.g., a central authority) can add new garages to the list.
 */
contract Garage is Ownable {

    // Mapping to store which addresses are verified garages.
    mapping(address => bool) private verifiedGarages;

    /**
     * @dev Throws if the caller is not a verified garage.
     */
    modifier onlyVerifiedGarage() {
        require(verifiedGarages[msg.sender], "Caller is not a verified garage.");
        _;
    }

    /**
     * @dev Adds a new address to the list of verified garages.
     * @param _garageAddress The address to be verified.
     */
    function addVerifiedGarage(address _garageAddress) public onlyOwner {
        verifiedGarages[_garageAddress] = true;
    }

    /**
     * @dev Removes an address from the list of verified garages.
     * @param _garageAddress The address to be unverified.
     */
    function removeVerifiedGarage(address _garageAddress) public onlyOwner {
        verifiedGarages[_garageAddress] = false;
    }

    /**
     * @dev Checks if an address is a verified garage.
     * @param _garageAddress The address to check.
     * @return A boolean indicating if the address is a verified garage.
     */
    function isVerifiedGarage(address _garageAddress) public view returns (bool) {
        return verifiedGarages[_garageAddress];
    }
}