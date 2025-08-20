const { expect } = require("chai");
const { ethers } = require("hardhat");
const { normalizeVIN, toBytes17 } = require("../scripts/utils/vinUtils");

describe("VehicleToken", function () {
  let VehicleToken;
  let vehicleToken;
  let owner;
  let manufacturer;
  let user1;
  let user2;
  
  const VIN = "1HGCM82633A123456";
  const normalizedVIN = normalizeVIN(VIN);
  const bytes17VIN = toBytes17(normalizedVIN);
  const tokenId = ethers.keccak256(ethers.toUtf8Bytes(normalizedVIN));

  beforeEach(async function () {
    [owner, manufacturer, user1, user2] = await ethers.getSigners();
    
    VehicleToken = await ethers.getContractFactory("VehicleToken");
    vehicleToken = await VehicleToken.deploy();
    
    // Grant manufacturer role to manufacturer address
    await vehicleToken.grantRole(await vehicleToken.MANUFACTURER_ROLE(), manufacturer.address);
  });

  it("Should mint a vehicle", async function () {
    await expect(vehicleToken.connect(manufacturer).mintVehicle(user1.address, bytes17VIN))
      .to.emit(vehicleToken, "VehicleMinted")
      .withArgs(tokenId, ethers.keccak256(ethers.toUtf8Bytes(normalizedVIN)), user1.address);
    
    expect(await vehicleToken.exists(tokenId)).to.be.true;
    expect(await vehicleToken.ownerOf(tokenId)).to.equal(user1.address);
  });

  it("Should not allow minting same VIN twice", async function () {
    await vehicleToken.connect(manufacturer).mintVehicle(user1.address, bytes17VIN);
    
    await expect(
      vehicleToken.connect(manufacturer).mintVehicle(user2.address, bytes17VIN)
    ).to.be.revertedWith("Vehicle already minted");
  });

  it("Should not allow non-manufacturer to mint", async function () {
    await expect(
      vehicleToken.connect(user1).mintVehicle(user1.address, bytes17VIN)
    ).to.be.reverted;
  });

  it("Should transfer ownership", async function () {
    await vehicleToken.connect(manufacturer).mintVehicle(user1.address, bytes17VIN);
    
    await vehicleToken.connect(user1).transferFrom(user1.address, user2.address, tokenId);
    
    expect(await vehicleToken.ownerOf(tokenId)).to.equal(user2.address);
  });
});