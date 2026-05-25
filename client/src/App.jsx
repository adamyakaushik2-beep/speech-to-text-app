import { useState, useRef } from 'react';
function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [audioUrl, setAudioUrl] = useState(null);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // 🎙️ Start recording audio from the microphone
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const localUrl = URL.createObjectURL(audioBlob);
        setAudioUrl(localUrl);
        
        // Auto-send to backend immediately after stopping
        await uploadAudioToServer(audioBlob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setTranscription('');
    } catch (err) {
      alert("Microphone access denied or not supported: " + err.message);
    }
  };

  // 🛑 Stop recording audio
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      // Turn off microphone tracks cleanly
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  // 🚀 Send the binary audio data payload to your Node.js backend
  const uploadAudioToServer = async (audioBlob) => {
    setLoading(true);
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.wav');

    try {
      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        setTranscription(result.data.transcription_text);
      } else {
        setTranscription(`Error: ${result.message}`);
      }
    } catch (error) {
      setTranscription(`Failed to connect to AI Server: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl text-center">
        
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent mb-2">
          VoiceTranscript AI
        </h1>
        <p className="text-slate-400 text-sm mb-8">
          Convert your audio recordings into accurate text seamlessly using advanced AI.
        </p>

        {/* Dynamic State Card */}
        <div className="border border-dashed border-slate-700 bg-slate-950/50 rounded-xl p-8 mb-6 flex flex-col items-center justify-center min-h-[160px]">
          {loading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-cyan-400 font-medium animate-pulse">Whisper AI is translating your voice...</p>
            </div>
          ) : transcription ? (
            <div className="text-left w-full">
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-400 block mb-1">Result:</span>
              <p className="text-slate-200 text-base leading-relaxed bg-slate-900 p-4 rounded-lg border border-slate-800">{transcription}</p>
            </div>
          ) : isRecording ? (
            <div className="flex flex-col items-center gap-2">
              <span className="w-4 h-4 bg-red-500 rounded-full animate-ping mb-2"></span>
              <p className="text-red-400 font-semibold uppercase tracking-widest text-xs">Live Recording active</p>
              <p className="text-xs text-slate-500">Speak now... click Stop to run transcription</p>
            </div>
          ) : (
            <div>
              <p className="text-slate-200 font-semibold text-lg">System Initialized</p>
              <p className="text-sm text-slate-500 mt-1">Ready for Voice Capture</p>
            </div>
          )}
        </div>

        {/* Audio Player if recording exists */}
        {audioUrl && !isRecording && (
          <div className="mb-6 flex justify-center">
            <audio src={audioUrl} controls className="w-full max-w-sm accent-cyan-400" />
          </div>
        )}

        {/* Action Controls */}
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={loading}
          className={`w-full py-4 px-6 rounded-xl font-bold tracking-wide transition-all duration-200 shadow-lg ${
            isRecording 
              ? 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 active:scale-[0.99]' 
              : 'bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 active:scale-[0.99] disabled:opacity-50'
          }`}
        >
          {isRecording ? '⏹️ Stop & Transcribe' : '🎙️ Start Voice Recording'}
        </button>

      </div>
    </div>
  );
}

export default App;