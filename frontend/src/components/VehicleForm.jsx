import React, {useState} from "react";
import axios from "axios";

export default function VehicleForm(){
  const [vin, setVin] = useState("");
  const [owner, setOwner] = useState("");
  const [description, setDescription] = useState("");
  const [ipfsHash, setIpfsHash] = useState("");

  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";


  const registerVehicle = async (e)=>{
    e.preventDefault();

    try{
      await axios.post(`${API_BASE}/register_vehicle/`,{vin,owner});
      alert("Vehicle registered successfully.");

    }catch (err){
      console.error(err);
      alert("Error registering vehicle.");
    }
  };

  const addService = async (e)=>{
    e.preventDefault();
    try{
      await axios.post(`${API_BASE}/add_service_record/`,{vin,description,ipfs_hash:ipfsHash});
      alert("Service record added.");
    }catch(err){
      console.error(err);
      alert("Error adding service record.");
    }
  };

  const transferOwnership = async (e) =>{
    e.preventDefault();
    try{
      await axios.post(`${API_BASE}/transfer_ownership/`,{vin,new_owner:owner});
      alert("Ownership transferred.");
    }catch (err){
      console.error(err);
      alert("Error transferring ownership.");
    }
  };
  return (
    <div className="bg-white p-4 rounded shadow">
      <h2 className="text-xl font-semibold mb-3">Owner /Garage Actions</h2>
      <form className="space-y-3" onSubmit={registerVehicle} >
        <input value={vin} onChange={(e) => setVin(e.target.value)} placeholder="VIN" className="border p-2 w-full" />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded" >Register Vehicle</button>
      </form>

      <hr className="my-4"/>

      <form  onSubmit={addService} className="space-y-3" action="">
      <input value={vin} onChange={(e) => setVin(e.target.value)} placeholder="VIN" className="border p-2 w-full" />
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Service Description" className="border p-2 w-full" />
        <input value={ipfsHash} onChange={(e) => setIpfsHash(e.target.value)} placeholder="IPFS Hash (optional)" className="border p-2 w-full"/>
        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded"> Add Service Record</button>
      </form>

      <hr className="my-4"/>

      <form className="space-y-3" onSubmit={transferOwnership}>
        <input value={vin} onChange={(e) => setVin(e.target.value)} placeholder="VIN" className="border p-2 w-full" />
        <input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="New Owner Address" className="border p-2 w-full" />
        <button className="bg-yellow-600 text-white px-4 py-2 rounded">Transfer Ownership</button>
      </form>

    </div>
  );
}
