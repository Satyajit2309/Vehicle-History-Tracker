const express = require("express");
const cors = require("cors");
const { getVehicleHistory, addServiceRecord } = require("./utils/web3Utils");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// API endpoint to fetch vehicle history
app.get("/api/history/:vin", async (req, res) => {
  const { vin } = req.params;
  const history = await getVehicleHistory(vin);

  if (history) {
    res.json(history);
  } else {
    res.status(404).json({ message: "Vehicle not found or an error occurred." });
  }
});

// API endpoint for a garage to submit a service record
app.post("/api/service", async (req, res) => {
  const { vin, description, garageAddress } = req.body;
  
  if (!vin || !description || !garageAddress) {
    return res.status(400).json({ message: "Missing required fields." });
  }

  const result = await addServiceRecord(vin, description, garageAddress);
  
  if (result.success) {
    res.json({ message: "Service record added successfully!", transactionHash: result.transactionHash });
  } else {
    res.status(403).json({ message: result.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});