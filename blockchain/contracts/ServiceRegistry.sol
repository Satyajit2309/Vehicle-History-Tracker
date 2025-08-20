// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
//import "@openzeppelin/contracts/utils/Pausable.sol";

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "./interfaces/IServiceRegistry.sol";
import "./interfaces/IVehicleToken.sol";
import "./interfaces/IGarageRegistry.sol";

contract ServiceRegistry is AccessControl, Pausable, ReentrancyGuard, IServiceRegistry {
    IVehicleToken public vehicleToken;
    IGarageRegistry public garageRegistry;
    
    struct Record {
        uint64 timestamp;
        address garage;
        string workType;
        string summary;
        string ipfsCID;
        uint256 odometer;
    }
    
    mapping(uint256 => Record[]) private records;
    
    event ServiceRecordAdded(
        uint256 indexed tokenId, 
        address indexed garage, 
        uint64 timestamp, 
        string workType, 
        uint256 odometer, 
        string ipfsCID
    );
    
    constructor(address _vehicleToken, address _garageRegistry) {
        vehicleToken = IVehicleToken(_vehicleToken);
        garageRegistry = IGarageRegistry(_garageRegistry);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }
    
    function addRecord(uint256 tokenId, RecordInput calldata recordInput) 
        external 
        nonReentrant
        whenNotPaused
    {
        require(vehicleToken.exists(tokenId), "Vehicle does not exist");
        require(garageRegistry.isGarage(msg.sender), "Only verified garages can add records");
        
        Record memory newRecord = Record({
            timestamp: uint64(block.timestamp),
            garage: msg.sender,
            workType: recordInput.workType,
            summary: recordInput.summary,
            ipfsCID: recordInput.ipfsCID,
            odometer: recordInput.odometer
        });
        
        records[tokenId].push(newRecord);
        
        emit ServiceRecordAdded(
            tokenId, 
            msg.sender, 
            newRecord.timestamp, 
            recordInput.workType, 
            recordInput.odometer, 
            recordInput.ipfsCID
        );
    }
    
    function getRecordCount(uint256 tokenId) external view returns (uint256) {
        return records[tokenId].length;
    }
    
    function getRecordAt(uint256 tokenId, uint256 index) external view returns (
        uint64 timestamp,
        address garage,
        string memory workType,
        string memory summary,
        string memory ipfsCID,
        uint256 odometer
    ) {
        require(index < records[tokenId].length, "Record index out of bounds");
        Record memory record = records[tokenId][index];
        return (
            record.timestamp,
            record.garage,
            record.workType,
            record.summary,
            record.ipfsCID,
            record.odometer
        );
    }
    
    function getRecords(uint256 tokenId, uint256 offset, uint256 limit) external view returns (
        uint64[] memory timestamps,
        address[] memory garages,
        string[] memory workTypes,
        string[] memory summaries,
        string[] memory ipfsCIDs,
        uint256[] memory odometers
    ) {
        uint256 totalRecords = records[tokenId].length;
        require(offset < totalRecords, "Offset out of bounds");
        
        uint256 end = offset + limit;
        if (end > totalRecords) {
            end = totalRecords;
        }
        uint256 resultCount = end - offset;
        
        timestamps = new uint64[](resultCount);
        garages = new address[](resultCount);
        workTypes = new string[](resultCount);
        summaries = new string[](resultCount);
        ipfsCIDs = new string[](resultCount);
        odometers = new uint256[](resultCount);
        
        for (uint256 i = 0; i < resultCount; i++) {
            Record memory record = records[tokenId][offset + i];
            timestamps[i] = record.timestamp;
            garages[i] = record.garage;
            workTypes[i] = record.workType;
            summaries[i] = record.summary;
            ipfsCIDs[i] = record.ipfsCID;
            odometers[i] = record.odometer;
        }
        
        return (timestamps, garages, workTypes, summaries, ipfsCIDs, odometers);
    }
    
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }
    
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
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