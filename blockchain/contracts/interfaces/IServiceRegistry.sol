// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IServiceRegistry {
    struct RecordInput {
        string workType;
        string summary;
        string ipfsCID;
        uint256 odometer;
    }
    
    function addRecord(uint256 tokenId, RecordInput calldata record) external;
    function getRecordCount(uint256 tokenId) external view returns (uint256);
    function getRecordAt(uint256 tokenId, uint256 index) external view returns (
        uint64 timestamp,
        address garage,
        string memory workType,
        string memory summary,
        string memory ipfsCID,
        uint256 odometer
    );
    function getRecords(uint256 tokenId, uint256 offset, uint256 limit) external view returns (
        uint64[] memory timestamps,
        address[] memory garages,
        string[] memory workTypes,
        string[] memory summaries,
        string[] memory ipfsCIDs,
        uint256[] memory odometers
    );
    function pause() external;
    function unpause() external;
}