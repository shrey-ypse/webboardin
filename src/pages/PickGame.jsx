import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { updateRoomState } from '../lib/multiplayer';
import { ArrowLeft, Target, Shield, Zap, Flame, Skull, Ghost, Heart } from 'lucide-react';
import { cn } from '../lib/helpers';

const games = [
  {
    id: 'truth_or_dare',
    title: 'TRUTH_DARE',
    desc: 'Classic chaos protocol.',
    emoji: '🎯',
    icon: <Target className="w-8 h-8 text-cyan-400" />,
    color: 'from-cyan-600/20 to-blue-600/20',
    border: 'border-cyan-500/30'
  },
  {
    id: 'never_have_i_ever',
    title: 'NHIE_SYNC',
    desc: 'Expose the hidden data.',
    emoji: '🍻',
    icon: <Shield className="w-8 h-8 text-amber-400" />,
    color: 'from-amber-600/20 to-orange-600/20',
    border: 'border-amber-500/30'
  },
  {
    id: 'would_you_rather',
    title: 'WYR_LOGIC',
    desc: 'Tough binary choices.',
    emoji: '🤔',
    icon: <Zap className="w-8 h-8 text-indigo-400" />,
    color: 'from-indigo-600/20 to-purple-600/20',
    border: 'border-indigo-500/30'
  },
  {
    id: 'roast_roulette',
    title: 'ROAST_CMD',
    desc: 'Friendly fire enabled.',
    emoji: '🔥',
    icon: <Flame className="w-8 h-8 text-magenta-400" />,
    color: 'from-magenta-600/20 to-pink-600/20',
    border: 'border-magenta-500/30'
  },
  {
    id: 'confession_box',
    title: 'CONFESS_VAULT',
    desc: 'Deep level decryption.',
    emoji: '💜',
    icon: <Heart className="w-8 h-8 text-red-400" />,
    color: 'from-red-600/20 to-rose-600/20',
    border: 'border-red-500/30'
  },
  {
    id: 'most_likely_to',
    title: 'CALLOUT_PRTC',
    desc: 'Group identification.',
    emoji: '👆',
    icon: <Ghost className="w-8 h-8 text-white/40" />,
    color: 'from-white/5 to-white/5',
    border: 'border-white/10'
  }
];

const PickGame = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, setSession } = useSession();
  const fromOnline = location.state?.fromOnline;

  const handleSelect = async (gameId) => {
    setSession(prev => ({
      ...prev,
      playlist: [gameId],
      rounds_per_game: 5
    }));

    if (fromOnline && session?.id) {
      try {
        await updateRoomState(session.id, {
          playlist: [gameId],
          rounds_per_game: 5,
          status: 'playing'
        });
        navigate('/session');
      } catch (err) {
        navigate('/session');
      }
    } else {
      navigate('/setup');
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col pt-safe px-6 overflow-hidden">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-40 pointer-events-none" />

      <header className="py-8 flex items-center justify-between relative z-10">
        <button 
          onClick={() => navigate('/vibe-selection')}
          className="w-12 h-12 cyber-card rounded-2xl flex items-center justify-center text-white/30 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="text-right">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Protocol Selection</p>
          <h2 className="text-sm font-black uppercase tracking-widest text-cyan-400">Quick Pick</h2>
        </div>
      </header>

      <main className="max-w-4xl mx-auto w-full relative z-10 py-8">
        <div className="mb-12 space-y-4">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-5xl md:text-7xl font-black tracking-tighter leading-none"
          >
            SELECT <br/> 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-magenta-500 uppercase">Sub-Routine.</span>
          </motion.h1>
          <p className="text-white/30 text-sm font-medium tracking-wide uppercase border-l-2 border-cyan-500/30 pl-4">Target a specific gaming protocol for instant execution.</p>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:gap-6">
          {games.map((game, idx) => (
            <motion.button
              key={game.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => handleSelect(game.id)}
              className={cn(
                "group relative text-left p-8 rounded-[40px] border transition-all duration-500 cyber-card overflow-hidden",
                game.border,
                "hover:scale-[1.02] active:scale-95"
              )}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-0 group-hover:opacity-100 transition-opacity duration-700`} />
              
              <div className="bg-white/5 w-16 h-16 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-white/10 transition-all duration-500 relative z-10">
                {game.icon}
              </div>
              
              <div className="relative z-10">
                <h3 className="text-xl lg:text-2xl font-black text-white mb-2 tracking-tighter uppercase">{game.title}</h3>
                <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest">{game.desc}</p>
              </div>
              
              <div className="absolute bottom-6 right-8 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-4 group-hover:translate-x-0">
                <ArrowLeft className="w-5 h-5 text-white/40 rotate-180" />
              </div>
            </motion.button>
          ))}
        </div>
      </main>
    </div>
  );
};

export default PickGame;
