import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { updateRoomState } from '../lib/multiplayer';
import { toast } from 'react-hot-toast';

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
    border: 'border-cyan-500/30',
    chaos: '8.5',
    intensity: 'MEDIUM'
  },
  {
    id: 'never_have_i_ever',
    title: 'NHIE_SYNC',
    desc: 'Expose the hidden data.',
    emoji: '🍻',
    icon: <Shield className="w-8 h-8 text-indigo-400" />,
    color: 'from-indigo-600/20 to-violet-600/20',
    border: 'border-indigo-500/30',
    chaos: '6.2',
    intensity: 'LOW'
  },
  {
    id: 'would_you_rather',
    title: 'WYR_LINK',
    desc: 'Binary choice operations.',
    emoji: '🤔',
    icon: <Zap className="w-8 h-8 text-magenta-400" />,
    color: 'from-magenta-600/20 to-purple-600/20',
    border: 'border-magenta-500/30',
    chaos: '4.8',
    intensity: 'LOW'
  },
  {
    id: 'roast_roulette',
    title: 'ROAST_CMD',
    desc: 'Targeted verbal damage.',
    emoji: '🔥',
    icon: <Flame className="w-8 h-8 text-red-500" />,
    color: 'from-red-600/20 to-orange-600/20',
    border: 'border-red-500/30',
    chaos: '9.8',
    intensity: 'HIGH'
  },
  {
    id: 'confession_box',
    title: 'CONFESS_SYS',
    desc: 'Data leak operations.',
    emoji: '🤫',
    icon: <Ghost className="w-8 h-8 text-violet-400" />,
    color: 'from-violet-600/20 to-purple-900/20',
    border: 'border-violet-500/30',
    chaos: '7.5',
    intensity: 'MEDIUM'
  },
  {
    id: 'most_likely_to',
    title: 'VOTE_PROTO',
    desc: 'Entity behavior prediction.',
    emoji: '👑',
    icon: <Heart className="w-8 h-8 text-emerald-400" />,
    color: 'from-emerald-600/20 to-green-600/20',
    border: 'border-emerald-500/30',
    chaos: '5.5',
    intensity: 'LOW'
  }
];

function PickGame() {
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
        toast.error('Failed to update room');
      }
    } else {
      navigate('/setup', { state: { from: 'pick' } });
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col pt-safe px-6 overflow-hidden">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-40 pointer-events-none" />

      <header className="py-6 flex items-center justify-between relative z-10">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 cyber-card rounded-xl flex items-center justify-center text-white/30 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-right">
          <p className="text-[8px] font-black uppercase tracking-[0.4em] text-white/20">Protocol Selection</p>
          <h2 className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Quick Pick</h2>
        </div>
      </header>

      <main className="max-w-4xl mx-auto w-full relative z-10 py-6">
        <div className="mb-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className={cn("w-6 h-1 rounded-full transition-all duration-500", i === 1 ? "bg-cyan-500 shadow-[0_0_10px_rgba(0,242,255,0.5)]" : "bg-white/10")} />
              ))}
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400/60">Step 1 of 4: Protocol_Selection</span>
          </div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl md:text-7xl font-black tracking-tighter leading-none"
          >
            SELECT <br/> 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-magenta-500 uppercase">Sub-Routine.</span>
          </motion.h1>
          <p className="text-white/30 text-[8px] font-black tracking-widest uppercase border-l-2 border-cyan-500/30 pl-4">Target a specific gaming protocol for instant execution.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
          {games.map((game, idx) => (
            <motion.button
              key={game.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => handleSelect(game.id)}
              className={cn(
                "group relative text-left p-6 rounded-[32px] border transition-all duration-500 cyber-card overflow-hidden",
                game.border,
                "hover:scale-[1.02] active:scale-95"
              )}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-0 group-hover:opacity-100 transition-opacity duration-700`} />
              
              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="bg-white/5 w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:bg-white/10 transition-all duration-500">
                  {game.icon}
                </div>
                <div className="text-right">
                  <p className="text-[7px] font-black text-white/20 uppercase tracking-widest mb-1">Chaos_Rating</p>
                  <p className="text-xl font-black text-cyan-400 leading-none">{game.chaos}</p>
                </div>
              </div>
              
              <div className="relative z-10 mb-6">
                <h3 className="text-xl lg:text-2xl font-black text-white mb-1 tracking-tighter uppercase">{game.title}</h3>
                <p className="text-[9px] text-white/30 font-bold uppercase tracking-widest">{game.desc}</p>
              </div>
              
              <div className="relative z-10 flex items-center justify-between">
                <div className="px-3 py-1 bg-white/5 rounded-lg border border-white/10">
                  <p className="text-[7px] font-black text-white/40 uppercase tracking-widest">INTENSITY: {game.intensity}</p>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-4 group-hover:translate-x-0">
                  <ArrowLeft className="w-4 h-4 text-white/40 rotate-180" />
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </main>
    </div>
  );
};

export default PickGame;
