import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { useMultiplayer } from '../context/MultiplayerContext';
import { sounds } from '../lib/audio';
import { ArrowLeft, ChevronRight, Globe, Users, Target, Shield, Heart, Zap, Sparkles } from 'lucide-react';
import { cn } from '../lib/helpers';
import { toast } from 'react-hot-toast';

const languages = [
  { id: 'english', label: 'English', emoji: '🇬🇧' },
  { id: 'hinglish', label: 'Hinglish', emoji: '🇮🇳' },
  { id: 'telguish', label: 'Telguish', emoji: '🦁' }
];

const contexts = [
  { id: 'friends', label: 'Friends', emoji: '👥' },
  { id: 'close_friends', label: 'Inner Circle', emoji: '🤝' },
  { id: 'couples', label: 'Couples', emoji: '💕' },
  { id: 'mixed', label: 'Mixed Group', emoji: '🌍' }
];

const intensities = [
  { id: 'chill', label: 'Chill', emoji: '☕', desc: 'Mild conversations' },
  { id: 'fun', label: 'Fun', emoji: '🎉', desc: 'Party mood' },
  { id: 'spicy', label: 'Spicy', emoji: '🌶️', desc: 'Risky questions' }
];

const avatars = ['🎮', '🔥', '💀', '⚡', '🎯', '🌟', '👑', '🎭', '🦁', '🐯', '😈', '🌶️'];

export default function CreateRoom() {
  const navigate = useNavigate();
  const { setSession, setPlayers, currentUser, setCurrentUser } = useSession();
  const { createOnlineRoom } = useMultiplayer();

  const [step, setStep] = useState(1); // 1: Room Settings, 2: Player Identity
  const [lang, setLang] = useState('english');
  const [context, setContext] = useState('friends');
  const [intensity, setIntensity] = useState('fun');
  const [gameMode, setGameMode] = useState('arcade'); // 'arcade' or 'pick'

  // Host Player Identity states (prefilled from existing user details if available)
  const [name, setName] = useState(currentUser?.name || '');
  const [avatar, setAvatar] = useState(currentUser?.avatar_emoji || '🎮');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNextStep = () => {
    sounds.tap();
    if (step === 1) {
      setStep(2);
    }
  };

  const handleCreateRoom = async () => {
    if (!name.trim()) {
      toast.error("Please enter your profile name.");
      return;
    }
    
    setIsSubmitting(true);
    sounds.success();

    try {
      // 1. Update/Save user details
      const userUUID = currentUser?.id || crypto.randomUUID();
      const updatedUser = { id: userUUID, name: name.trim(), avatar_emoji: avatar };
      setCurrentUser(updatedUser);
      localStorage.setItem('vibe_vault_user', JSON.stringify(updatedUser));

      // 2. Create Room in Supabase
      const { session, hostPlayer } = await createOnlineRoom(updatedUser);

      // 3. Update database session settings
      const playlist = gameMode === 'arcade' ? [
        'truth_or_dare', 'never_have_i_ever', 'would_you_rather', 
        'roast_roulette', 'confession_box', 'most_likely_to'
      ] : ['truth_or_dare'];

      const shuffledGames = gameMode === 'arcade' ? [...playlist].sort(() => Math.random() - 0.5) : null;

      const { error: updateError } = await useSession.updateOnlineSessionSettings?.(session.id, {
        context,
        intensity,
        language: lang,
        playlist,
        shuffled_games: shuffledGames
      }) || { error: null }; // Will be supported in context update

      // Temporary local context store sync
      const fullSession = {
        ...session,
        context,
        intensity,
        language: lang,
        playlist,
        shuffled_games: shuffledGames,
        rounds_per_game: 5,
        mode: 'online'
      };

      // Set inside SessionContext
      setSession(fullSession);
      setPlayers([hostPlayer]);

      toast.success("Room created successfully!");
      navigate('/online-lobby');
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to create multiplayer session.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col px-6 pb-36 relative overflow-x-hidden">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-40 pointer-events-none" />

      <header className="py-8 flex items-center justify-between relative z-10">
        <button 
          onClick={() => step === 2 ? setStep(1) : navigate('/dashboard')}
          className="w-12 h-12 cyber-card rounded-2xl flex items-center justify-center text-white/30 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="text-right">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Protocol Host</p>
          <h2 className="text-sm font-black uppercase tracking-widest text-cyan-400">Create Room</h2>
        </div>
      </header>

      <main className="max-w-xl mx-auto w-full relative z-10 py-2 space-y-8">
        {step === 1 ? (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <h1 className="text-4xl md:text-6xl font-black tracking-tighter leading-none">
                ROOM <br/> 
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-magenta-500 uppercase">Configuration.</span>
              </h1>
            </div>

            {/* Game Mode */}
            <section className="space-y-4">
              <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-white/40">Select_Game_Protocol</h3>
              <div className="grid grid-cols-2 gap-4">
                {['arcade', 'pick'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setGameMode(mode)}
                    className={cn(
                      "p-6 rounded-[24px] flex flex-col justify-center transition-all duration-500 cyber-card",
                      gameMode === mode ? "border-cyan-500 border bg-cyan-500/10 shadow-[0_0_20px_rgba(0,242,255,0.2)]" : "opacity-30"
                    )}
                  >
                    <h4 className="text-xl font-black uppercase tracking-tighter">
                      {mode === 'arcade' ? 'Arcade Night' : 'Quick Pick'}
                    </h4>
                    <p className="text-[8px] font-bold uppercase tracking-widest mt-1 text-white/40">
                      {mode === 'arcade' ? 'Full Session (6 Games)' : 'Single Game selection'}
                    </p>
                  </button>
                ))}
              </div>
            </section>

            {/* Language */}
            <section className="space-y-4">
              <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-white/40">Comm_Protocol</h3>
              <div className="grid grid-cols-3 gap-3">
                {languages.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setLang(l.id)}
                    className={cn(
                      "w-full h-16 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all duration-500 cyber-card flex flex-col items-center justify-center gap-1",
                      lang === l.id ? "bg-cyan-500/20 text-cyan-400 border-cyan-400 shadow-[0_0_20px_rgba(0,242,255,0.2)]" : "opacity-30"
                    )}
                  >
                    <span className="text-xl">{l.emoji}</span>
                    {l.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Context */}
            <section className="space-y-4">
              <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-white/40">Social_Context</h3>
              <div className="grid grid-cols-2 gap-4">
                {contexts.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setContext(c.id)}
                    className={cn(
                      "p-4 rounded-[24px] flex items-center justify-center gap-3 transition-all duration-500 cyber-card",
                      context === c.id ? "border-magenta-500 border bg-magenta-500/10 shadow-[0_0_20px_rgba(255,0,234,0.15)]" : "opacity-30"
                    )}
                  >
                    <span className="text-2xl">{c.emoji}</span>
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-white">{c.label}</h4>
                  </button>
                ))}
              </div>
            </section>

            {/* Intensity */}
            <section className="space-y-4">
              <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-white/40">Intensity_Vibe</h3>
              <div className="grid grid-cols-3 gap-3">
                {intensities.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setIntensity(item.id)}
                    className={cn(
                      "p-4 rounded-[24px] flex flex-col items-center text-center transition-all duration-500 cyber-card",
                      intensity === item.id ? "border-amber-500 border bg-amber-500/10" : "opacity-30"
                    )}
                  >
                    <span className="text-2xl mb-1">{item.emoji}</span>
                    <h4 className="text-[10px] font-black uppercase tracking-wider">{item.label}</h4>
                  </button>
                ))}
              </div>
            </section>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <h1 className="text-4xl md:text-6xl font-black tracking-tighter leading-none">
                HOST <br/> 
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-magenta-500 to-cyan-400 uppercase">Identity.</span>
              </h1>
              <p className="text-[9px] font-black uppercase tracking-widest text-white/30">Your identity will be broadcast to players</p>
            </div>

            {/* Input Name */}
            <div className="space-y-4">
              <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-white/40 font-mono">Entity_Name</h3>
              <input
                type="text"
                maxLength={15}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="YOUR NAME"
                className="w-full h-20 bg-white/[0.03] border border-white/10 rounded-[32px] px-8 text-white focus:outline-none focus:border-cyan-500 focus:bg-white/[0.05] transition-all font-black uppercase tracking-widest text-xl"
              />
            </div>

            {/* Avatars */}
            <div className="space-y-4">
              <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-white/40 font-mono">Emoji_Matrix</h3>
              <div className="grid grid-cols-4 gap-4 p-6 cyber-card rounded-[40px]">
                {avatars.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => { sounds.tap(); setAvatar(emoji); }}
                    className={cn(
                      "w-16 h-16 rounded-[20px] flex items-center justify-center text-4xl transition-all duration-300 hover:scale-110",
                      avatar === emoji ? "bg-white/10 border-2 border-cyan-400 scale-105 shadow-[0_0_20px_rgba(0,242,255,0.25)]" : "opacity-40"
                    )}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-gradient-to-t from-[#050507] via-[#050507] to-transparent z-50">
        <div className="max-w-xl mx-auto">
          {step === 1 ? (
            <button
              onClick={handleNextStep}
              className="w-full h-20 bg-white text-black rounded-[32px] font-black text-lg flex items-center justify-center gap-4 shadow-[0_20px_50px_rgba(255,255,255,0.1)] transition-all hover:scale-[1.02] active:scale-95 uppercase tracking-widest"
            >
              Continue to Host ID <ChevronRight className="w-6 h-6" />
            </button>
          ) : (
            <button
              onClick={handleCreateRoom}
              disabled={isSubmitting}
              className="w-full h-20 bg-gradient-to-r from-cyan-500 to-magenta-500 text-white rounded-[32px] font-black text-lg flex items-center justify-center gap-4 shadow-[0_20px_50px_rgba(0,242,255,0.2)] transition-all hover:scale-[1.02] active:scale-95 uppercase tracking-widest disabled:opacity-50"
            >
              {isSubmitting ? "Syncing to Orbit..." : "Initialize Room"} <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
