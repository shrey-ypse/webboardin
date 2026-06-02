import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { useMultiplayer } from '../context/MultiplayerContext';
import { supabase } from '../lib/supabase';
import { sounds } from '../lib/audio';
import { ArrowLeft, ChevronRight, Loader2, QrCode, Scan, Camera, X } from 'lucide-react';
import { cn } from '../lib/helpers';
import { toast } from 'react-hot-toast';

const avatars = ['🎮', '🔥', '💀', '⚡', '🎯', '🌟', '👑', '🎭', '🦁', '🐯', '😈', '🌶️'];

export default function JoinRoom() {
  const navigate = useNavigate();
  const { setSession, setPlayers, currentUser, setCurrentUser } = useSession();
  const { joinOnlineRoom } = useMultiplayer();

  const [step, setStep] = useState(1); // 1: Enter Code, 2: Player Identity
  const [codeDigits, setCodeDigits] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  // Player details
  const [name, setName] = useState(currentUser?.name || '');
  const [avatar, setAvatar] = useState(currentUser?.avatar_emoji || '🔥');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const inputRefs = [
    useRef(null), useRef(null), useRef(null), 
    useRef(null), useRef(null), useRef(null)
  ];

  // Auto-focus first input box
  useEffect(() => {
    if (step === 1 && inputRefs[0].current) {
      inputRefs[0].current.focus();
    }
  }, [step]);

  const handleDigitChange = (index, value) => {
    const uppercaseVal = value.toUpperCase().slice(-1);
    const newDigits = [...codeDigits];
    newDigits[index] = uppercaseVal;
    setCodeDigits(newDigits);

    if (uppercaseVal && index < 5) {
      sounds.tick();
      inputRefs[index + 1].current.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !codeDigits[index] && index > 0) {
      sounds.tick();
      const newDigits = [...codeDigits];
      newDigits[index - 1] = '';
      setCodeDigits(newDigits);
      inputRefs[index - 1].current.focus();
    }
  };

  const handleVerifyCode = async () => {
    const fullCode = codeDigits.join('');
    if (fullCode.length < 6) {
      toast.error("Please enter the complete 6-character room code.");
      return;
    }

    setIsLoading(true);
    sounds.tap();

    try {
      // Direct query check
      const { data: sessionData, error: findError } = await supabase
        .from('sessions')
        .select('*')
        .eq('session_code', fullCode)
        .single();

      if (findError || !sessionData) {
        throw new Error('Room not found. Check the code and try again.');
      }

      if (sessionData.status !== 'setup') {
        throw new Error('Game is already in progress!');
      }

      // Code exists and valid - continue to identity setup
      setStep(2);
    } catch (err) {
      toast.error(err.message || "Invalid room code.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!name.trim()) {
      toast.error("Please enter your name.");
      return;
    }

    setIsSubmitting(true);
    sounds.success();

    try {
      const userUUID = currentUser?.id || crypto.randomUUID();
      const updatedUser = { id: userUUID, name: name.trim(), avatar_emoji: avatar };
      setCurrentUser(updatedUser);
      localStorage.setItem('vibe_vault_user', JSON.stringify(updatedUser));

      const fullCode = codeDigits.join('');
      const { session, player } = await joinOnlineRoom(fullCode, updatedUser);

      // Save session inside SessionContext
      setSession({
        ...session,
        mode: 'online'
      });

      // Roster fetch done in lobby subscription, set temporary
      setPlayers([player]);

      toast.success("Joined room successfully!");
      navigate('/online-lobby');
    } catch (err) {
      toast.error(err.message || "Failed to join room.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Mock QR Scanner View Finder
  const triggerMockScan = () => {
    sounds.success();
    setShowScanner(true);
    
    // Simulate successful scan after 2.5 seconds
    setTimeout(() => {
      setCodeDigits(['V', 'I', 'B', 'E', 'S', '7']);
      setShowScanner(false);
      sounds.success();
      toast.success("QR Code Scan Complete: VIBES7");
    }, 2500);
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
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Protocol Guest</p>
          <h2 className="text-sm font-black uppercase tracking-widest text-magenta-400">Join Room</h2>
        </div>
      </header>

      <main className="max-w-xl mx-auto w-full relative z-10 py-2 space-y-8">
        {step === 1 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-12"
          >
            <div className="space-y-2">
              <h1 className="text-4xl md:text-6xl font-black tracking-tighter leading-none">
                ENTER <br/> 
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-magenta-500 to-violet-500 uppercase">Room Code.</span>
              </h1>
              <p className="text-[9px] font-black uppercase tracking-widest text-white/30">Enter the 6-character code from the host</p>
            </div>

            {/* Digit input boxes */}
            <div className="flex justify-between gap-2 md:gap-4 py-4">
              {codeDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={inputRefs[idx]}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  className="w-12 h-16 md:w-16 md:h-20 bg-white/[0.03] border-2 border-white/10 focus:border-magenta-500 focus:bg-white/[0.08] rounded-xl text-center text-3xl font-black focus:outline-none transition-all shadow-[0_0_15px_rgba(255,255,255,0.01)] uppercase text-white"
                />
              ))}
            </div>

            <div className="flex flex-col gap-4">
              <button
                onClick={handleVerifyCode}
                disabled={isLoading}
                className="w-full h-16 bg-white text-black rounded-2xl font-black text-[12px] uppercase tracking-[0.4em] flex items-center justify-center gap-2 active:scale-95 transition-all shadow-[0_10px_30px_rgba(255,255,255,0.1)]"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify Code"}
              </button>

              <div className="flex items-center justify-center gap-4 py-2">
                <div className="w-12 h-[1px] bg-white/10" />
                <span className="text-[8px] font-black uppercase text-white/20 tracking-[0.4em]">OR</span>
                <div className="w-12 h-[1px] bg-white/10" />
              </div>

              <button
                onClick={triggerMockScan}
                className="w-full h-16 bg-magenta-500/10 border border-magenta-500/30 text-magenta-400 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 active:scale-95 transition-all hover:bg-magenta-500/20"
              >
                <QrCode className="w-5 h-5" /> Scan Host QR Code
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <h1 className="text-4xl md:text-6xl font-black tracking-tighter leading-none">
                GUEST <br/> 
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-magenta-500 to-cyan-400 uppercase">Profile.</span>
              </h1>
              <p className="text-[9px] font-black uppercase tracking-widest text-white/30">Set up your lobby username</p>
            </div>

            {/* Input Name */}
            <div className="space-y-4">
              <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-white/40 font-mono">Guest_Name</h3>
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
                      avatar === emoji ? "bg-white/10 border-2 border-magenta-400 scale-105 shadow-[0_0_20px_rgba(255,0,234,0.25)]" : "opacity-40"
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

      {/* Mock QR Scanner Full Screen Overlay */}
      <AnimatePresence>
        {showScanner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#050507] flex flex-col items-center justify-center p-8"
          >
            <div className="absolute top-8 right-8 z-50">
              <button 
                onClick={() => setShowScanner(false)}
                className="w-12 h-12 cyber-card rounded-2xl flex items-center justify-center text-white/30 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            {/* Viewfinder box */}
            <div className="relative w-72 h-72 rounded-[40px] border-2 border-magenta-500/40 flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 noise-overlay opacity-30 animate-pulse bg-white/5" />
              <Camera className="w-16 h-16 text-magenta-500/20" />
              
              {/* Scan Bar line animation */}
              <motion.div 
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                className="absolute left-0 right-0 h-[2px] bg-magenta-500 shadow-[0_0_15px_rgba(255,0,234,0.8)]"
              />
            </div>

            <p className="text-[10px] font-black uppercase text-magenta-400 tracking-[0.3em] mt-8 animate-pulse">
              Align room QR code within scanner bounds...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="fixed bottom-0 left-0 right-0 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-gradient-to-t from-[#050507] via-[#050507] to-transparent z-50">
        <div className="max-w-xl mx-auto">
          {step === 2 && (
            <button
              onClick={handleJoin}
              disabled={isSubmitting}
              className="w-full h-20 bg-gradient-to-r from-magenta-500 to-cyan-500 text-white rounded-[32px] font-black text-lg flex items-center justify-center gap-4 shadow-[0_20px_50px_rgba(255,0,234,0.2)] transition-all hover:scale-[1.02] active:scale-95 uppercase tracking-widest disabled:opacity-50"
            >
              {isSubmitting ? "Connecting to Orbit..." : "Join Game Session"} <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
