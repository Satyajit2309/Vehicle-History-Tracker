import json
import os
from web3 import Web3
from pathlib import Path

# Remote Procedure Call = RPC


RPC=os.environ.get("GANACHE_RPC","http://127.0.0.1.8545")
web3=Web3(Web3.HTTPProvider(RPC))

if not web3.is_connected():
    raise Exception(f"Web3 not connected to {RPC}")

BASE_DIR=Path(__file__).resolve().parent.parent
ABI_PATH=BASE_DIR / "contract_abi.json"

if not ABI_PATH.exists():
    raise FileNotFoundError("contract_abi.json not found in backend root. Compile contract and copy ABI.")\
    
with open(ABI_PATH) as f:
    abi=json.load(f)


CONTACT_ADDRESS=os.environ.get("CONTACT_ADDRESS","0xYourContractAddressHere")
contract=web3.eth.contract(address=CONTACT_ADDRESS, abi=abi)

DEFAULT_ACCOUNT =web3.eth.accounts[0] if len(web3.eth.accounts) >0 else None

if DEFAULT_ACCOUNT:
    web3.eth.default_account=DEFAULT_ACCOUNT

def register_vehicle_onchain(vin,owner_address):
    tx=contract.functions.registerVehicle(vin,owner_address).transact()
    receipt=web3.eth.wait_for_transaction_receipt(tx)
    return receipt

def add_service_record_onchain(vin, description, ipfs_hash):
    """
    Calls contract.addRecord(vin, description, ipfsHash)
    """
    tx = contract.functions.addRecord(vin, description, ipfs_hash).transact()
    receipt = web3.eth.wait_for_transaction_receipt(tx)
    return receipt

def transfer_ownership_onchain(vin, new_owner):
    tx = contract.functions.transferOwnership(vin, new_owner).transact()
    receipt = web3.eth.wait_for_transaction_receipt(tx)
    return receipt

def get_history_onchain(vin):
    try:
        history=contract.functions.getHistory(vin).call()
        return history
    except Exception as e:
        print("Error calling getHistory:",e)
        return []


