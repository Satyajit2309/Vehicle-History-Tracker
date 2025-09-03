// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "./interfaces/IGarageRegistry.sol";

contract GarageRegistry is AccessControl, IGarageRegistry {
    bytes32 public constant GARAGE_ROLE = keccak256("GARAGE_ROLE");
    
    struct Garage {
        address wallet;
        string name;
        string metadataURI;
        bool active;
    }
    
    mapping(address => Garage) public garages;
    
    event GarageAdded(address indexed wallet, string name, string metadataURI);
    event GarageStatusChanged(address indexed wallet, bool active);
    
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }
    
    function addGarage(address wallet, string memory name, string memory metadataURI) 
        external 
        onlyRole(DEFAULT_ADMIN_ROLE)
    {
        require(garages[wallet].wallet == address(0), "Garage already exists");
        
        garages[wallet] = Garage(wallet, name, metadataURI, true);
        _grantRole(GARAGE_ROLE, wallet);
        
        emit GarageAdded(wallet, name, metadataURI);
    }
    
    function setGarageStatus(address wallet, bool active) 
        external 
        onlyRole(DEFAULT_ADMIN_ROLE)
    {
        require(garages[wallet].wallet != address(0), "Garage not found");
        garages[wallet].active = active;
        
        if (active) {
            _grantRole(GARAGE_ROLE, wallet);
        } else {
            _revokeRole(GARAGE_ROLE, wallet);
        }
        
        emit GarageStatusChanged(wallet, active);
    }
    
    function isGarage(address wallet) external view returns (bool) {
        Garage memory garage = garages[wallet];
        return garage.active && hasRole(GARAGE_ROLE, wallet);
    }
    
    function getGarage(address wallet) external view returns (
        address garageWallet,
        string memory name,
        string memory metadataURI,
        bool active
    ) {
        Garage memory garage = garages[wallet];
        return (garage.wallet, garage.name, garage.metadataURI, garage.active);
    }
    
    function supportsInterface(bytes4 interfaceId) 
        public 
        view 
        override(AccessControl) 
        returns (bool) 
    {
        return super.supportsInterface(interfaceId);
    }
}