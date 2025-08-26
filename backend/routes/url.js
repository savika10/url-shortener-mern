// backend/routes/url.js
const express = require('express');
const shortid = require('shortid');
const jwt = require('jsonwebtoken');
const Url = require('../models/Url');
const { authenticateAdmin } = require('../middleware/auth');
const router = express.Router();

console.log('URL routes loaded');

const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch (error) {
    return false;
  }
};

// Test route
router.get('/test', (req, res) => {
  console.log('Test route hit');
  res.json({ message: 'URL routes working!' });
});

// POST /api/shorten
router.post('/shorten', async (req, res) => {
  console.log('Shorten route hit with body:', req.body);
  
  try {
    const { originalUrl } = req.body;

    if (!originalUrl) {
      console.log('No originalUrl provided');
      return res.status(400).json({ error: 'URL is required' });
    }

    if (!isValidUrl(originalUrl)) {
      console.log('Invalid URL provided:', originalUrl);
      return res.status(400).json({ error: 'Please provide a valid URL' });
    }

    console.log('Checking for existing URL...');
    let existingUrl = await Url.findOne({ originalUrl });
    if (existingUrl) {
      console.log('Found existing URL:', existingUrl.shortCode);
      return res.json({
        originalUrl: existingUrl.originalUrl,
        shortUrl: existingUrl.shortUrl,
        shortCode: existingUrl.shortCode,
        clicks: existingUrl.clicks,
        createdAt: existingUrl.createdAt
      });
    }

    console.log('Generating new short code...');
    let shortCode;
    let isUnique = false;
    
    while (!isUnique) {
      shortCode = shortid.generate();
      const existingCode = await Url.findOne({ shortCode });
      if (!existingCode) {
        isUnique = true;
      }
    }

    const shortUrl = `${process.env.BASE_URL}/${shortCode}`;
    console.log('Generated short URL:', shortUrl);

    console.log('Saving to database...');
    const url = new Url({
      originalUrl,
      shortCode,
      shortUrl
    });

    await url.save();
    console.log('Successfully saved URL with ID:', url._id);

    const response = {
      originalUrl: url.originalUrl,
      shortUrl: url.shortUrl,
      shortCode: url.shortCode,
      clicks: url.clicks,
      createdAt: url.createdAt
    };

    console.log('Sending response:', response);
    res.json(response);

  } catch (error) {
    console.error('Error in shorten route:', error);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
});

// GET /api/urls - Get all URLs (Admin only)
router.get('/urls', authenticateAdmin, async (req, res) => {
  try {
    console.log('Fetching all URLs for admin...');
    const urls = await Url.find().sort({ createdAt: -1 });
    res.json(urls);
  } catch (error) {
    console.error('Error fetching URLs:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/admin/login
router.post('/admin/login', async (req, res) => {
  try {
    const { password } = req.body;
    console.log('Admin login attempt');

    if (password !== process.env.ADMIN_PASSWORD) {
      return res.status(400).json({ error: 'Invalid password' });
    }

    const token = jwt.sign(
      { admin: true },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/urls/:id
router.delete('/urls/:id', authenticateAdmin, async (req, res) => {
  try {
    const url = await Url.findByIdAndDelete(req.params.id);
    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }
    res.json({ message: 'URL deleted successfully' });
  } catch (error) {
    console.error('Error deleting URL:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;