
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        
        console.log("MongoDB Connected Successfully!");
    } catch (error) {
        console.log("MongoDB Connection Error:", error.message);
    }
};

module.exports = connectDB;
