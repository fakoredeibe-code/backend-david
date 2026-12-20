// @ts-nocheck
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require('cors');
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// --- CORS : UNE SEULE FOIS, AVANT TOUT ---
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Connexion MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Atlas connecté"))
  .catch(err => console.log("Erreur MongoDB:", err));

// Schémas
const itemSchema = new mongoose.Schema({
  titre: { type: String, required: true },
  description: { type: String },
  image: { type: String },
  lien: { type: String },
  fichier: { type: String },
  type: { type: String, enum: ["cv", "graphisme", "web"] },
  createdAt: { type: Date, default: Date.now }
});

const messageSchema = new mongoose.Schema({
  name: String,
  nom: String,
  email: String,
  message: String,
  content: String,
  sujet: String,
  subject: String,
  lu: { type: Boolean, default: false },
  repondu: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const Item = mongoose.model("Item", itemSchema);
const Message = mongoose.model("Message", messageSchema);

// Pour vérifier que le backend est réveillé
app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Backend en ligne" });
});

// --- Routes Items ---
app.get("/api/items", async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error("Erreur GET items:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/items", async (req, res) => {
  try {
    const newItem = new Item(req.body);
    await newItem.save();
    res.json({ success: true, item: newItem });
  } catch (err) {
    console.error("Erreur POST item:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/items/:id", async (req, res) => {
  try {
    console.log("Suppression item:", req.params.id);
    const deleted = await Item.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Réalisation introuvable" });
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Erreur delete item:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// --- Routes Messages ---
app.get("/api/messages", async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    console.error("Erreur GET messages:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/messages", async (req, res) => {
  try {
    const newMessage = new Message(req.body);
    await newMessage.save();
    res.json({ success: true });
  } catch (err) {
    console.error("Erreur POST message:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/messages/:id", async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { lu: true, repondu: true },
      { new: true, runValidators: true }
    );
    if (!message) {
      return res.status(404).json({ success: false, message: "Message introuvable" });
    }
    res.json({ success: true, message: "Message mis à jour" });
  } catch (err) {
    console.error("Erreur mise à jour message:", err);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
});

app.delete("/api/messages/:id", async (req, res) => {
  try {
    console.log("Suppression message:", req.params.id);
    const deleted = await Message.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Message introuvable" });
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Erreur delete message:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// --- Route de connexion Admin ---
app.post('/api/login', (req, res) => {
  const { password } = req.body;
  console.log("Tentative de login avec:", password);
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
  if (password === ADMIN_PASSWORD) {
    return res.json({ success: true, message: "Connecté" });
  } else {
    return res.status(401).json({ success: false, message: "Mot de passe incorrect" });
  }
});

app.listen(PORT, () => {
  console.log("Serveur lancé sur le port " + PORT);
});