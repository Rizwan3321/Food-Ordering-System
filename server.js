
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const orderRoutes = require("./Routes/orderRoutes");
const authRoutes = require("./Routes/authRoutes");
const foodRoutes = require("./Routes/foodRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static Files
app.use(express.static("public"));

// MongoDB Connection
connectDB();

// Main Route
app.get("/", (req, res) => {
    res.send("FOODUP LAYYAH Server is Running!");
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/foods", foodRoutes);

// Start Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
