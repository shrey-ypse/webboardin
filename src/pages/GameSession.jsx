import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { getNextPrompt, skipPrompt, selectRoastTarget, recordReaction } from '../lib/promptEngine';
import { updateSessionState } from '../lib/sessionManager';
import { broadcastState } from '../lib/multiplayer';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/helpers';
import PassScreen from '../components/ui/PassScreen';
import { sounds } from '../lib/audio';
import { toast } from 'react-hot-toast';
import { ChevronRight, SkipForward, Flame, Skull, Heart, Frown, X, Zap, Sparkles, Target, ZapOff, RefreshCw } from 'lucide-react';
import GameTransition from '../components/ui/GameTransition';

const reactions = [
  { emoji: '🔥', label: 'fire', icon: Flame },
  { emoji: '💀', label: 'dead', icon: Skull },
  { emoji: '❤️', label: 'love', icon: Heart },
  { emoji: '😬', label: 'cringe', icon: Frown }
];

const GameSession = () => {
  const navigate = useNavigate();
  const { 
    session, 
    players, 
    customPrompts,
    currentPlayerIndex, setCurrentPlayerIndex, 
    currentGameIndex, setCurrentGameIndex,
    currentRound, setCurrentRound,
    settings 
  } = useSession();

  const [currentGame, setCurrentGame] = useState(session?.playlist[0]);
  const [currentPrompt, setCurrentPrompt] = useState(null);
  const [currentRoastTarget, setCurrentRoastTarget] = useState(null);
  const [gameState, setGameState] = useState('pass');
  const [showChoice, setShowChoice] = useState(false);
  const [selectedType, setSelectedType] = useState(null);
  const [skipsLeft, setSkipsLeft] = useState(3);
  const [jokesSeen, setJokesSeen] = useState(0);
  const [turnsTaken, setTurnsTaken] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showTransition, setShowTransition] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [cyclingTargets, setCyclingTargets] = useState(false);
  const [tempTargetName, setTempTargetName] = useState('');

  const currentPlayer = players[currentPlayerIndex];

  useEffect(() => {
    if (currentGameIndex > 0 && currentRound === 1 && gameState === 'pass') {
      setShowTransition(true);
    }
  }, [currentGameIndex, currentRound]);

  const fetchPrompt = async (game, type) => {
    setLoading(true);
    try {
      const activeGame = game || currentGame;
      const usedIds = JSON.parse(localStorage.getItem(`used_prompts_${activeGame}`) || '[]');
      
      const newPrompt = await getNextPrompt({ 
        sessionId: session.id,
        game: activeGame,
        context: session.intensity,
        intensity: session.intensity,
        language: settings.language || 'english',
        usedIds,
        customPrompts,
        type: type || selectedType
      });
      
      const requiresTarget = newPrompt.prompt_text.includes('[Player]');
      const newRoastTarget = requiresTarget ? selectRoastTarget(players, currentPlayerIndex) : null;
      
      if (newPrompt.is_custom) setJokesSeen(prev => prev + 1);
      setTurnsTaken(prev => prev + 1);

      if (activeGame === 'roast_roulette') {
        setCyclingTargets(true);
        sounds.tick();
        // Dramatic cycling animation
        let count = 0;
        const interval = setInterval(() => {
          setTempTargetName(players[Math.floor(Math.random() * players.length)].name);
          count++;
          if (count > 10) {
            clearInterval(interval);
            setCyclingTargets(false);
            setCurrentPrompt(newPrompt);
            setCurrentRoastTarget(newRoastTarget);
            setGameState('active');
            sounds.success();
          }
        }, 100);
      } else {
        if (type) {
          setIsRevealing(true);
          setTimeout(() => {
            setIsRevealing(false);
            setCurrentPrompt(newPrompt);
            setCurrentRoastTarget(newRoastTarget);
            setGameState('active');
            setShowChoice(false);
          }, 600);
        } else {
          setCurrentPrompt(newPrompt);
          setCurrentRoastTarget(newRoastTarget);
          setGameState('active');
          setShowChoice(false);
        }
      }

      broadcastState(session.id, {
        prompt: newPrompt,
        roastTarget: newRoastTarget,
        gameState: 'active',
        showChoice: false,
        currentGame: activeGame
      });
    } catch (err) {
      console.error(err);
      toast.error("PROTOCOL_SYNC_ERROR");
    } finally {
      setLoading(false);
    }
  };

  const handleChoice = (type) => {
    setSelectedType(type);
    fetchPrompt(currentGame, type);
  };

  const handleSkip = async () => {
    if (skipsLeft > 0) {
      if (currentPrompt?.id) {
        await skipPrompt({ sessionId: session.id, promptId: currentPrompt.id });
      }
      setSkipsLeft(prev => prev - 1);
      
      if (currentGame === 'truth_or_dare') {
        setShowChoice(true);
        setGameState('setup');
        setCurrentPrompt(null);
      } else {
        fetchPrompt();
      }
    } else {
      toast.error('PROTOCOL_OVERRIDE_FAILED: NO_SKIPS_REMAINING');
    }
  };

  const handleNextTurn = () => {
    sounds.success();
    const isLastPlayer = currentPlayerIndex === players.length - 1;
    const isLastRoundOfGame = currentRound === session.rounds_per_game;
    const isLastGame = currentGameIndex === session.playlist.length - 1;

    let nextPlayerIdx = currentPlayerIndex;
    let nextRound = currentRound;
    let nextGameIdx = currentGameIndex;

    if (isLastPlayer) {
      if (isLastRoundOfGame) {
        if (isLastGame) {
          navigate('/session-end');
          return;
        } else {
          nextGameIdx = currentGameIndex + 1;
          nextRound = 1;
          nextPlayerIdx = 0;
        }
      } else {
        nextRound = currentRound + 1;
        nextPlayerIdx = 0;
      }
    } else {
      nextPlayerIdx = currentPlayerIndex + 1;
    }

    setCurrentGameIndex(nextGameIdx);
    setCurrentRound(nextRound);
    setCurrentPlayerIndex(nextPlayerIdx);
    setCurrentGame(session.playlist[nextGameIdx]);
    setGameState('pass');
    setCurrentPrompt(null);
    setCurrentRoastTarget(null);
  };

  const handleReaction = async (r) => {
    sounds.tap();
    toast.success(`Vibe_Recorded: ${r.emoji}`, { icon: r.emoji, duration: 800 });
    if (currentPrompt?.id) {
      await recordReaction({
        sessionId: session.id,
        promptId: currentPrompt.id,
        playerId: currentPlayer.id,
        reaction: r.label
      });
    }
  };

  if (showTransition) {
    return (
      <GameTransition 
        game={session.playlist[currentGameIndex]} 
        round={currentRound}
        totalRounds={session.rounds_per_game}
        onComplete={() => {
          setShowTransition(false);
          setGameState('pass');
        }} 
      />
    );
  }

  if (gameState === 'pass') {
    return (
      <PassScreen 
        player={players[currentPlayerIndex]} 
        onReady={() => {
          if (currentGame === 'truth_or_dare') {
            setShowChoice(true);
            setGameState('setup');
          } else {
            fetchPrompt();
          }
        }} 
      />
    );
  }

  return (
    <div className="h-full w-full bg-[#050507] text-white overflow-hidden flex flex-col px-6 relative">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-60 pointer-events-none" />

      {/* Header */}
      <header className="pt-safe py-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => {
               if (window.confirm("TERMINATE_ACTIVE_SESSION?")) {
                 navigate('/dashboard');
               }
            }}
            className="w-10 h-10 cyber-card rounded-xl flex items-center justify-center text-white/20 hover:text-red-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[7px] font-black uppercase tracking-[0.4em] text-cyan-400">Active_Protocol</span>
            </div>
            <h2 className="text-sm font-black uppercase tracking-tighter text-white truncate max-w-[120px]">{currentGame?.replace(/_/g, ' ')}</h2>
          </div>
        </div>
        
        <div className="text-right">
          <div className="flex items-center gap-2 mb-1.5 justify-end">
             <div className="w-1 h-1 rounded-full bg-magenta-500 animate-pulse cyber-glow-magenta" />
             <span className="text-[8px] font-black uppercase tracking-[0.3em] text-white/40">RND_{currentRound}/{session?.rounds_per_game}</span>
          </div>
          <div className="w-24 h-1 bg-white/5 rounded-full overflow-hidden border border-white/5">
            <motion.div 
              className="h-full bg-gradient-to-r from-cyan-500 to-magenta-500"
              initial={{ width: 0 }}
              animate={{ width: `${(currentRound / session?.rounds_per_game) * 100}%` }}
            />
          </div>
        </div>
      </header>

      {/* Entity Track */}
      <div className="flex gap-4 overflow-x-auto no-scrollbar py-6 -mx-6 px-6 relative z-10">
        {players.map((p, i) => (
          <motion.div 
            key={i}
            animate={{ 
              scale: i === currentPlayerIndex ? 1.2 : 0.85,
              opacity: i === currentPlayerIndex ? 1 : 0.15,
              y: i === currentPlayerIndex ? 0 : 5
            }}
            className="flex flex-col items-center gap-4 min-w-[100px] relative"
          >
            {i === currentPlayerIndex && (
              <motion.div 
                layoutId="spotlight"
                className="absolute -top-6 px-3 py-1 rounded-full bg-cyan-500 text-black text-[8px] font-black uppercase tracking-widest shadow-[0_0_20px_rgba(0,242,255,0.4)]"
              >
                YOUR_TURN 🎯
              </motion.div>
            )}
            <div className={cn(
              "w-24 h-24 rounded-[36px] flex items-center justify-center text-5xl border transition-all duration-500",
              i === currentPlayerIndex 
                ? "bg-white/[0.08] border-cyan-400 shadow-[0_0_60px_rgba(0,242,255,0.3)]" 
                : "bg-white/[0.02] border-white/5"
            )}>
              {p.avatar_emoji}
            </div>
            <span className={cn(
              "text-[10px] font-black uppercase tracking-[0.3em] truncate max-w-full px-2 text-center transition-colors",
              i === currentPlayerIndex ? "text-cyan-400" : "text-white/20"
            )}>{p.name}</span>
          </motion.div>
        ))}
      </div>

      {/* Main Core */}
      <main className="flex-1 flex flex-col justify-center py-8 relative z-10">
        <AnimatePresence mode="wait">
          {gameState === 'setup' && showChoice && (
            <motion.div 
              key="choice"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="grid grid-cols-1 gap-6 max-w-xl mx-auto w-full"
            >
              <ChoiceButton 
                onClick={() => handleChoice('truth')}
                icon="💭" 
                title="TRUTH_LINK" 
                desc="Unfiltered honesty required."
                color="from-cyan-500 to-blue-600"
                isRevealing={isRevealing}
              />
              <ChoiceButton 
                onClick={() => handleChoice('dare')}
                icon="🎯" 
                title="DARE_OVERRIDE" 
                desc="Absolute chaos guaranteed."
                color="from-magenta-500 to-red-600"
                isRevealing={isRevealing}
              />
            </motion.div>
          )}

          {gameState === 'active' && currentPrompt && (
            <motion.div
              key="prompt"
              initial={{ opacity: 0, scale: 0.8, rotateX: 20 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(e, info) => {
                if (info.offset.x > 100 && skipsLeft > 0) {
                  handleSkip();
                  if (navigator.vibrate) navigator.vibrate(50);
                }
              }}
              className={cn(
                "relative w-full aspect-[4/5] md:aspect-auto md:min-h-[55vh] cyber-card rounded-[48px] p-8 flex flex-col items-center justify-center text-center overflow-hidden border-white/[0.15] touch-none",
                "shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)]",
                "before:absolute before:inset-0 before:border-2 before:border-cyan-500/20 before:rounded-[48px] before:animate-pulse"
              )}
            >
              <div className={cn(
                "absolute inset-0 opacity-[0.08] pointer-events-none transition-all duration-1000",
                currentGame === 'truth_or_dare' ? "bg-gradient-to-br from-cyan-500 via-blue-500 to-magenta-500" :
                currentGame === 'roast_roulette' ? "bg-gradient-to-br from-magenta-500 via-red-500 to-orange-500" :
                "bg-gradient-to-br from-green-500 via-cyan-500 to-blue-500"
              )} />
              
              <div className="relative z-10 space-y-10">
                <div className="flex flex-col items-center gap-6">
                  <div className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-[0.4em] text-white/30">
                    {currentGame?.replace(/_/g, ' ')}
                  </div>
                  {(currentRoastTarget || cyclingTargets) && (
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="flex flex-col items-center"
                    >
                      <span className="text-[9px] font-black text-cyan-400 uppercase tracking-[0.4em] mb-3">
                        {cyclingTargets ? 'TARGET_LOCKING...' : 'Primary_Target'}
                      </span>
                      <h3 className={cn(
                        "text-4xl md:text-6xl font-black text-white tracking-tighter truncate max-w-[90vw] transition-colors duration-300",
                        cyclingTargets ? "text-white/40 italic" : "text-magenta-500 cyber-glow-magenta"
                      )}>
                        {cyclingTargets ? tempTargetName : currentRoastTarget?.name}
                      </h3>
                    </motion.div>
                  )}
                </div>

                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl md:text-6xl font-black leading-tight tracking-tighter text-white"
                >
                  {cyclingTargets ? (
                    <div className="flex items-center gap-4 justify-center">
                      <RefreshCw className="w-12 h-12 text-cyan-500 animate-spin" />
                      <span className="opacity-20">LOCKED_IN</span>
                    </div>
                  ) : (
                    currentGame === 'would_you_rather' && currentPrompt.prompt_text.toLowerCase().includes(' or ') ? (
                      <span className="flex flex-col gap-6">
                        <span>{currentPrompt.prompt_text.split(/ or /i)[0].replace(/would you rather /i, '').replace('[Player]', currentRoastTarget?.name || 'them')}</span>
                        <span className="text-xl text-magenta-500 font-black uppercase tracking-[0.5em]">OR</span>
                        <span>{currentPrompt.prompt_text.split(/ or /i)[1].replace('[Player]', currentRoastTarget?.name || 'them')}</span>
                      </span>
                    ) : (
                      currentPrompt.prompt_text.replace('[Player]', currentRoastTarget?.name || 'them')
                    )
                  )}
                </motion.p>
                
                <div className="flex flex-col items-center gap-2 pt-12">
                   <span className="text-[8px] font-black uppercase tracking-widest text-white/20 mb-2">Override_Capacity</span>
                   {skipsLeft > 0 ? (
                      <div className="flex gap-2">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className={cn(
                            "w-1.5 h-6 rounded-full transition-all duration-500",
                            i < skipsLeft ? "bg-cyan-500 shadow-[0_0_10px_rgba(0,242,255,0.5)]" : "bg-white/10"
                          )} />
                        ))}
                      </div>
                   ) : (
                      <div className="flex items-center gap-2 text-red-500/50">
                        <ZapOff className="w-4 h-4" />
                        <span className="text-[8px] font-black uppercase tracking-widest">Override_Locked</span>
                      </div>
                   )}
                </div>
              </div>
            </motion.div>
          )}

          {loading && (
            <motion.div 
              key="loading"
              className="flex flex-col items-center gap-8"
            >
              <div className="w-20 h-20 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin cyber-glow-cyan" />
              <p className="text-[10px] font-black uppercase tracking-[0.5em] text-cyan-400 animate-pulse">Syncing_Vault...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Interaction Bar */}
      <footer className="pb-safe pt-4 pb-8 space-y-6 relative z-10">
        <AnimatePresence>
          {gameState === 'active' && !loading && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="flex flex-col gap-6"
            >
              <div className="flex justify-center gap-3">
                {reactions.map((r, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.15, y: -5 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleReaction(r)}
                    className="w-12 h-12 cyber-card rounded-xl flex items-center justify-center text-xl"
                  >
                    {r.emoji}
                  </motion.button>
                ))}
              </div>

              <div className="flex gap-3 h-20">
                <button
                  onClick={handleSkip}
                  disabled={skipsLeft === 0}
                  className={cn("flex-1 cyber-card rounded-[24px] font-black text-[8px] uppercase tracking-[0.3em] text-white/30 hover:text-white transition-all flex flex-col items-center justify-center gap-1", skipsLeft === 0 && "opacity-30 cursor-not-allowed")}
                >
                  <SkipForward className="w-4 h-4" /> 
                  <span>Override ({skipsLeft})</span>
                </button>
                <button
                  onClick={handleNextTurn}
                  className="flex-[2] bg-white text-black rounded-[24px] font-black text-[10px] uppercase tracking-[0.3em] shadow-[0_20px_40px_rgba(255,255,255,0.15)] transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  Commit_Turn <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </footer>
    </div>
  );
};

function ChoiceButton({ icon, title, desc, color, onClick, isRevealing }) {
  return (
    <motion.button
      animate={isRevealing ? { 
        x: [0, -10, 10, -10, 10, 0],
        scale: [1, 0.95, 1.05, 1]
      } : {}}
      transition={isRevealing ? { duration: 0.5, repeat: Infinity } : {}}
      whileHover={{ y: -5, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="relative p-10 rounded-[50px] text-left overflow-hidden cyber-card group"
    >
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-500", color)} />
      <div className="relative z-10 flex items-center gap-8">
        <div className="w-24 h-24 bg-white/5 rounded-[32px] flex items-center justify-center text-5xl group-hover:scale-110 transition-transform duration-500">
          {icon}
        </div>
        <div>
          <h4 className="text-4xl font-black tracking-tighter mb-2 uppercase">{title}</h4>
          <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] group-hover:text-white/40 transition-colors">{desc}</p>
        </div>
      </div>
    </motion.button>
  );
}

export default GameSession;
