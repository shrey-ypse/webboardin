import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { getNextPrompt, skipPrompt, selectRoastTarget, recordReaction } from '../lib/promptEngine';
import { cn } from '../lib/helpers';
import PassScreen from '../components/ui/PassScreen';
import { sounds } from '../lib/audio';
import { toast } from 'react-hot-toast';
import { broadcastReaction } from '../lib/realtimeManager';
import { updateRoomState } from '../lib/multiplayer';
import { 
  ChevronRight, 
  SkipForward, 
  Flame, 
  Skull, 
  Heart, 
  Frown, 
  X, 
  Zap, 
  Sparkles, 
  Target, 
  ZapOff, 
  RefreshCw 
} from 'lucide-react';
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
    settings,
    currentUser,
    isMultiplayer,
    isHost,
    gameState: contextGameState, setGameState: setContextGameState,
    currentPrompt: contextPrompt, setCurrentPrompt: setContextPrompt,
    currentRoastTarget: contextRoastTarget, setCurrentRoastTarget: setContextRoastTarget,
    turnsTaken: contextTurnsTaken, setTurnsTaken: setContextTurnsTaken,
    jokesSeen: contextJokesSeen, setJokesSeen: setContextJokesSeen,
    skipsLeft: contextSkipsLeft, setSkipsLeft: setContextSkipsLeft,
    syncMultiplayerState
  } = useSession();

  // Local Component States (only used in local mode)
  const [currentPrompt, setCurrentPrompt] = useState(null);
  const [currentRoastTarget, setCurrentRoastTarget] = useState(null);
  const [gameState, setGameState] = useState('pass');
  const [skipsLeft, setSkipsLeft] = useState(3);
  const [jokesSeen, setJokesSeen] = useState(0);
  const [turnsTaken, setTurnsTaken] = useState(0);

  // Synced Getters based on Multiplayer State
  const displayGameState = isMultiplayer ? contextGameState : gameState;
  const displayCurrentPrompt = isMultiplayer ? contextPrompt : currentPrompt;
  const displayCurrentRoastTarget = isMultiplayer ? contextRoastTarget : currentRoastTarget;
  const displayTurnsTaken = isMultiplayer ? contextTurnsTaken : turnsTaken;
  const displayJokesSeen = isMultiplayer ? contextJokesSeen : jokesSeen;
  const displaySkipsLeft = isMultiplayer ? contextSkipsLeft : skipsLeft;

  const [showChoice, setShowChoice] = useState(false);
  const [selectedType, setSelectedType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showTransition, setShowTransition] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [cyclingTargets, setCyclingTargets] = useState(false);
  const [tempTargetName, setTempTargetName] = useState('');
  
  // Real-time floating emojis list
  const [floatingEmojis, setFloatingEmojis] = useState([]);

  const isArcadeNight = session?.shuffled_games && session?.shuffled_games.length > 0;

  const currentGame = useMemo(() => {
    if (!isArcadeNight) {
      return session?.playlist?.[currentGameIndex] || 'truth_or_dare';
    }
    const games = session.shuffled_games;
    const absoluteTurnIndex = ((currentRound - 1) * players.length) + currentPlayerIndex;
    return games[absoluteTurnIndex % games.length];
  }, [isArcadeNight, session, currentGameIndex, currentRound, currentPlayerIndex, players]);

  const currentPlayer = players[currentPlayerIndex];
  const isMyTurn = isMultiplayer ? (currentPlayer?.name === currentUser?.name) : true;

  // React to status changes
  useEffect(() => {
    if (session?.status === 'completed') {
      navigate('/session-end');
    }
  }, [session?.status, navigate]);

  // Sync floating reactions
  useEffect(() => {
    const handleIncomingReaction = (e) => {
      const { name, emoji } = e.detail;
      const id = Math.random().toString();
      setFloatingEmojis(prev => [...prev, { id, name, emoji, x: Math.random() * 80 + 10 }]);
      setTimeout(() => {
        setFloatingEmojis(prev => prev.filter(item => item.id !== id));
      }, 2000);
    };

    window.addEventListener('multiplayer-reaction', handleIncomingReaction);
    return () => window.removeEventListener('multiplayer-reaction', handleIncomingReaction);
  }, []);

  // Host Initial Failsafe Prompt Load
  useEffect(() => {
    if (!isMultiplayer) return;
    if (isHost && displayGameState === 'setup' && currentGame !== 'truth_or_dare' && !displayCurrentPrompt) {
      fetchPrompt();
    }
  }, [isMultiplayer, isHost, displayGameState, currentGame, displayCurrentPrompt]);

  useEffect(() => {
    if (currentGameIndex > 0 && currentRound === 1 && displayGameState === 'pass' && !isMultiplayer) {
      setShowTransition(true);
    }
  }, [currentGameIndex, currentRound, displayGameState, isMultiplayer]);

  const fetchPrompt = async (game, type, customSyncFields = {}) => {
    setLoading(true);
    try {
      const activeGame = game || currentGame;
      const usedIds = JSON.parse(localStorage.getItem(`used_prompts_${activeGame}`) || '[]');
      
      const newPrompt = await getNextPrompt({ 
        sessionId: session.id,
        game: activeGame,
        context: session.context,
        intensity: session.intensity,
        language: session?.language || 'english',
        usedIds,
        customPrompts,
        type: type || selectedType
      });
      
      const requiresTarget = newPrompt.prompt_text.includes('[Player]');
      const newRoastTarget = requiresTarget ? selectRoastTarget(players, currentPlayerIndex) : null;
      
      if (isMultiplayer) {
        await syncMultiplayerState({
          currentPrompt: newPrompt,
          currentRoastTarget: newRoastTarget,
          gameState: 'active',
          turnsTaken: displayTurnsTaken + 1,
          jokesSeen: newPrompt.is_custom ? displayJokesSeen + 1 : displayJokesSeen,
          ...customSyncFields
        });
      } else {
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
      }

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
    if (displaySkipsLeft > 0) {
      if (displayCurrentPrompt?.id) {
        await skipPrompt({ sessionId: session.id, promptId: displayCurrentPrompt.id });
      }
      
      const nextSkipsLeft = displaySkipsLeft - 1;
      
      if (isMultiplayer) {
        if (currentGame === 'truth_or_dare') {
          await syncMultiplayerState({
            gameState: 'setup',
            currentPrompt: null,
            currentRoastTarget: null,
            skipsLeft: nextSkipsLeft
          });
        } else {
          fetchPrompt(currentGame, null, { skipsLeft: nextSkipsLeft });
        }
      } else {
        setSkipsLeft(nextSkipsLeft);
        if (currentGame === 'truth_or_dare') {
          setShowChoice(true);
          setGameState('setup');
          setCurrentPrompt(null);
        } else {
          fetchPrompt();
        }
      }
    } else {
      toast.error('PROTOCOL_OVERRIDE_FAILED: NO_SKIPS_REMAINING');
    }
  };

  const fetchAndSyncNextTurnPrompt = async (playerIdx, gameIdx, round, game) => {
    try {
      const newPrompt = await getNextPrompt({
        sessionId: session.id,
        game,
        context: session.context,
        intensity: session.intensity,
        language: session?.language || 'english',
        customPrompts
      });

      const requiresTarget = newPrompt.prompt_text.includes('[Player]');
      const newRoastTarget = requiresTarget ? selectRoastTarget(players, playerIdx) : null;

      await syncMultiplayerState({
        currentPlayerIndex: playerIdx,
        currentGameIndex: gameIdx,
        currentRound: round,
        gameState: 'active',
        currentPrompt: newPrompt,
        currentRoastTarget: newRoastTarget,
        turnsTaken: displayTurnsTaken + 1,
        jokesSeen: newPrompt.is_custom ? displayJokesSeen + 1 : displayJokesSeen
      });
    } catch (e) {
      console.error("Fetch and sync prompt failed:", e);
    }
  };

  const handleNextTurn = async () => {
    sounds.success();
    
    let nextPlayerIndex;
    let nextGameIndex = currentGameIndex;
    let nextRound = currentRound;

    const isLastPlayer = currentPlayerIndex === players.length - 1;

    if (isArcadeNight) {
      const totalArcadeRounds = 6; // Fixed for Arcade Night
      
      if (isLastPlayer) {
        if (currentRound >= totalArcadeRounds) {
          if (isMultiplayer) {
            await updateRoomState(session.id, { status: 'completed' });
          } else {
            navigate('/session-end');
          }
          return;
        }
        nextRound = currentRound + 1;
        nextPlayerIndex = 0;
      } else {
        nextPlayerIndex = currentPlayerIndex + 1;
      }
    } else {
      const isLastPlayer = currentPlayerIndex === players.length - 1;
      const isLastRoundOfGame = currentRound === session.rounds_per_game;
      const isLastGame = currentGameIndex === session.playlist.length - 1;

      if (isLastPlayer) {
        if (isLastRoundOfGame) {
          if (isLastGame) {
            if (isMultiplayer) {
              await updateRoomState(session.id, { status: 'completed' });
            } else {
              navigate('/session-end');
            }
            return;
          } else {
            nextGameIndex = currentGameIndex + 1;
            nextRound = 1;
            nextPlayerIndex = 0;
          }
        } else {
          nextRound = currentRound + 1;
          nextPlayerIndex = 0;
        }
      } else {
        nextPlayerIndex = currentPlayerIndex + 1;
      }
    }

    if (isMultiplayer) {
      const nextGame = isArcadeNight 
        ? session.shuffled_games[((nextRound - 1) * players.length + nextPlayerIndex) % session.shuffled_games.length]
        : session.playlist[nextGameIndex];

      if (nextGame === 'truth_or_dare') {
        await syncMultiplayerState({
          currentPlayerIndex: nextPlayerIndex,
          currentGameIndex: nextGameIndex,
          currentRound: nextRound,
          gameState: 'setup',
          currentPrompt: null,
          currentRoastTarget: null
        });
      } else {
        await fetchAndSyncNextTurnPrompt(nextPlayerIndex, nextGameIndex, nextRound, nextGame);
      }
    } else {
      setCurrentPlayerIndex(nextPlayerIndex);
      setCurrentRound(nextRound);
      setCurrentGameIndex(nextGameIndex);
      setGameState('pass');
      setCurrentPrompt(null);
      setCurrentRoastTarget(null);
    }
  };

  const handleReaction = async (r) => {
    sounds.tap();
    toast.success(`Vibe_Recorded: ${r.emoji}`, { icon: r.emoji, duration: 800 });

    if (isMultiplayer) {
      await broadcastReaction(session.id, {
        name: currentUser.name,
        emoji: r.emoji
      });
    }

    if (displayCurrentPrompt?.id) {
      await recordReaction({
        sessionId: session.id,
        promptId: displayCurrentPrompt.id,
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

  if (displayGameState === 'pass') {
    if (isMultiplayer && !isMyTurn) {
      return (
        <div className="min-h-screen bg-[#050507] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
          <div className="noise-overlay" />
          <div className="fixed inset-0 mesh-gradient opacity-60 pointer-events-none" />
          <div className="relative z-10 text-center space-y-6 max-w-md mx-auto">
            <div className="flex justify-center gap-3">
              {reactions.map((r, i) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.15, y: -5 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleReaction(r)}
                  className="w-12 h-12 cyber-card rounded-xl flex items-center justify-center text-xl animate-bounce"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  {r.emoji}
                </motion.button>
              ))}
            </div>
            <div className="w-24 h-24 rounded-[36px] bg-white/[0.02] border border-cyan-500/20 flex items-center justify-center text-5xl mx-auto shadow-[0_0_50px_rgba(0,242,255,0.15)] animate-pulse">
              {currentPlayer?.avatar_emoji || '🎮'}
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-black uppercase tracking-widest text-cyan-400">TURN_TRANSITION</h2>
              <p className="text-sm font-black text-white/60 uppercase tracking-widest leading-relaxed">
                Waiting for <span className="text-white text-base font-black">{currentPlayer?.name}</span> to start their turn...
              </p>
            </div>
            <div className="w-12 h-[1px] bg-cyan-500/30 mx-auto" />
            <p className="text-[8px] font-black text-white/20 uppercase tracking-[0.4em] animate-pulse">PROTOCOL_SYNC_ACTIVE</p>
          </div>
          
          {/* Floating emojis overlay */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
            {floatingEmojis.map(emoji => (
              <motion.div
                key={emoji.id}
                initial={{ y: '100vh', x: `${emoji.x}%`, opacity: 1, scale: 0.8 }}
                animate={{ y: '-10vh', opacity: 0, scale: 1.5 }}
                transition={{ duration: 2, ease: "easeOut" }}
                className="absolute text-4xl select-none"
              >
                {emoji.emoji}
              </motion.div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <PassScreen 
        player={players[currentPlayerIndex]} 
        game={currentGame}
        onReady={() => {
          if (currentGame === 'truth_or_dare') {
            if (isMultiplayer) {
              syncMultiplayerState({
                gameState: 'setup',
                currentPrompt: null,
                currentRoastTarget: null
              });
            } else {
              setShowChoice(true);
              setGameState('setup');
            }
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
            className="w-12 h-12 cyber-card rounded-2xl flex items-center justify-center text-white/40 hover:text-red-500 transition-all hover:scale-110 active:scale-90"
          >
            <X className="w-6 h-6" />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-ping" />
              <span className="text-[7px] font-black uppercase tracking-[0.4em] text-cyan-400">Live_Diagnostic</span>
            </div>
            <h2 className="text-sm font-black uppercase tracking-tighter text-white/40 truncate max-w-[120px]">
              {turnsTaken % 3 === 0 ? 'Analyzing_Vibe' : 
               turnsTaken % 3 === 1 ? 'Chaos_Syncing' : 'Squad_Engaged'}
            </h2>
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[7px] font-black text-white/20 uppercase tracking-widest mb-1">Chaos_Level</p>
              <p className="text-sm font-black text-magenta-500 leading-none">
                {Math.min(99.9, 45 + (turnsTaken * 2.5)).toFixed(1)}%
              </p>
            </div>
            <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                className="h-full bg-gradient-to-r from-cyan-500 to-magenta-500"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, 45 + (turnsTaken * 2.5))}%` }}
              />
            </div>
          </div>
          <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg">
             <span className="text-[7px] font-black uppercase tracking-[0.3em] text-white/40 italic">
               {currentGame?.replace(/_/g, ' ')} // RND_{currentRound}
             </span>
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
          {displayGameState === 'setup' && (
            isMyTurn ? (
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
            ) : (
              <motion.div 
                key="waiting-choice"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                className="flex flex-col items-center text-center space-y-6 max-w-md mx-auto relative z-10"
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
                <div className="w-20 h-20 border-4 border-magenta-500 border-t-transparent rounded-full animate-spin cyber-glow-magenta" />
                <div className="space-y-2">
                  <h3 className="text-lg font-black uppercase tracking-widest text-magenta-500">SELECTION_IN_PROGRESS</h3>
                  <p className="text-sm font-black text-white/60 uppercase tracking-widest">
                    Waiting for <span className="text-white text-base font-black">{currentPlayer?.name}</span> to choose Truth or Dare...
                  </p>
                </div>
              </motion.div>
            )
          )}

          {displayGameState === 'active' && displayCurrentPrompt && (
            <motion.div
              key="prompt"
              initial={{ opacity: 0, scale: 0.8, rotateX: 20 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              drag={isMyTurn ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(e, info) => {
                if (!isMyTurn) return;
                if (info.offset.x > 100 && displaySkipsLeft > 0) {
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
                "absolute inset-0 opacity-[0.12] pointer-events-none transition-all duration-1000",
                currentGame === 'truth_or_dare' ? "bg-gradient-to-br from-cyan-500 via-blue-500 to-magenta-500" :
                currentGame === 'roast_roulette' ? "bg-gradient-to-br from-magenta-500 via-red-500 to-orange-500" :
                "bg-gradient-to-br from-green-500 via-cyan-500 to-blue-500",
                (45 + (displayTurnsTaken * 2.5)) > 80 && "animate-pulse"
              )} />
              
              {/* High Intensity Glitch Layer */}
              {(45 + (displayTurnsTaken * 2.5)) > 70 && (
                <div className="absolute inset-0 noise-overlay opacity-20 animate-pulse pointer-events-none" />
              )}
              
              <div className="relative z-10 space-y-10">
                <div className="flex flex-col items-center gap-6">
                  <div className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-[0.4em] text-white/30">
                    {currentGame?.replace(/_/g, ' ')}
                  </div>
                  {(displayCurrentRoastTarget || cyclingTargets) && (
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
                        {cyclingTargets ? tempTargetName : displayCurrentRoastTarget?.name}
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
                    currentGame === 'would_you_rather' && displayCurrentPrompt.prompt_text.toLowerCase().includes(' or ') ? (() => {
                      const parts = displayCurrentPrompt.prompt_text.split(/ or /i);
                      const opt1 = parts[0]?.replace(/would you rather /i, '').trim();
                      const opt2 = parts.slice(1).join(' or ').trim();
                      return (
                        <span className="flex flex-col gap-6">
                          <span>{opt1.replaceAll('[Player]', displayCurrentRoastTarget?.name || 'them')}</span>
                          <span className="text-xl text-magenta-500 font-black uppercase tracking-[0.5em]">OR</span>
                          <span>{opt2.replaceAll('[Player]', displayCurrentRoastTarget?.name || 'them')}</span>
                        </span>
                      );
                    })() : (
                      displayCurrentPrompt.prompt_text.replaceAll('[Player]', displayCurrentRoastTarget?.name || 'them')
                    )
                  )}
                </motion.p>
                
                <div className="flex flex-col items-center gap-2 pt-12">
                   <span className="text-[8px] font-black uppercase tracking-widest text-white/20 mb-2">Override_Capacity</span>
                   {displaySkipsLeft > 0 ? (
                      <div className="flex gap-2">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className={cn(
                            "w-1.5 h-6 rounded-full transition-all duration-500",
                            i < displaySkipsLeft ? "bg-cyan-500 shadow-[0_0_10px_rgba(0,242,255,0.5)]" : "bg-white/10"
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
          {displayGameState === 'active' && !loading && (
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

              {isMultiplayer ? (
                <div className="flex gap-3 h-20 w-full items-center justify-center">
                  {/* Skip (Override) Button - only show if isMyTurn */}
                  {isMyTurn && (
                    <button
                      onClick={handleSkip}
                      disabled={displaySkipsLeft === 0}
                      className={cn("flex-1 h-full cyber-card rounded-[24px] font-black text-[8px] uppercase tracking-[0.3em] text-white/30 hover:text-white transition-all flex flex-col items-center justify-center gap-1", displaySkipsLeft === 0 && "opacity-30 cursor-not-allowed")}
                    >
                      <SkipForward className="w-4 h-4" /> 
                      <span>Override ({displaySkipsLeft})</span>
                    </button>
                  )}
                  
                  {/* Commit Turn Button for Host, otherwise status text */}
                  {isHost ? (
                    <button
                      onClick={handleNextTurn}
                      className={cn(
                        "relative overflow-hidden bg-white text-black rounded-[24px] font-black text-[12px] uppercase tracking-[0.4em] shadow-[0_20px_40px_rgba(255,255,255,0.15)] transition-all active:scale-95 flex items-center justify-center gap-2 group h-full",
                        isMyTurn ? "flex-[2]" : "w-full"
                      )}
                    >
                      <motion.div 
                        animate={{ x: ['-100%', '200%'] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                        className="absolute inset-y-0 w-20 bg-gradient-to-r from-transparent via-black/5 to-transparent skew-x-12"
                      />
                      <span className="relative z-10">Commit_Turn</span> <ChevronRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
                    </button>
                  ) : (
                    <div className={cn(
                      "h-full bg-white/5 border border-white/10 rounded-[24px] flex items-center justify-center px-6",
                      isMyTurn ? "flex-[2]" : "w-full"
                    )}>
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 animate-pulse text-center">
                        Waiting for Host to advance...
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex gap-3 h-20">
                  <button
                    onClick={handleSkip}
                    disabled={displaySkipsLeft === 0}
                    className={cn("flex-1 cyber-card rounded-[24px] font-black text-[8px] uppercase tracking-[0.3em] text-white/30 hover:text-white transition-all flex flex-col items-center justify-center gap-1", displaySkipsLeft === 0 && "opacity-30 cursor-not-allowed")}
                  >
                    <SkipForward className="w-4 h-4" /> 
                    <span>Override ({displaySkipsLeft})</span>
                  </button>
                  <button
                    onClick={handleNextTurn}
                    className="flex-[2] relative overflow-hidden bg-white text-black rounded-[24px] font-black text-[12px] uppercase tracking-[0.4em] shadow-[0_20px_40px_rgba(255,255,255,0.15)] transition-all active:scale-95 flex items-center justify-center gap-2 group"
                  >
                    <motion.div 
                      animate={{ x: ['-100%', '200%'] }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                      className="absolute inset-y-0 w-20 bg-gradient-to-r from-transparent via-black/5 to-transparent skew-x-12"
                    />
                    <span className="relative z-10">Commit_Turn</span> <ChevronRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </footer>

      {/* Floating emojis overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
        {floatingEmojis.map(emoji => (
          <motion.div
            key={emoji.id}
            initial={{ y: '100vh', x: `${emoji.x}%`, opacity: 1, scale: 0.8 }}
            animate={{ y: '-10vh', opacity: 0, scale: 1.5 }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="absolute text-4xl select-none"
          >
            {emoji.emoji}
          </motion.div>
        ))}
      </div>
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
