import { useState, useRef, useEffect } from 'react';

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [audioUrl, setAudioUrl] = useState(null);
  
  // Day 5, 6, & 7 States
  const [history, setHistory] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
// Fetch past transcripts from Supabase via backend on mount
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/transcripts');
        const result = await response.json();
        if (result.success) setHistory(result.data);
      } catch (err) {
        console.error("Failed to fetch logs:", err);
      }
    };

    fetchHistory();
  }, []); // 👈 Runs safely once on component mount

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
        await uploadAudioToServer(audioBlob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setTranscription('');
    } catch (err) {
      alert("Microphone access denied: " + err.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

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
        const fetchHistory = async () => {
          try {
            const response = await fetch('http://localhost:5000/api/transcripts');
            const result = await response.json();
            if (result.success) setHistory(result.data);
          } catch (err) {
            console.error("Failed to fetch logs:", err);
          }
        };

        fetchHistory(); // 🔄 Day 5: Auto-refresh dashboard logs immediately!
      } else {
        setTranscription(`Error: ${result.message}`);
      }
    } catch (error) {
      setTranscription(`Failed to connect to AI Server: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 🔍 Day 7: Filter history items based on search bar text match
  const filteredHistory = history.filter(item => 
    item.transcription_text.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.filename.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center p-6 justify-start pt-12">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl text-center mb-8">
        
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent mb-2">
          VoiceTranscript AI
        </h1>
        <p className="text-slate-400 text-sm mb-6">
          Convert your audio recordings into accurate text seamlessly using advanced AI.
        </p>

        {/* Recording Visual Card */}
        <div className="border border-dashed border-slate-700 bg-slate-950/50 rounded-xl p-6 mb-6 flex flex-col items-center justify-center min-h-[140px]">
          {loading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-cyan-400 font-medium animate-pulse">Whisper AI is translating your voice...</p>
            </div>
          ) : transcription ? (
            <div className="text-left w-full">
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-400 block mb-1">Latest Result:</span>
              <p className="text-slate-200 text-base leading-relaxed bg-slate-900 p-4 rounded-lg border border-slate-800">{transcription}</p>
            </div>
          ) : isRecording ? (
            <div className="flex flex-col items-center gap-2">
              <span className="w-4 h-4 bg-red-500 rounded-full animate-ping mb-2"></span>
              <p className="text-red-400 font-semibold uppercase tracking-widest text-xs">Live Recording Active</p>
            </div>
          ) : (
            <div>
              <p className="text-slate-200 font-semibold text-lg">System Initialized</p>
              <p className="text-sm text-slate-500 mt-1">Ready for Voice Capture</p>
            </div>
          )}
        </div>

        {audioUrl && !isRecording && (
          <div className="mb-6 flex justify-center">
            <audio src={audioUrl} controls className="w-full max-w-sm accent-cyan-400" />
          </div>
        )}

        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={loading}
          className={`w-full py-4 px-6 rounded-xl font-bold tracking-wide transition-all duration-200 ${
            isRecording 
              ? 'bg-gradient-to-r from-red-500 to-rose-600 shadow-red-900/20' 
              : 'bg-gradient-to-r from-cyan-500 to-teal-500 shadow-cyan-900/20 disabled:opacity-50'
          }`}
        >
          {isRecording ? '⏹️ Stop & Transcribe' : '🎙️ Start Voice Recording'}
        </button>
      </div>

      {/* 📋 DAY 5, 6, & 7: HISTORY DASHBOARD SECTION */}
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
            📊 Transcript Log Dashboard
          </h2>
          
          {/* 🔍 Day 7 Search Input component */}
          <input
            type="text"
            placeholder="Search transcripts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {filteredHistory.length > 0 ? (
            filteredHistory.map((item) => (
              <div key={item.id} className="bg-slate-950 border border-slate-800/60 rounded-xl p-4 transition-all hover:border-slate-700">
                <div className="flex justify-between items-center mb-2 text-xs text-slate-500">
                  <span className="font-mono bg-slate-900 px-2 py-1 rounded text-slate-400">{item.duration || "N/A"}</span>
                  <span>{new Date(item.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed mb-3">{item.transcription_text}</p>
                
                {/* 🎵 Day 6 Dynamic Audio File Endpoint Replay */}
                <div className="text-xs text-slate-400 border-t border-slate-900 pt-2 flex items-center justify-between">
                  <span className="truncate max-w-[180px] font-mono text-[10px]">{item.filename}</span>
                  <audio 
                    src={`http://localhost:5000/uploads/${item.filename}`} 
                    controls 
                    className="h-6 max-w-[200px] accent-teal-400 scale-90 origin-right"
                  />
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-sm text-slate-500 py-8">No matching transcripts found in history logs.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;