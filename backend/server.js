const express = require('express');
const cors = require('cors');
const shortid = require('shortid');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = 3002;

console.log(' Starting server on port 3002...');

// MongoDB connection with timeout
const connectDB = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // 5 second timeout
    });
    console.log(' MongoDB Connected');
    return true;
  } catch (error) {
    console.error(' MongoDB failed, using in-memory storage:', error.message);
    return false;
  }
};

// Try to connect to MongoDB
let useDatabase = false;
connectDB().then(connected => {
  useDatabase = connected;
});

// Simple URL schema for when MongoDB works
const urlSchema = new mongoose.Schema({
  originalUrl: String,
  shortCode: { type: String, unique: true },
  shortUrl: String,
  clicks: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const Url = mongoose.model('Url', urlSchema);

// In-memory fallback
let urlDatabase = [];

// Middleware
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Test route
app.get('/test', (req, res) => {
  console.log('Test route hit!');
  res.json({ 
    message: 'Server working!',
    database: useDatabase ? 'MongoDB' : 'In-Memory'
  });
});

// Shorten URL route
app.post('/api/shorten', async (req, res) => {
  console.log('Shorten route hit:', req.body);
  
  const { originalUrl } = req.body;

  if (!originalUrl) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    new URL(originalUrl);
  } catch {
    return res.status(400).json({ error: 'Invalid URL' });
  }

  const shortCode = shortid.generate();
  const shortUrl = `http://localhost:3000/${shortCode}`;

  const urlObj = {
    originalUrl,
    shortCode,
    shortUrl,
    clicks: 0,
    createdAt: new Date().toISOString()
  };

  try {
    if (useDatabase) {
      // Use MongoDB
      const url = new Url(urlObj);
      await url.save();
      console.log('Saved to MongoDB:', shortCode);
    } else {
      // Use in-memory storage
      urlDatabase.push(urlObj);
      console.log('Saved to memory:', shortCode);
    }

    res.json(urlObj);
  } catch (error) {
    console.error('Save error:', error);
    res.status(500).json({ error: 'Failed to save URL' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});