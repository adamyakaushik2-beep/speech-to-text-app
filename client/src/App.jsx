function App() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-slate-800 rounded-2xl shadow-xl p-8 border border-slate-700 text-center">
        {/* Updated Tailwind v4 Gradient Syntax */}
        <h1 className="text-3xl font-extrabold tracking-tight bg-linear-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent mb-2">
          VoiceTranscript AI
        </h1>
        <p className="text-slate-400 text-sm mb-6">
          Convert your audio recordings into accurate text seamlessly using advanced AI.
        </p>
        
        <div className="border-2 border-dashed border-slate-600 rounded-xl p-8 bg-slate-850 cursor-pointer hover:border-teal-400 transition-colors duration-200">
          <p className="text-slate-300 font-medium">System Initialized</p>
          <p className="text-xs text-slate-500 mt-1">Ready for Backend Integration</p>
        </div>
      </div>
    </div>
  );
}

export default App;