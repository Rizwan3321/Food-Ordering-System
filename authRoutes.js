
const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const { randomInt } = require("crypto");

const User = require("../models/user");
const PendingUser = require("../models/pendingUser");
const { sendOTP } = require("../config/mailer");

// CUSTOMER REGISTRATION
router.post("/register", async (req, res) => {
    try {
        const { name, email, phone, password, confirmPassword } = req.body;

        if (!name || !email || !phone || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Please fill all fields."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters."
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match."
            });
        }

        // Check existing account
        const existingUser = await User.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered. Please login."
            });
        }

        // Generate secure 6-digit OTP
        const otp = randomInt(100000, 1000000).toString();

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Save temporary registration
        await PendingUser.findOneAndUpdate(
            { email: cleanEmail },
            {
                name: name.trim(),
                email: cleanEmail,
                phone: phone.trim(),
                password: hashedPassword,
                emailOTP: otp,
                otpExpires: new Date(Date.now() + 5 * 60 * 1000),
                otpAttempts: 0
            },
            {
                upsert: true,
                new: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        // Send OTP email
        try {
            await sendOTP(cleanEmail, otp);
        } catch (emailError) {
            await PendingUser.deleteOne({ email: cleanEmail });

            console.error("Email error:", emailError.message);

            return res.status(500).json({
                success: false,
                message: "OTP email could not be sent. Please try again."
            });
        }

        res.status(200).json({
            success: true,
            message: "OTP sent to your email. Please verify within 5 minutes."
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
});


// VERIFY EMAIL OTP
router.post("/verify-email", async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const pendingUser = await PendingUser.findOne({
            email: cleanEmail
        });

        if (!pendingUser) {
            return res.status(404).json({
                success: false,
                message: "Registration not found. Please register again."
            });
        }

        if (pendingUser.otpExpires <= new Date()) {
            await PendingUser.deleteOne({ email: cleanEmail });

            return res.status(400).json({
                success: false,
                message: "OTP expired. Please register again."
            });
        }

        if (pendingUser.otpAttempts >= 5) {
            await PendingUser.deleteOne({ email: cleanEmail });

            return res.status(429).json({
                success: false,
                message: "Too many attempts. Please register again."
            });
        }

        if (pendingUser.emailOTP !== String(otp).trim()) {
            pendingUser.otpAttempts += 1;
            await pendingUser.save();

            return res.status(400).json({
                success: false,
                message: "Incorrect OTP. Please try again."
            });
        }

        // Create verified customer account
        const newUser = new User({
            name: pendingUser.name,
            email: pendingUser.email,
            phone: pendingUser.phone,
            password: pendingUser.password
        });

        await newUser.save();

        await PendingUser.deleteOne({ email: cleanEmail });

        res.status(201).json({
            success: true,
            message: "Email verified! Your account has been created.",
            redirect: "/login.html"
        });

    } catch (error) {
        console.error("OTP verification error:", error);

        res.status(500).json({
            success: false,
            message: "OTP verification failed."
        });
    }
});

// CUSTOMER LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter email and password."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // Find customer
        const user = await User.findOne({
            email: cleanEmail
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Check password
        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Generate login token
        const jwt = require("jsonwebtoken");

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            success: true,
            message: "Login successful!",
            token: token,
            user: {
                name: user.name,
                email: user.email
            },
            redirect: "/index.html"
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });
    }
});

module.exports = router;
