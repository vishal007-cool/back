const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors());

/* ===============================
   MONGODB CONNECTION
================================ */
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch(err => console.log("❌ MongoDB Error:", err.message));

/* ===============================
   MODELS
================================ */

// Product
const ProductSchema = new mongoose.Schema({
  title: String,
  price: Number,
  rating: Number,
  reviews: Number,
  category: String,
  image: String,
});
const Product = mongoose.model("Product", ProductSchema);

// User
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
});
const User = mongoose.model("User", UserSchema);

// Cart
const CartSchema = new mongoose.Schema({
  title: String,
  price: Number,
  image: String,
  userId: String,
  createdAt: { type: Date, default: Date.now }
});
const Cart = mongoose.model("Cart", CartSchema);

/* ===============================
   ROUTES
================================ */

// Test route
app.get("/", (req, res) => {
  res.send("API working fine 🚀");
});

// Get all products
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch {
    res.status(500).json({ message: "Error fetching products" });
  }
});

// Add to cart (BUY)
app.post("/api/cart", async (req, res) => {
  try {
    console.log("🟢 DATA RECEIVED:", req.body);
    const item = await Cart.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    console.log("🔴 CART ERROR:", err.message);
    res.status(500).json({ message: "Failed to add to cart" });
  }
});

// Signup
app.post("/api/auth/signup", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hashed });

    res.status(201).json({ message: "User created successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, "secret_key", { expiresIn: "1h" });

    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   START SERVER
================================ */

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
