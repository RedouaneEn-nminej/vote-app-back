import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// REGISTER
export const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Check email exists
        const emailExists = await User.findOne({ email });
        if (emailExists) {
            return res.status(400).json({ message: "Email already in use" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: role || "user"
        });

        await newUser.save();

        return res.status(201).json({ message: "User registered successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


// LOGIN
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "User not found" });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ message: "Invalid password" });

        // ✅ IMPORTANT: Inclure TOUTES les infos dans le token
        const token = jwt.sign(
            { 
                id: user._id, 
                role: user.role,  // ← ÇA doit être "admin" si l'utilisateur est admin
                name: user.name,
                email: user.email
            },
            "SECRET123",
            { expiresIn: "7d" }
        );

        return res.json({
            message: "Login successful",
            token,
            user: {  // ✅ Ajoutez aussi l'utilisateur dans la réponse
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};