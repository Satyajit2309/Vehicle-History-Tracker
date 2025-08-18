// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./Garage.sol";

/**
 * @title Vehicle
 * @dev This contract is a decentralized vehicle history tracker.
 * It allows for the registration of vehicles, the addition of service records
 * by verified garages, and ownership transfers.
 */
contract Vehicle is Ownable {

    // Reference to the Garage contract to check for verified garages.
    Garage public garageContract;

    // Struct to represent a service record.
    struct ServiceRecord {
        string serviceDescription;
        uint256 timestamp;
        address garageAddress;
    }

    // Struct to represent a vehicle.
    struct VehicleInfo {
        address currentOwner;
        string make;
        string model;
        uint256 year;
        uint256 mileage;
        ServiceRecord[] history;
    }

    // Mapping from VIN (string) to VehicleInfo struct.
    mapping(string => VehicleInfo) private vehicles;

    // Event emitted when a new vehicle is registered.
    event VehicleRegistered(string indexed vin, address indexed owner);

    // Event emitted when a service record is added.
    event ServiceRecordAdded(string indexed vin, address indexed garage, uint256 timestamp);

    // Event emitted when vehicle ownership is transferred.
    event OwnershipTransferred(string indexed vin, address indexed oldOwner, address indexed newOwner);

    /**
     * @dev Sets the address of the Garage contract.
     * @param _garageContractAddress The address of the deployed Garage contract.
     */
    function setGarageContract(address _garageContractAddress) public onlyOwner {
        garageContract = Garage(_garageContractAddress);
    }

    /**
     * @dev Registers a new vehicle with a unique VIN and assigns an owner.
     * @param _vin The Vehicle Identification Number.
     * @param _owner The address of the vehicle's owner.
     * @param _make The vehicle's make.
     * @param _model The vehicle's model.
     * @param _year The vehicle's year.
     * @param _mileage The vehicle's mileage.
     */
    function registerVehicle(
        string memory _vin,
        address _owner,
        string memory _make,
        string memory _model,
        uint256 _year,
        uint256 _mileage
    ) public onlyOwner {
        require(vehicles[_vin].currentOwner == address(0), "Vehicle with this VIN already exists.");
        
        vehicles[_vin] = VehicleInfo({
            currentOwner: _owner,
            make: _make,
            model: _model,
            year: _year,
            mileage: _mileage,
            history: new ServiceRecord[](0)
        });

        emit VehicleRegistered(_vin, _owner);
    }

    /**
     * @dev Adds a new service record to a vehicle's history.
     * @param _vin The VIN of the vehicle.
     * @param _description The description of the service performed.
     */
    function addServiceRecord(string memory _vin, string memory _description) public {
        require(vehicles[_vin].currentOwner != address(0), "Vehicle not found.");
        require(address(garageContract) != address(0), "Garage contract not set.");
        require(garageContract.isVerifiedGarage(msg.sender), "Only a verified garage can add records.");

        ServiceRecord memory newRecord = ServiceRecord({
            serviceDescription: _description,
            timestamp: block.timestamp,
            garageAddress: msg.sender
        });

        vehicles[_vin].history.push(newRecord);
        emit ServiceRecordAdded(_vin, msg.sender, block.timestamp);
    }

    /**
     * @dev Transfers ownership of a vehicle.
     * @param _vin The VIN of the vehicle.
     * @param _newOwner The address of the new owner.
     */
    function transferOwnership(string memory _vin, address _newOwner) public {
        require(vehicles[_vin].currentOwner != address(0), "Vehicle not found.");
        require(msg.sender == vehicles[_vin].currentOwner, "Only the current owner can transfer ownership.");
        require(_newOwner != address(0), "New owner address cannot be zero.");

        address oldOwner = vehicles[_vin].currentOwner;
        vehicles[_vin].currentOwner = _newOwner;

        emit OwnershipTransferred(_vin, oldOwner, _newOwner);
    }

    /**
     * @dev Gets the full history of a vehicle.
     * @param _vin The VIN of the vehicle.
     * @return The vehicle's owner, make, model, year, and a list of its service records.
     */
    function getVehicleHistory(string memory _vin) public view returns (
        address,
        string memory,
        string memory,
        uint256,
        uint256,
        ServiceRecord[] memory
    ) {
        require(vehicles[_vin].currentOwner != address(0), "Vehicle not found.");
        VehicleInfo storage vehicle = vehicles[_vin];
        return (
            vehicle.currentOwner,
            vehicle.make,
            vehicle.model,
            vehicle.year,
            vehicle.mileage,
            vehicle.history
        );
    }
}