
const express = require("express");
const router = express.Router();
const Food = require("../models/Food");

// Get all food items
router.get("/", async (req, res) => {
    try {
        const foods = await Food.find();
        res.json(foods);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add new food item
router.post("/", async (req, res) => {
    try {
        const food = new Food(req.body);
        const savedFood = await food.save();
        res.status(201).json(savedFood);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete food item
router.delete("/:id", async (req, res) => {
    try {
        await Food.findByIdAndDelete(req.params.id);
        res.json({ message: "Food deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
