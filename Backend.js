const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const mongoURI = "mongodb://localhost:27017/projectdb"; 
mongoose.connect(mongoURI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// Schema
const recordSchema = new mongoose.Schema({
  country: String,
  city: Object,
  covid: Object,
  weather: Object,
  fetched_at: { type: Date, default: Date.now }
});
const Record = mongoose.model("Record", recordSchema);

// API Key + Token check
const API_KEY = "MY_SECRET_KEY";
const OAUTH_TOKEN = "TEST_TOKEN";

app.use((req, res, next) => {
  const apiKey = req.headers["x-api-key"];
  const token = req.headers["authorization"]?.split(" ")[1];

  if (apiKey !== API_KEY || token !== OAUTH_TOKEN) {
    return res.status(403).json({ error: "Unauthorized" });
  }
  next();
});

// Routes
app.post("/submit", async (req, res) => {
  try {
    const record = new Record(req.body);
    await record.save();
    res.json({ success: true, record });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/records", async (req, res) => {
  try {
    const records = await Record.find();
    const flattenedRecords = records.map(record => ({
      country: record.country,
      city: record.city.label, // Extract city label
      geocodedName: record.city.geocoded_name, // Geocoded city name
      covidCases: record.covid.cases, // Extract specific COVID data
      covidDeaths: record.covid.deaths,
      covidRecovered: record.covid.recovered,
      weatherDescription: record.weather.description, // Weather description
      temperature: record.weather.temperature, // Temperature value
      humidity: record.weather.humidity, // Humidity value
      windSpeed: record.weather.wind_speed, // Wind speed value
      fetched_at: record.fetched_at
    }));
    res.json(flattenedRecords);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start Server
const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
