const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GarageRegistry", function () {
  let GarageRegistry;
  let garageRegistry;
  let owner;
  let garage1;
  let user1;
  
  beforeEach(async function () {
    [owner, garage1, user1] = await ethers.getSigners();
    
    GarageRegistry = await ethers.getContractFactory("GarageRegistry");
    garageRegistry = await GarageRegistry.deploy();
  });

  it("Should add a garage", async function () {
    await expect(garageRegistry.addGarage(garage1.address, "Test Garage", "ipfs://test"))
      .to.emit(garageRegistry, "GarageAdded")
      .withArgs(garage1.address, "Test Garage", "ipfs://test");
    
    expect(await garageRegistry.isGarage(garage1.address)).to.be.true;
  });

  it("Should not allow non-admin to add garage", async function () {
    await expect(
      garageRegistry.connect(user1).addGarage(garage1.address, "Test Garage", "ipfs://test")
    ).to.be.reverted;
  });

  it("Should deactivate a garage", async function () {
    await garageRegistry.addGarage(garage1.address, "Test Garage", "ipfs://test");
    
    await garageRegistry.setGarageStatus(garage1.address, false);
    
    expect(await garageRegistry.isGarage(garage1.address)).to.be.false;
  });
});