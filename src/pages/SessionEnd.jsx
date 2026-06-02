import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { completeSession } from '../lib/sessionManager';
import { Trophy, Home, RotateCcw, Share2, Sparkles, Star, ChevronRight, Activity, Zap } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { cn, calculateAwards } from '../lib/helpers';
import ShareModal from '../components/ui/ShareModal';
import { sounds } from '../lib/audio';
import { supabase } from '../lib/supabase';

function calculateRealAwards(players, reactions) {
  if (!players || players.length === 0) return [];

  const awardsPool = [
    { title: 'The Chaos Maker', icon: '🔥', desc: 'Received the most Fire reactions.' },
    { title: 'Stone Cold', icon: '💀', desc: 'Received the most Dead reactions.' },
    { title: 'Vibe Magnet', icon: '❤️', desc: 'Received the most Love reactions.' },
    { title: 'Cringe Overlord', icon: '😬', desc: 'Received the most Cringe reactions.' }
  ];

  // Count reactions per player
  const counts = {};
  players.forEach(p => {
    counts[p.id] = { fire: 0, dead: 0, love: 0, cringe: 0 };
  });

  reactions.forEach(r => {
    if (counts[r.player_id]) {
      counts[r.player_id][r.reaction] = (counts[r.player_id][r.reaction] || 0) + 1;
    }
  });

  return players.map((p, idx) => {
    const pCounts = counts[p.id] || { fire: 0, dead: 0, love: 0, cringe: 0 };
    let maxCat = 'fire';
    let maxVal = -1;
    Object.keys(pCounts).forEach(cat => {
      if (pCounts[cat] > maxVal) {
        maxVal = pCounts[cat];
        maxCat = cat;
      }
    });

    let selectedAward;
    if (maxVal > 0) {
      if (maxCat === 'fire') selectedAward = awardsPool[0];
      else if (maxCat === 'dead') selectedAward = awardsPool[1];
      else if (maxCat === 'love') selectedAward = awardsPool[2];
      else selectedAward = awardsPool[3];
    } else {
      selectedAward = awardsPool[idx % awardsPool.length];
    }

    return {
      ...p,
      award: selectedAward
    };
  });
}

const SessionEnd = () => {
  const navigate = useNavigate();
  const { session, players, turnsTaken, jokesSeen, resetSession, isMultiplayer, currentUser } = useSession();
  const [awards, setAwards] = useState([]);
  const [dbStats, setDbStats] = useState({ turnsTaken, jokesSeen });

  useEffect(() => {
    if (!session?.id) return;

    const fetchSessionData = async () => {
      if (isMultiplayer) {
        try {
          const { data: playersData } = await supabase
            .from('players')
            .select('*')
            .eq('session_id', session.id)
            .order('turn_order', { ascending: true });

          const { data: reactionsData } = await supabase
            .from('prompt_reactions')
            .select('*')
            .eq('session_id', session.id);

          const { data: gameStateData } = await supabase
            .from('game_state')
            .select('*')
            .eq('session_id', session.id)
            .single();

          const activePlayers = playersData || players;
          const stateData = gameStateData?.state_data || {};
          
          setDbStats({
            turnsTaken: stateData.turnsTaken || turnsTaken,
            jokesSeen: stateData.jokesSeen || jokesSeen
          });

          const computedAwards = calculateRealAwards(activePlayers, reactionsData || []);
          setAwards(computedAwards);
        } catch (err) {
          console.error("Failed to fetch final session stats:", err);
          setAwards(calculateAwards(players));
        }
      } else {
        setAwards(calculateAwards(players));
      }
    };

    if (!isMultiplayer || session.host_id === currentUser?.id) {
      completeSession(session.id);
    }
    fetchSessionData();
    sounds.success();
  }, [session, players, isMultiplayer, currentUser]);

  // Automatic Lobby Sync for Guest players
  useEffect(() => {
    if (isMultiplayer && session?.status === 'setup') {
      toast.success("Host restarted the session!");
      navigate('/online-lobby');
    }
  }, [session?.status, isMultiplayer, navigate]);

  const [isShareOpen, setIsShareOpen] = useState(false);

  const handleShare = () => {
    sounds.tap();
    setIsShareOpen(true);
  };

  const handleRestart = async () => {
    sounds.success();
    if (isMultiplayer) {
      if (session?.host_id === currentUser?.id) {
        try {
          await supabase
            .from('game_state')
            .update({
              current_prompt_id: null,
              current_player_id: null,
              state_data: {
                currentPlayerIndex: 0,
                currentGameIndex: 0,
                currentRound: 1,
                gameState: 'setup',
                turnsTaken: 0,
                jokesSeen: 0,
                skipsLeft: 3,
                currentPrompt: null,
                currentRoastTarget: null
              },
              updated_at: new Date().toISOString()
            })
            .eq('session_id', session.id);

          await supabase
            .from('sessions')
            .update({ status: 'setup' })
            .eq('id', session.id);

        } catch (err) {
          console.error("Failed to reset session:", err);
          toast.error("Failed to reset session status.");
        }
      }
      navigate('/online-lobby');
    } else {
      resetSession();
      navigate('/dashboard');
    }
  };

  const handleDashboard = async () => {
    sounds.tap();
    if (isMultiplayer && session && currentUser) {
      try {
        await supabase
          .from('players')
          .delete()
          .match({ session_id: session.id, name: currentUser.name });
      } catch (err) {
        console.error(err);
      }
    }
    resetSession();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col items-center justify-center p-6 overflow-hidden relative">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-60 pointer-events-none" />

      {/* Cyber Background Glows */}
      <motion.div 
        animate={{ 
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.4, 0.2]
        }}
        transition={{ repeat: Infinity, duration: 6 }}
        className="absolute top-[10%] w-[800px] h-[800px] bg-cyan-500/5 rounded-full blur-[150px] pointer-events-none" 
      />

      <main className="max-w-2xl w-full relative z-10 space-y-12">
        
        {/* Victory Hero */}
        <div className="text-center space-y-8">
          <div className="flex items-center justify-center gap-4 mb-4">
             <div className="w-12 h-[1px] bg-cyan-500/30" />
             <span className="text-[10px] font-black uppercase tracking-[0.6em] text-cyan-400">Post_Mortem_Summary</span>
             <div className="w-12 h-[1px] bg-cyan-500/30" />
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: "spring", damping: 12 }}
            className="w-32 h-32 bg-white rounded-[40px] mx-auto flex items-center justify-center shadow-[0_20px_60px_rgba(255,255,255,0.2)] border-2 border-cyan-400/20 group hover:rotate-12 transition-transform"
          >
            <Trophy className="w-16 h-16 text-black" />
          </motion.div>
          
          <div className="space-y-4">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-7xl md:text-9xl font-black tracking-tighter leading-[0.8] mb-4"
            >
              VIBE <br/> 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-magenta-500 to-purple-600 text-glow-cyan uppercase">Mastered.</span>
            </motion.h1>
            <div className="flex flex-col items-center gap-2">
              <p className="text-white/20 font-black uppercase tracking-[0.5em] text-[10px]">Operational Success: Session Wrap Complete.</p>
              <div className="px-4 py-2 cyber-card rounded-full border-magenta-500/30 bg-magenta-500/5">
                <p className="text-[8px] font-black uppercase tracking-[0.3em] text-magenta-400">
                  Total_Energy_Displaced: <span className="text-white">{turnsTaken * 12} MJ</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Bento */}
        <div className="grid grid-cols-2 gap-4">
          <StatCard 
            label="PROTOCOLS_RUN" 
            value={turnsTaken} 
            icon={<Activity className="w-5 h-5 text-cyan-400" />}
            className="col-span-2 md:col-span-1"
          />
          <StatCard 
            label="INSIDE_JOKES" 
            value={jokesSeen} 
            icon={<Sparkles className="w-5 h-5 text-magenta-400" />}
            className="col-span-2 md:col-span-1"
          />
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="col-span-2 cyber-card rounded-[48px] p-10 space-y-8"
          >
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">The Survivors</h3>
            </div>
            <div className="flex flex-wrap gap-4">
              {awards.map((p, i) => (
                <div key={i} className="flex items-center gap-4 bg-white/[0.03] border border-white/[0.08] px-6 py-4 rounded-[24px] group hover:border-cyan-500/30 transition-all">
                  <span className="text-3xl group-hover:scale-110 transition-transform">{p.avatar_emoji}</span>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-white">{p.name}</p>
                    <p className="text-[8px] font-black text-cyan-400 uppercase tracking-widest mt-1">{p.award.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-gradient-to-t from-[#050507] via-[#050507] to-transparent z-50">
        <div className="max-w-xl mx-auto space-y-4">
          <button 
            onClick={handleShare}
            className="w-full h-20 bg-white text-black rounded-[32px] font-black text-lg flex items-center justify-center gap-4 shadow-[0_20px_50px_rgba(255,255,255,0.1)] transition-all hover:scale-[1.02] active:scale-95 uppercase tracking-widest"
          >
            <Share2 className="w-6 h-6" /> SHARE_WRAPPED
          </button>
          
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={handleRestart}
              className="h-16 cyber-card rounded-2xl font-black text-[9px] uppercase tracking-[0.4em] flex items-center justify-center gap-3 hover:bg-white/[0.05] transition-all"
            >
              <RotateCcw className="w-4 h-4 text-cyan-400" /> Re-Sync
            </button>
            <button 
              onClick={handleDashboard}
              className="h-16 cyber-card rounded-2xl font-black text-[9px] uppercase tracking-[0.4em] flex items-center justify-center gap-3 hover:bg-white/[0.05] transition-all"
            >
              <Home className="w-4 h-4 text-magenta-400" /> Dashboard
            </button>
          </div>

          <div className="p-4 cyber-card rounded-2xl bg-black/40 border-white/5">
             <div className="flex items-center gap-2 mb-2">
               <Activity className="w-3 h-3 text-cyan-500 animate-pulse" />
               <span className="text-[7px] font-black uppercase tracking-[0.4em] text-white/20">Final_Diagnostic_Log</span>
             </div>
             <p className="text-[8px] font-mono text-cyan-400/60 leading-relaxed uppercase">
               &gt; SQUAD_INTEGRITY: 94.2% <br/>
               &gt; SOCIAL_FRICTION_DETECTED: YES <br/>
               &gt; MEMORY_RECALL_PROBABILITY: HIGH <br/>
               &gt; SYSTEM_STATUS: COOLING_DOWN...
             </p>
          </div>
        </div>
      </footer>

      <ShareModal 
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        stats={{
          turnsTaken,
          jokesSeen,
          intensity: session?.intensity || 'Chill'
        }}
        players={players}
      />
    </div>
  );
};

function StatCard({ label, value, icon, className }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("cyber-card rounded-[48px] p-10 flex flex-col justify-between min-h-[180px]", className)}
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">{label}</span>
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/5">
          {icon}
        </div>
      </div>
      <div className="text-7xl font-black tracking-tighter text-white">{value}</div>
    </motion.div>
  );
}

export default SessionEnd;
