
import React, { useState, useEffect } from 'react';

interface AdViewProps {
  onComplete: () => void;
  onClose: () => void;
}

const AdView: React.FC<AdViewProps> = ({ onComplete, onClose }) => {
  const [timeLeft, setTimeLeft] = useState(5);
  const [canClose, setCanClose] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanClose(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 bg-black z-[100] flex flex-col items-center justify-center animate-in fade-in duration-300">
      {/* Simulated Ad Content */}
      <div className="w-full h-full relative flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-sky-500 rounded-3xl mb-6 flex items-center justify-center shadow-[0_0_30px_rgba(14,165,233,0.5)] animate-bounce">
          <i className="fas fa-rocket text-4xl text-white"></i>
        </div>
        <h2 className="text-3xl font-black text-white mb-2 italic">AWESOME APP</h2>
        <p className="text-slate-400 mb-8 max-w-[200px]">The best app you've never played! Install now for free!</p>
        
        <button className="bg-sky-500 text-white px-8 py-3 rounded-2xl font-black text-xl shadow-lg active:scale-95 transition-transform">
          INSTALL NOW
        </button>

        {/* Ad Controls */}
        <div className="absolute top-8 right-6 flex items-center gap-3">
          {!canClose && (
            <div className="bg-black/60 backdrop-blur px-3 py-1 rounded-full text-white text-xs font-bold border border-white/10">
              Ad ends in {timeLeft}s
            </div>
          )}
          {canClose && (
            <button 
              onClick={() => {
                onComplete();
                onClose();
              }}
              className="w-10 h-10 bg-black/80 backdrop-blur rounded-full flex items-center justify-center text-white border border-white/20 active:scale-90 transition-transform"
            >
              <i className="fas fa-times"></i>
            </button>
          )}
        </div>
        
        <div className="absolute top-8 left-6">
          <span className="text-[10px] text-slate-700 font-bold tracking-widest uppercase">Advertisement</span>
        </div>
      </div>
    </div>
  );
};

export default AdView;
