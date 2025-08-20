// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

library StringsExt {
    function toBytes17(string memory str) internal pure returns (bytes17) {
        bytes memory b = bytes(str);
        require(b.length == 17, "VIN must be 17 characters");
        
        bytes17 result;
        assembly {
            result := mload(add(str, 32))
        }
        return result;
    }
    
    function normalizeVIN(string memory vin) internal pure returns (string memory) {
        bytes memory b = bytes(vin);
        bytes memory normalized = new bytes(17);
        uint256 count = 0;
        
        for (uint256 i = 0; i < b.length; i++) {
            bytes1 char = b[i];
            if (char != 0x20 && char != 0x2D) { // Skip spaces and hyphens
                if (char >= 0x61 && char <= 0x7A) { // Convert to uppercase
                    char = bytes1(uint8(char) - 32);
                }
                normalized[count] = char;
                count++;
            }
        }
        
        require(count == 17, "Invalid VIN length after normalization");
        return string(normalized);
    }
}