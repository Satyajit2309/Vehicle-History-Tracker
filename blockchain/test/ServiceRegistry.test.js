const { expect } = require("chai");
const { ethers } = require("hardhat");
const { normalizeVIN, toBytes17 } = require("../scripts/utils/vinUtils");

describe("ServiceRegistry", function () {
  let VehicleToken, GarageRegistry, ServiceRegistry;
  let vehicleToken, garageRegistry, serviceRegistry;
  let owner, manufacturer, garage1, user1;
  
  const VIN = "1HGCM82633A123456";
  const normalizedVIN = normalizeVIN(VIN);
  const bytes17VIN = toBytes17(normalizedVIN);
  const tokenId = ethers.keccak256(ethers.toUtf8Bytes(normalizedVIN));

  beforeEach(async function () {
    [owner, manufacturer, garage1, user1] = await ethers.getSigners();
    
    // Deploy VehicleToken
    VehicleToken = await ethers.getContractFactory("VehicleToken");
    vehicleToken = await VehicleToken.deploy();
    await vehicleToken.grantRole(await vehicleToken.MANUFACTURER_ROLE(), manufacturer.address);
    
    // Deploy GarageRegistry
    GarageRegistry = await ethers.getContractFactory("GarageRegistry");
    garageRegistry = await GarageRegistry.deploy();
    
    // Deploy ServiceRegistry
    ServiceRegistry = await ethers.getContractFactory("ServiceRegistry");
    serviceRegistry = await ServiceRegistry.deploy(
      await vehicleToken.getAddress(),
      await garageRegistry.getAddress()
    );
    
    // Mint a vehicle
    await vehicleToken.connect(manufacturer).mintVehicle(user1.address, bytes17VIN);
    
    // Add a garage
    await garageRegistry.addGarage(garage1.address, "Test Garage", "ipfs://test");
  });

  it("Should add a service record", async function () {
    await expect(
      serviceRegistry.connect(garage1).addRecord(tokenId, {
        workType: "Oil Change",
        summary: "Regular maintenance",
        ipfsCID: "ipfs://test123",
        odometer: 50000
      })
    ).to.emit(serviceRegistry, "ServiceRecordAdded");
    
    expect(await serviceRegistry.getRecordCount(tokenId)).to.equal(1);
  });

  it("Should not allow non-garage to add record", async function () {
    await expect(
      serviceRegistry.connect(user1).addRecord(tokenId, {
        workType: "Oil Change",
        summary: "Regular maintenance",
        ipfsCID: "ipfs://test123",
        odometer: 50000
      })
    ).to.be.revertedWith("Only verified garages can add records");
  });

  it("Should not allow adding record for non-existent vehicle", async function () {
    const fakeTokenId = ethers.keccak256(ethers.toUtf8Bytes("FAKEVIN1234567890"));
    
    await expect(
      serviceRegistry.connect(garage1).addRecord(fakeTokenId, {
        workType: "Oil Change",
        summary: "Regular maintenance",
        ipfsCID: "ipfs://test123",
        odometer: 50000
      })
    ).to.be.revertedWith("Vehicle does not exist");
  });
});