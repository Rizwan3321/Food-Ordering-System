
const mongoose = require("mongoose");

const pendingUserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },

    phone: {
        type: String,
        required: true
    },

    password: {
        type: String,
        required: true
    },

    emailOTP: {
        type: String,
        required: true
    },

    otpExpires: {
        type: Date,
        required: true
    },

    otpAttempts: {
        type: Number,
        default: 0
    }

}, { timestamps: true });

pendingUserSchema.index(
    { email: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "PendingUser",
    pendingUserSchema
);
