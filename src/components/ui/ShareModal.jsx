import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toPng } from 'html-to-image';
import { Download, X, Share2, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ShareModal = ({ isOpen, onClose, stats, players }) => {
  const cardRef = useRef(null);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `vibevault-wrapped-${new Date().getTime()}.png`;
      link.href = dataUrl;
      link.click();
      toast.success('Downloaded! Share it on your stories! 📸');
    } catch (err) {
      console.error('oops, something went wrong!', err);
      toast.error('Failed to generate image.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-[340px] flex flex-col items-center"
          >
            {/* The Actual Share Card */}
            <div 
              ref={cardRef}
              className="w-full aspect-[9/16] bg-[#0A0A0F] rounded-[40px] p-8 relative overflow-hidden flex flex-col border border-white/10"
            >
              {/* Background Accents */}
              <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-indigo-500/20 blur-[100px] rounded-full" />
              <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-pink-500/20 blur-[100px] rounded-full" />
              
              {/* Content */}
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center gap-2 mb-12">
                  <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-black text-white text-xs">V</div>
                  <span className="text-sm font-black tracking-tighter uppercase text-white">VibeVault</span>
                </div>

                <h2 className="text-4xl font-black text-white leading-none mb-2">VIBE<br/><span className="text-indigo-400">WRAPPED</span></h2>
                <div className="flex items-center gap-2 mb-8">
                  <div className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[8px] font-black uppercase tracking-widest text-indigo-400 flex items-center gap-1">
                    <Sparkles className="w-2 h-2" />
                    {stats.turnsTaken > 20 ? 'Vibe Legend' : stats.turnsTaken > 10 ? 'Vibe Pro' : 'Vibe Casual'}
                  </div>
                </div>

                <div className="space-y-8 flex-1">
                  <div>
                    <span className="block text-[10px] font-black uppercase tracking-widest text-white/30 mb-1">Turns Taken</span>
                    <span className="text-5xl font-black text-white tabular-nums">{stats.turnsTaken}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-black uppercase tracking-widest text-white/30 mb-1">Jokes Cracked</span>
                    <span className="text-4xl font-black text-pink-500 tabular-nums">{stats.jokesSeen}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-black uppercase tracking-widest text-white/30 mb-1">Squad Vibe</span>
                    <span className="text-2xl font-black text-amber-500 uppercase tracking-tighter">{stats.intensity}</span>
                  </div>
                </div>

                <div className="pt-8 border-t border-white/5">
                  <div className="flex -space-x-2 mb-4">
                    {players.slice(0, 4).map((p, i) => (
                      <div key={i} className="w-10 h-10 rounded-full bg-white/5 border-2 border-[#0A0A0F] flex items-center justify-center text-xl">
                        {p.avatar_emoji}
                      </div>
                    ))}
                    {players.length > 4 && (
                      <div className="w-10 h-10 rounded-full bg-white/5 border-2 border-[#0A0A0F] flex items-center justify-center text-xs font-bold text-white/40">
                        +{players.length - 4}
                      </div>
                    )}
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Join the vibe at vibe-vault.io</p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6 w-full px-2">
              <button
                onClick={handleDownload}
                className="flex-1 h-14 bg-white text-black rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-white/10 active:scale-95 transition-all"
              >
                <Download className="w-4 h-4" /> Download
              </button>
              <button
                onClick={onClose}
                className="w-14 h-14 bg-white/10 border border-white/10 rounded-2xl flex items-center justify-center text-white active:scale-95 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ShareModal;
