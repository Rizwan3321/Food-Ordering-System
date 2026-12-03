
const express = require("express");
const router = express.Router();
const Order = require("../models/Order");

// Place a new order
router.post("/", async (req, res) => {
    try {
        const { customerName, phone, address, items } = req.body;

        if (!customerName || !phone || !address || !items || items.length === 0) {
            return res.status(400).json({
                message: "Please provide all order details"
            });
        }

        const totalAmount = items.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0);

        const newOrder = new Order({
            customerName,
            phone,
            address,
            items,
            totalAmount
        });

        const savedOrder = await newOrder.save();

        res.status(201).json({
            message: "Order placed successfully!",
            order: savedOrder
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get all orders
router.get("/", async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
