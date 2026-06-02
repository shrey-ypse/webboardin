import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { useMultiplayer } from '../context/MultiplayerContext';
import { subscribeToMultiplayerRoom } from '../lib/realtimeManager';
import { updateRoomState } from '../lib/multiplayer';
import { supabase } from '../lib/supabase';
import { sounds } from '../lib/audio';
import { Users, Play, LogOut, Copy, Check, QrCode, Crown, Wifi, WifiOff } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { cn } from '../lib/helpers';

export default function OnlineLobby() {
  const navigate = useNavigate();
  const { session, setSession, players, setPlayers, currentUser } = useSession();
  const { roomCode, isMultiplayer } = useMultiplayer();

  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [onlinePresences, setOnlinePresences] = useState([]);
  const [networkStatus, setNetworkStatus] = useState('SUBSCRIBING');

  const isHost = session?.host_id === currentUser?.id;
  const joinUrl = `${window.location.origin}/join-room?code=${session?.session_code}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=00f2ff&bgcolor=050507&data=${encodeURIComponent(joinUrl)}`;

  // Protect route
  useEffect(() => {
    if (!session || !session.session_code || !currentUser) {
      navigate('/dashboard');
    }
  }, [session, currentUser, navigate]);

  // Subscribe to Realtime Updates (Sessions, Players, Presence)
  useEffect(() => {
    if (!session?.id || !currentUser) return;

    sounds.success();
    
    // Subscribe using our robust realtimeManager
    const cleanup = subscribeToMultiplayerRoom(
      session.id,
      currentUser,
      {
        onSessionChange: (updatedSession) => {
          setSession(prev => ({ ...prev, ...updatedSession }));
        },
        onPlayersChange: (updatedPlayers) => {
          setPlayers(updatedPlayers);
        },
        onGameStateChange: (gameState) => {
          // Sync any game_state changes to general context if needed
        },
        onPresenceChange: (presenceList) => {
          setOnlinePresences(presenceList);
        },
        onReaction: () => {},
        onStatusChange: (status) => {
          setNetworkStatus(status);
        }
      }
    );

    return () => {
      cleanup();
    };
  }, [session?.id, currentUser, setSession, setPlayers]);

  // Sync Game start transitions
  useEffect(() => {
    if (session?.status === 'active') {
      toast.success("Host is preparing the session!");
      if (isHost) {
        navigate('/setup', { state: { fromOnline: true } });
      }
    } else if (session?.status === 'playing') {
      toast.success("Arcade Session Initiated!");
      navigate('/session');
    }
  }, [session?.status, isHost, navigate]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(session?.session_code);
    setCopied(true);
    sounds.tap();
    setTimeout(() => setCopied(false), 2000);
    toast.success("Room code copied!");
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Join my VibeVault Arcade Night!',
      text: `Join my online vibe room using code: ${session?.session_code}`,
      url: joinUrl
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        handleCopyCode();
      }
    } else {
      handleCopyCode();
    }
  };

  const handleLeaveRoom = async () => {
    if (window.confirm("Disconnect from multiplayer room?")) {
      try {
        sounds.tap();
        // Remove player record
        await supabase
          .from('players')
          .delete()
          .match({ session_id: session.id, name: currentUser.name });

        // Reset local context session state
        setSession(null);
        setPlayers([]);
        navigate('/dashboard');
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleStartGame = async () => {
    if (players.length < 2) {
      toast.error("Multiplayer requires at least 2 active players to sync!");
      return;
    }

    setLoading(true);
    sounds.success();
    try {
      // Set status to 'active' -> Host configures setup parameters next
      await updateRoomState(session.id, { status: 'active' });
    } catch (err) {
      toast.error("Failed to start session.");
      setLoading(false);
    }
  };

  if (!session) return null;

  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col p-6 pt-safe pb-safe relative overflow-x-hidden">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-60 pointer-events-none" />

      {/* Header Controls */}
      <header className="flex items-center justify-between z-10 relative mb-8">
        <button 
          onClick={handleLeaveRoom}
          className="px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl font-black text-[9px] uppercase tracking-widest flex items-center gap-2 hover:bg-red-500/20 transition-all duration-300"
        >
          <LogOut className="w-4 h-4" /> Disconnect
        </button>

        <div className="flex items-center gap-4">
          {/* Diagnostic Sync indicator */}
          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
            {networkStatus === 'SUBSCRIBED' ? (
              <>
                <Wifi className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span className="font-black text-[7px] text-cyan-400 tracking-widest uppercase">SYNCED</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-red-500" />
                <span className="font-black text-[7px] text-red-400 tracking-widest uppercase">CONNECTING</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
            <Users className="w-4 h-4 text-white/40" />
            <span className="font-bold text-sm">{players.length}/10</span>
          </div>
        </div>
      </header>

      {/* Main Room Layout */}
      <main className="flex-1 flex flex-col items-center justify-center z-10 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl w-full items-center">
          
          {/* Room QR Code Panel */}
          <div className="flex flex-col items-center text-center space-y-4">
            <p className="text-white/50 font-black uppercase tracking-[0.4em] text-xs">Room Code</p>
            <button 
              onClick={handleShare}
              className="group relative glass-card rounded-[40px] p-8 vibe-glow hover:border-cyan-500/50 transition-all active:scale-95 bg-black/40 border border-white/5"
            >
              <h1 className="text-6xl md:text-7xl font-black tracking-[0.1em] text-white">
                {session.session_code}
              </h1>
              <div className="absolute -top-4 -right-4 w-10 h-10 bg-cyan-500 text-black rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-12 transition-all">
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </div>
            </button>
            
            {/* Visual QR Code Image */}
            <div className="w-44 h-44 rounded-3xl p-4 bg-[#050507] border border-cyan-400/20 flex items-center justify-center shadow-[0_0_40px_rgba(0,242,255,0.1)] relative group overflow-hidden">
              <img 
                src={qrCodeUrl} 
                alt="Scan to Join" 
                className="w-full h-full object-contain filter brightness-125"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
            <p className="text-white/30 text-[8px] font-black tracking-widest uppercase">TAP ROOM CODE OR SCAN QR TO INVITE SQUAD</p>
          </div>

          {/* Roster of joined players */}
          <div className="space-y-4">
            <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-white/40 font-mono">Squad_Roster</h3>
            <div className="grid grid-cols-2 gap-4">
              <AnimatePresence>
                {players.map((p) => {
                  const isPlayerOnline = onlinePresences.some(
                    pres => pres.name === p.name || pres.id === p.id
                  );
                  const isPlayerHost = session.host_id === p.profile_id || p.turn_order === 0;

                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, scale: 0.8, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className={cn(
                        "flex items-center gap-3 p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden bg-white/[0.02]",
                        isPlayerOnline ? "border-white/10" : "border-white/5 opacity-50"
                      )}
                    >
                      <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl shadow-md relative">
                        {p.avatar_emoji}
                        {isPlayerHost && (
                          <div className="absolute -top-2 -left-2 bg-amber-500 text-black p-0.5 rounded-md shadow-md">
                            <Crown className="w-3 h-3 fill-current" />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black truncate text-white/80 uppercase tracking-widest">{p.name}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <div className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            isPlayerOnline ? "bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(0,242,255,0.8)]" : "bg-white/10"
                          )} />
                          <span className="text-[6px] font-black uppercase tracking-wider text-white/30">
                            {isPlayerOnline ? "ONLINE" : "OFFLINE"}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {/* Empty Slots */}
                {Array.from({ length: Math.max(0, 8 - players.length) }).map((_, i) => (
                  <div 
                    key={`empty-${i}`}
                    className="flex items-center gap-3 p-4 rounded-2xl border border-dashed border-white/5 opacity-25"
                  >
                    <div className="w-12 h-12 rounded-xl border border-dashed border-white/10 flex items-center justify-center text-sm font-mono text-white/20">
                      ?
                    </div>
                    <span className="text-[8px] font-black uppercase text-white/10 tracking-widest">Awaiting Entity...</span>
                  </div>
                ))}
              </AnimatePresence>
            </div>
          </div>

        </div>
      </main>

      {/* Lobby Footer Start Actions */}
      <footer className="z-10 relative mt-8">
        <div className="max-w-xl mx-auto">
          {isHost ? (
            <button
              onClick={handleStartGame}
              disabled={loading || players.length < 2}
              className="w-full h-20 bg-gradient-to-r from-cyan-500 via-magenta-500 to-violet-600 rounded-[32px] font-black text-lg text-white flex items-center justify-center gap-3 shadow-[0_15px_40px_rgba(0,242,255,0.25)] disabled:opacity-50 disabled:grayscale transition-all active:scale-95 uppercase tracking-widest"
            >
              {loading ? 'Initializing game parameters...' : 'Start Game Night'} <Play className="w-5 h-5 fill-current" />
            </button>
          ) : (
            <div className="w-full h-20 bg-white/5 border border-white/10 rounded-[32px] flex items-center justify-center">
              <p className="font-black text-white/40 animate-pulse text-xs tracking-widest uppercase">
                {session.status === 'active' ? "Host is selecting the game parameters..." : "Waiting for host to sync..."}
              </p>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
