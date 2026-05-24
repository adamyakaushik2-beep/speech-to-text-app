import mongoose from 'mongoose';

// Define the blueprint properties for our data entries
const TranscriptSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  audioUrl: {
    type: String,
    required: true
  },
  transcriptionText: {
    type: String,
    required: true
  },
  duration: {
    type: String, // e.g., "0.45 MB" or timestamp lengths
    default: "Unknown"
  },
  createdAt: {
    type: Date,
    default: Date.now // Automatically tracks when it was created
  }
});

// Export the compiled model blueprint for database operations
export default mongoose.model('Transcript', TranscriptSchema);