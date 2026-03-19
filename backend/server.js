// VoiceBrand AI Backend Server
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend'))); // Serve frontend files

// Fallback audio URL
const FALLBACK_AUDIO = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';

// Voice options (demo voices)
// Murf voice mapping (REAL voice IDs)
const MURF_VOICE_MAP = {
  matilda: "en-US-natalie",
  clyde: "en-US-marcus",
  salli: "en-US-samantha",
  joey: "en-US-jacob"
};

// POST /generate-voice endpoint
app.post('/generate-voice', async (req, res) => {
  try {
    console.log("BODY:", req.body); // 👈 debug

    const { text, customerName, voice } = req.body;

    if (!text || !customerName || !voice) {
      console.log("❌ Missing fields");
      return res.status(400).json({ 
        error: 'Missing required fields: text, customerName, voice' 
      });
    }

    const fullMessage = `Hi ${customerName}, ${text}`;
    
    console.log("✅ MESSAGE:", fullMessage);

    // 🚀 TEMP: skip Murf completely
   const audioUrl = await generateMurfVoice(fullMessage, voice);

    return res.json({ audioUrl });

  } catch (error) {
    console.error("🔥 SERVER ERROR:", error);
    res.status(500).json({ 
      error: 'Server error' 
    });
  }
});

// Murf API integration (optional)
async function generateMurfVoice(text, voiceId) {
  const apiKey = process.env.MURF_API_KEY;
  const url = 'https://api.murf.ai/v1/speech/generate';

  const response = await axios.post(url, {
    text: text,
    voice_id: MURF_VOICE_MAP[voiceId],
    speed: 1.0
  }, {
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json'
    }
  });

  return response.data.audio_url || response.data.audioFile || response.data.url;
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Serve frontend routes
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/../frontend/login.html');
});

app.get('/login.html', (req, res) => {
  res.sendFile(__dirname + '/../frontend/login.html');
});

app.get('/index.html', (req, res) => {
  res.sendFile(__dirname + '/../frontend/index.html');
});

app.listen(PORT, () => {
  console.log(`🚀 VoxBrand AI Server running on http://localhost:${PORT}`);
  console.log(`📱 Frontend: http://localhost:${PORT}`);
  console.log(`✅ Murf API: ${process.env.MURF_API_KEY ? 'Configured' : 'Not configured (using fallback)'}`);
});