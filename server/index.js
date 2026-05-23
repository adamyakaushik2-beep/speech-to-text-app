import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const app = express();
const PORT = 5000;

// 1. Enable Global Middlewares
app.use(cors());
app.use(express.json()); // Parses incoming JSON data

// 2. Configure Multer Disk Storage System
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Destination folder for audio files
  },
  filename: (req, file, cb) => {
    // Generates a unique filename using timestamp + original file extension
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// Filter out non-audio files for security
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('audio/')) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only audio files are allowed!'), false);
  }
};

const upload = multer({ storage: storage, fileFilter: fileFilter });

// 3. Define the Audio Upload Test Route
app.post('/api/upload', upload.single('audio'), (req, reqRes) => {
  try {
    if (!req.file) {
      return reqRes.status(400).json({ success: false, message: "No audio file uploaded." });
    }

    // Success response detailing the saved file
    reqRes.status(200).json({
      success: true,
      message: "Audio file uploaded successfully onto server backend!",
      fileDetails: {
        filename: req.file.filename,
        path: req.file.path,
        size: `${(req.file.size / 1024 / 1024).toFixed(2)} MB`
      }
    });
  } catch (error) {
    reqRes.status(500).json({ success: false, message: error.message });
  }
});

// Base Route to check if server is running
app.get('/', (req, res) => {
  res.send('VoiceTranscript AI Backend Server Engine is Running smoothly!');
});

// 4. Start Server Listening Operation
app.listen(PORT, () => {
  console.log(`🚀 Server successfully operating on URL: http://localhost:${PORT}`);
});