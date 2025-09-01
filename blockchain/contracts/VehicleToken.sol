// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "./interfaces/IVehicleToken.sol";
import "./libraries/StringsExt.sol";

contract VehicleToken is ERC721, AccessControl, Pausable, IVehicleToken {
    using StringsExt for string;
    
    bytes32 public constant MANUFACTURER_ROLE = keccak256("MANUFACTURER_ROLE");
    
    mapping(uint256 => bytes32) public tokenIdToVinHash;
    string private _baseTokenURI;
    
    event VehicleMinted(uint256 indexed tokenId, bytes32 vinHash, address indexed owner);
    
    constructor() ERC721("VehicleToken", "VHC") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MANUFACTURER_ROLE, msg.sender);
    }
    
    function mintVehicle(address to, bytes17 normalizedVIN) 
        external 
        onlyRole(MANUFACTURER_ROLE)
        whenNotPaused
    {
        bytes32 vinHash = keccak256(abi.encodePacked(normalizedVIN));
        uint256 tokenId = uint256(vinHash);
        
        require(!_exists(tokenId), "Vehicle already minted");
        
        tokenIdToVinHash[tokenId] = vinHash;
        _safeMint(to, tokenId);
        
        emit VehicleMinted(tokenId, vinHash, to);
    }
    
    function grantManufacturerRole(address wallet) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _grantRole(MANUFACTURER_ROLE, wallet);
    }
    
    function exists(uint256 tokenId) external view returns (bool) {
        return _exists(tokenId);
    }
    
    function setBaseURI(string memory baseURI) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _baseTokenURI = baseURI;
    }
    
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }
    
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }
    
    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }
    
    function supportsInterface(bytes4 interfaceId) 
        public 
        view 
        override(ERC721, AccessControl) 
        returns (bool) 
    {
        return super.supportsInterface(interfaceId);
    }
    
    function ownerOf(uint256 tokenId) 
        public 
        view 
        override(ERC721, IVehicleToken) 
        returns (address) 
    {
        return ERC721.ownerOf(tokenId);
    }
}