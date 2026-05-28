import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import pg from 'pg';
import fs from 'fs';
import { HfInference } from '@huggingface/inference';

const app = express();
const PORT = 5000;

// 1. Initialize Supabase Cloud Connection
const { Pool } = pg;
const pool = new Pool({
  user: 'postgres',
  host: 'db.ybhubmvppywopvowjhpp.supabase.co', // 👈 Keep your real host here
  database: 'postgres',
  password: 'Admann27110000',     // 👈 Keep your real password here
  port: 6543,
  ssl: { rejectUnauthorized: false } 
});

// 2. Initialize Hugging Face AI Engine
// 🚨 PASTE YOUR HUGGING FACE ACCESS TOKEN DIRECTLY INSIDE THE QUOTES BELOW:
const hf = new HfInference(process.env.HF_ACCESS_TOKEN);

// 3. Enable CORS Middleware (Fixes the fetch failed error)
app.use(cors());
// Day 6 Feature: Serve uploaded audio files statically to the web browser
app.use('/uploads', express.static('uploads'));
app.use(express.json());

// Configure Multer Storage for incoming audio files
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// AI AUDIO UPLOAD & TRANSCRIPTION ROUTE
app.post('/api/upload', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "No audio file uploaded." });

    console.log(`🎙️ New file received: ${req.file.filename}. Sending to OpenAI Whisper...`);

    const filePath = req.file.path;
    const durationPlaceholder = `${(req.file.size / 1024 / 1024).toFixed(2)} MB`;

    // Read the local audio file into a binary buffer
    const audioData = fs.readFileSync(filePath);

    // 🤖 Call OpenAI Whisper via Hugging Face Inference API
    const response = await hf.automaticSpeechRecognition({
      model: 'openai/whisper-large-v3-gamma',
      data: audioData,
    });

    const transcriptionText = response.text || "AI text processing completed, but no speech detected.";
    console.log(`🤖 AI Transcription Complete: "${transcriptionText}"`);

    // Insert results into Supabase
    const queryText = `
      INSERT INTO transcripts (filename, audio_url, transcription_text, duration)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    
    const result = await pool.query(queryText, [req.file.filename, filePath, transcriptionText, durationPlaceholder]);

    res.status(200).json({
      success: true,
      message: "Speech successfully translated!",
      data: result.rows[0]
    });

  } catch (error) {
    console.error("❌ Hugging Face Engine Error:", error.message);
    res.status(500).json({ success: false, message: `AI Engine Error: ${error.message}` });
  }
});

// Fetch All Transcripts Route
app.get('/api/transcripts', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM transcripts ORDER BY created_at DESC;');
    res.status(200).json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/', (req, res) => {
  res.send('🎙️ VoiceTranscript Hugging Face AI Backend Engine is Active!');
});

app.listen(PORT, () => {
  console.log(`🚀 Day 4 AI Engine operating flawlessly on URL: http://localhost:${PORT}`);
});