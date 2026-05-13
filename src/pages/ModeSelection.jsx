import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gamepad2, Users, ArrowLeft, Dices, ChevronRight } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { createRoom } from '../lib/multiplayer';
import { toast } from 'react-hot-toast';
import { cn } from '../lib/helpers';

const ModeSelection = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { from } = location.state || { from: 'arcade' };
  const { currentUser, setSession, setPlayers } = useSession();

  const isOnlineFlow = location.state?.fromOnline || false;

  const handleCreateOnlineRoom = async () => {
    try {
      const { session, hostPlayer } = await createRoom(currentUser);
      setSession(session);
      setPlayers([hostPlayer]);
      navigate('/lobby');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const modes = isOnlineFlow ? [
    {
      id: 'arcade',
      title: 'Arcade Night',
      desc: 'Play a curated playlist of multiple games',
      icon: <Gamepad2 className="w-8 h-8 text-indigo-400" />,
      active: true,
      onClick: () => navigate('/playlist', { state: { fromOnline: true } })
    },
    {
      id: 'pick',
      title: 'Pick a Game',
      desc: 'Play a single specific game',
      icon: <Dices className="w-8 h-8 text-emerald-400" />,
      active: true,
      onClick: () => navigate('/pick-game', { state: { fromOnline: true } })
    }
  ] : [
    {
      id: 'solo',
      title: 'Solo Mode',
      desc: 'Play with friends locally on one device',
      icon: <Gamepad2 className="w-8 h-8 text-indigo-400" />,
      active: true,
      onClick: () => navigate(from === 'arcade' ? '/playlist' : '/pick-game')
    },
    {
      id: 'multiplayer',
      title: 'Online Multiplayer',
      desc: 'Join rooms and play with remote friends',
      icon: <Users className="w-8 h-8 text-white/20" />,
      active: false,
      badge: 'Soon'
    }
  ];

  return (
    <div className="min-h-screen bg-[#050507] p-6 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-40 pointer-events-none" />

      <button 
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 w-10 h-10 cyber-card rounded-xl flex items-center justify-center text-white/20 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>

      <div className="max-w-md w-full relative z-10 text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full mb-2">
            <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse" />
            <span className="text-[8px] font-black text-cyan-400 uppercase tracking-widest">Protocol_Select</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-none uppercase">HOW ARE WE <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-magenta-500">PLAYING?</span></h1>
        </motion.div>

        <div className="flex flex-col gap-4">
          {modes.map((mode, idx) => (
            <motion.button
              key={mode.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={mode.active ? mode.onClick : undefined}
              className={cn(
                "relative w-full p-6 rounded-[32px] border-2 text-left transition-all duration-500 group overflow-hidden cyber-card",
                mode.active 
                  ? 'border-cyan-500/20 hover:border-cyan-500/50 hover:bg-white/[0.03] active:scale-[0.98]' 
                  : 'opacity-40 grayscale cursor-not-allowed border-white/5'
              )}
            >
              <div className="flex items-center gap-8 relative z-10">
                <div className={cn(
                  "w-16 h-16 rounded-[24px] flex items-center justify-center transition-all duration-500",
                  mode.active ? "bg-cyan-500/10 group-hover:scale-110" : "bg-white/5"
                )}>
                  {mode.active ? React.cloneElement(mode.icon, { className: "w-8 h-8 text-cyan-400" }) : mode.icon}
                </div>
                <div>
                  <h3 className={cn("text-2xl font-black tracking-tighter uppercase", mode.active ? 'text-white' : 'text-white/20')}>
                    {mode.title}
                  </h3>
                  <p className={cn("text-[10px] font-bold uppercase tracking-widest mt-1", mode.active ? 'text-white/30' : 'text-white/10')}>
                    {mode.desc}
                  </p>
                </div>
              </div>
              {mode.badge && (
                <div className="absolute top-6 right-6 px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <span className="text-[8px] font-black text-red-500 uppercase tracking-widest">{mode.badge}</span>
                </div>
              )}
              {mode.active && (
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              )}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ModeSelection;
