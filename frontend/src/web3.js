import Web3 from "web3";
import contractAbi from "../../contract_abi.json"; // make sure to copy contract_abi.json to frontend root or adjust path

// Example: local Ganache RPC
//const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
const RPC_URL = process.env.REACT_APP_RPC_URL || "http://127.0.0.1:8545";
export const web3 = new Web3(RPC_URL);

// Update with deployed contract address
export const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS || "0xYourDeployedContractAddress";

// create contract instance
export const contract = new web3.eth.Contract(contractAbi, CONTRACT_ADDRESS);
