import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { updateRoomState } from '../lib/multiplayer';
import { 
  Gamepad2, 
  ArrowLeft, 
  Plus, 
  Minus,
  Check,
  ChevronRight,
  Sparkles,
  Zap,
  Target,
  Clock,
  Layers
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { cn } from '../lib/helpers';
import { sounds } from '../lib/audio';
import PremiumModal from '../components/ui/PremiumModal';
import { Lock } from 'lucide-react';

const games = [
  { id: 'truth_or_dare', name: 'Truth or Dare', emoji: '🎯', desc: 'Classic. Choose truth or take the dare.' },
  { id: 'never_have_i_ever', name: 'Never Have I Ever', emoji: '🍻', desc: 'Reveal what you have and haven\'t done.' },
  { id: 'would_you_rather', name: 'Would You Rather', emoji: '🤔', desc: 'Choose between two impossible options.' },
  { id: 'roast_roulette', name: 'Roast Roulette', emoji: '🔥', desc: 'Spin the wheel — someone\'s getting roasted.' },
  { id: 'confession_box', name: 'Confession Box', emoji: '💜', desc: 'Read a confession out loud — real or not?' },
  { id: 'most_likely_to', name: 'Most Likely To', emoji: '👆', desc: 'Vote on who matches the prompt best.' }
];

const presets = [
  { id: 'quick', name: 'Quick Game ⚡', rounds: 3, games: ['truth_or_dare', 'would_you_rather'] },
  { id: 'arcade', name: 'Arcade Night 🎮', rounds: 5, games: ['truth_or_dare', 'never_have_i_ever', 'would_you_rather', 'roast_roulette', 'confession_box', 'most_likely_to'] },
  { id: 'chaos', name: 'Chaos Mode 😈', rounds: 7, games: ['truth_or_dare', 'never_have_i_ever', 'would_you_rather', 'roast_roulette', 'confession_box', 'most_likely_to'], premium: false }
];

const PlaylistBuilder = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, setSession, customPrompts, setCustomPrompts } = useSession();
  const fromOnline = location.state?.fromOnline;
  
  const [selectedGames, setSelectedGames] = useState(['truth_or_dare', 'never_have_i_ever', 'would_you_rather']);
  const [roundsPerGame, setRoundsPerGame] = useState(5);
  const [showPremium, setShowPremium] = useState(false);

  const totalRounds = selectedGames.length * roundsPerGame;
  const estimatedTime = Math.ceil(totalRounds * 0.7); // Roughly 45 seconds per round average

  const toggleGame = (id) => {
    sounds.tap();
    if (selectedGames.includes(id)) {
      if (selectedGames.length > 1) {
        setSelectedGames(selectedGames.filter(g => g !== id));
      } else {
        toast.error("PROTOCOL_MIN_REQUIRED: 1");
      }
    } else {
      setSelectedGames([...selectedGames, id]);
    }
  };

  const handleNext = async () => {
    sounds.success();
    if (selectedGames.length === 0) {
      toast.error('Select at least one game!');
      return;
    }

    setSession(prev => ({
      ...prev,
      playlist: selectedGames,
      rounds_per_game: roundsPerGame
    }));

    if (fromOnline && session?.id) {
      try {
        await updateRoomState(session.id, {
          playlist: selectedGames,
          rounds_per_game: roundsPerGame,
          status: 'playing'
        });
        navigate('/session');
      } catch (err) {
        toast.error('Failed to update room');
      }
    } else {
      navigate('/setup');
    }
  };

  return (
    <div className="min-h-full w-full bg-[#050507] text-white flex flex-col px-6 overflow-x-hidden pb-80 relative">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-40 pointer-events-none" />

      <header className="py-8 flex flex-col relative z-10">
        <div className="flex items-center justify-between mb-8">
          <button 
            onClick={() => navigate(-1)}
            className="w-12 h-12 cyber-card rounded-2xl flex items-center justify-center text-white/30 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Assembly_Protocol</p>
            <h2 className="text-sm font-black uppercase tracking-widest text-cyan-400">Game Playlist</h2>
          </div>
        </div>

        <div className="space-y-6 mb-8">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className={cn("w-6 h-1 rounded-full transition-all duration-500", "bg-cyan-500 shadow-[0_0_10px_rgba(0,242,255,0.5)]")} />
              ))}
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400/60">Step 4 of 4: Playlist_Assembly</span>
          </div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl md:text-7xl font-black tracking-tighter leading-none"
          >
            BUILD YOUR <br/> 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-magenta-500 uppercase">Playlist.</span>
          </motion.h1>
          <p className="text-white/30 text-[10px] font-black uppercase tracking-[0.4em] border-l-2 border-cyan-500/30 pl-4">Pick which games you want to play tonight — in order.</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto w-full relative z-10 py-8 space-y-16">
        
        {/* Presets */}
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Load Presets</h3>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x -mx-6 px-6">
            {presets.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setSelectedGames(p.games);
                  setRoundsPerGame(p.rounds);
                  sounds.success();
                  toast.success(`${p.name} Protocol Loaded`);
                }}
                className={cn("min-w-[280px] p-8 cyber-card rounded-[40px] text-left group hover:border-cyan-500/30 transition-all duration-500 relative overflow-hidden snap-start")}
              >
                <p className="text-sm font-black uppercase tracking-widest text-white group-hover:text-cyan-400 transition-colors mb-2">{p.name}</p>
                <p className="text-[9px] font-bold text-white/20 uppercase tracking-[0.3em]">{p.rounds} Rounds / Game</p>
              </button>
            ))}
          </div>
        </section>

        {/* Game Selection */}
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-magenta-400" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Select Sub-Protocols</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {games.map((game) => (
              <button
                key={game.id}
                onClick={() => toggleGame(game.id)}
                className={cn(
                  "p-6 rounded-[32px] flex items-center justify-between transition-all duration-500 cyber-card overflow-hidden group",
                  selectedGames.includes(game.id) ? "border-magenta-500/40 bg-magenta-500/5 shadow-[0_0_40px_rgba(255,0,234,0.1)]" : "opacity-40"
                )}
              >
                <div className="flex items-center gap-4 relative z-10">
                  <span className="text-3xl group-hover:scale-110 transition-transform duration-500">{game.emoji}</span>
                  <div className="flex flex-col">
                    <span className={cn("text-lg font-black tracking-tighter uppercase leading-none", selectedGames.includes(game.id) ? "text-white" : "text-white/40")}>
                      {game.name}
                    </span>
                    <span className="text-[7px] font-bold text-white/20 uppercase tracking-widest mt-1 group-hover:text-white/40 transition-colors">
                      {game.desc}
                    </span>
                  </div>
                </div>
                <div className={cn(
                  "w-8 h-8 rounded-xl flex items-center justify-center border-2 transition-all duration-500",
                  selectedGames.includes(game.id) ? "bg-magenta-500 border-magenta-400" : "border-white/10"
                )}>
                  {selectedGames.includes(game.id) && <Check className="w-4 h-4 text-white" />}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Rounds */}
        <section className="space-y-8">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-4 h-4 text-cyan-400" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Rounds per block</h3>
          </div>
          <div className="flex items-center justify-center gap-12">
            <button 
              onClick={() => {
                setRoundsPerGame(Math.max(1, roundsPerGame - 1));
                sounds.tap();
              }}
              className="w-16 h-16 cyber-card rounded-[24px] flex items-center justify-center hover:bg-white/5 active:scale-90 transition-all shadow-xl"
            >
              <Minus className="w-8 h-8 text-white/20" />
            </button>
            <div className="flex flex-col items-center">
              <span className="text-7xl font-black text-white tracking-tighter leading-none">{roundsPerGame}</span>
              <span className="text-[8px] text-white/20 font-black uppercase tracking-[0.4em] mt-2">RND_COUNT</span>
            </div>
            <button 
              onClick={() => {
                setRoundsPerGame(Math.min(20, roundsPerGame + 1));
                sounds.tap();
              }}
              className="w-16 h-16 cyber-card rounded-[24px] flex items-center justify-center hover:bg-white/5 active:scale-90 transition-all shadow-xl"
            >
              <Plus className="w-8 h-8 text-cyan-400" />
            </button>
          </div>
        </section>

        {/* Custom Input */}
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Inside Jokes (Custom Payloads)</h3>
          </div>
          <div className="cyber-card rounded-[32px] p-4 space-y-4">
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="INPUT_PAYLOAD"
                id="customPromptInput"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.target.value.trim()) {
                    setCustomPrompts([...customPrompts, e.target.value.trim()]);
                    e.target.value = '';
                    sounds.success();
                  }
                }}
                className="flex-1 h-12 bg-white/[0.03] border border-white/10 rounded-xl px-4 text-xs font-black uppercase tracking-widest focus:outline-none focus:border-cyan-500/50 transition-all text-base"
              />
              <button 
                onClick={() => {
                  const input = document.getElementById('customPromptInput');
                  if (input.value.trim()) {
                    setCustomPrompts([...customPrompts, input.value.trim()]);
                    input.value = '';
                    sounds.success();
                  }
                }}
                className="w-12 h-12 bg-white text-black rounded-xl flex items-center justify-center transition-all active:scale-95"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <AnimatePresence>
                {customPrompts.map((p, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="bg-white/[0.05] border border-white/10 px-4 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest flex items-center gap-3 group hover:border-magenta-500/30 transition-all"
                  >
                    <span className="text-white/60 truncate max-w-[120px]">{p}</span>
                    <button 
                      onClick={() => {
                        setCustomPrompts(customPrompts.filter((_, idx) => idx !== i));
                        sounds.tap();
                      }}
                      className="text-white/20 hover:text-red-500 transition-colors"
                    >
                      ×
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </section>

      </main>

      {/* Floating Summary & Commit */}
      <footer className="fixed bottom-0 left-0 right-0 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-gradient-to-t from-[#050507] via-[#050507] to-transparent z-50">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex items-center justify-between px-6 py-4 cyber-card rounded-[24px] bg-black/40 backdrop-blur-3xl border-white/10">
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <span className="text-[7px] font-black uppercase tracking-[0.3em] text-white/20 mb-0.5">Forecast</span>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3 h-3 text-cyan-400" />
                  <span className="text-sm font-black text-white italic">~{estimatedTime}m</span>
                </div>
              </div>
              <div className="w-px h-6 bg-white/10" />
              <div className="flex flex-col">
                <span className="text-[7px] font-black uppercase tracking-[0.3em] text-white/20 mb-0.5">Rounds</span>
                <div className="flex items-center gap-1.5">
                  <Layers className="w-3 h-3 text-magenta-400" />
                  <span className="text-sm font-black text-white">{totalRounds}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[7px] font-black uppercase tracking-[0.3em] text-white/20">Blocks</span>
              <p className="text-[9px] font-black text-cyan-400 tracking-widest">{selectedGames.length} ACTIVE</p>
            </div>
          </div>

          <button
            onClick={handleNext}
            className="w-full h-20 bg-white text-black rounded-[32px] font-black text-lg flex items-center justify-center gap-4 shadow-[0_0_60px_rgba(255,255,255,0.2)] transition-all hover:scale-[1.02] active:scale-95 uppercase tracking-widest"
          >
            {session?.context === 'college_gang' ? 'CHAOS BEGINS 😈' : 
             session?.context === 'couples' ? 'START NIGHT 💕' : 'LET\'S PLAY 🎮'}
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </footer>

      <PremiumModal isOpen={showPremium} onClose={() => setShowPremium(false)} />
    </div>
  );
};

export default PlaylistBuilder;
