import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { subscribeToMultiplayerRoom } from '../lib/realtimeManager';

const SessionContext = createContext();

export function SessionProvider({ children }) {
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_player_idx');
    return saved ? parseInt(saved) : 0;
  });
  const [currentGameIndex, setCurrentGameIndex] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_game_idx');
    return saved ? parseInt(saved) : 0;
  });
  const [currentRound, setCurrentRound] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_round');
    return saved ? parseInt(saved) : 1;
  });
  const [gameState, setGameState] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_state');
    return saved || 'setup';
  });
  const [turnsTaken, setTurnsTaken] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_turns');
    return saved ? parseInt(saved) : 0;
  });
  const [jokesSeen, setJokesSeen] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_jokes');
    return saved ? parseInt(saved) : 0;
  });
  const [skipsLeft, setSkipsLeft] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_skips');
    return saved ? parseInt(saved) : 3;
  });
  const [currentPrompt, setCurrentPrompt] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_current_prompt');
    return saved ? JSON.parse(saved) : null;
  });
  const [currentRoastTarget, setCurrentRoastTarget] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_roast_target');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_settings');
    return saved ? JSON.parse(saved) : { sfx: true, haptics: true };
  });

  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_session');
    return saved ? JSON.parse(saved) : null;
  });

  const [players, setPlayers] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_players');
    return saved ? JSON.parse(saved) : [];
  });

  const [customPrompts, setCustomPrompts] = useState(() => {
    const saved = localStorage.getItem('vibe_vault_custom_prompts');
    return saved ? JSON.parse(saved) : [];
  });

  // Multiplayer database helper to push states
  const syncToSupabase = async (updatedFields) => {
    if (!session || session.mode !== 'online') return;

    try {
      const { data } = await supabase
        .from('game_state')
        .select('*')
        .eq('session_id', session.id)
        .single();

      const currentStateData = data?.state_data || {};
      const newStateData = { ...currentStateData, ...updatedFields };

      const dbUpdates = {
        state_data: newStateData,
        updated_at: new Date().toISOString()
      };

      if (updatedFields.currentPlayerIndex !== undefined) {
        const nextPlayer = players[updatedFields.currentPlayerIndex];
        if (nextPlayer) dbUpdates.current_player_id = nextPlayer.id;
      }
      if (updatedFields.currentPrompt !== undefined) {
        dbUpdates.current_prompt_id = updatedFields.currentPrompt?.id || null;
      }
      if (updatedFields.currentRound !== undefined) {
        dbUpdates.current_round = updatedFields.currentRound;
      }

      await supabase
        .from('game_state')
        .update(dbUpdates)
        .eq('session_id', session.id);
    } catch (err) {
      console.error("Multiplayer state sync failed:", err);
    }
  };

  // Wrapped State Setters for online synchronization
  const updatePlayerIndex = (val) => {
    setCurrentPlayerIndex((prev) => {
      const nextVal = typeof val === 'function' ? val(prev) : val;
      if (session?.mode === 'online') syncToSupabase({ currentPlayerIndex: nextVal });
      return nextVal;
    });
  };

  const updateGameIndex = (val) => {
    setCurrentGameIndex((prev) => {
      const nextVal = typeof val === 'function' ? val(prev) : val;
      if (session?.mode === 'online') syncToSupabase({ currentGameIndex: nextVal });
      return nextVal;
    });
  };

  const updateRound = (val) => {
    setCurrentRound((prev) => {
      const nextVal = typeof val === 'function' ? val(prev) : val;
      if (session?.mode === 'online') syncToSupabase({ currentRound: nextVal });
      return nextVal;
    });
  };

  const updateGameState = (val) => {
    setGameState((prev) => {
      const nextVal = typeof val === 'function' ? val(prev) : val;
      if (session?.mode === 'online') syncToSupabase({ gameState: nextVal });
      return nextVal;
    });
  };

  const updateTurnsTaken = (val) => {
    setTurnsTaken((prev) => {
      const nextVal = typeof val === 'function' ? val(prev) : val;
      if (session?.mode === 'online') syncToSupabase({ turnsTaken: nextVal });
      return nextVal;
    });
  };

  const updateJokesSeen = (val) => {
    setJokesSeen((prev) => {
      const nextVal = typeof val === 'function' ? val(prev) : val;
      if (session?.mode === 'online') syncToSupabase({ jokesSeen: nextVal });
      return nextVal;
    });
  };

  const updateSkipsLeft = (val) => {
    setSkipsLeft((prev) => {
      const nextVal = typeof val === 'function' ? val(prev) : val;
      if (session?.mode === 'online') syncToSupabase({ skipsLeft: nextVal });
      return nextVal;
    });
  };

  const updatePrompt = (val) => {
    setCurrentPrompt((prev) => {
      const nextVal = typeof val === 'function' ? val(prev) : val;
      if (session?.mode === 'online') syncToSupabase({ currentPrompt: nextVal });
      return nextVal;
    });
  };

  const updateRoastTarget = (val) => {
    setCurrentRoastTarget((prev) => {
      const nextVal = typeof val === 'function' ? val(prev) : val;
      if (session?.mode === 'online') syncToSupabase({ currentRoastTarget: nextVal });
      return nextVal;
    });
  };

  const [connectionStatus, setConnectionStatus] = useState('CONNECTED');

  const sessionRef = React.useRef(session);
  const playersRef = React.useRef(players);
  const currentUserRef = React.useRef(currentUser);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    playersRef.current = players;
  }, [players]);

  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  // Real-time Multiplayer Subscriptions Effect
  useEffect(() => {
    if (!session?.id || session.mode !== 'online' || !currentUser) return;

    const cleanup = subscribeToMultiplayerRoom(
      session.id,
      currentUser,
      {
        onSessionChange: (updatedSession) => {
          setSession((prev) => ({ ...prev, ...updatedSession }));
        },
        onPlayersChange: (updatedPlayers) => {
          setPlayers(updatedPlayers);
        },
        onGameStateChange: (gameStateRow) => {
          const stateData = gameStateRow.state_data || {};
          if (stateData.currentPlayerIndex !== undefined) setCurrentPlayerIndex(stateData.currentPlayerIndex);
          if (stateData.currentGameIndex !== undefined) setCurrentGameIndex(stateData.currentGameIndex);
          if (stateData.currentRound !== undefined) setCurrentRound(stateData.currentRound);
          if (stateData.gameState !== undefined) setGameState(stateData.gameState);
          if (stateData.turnsTaken !== undefined) setTurnsTaken(stateData.turnsTaken);
          if (stateData.jokesSeen !== undefined) setJokesSeen(stateData.jokesSeen);
          if (stateData.skipsLeft !== undefined) setSkipsLeft(stateData.skipsLeft);
          if (stateData.currentPrompt !== undefined) setCurrentPrompt(stateData.currentPrompt);
          if (stateData.currentRoastTarget !== undefined) setCurrentRoastTarget(stateData.currentRoastTarget);
        },
        onPresenceChange: (presenceUsers) => {
          setPlayers((prev) => {
            const currentPlayersList = prev || [];
            const updatedPlayers = currentPlayersList.map(p => ({
              ...p,
              is_online: presenceUsers.some(pres => pres.name === p.name || pres.id === p.id || pres.id === p.profile_id)
            }));

            // Host Reassignment Check
            const currentSession = sessionRef.current;
            if (currentSession) {
              const currentHostId = currentSession.host_id;
              const isHostOnline = presenceUsers.some(pres => pres.id === currentHostId);
              
              if (!isHostOnline && updatedPlayers.length > 0) {
                const onlinePlayers = updatedPlayers.filter(p => p.is_online);
                if (onlinePlayers.length > 0) {
                  const sortedOnline = [...onlinePlayers].sort((a, b) => a.turn_order - b.turn_order);
                  const nominee = sortedOnline[0];
                  const currentMe = currentUserRef.current;
                  const isMeNominee = currentMe && (nominee.name === currentMe.name || nominee.profile_id === currentMe.id);
                  
                  if (isMeNominee && nominee.profile_id && nominee.profile_id !== currentHostId) {
                    // Delay slightly to prevent duplicate writes
                    setTimeout(async () => {
                      try {
                        const { error } = await supabase
                          .from('sessions')
                          .update({ host_id: nominee.profile_id })
                          .eq('id', currentSession.id);
                        if (!error) {
                          console.log("Successfully reassigned host to:", nominee.name);
                        }
                      } catch (err) {
                        console.error("Host reassignment failed:", err);
                      }
                    }, 1500);
                  }
                }
              }
            }

            return updatedPlayers;
          });
        },
        onReaction: (reactionData) => {
          window.dispatchEvent(new CustomEvent('multiplayer-reaction', { detail: reactionData }));
        },
        onStatusChange: (status) => {
          if (status === 'SUBSCRIBED') {
            setConnectionStatus('CONNECTED');
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            setConnectionStatus('CONNECTING');
          } else if (status === 'CLOSED') {
            setConnectionStatus('DISCONNECTED');
          }
        }
      }
    );

    return () => {
      cleanup();
    };
  }, [session?.id, currentUser]);

  useEffect(() => {
    if (currentUser) localStorage.setItem('vibe_vault_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    if (session) localStorage.setItem('vibe_vault_session', JSON.stringify(session));
    else localStorage.removeItem('vibe_vault_session');
  }, [session]);

  useEffect(() => {
    if (players && players.length > 0) localStorage.setItem('vibe_vault_players', JSON.stringify(players));
    else localStorage.removeItem('vibe_vault_players');
  }, [players]);

  useEffect(() => {
    localStorage.setItem('vibe_vault_player_idx', currentPlayerIndex.toString());
    localStorage.setItem('vibe_vault_game_idx', currentGameIndex.toString());
    localStorage.setItem('vibe_vault_round', currentRound.toString());
    localStorage.setItem('vibe_vault_state', gameState);
  }, [currentPlayerIndex, currentGameIndex, currentRound, gameState]);

  useEffect(() => {
    localStorage.setItem('vibe_vault_turns', turnsTaken.toString());
    localStorage.setItem('vibe_vault_jokes', jokesSeen.toString());
    localStorage.setItem('vibe_vault_skips', skipsLeft.toString());
  }, [turnsTaken, jokesSeen, skipsLeft]);

  useEffect(() => {
    if (currentPrompt) localStorage.setItem('vibe_vault_current_prompt', JSON.stringify(currentPrompt));
    else localStorage.removeItem('vibe_vault_current_prompt');
  }, [currentPrompt]);

  useEffect(() => {
    if (currentRoastTarget) localStorage.setItem('vibe_vault_roast_target', JSON.stringify(currentRoastTarget));
    else localStorage.removeItem('vibe_vault_roast_target');
  }, [currentRoastTarget]);

  useEffect(() => {
    localStorage.setItem('vibe_vault_settings', JSON.stringify(settings));
  }, [settings]);

  const value = {
    session,
    setSession,
    players,
    setPlayers,
    customPrompts,
    setCustomPrompts,
    currentPlayerIndex,
    setCurrentPlayerIndex: updatePlayerIndex,
    currentGameIndex,
    setCurrentGameIndex: updateGameIndex,
    currentRound,
    setCurrentRound: updateRound,
    gameState,
    setGameState: updateGameState,
    turnsTaken,
    setTurnsTaken: updateTurnsTaken,
    jokesSeen,
    setJokesSeen: updateJokesSeen,
    skipsLeft,
    setSkipsLeft: updateSkipsLeft,
    currentPrompt,
    setCurrentPrompt: updatePrompt,
    currentRoastTarget,
    setCurrentRoastTarget: updateRoastTarget,
    currentUser,
    setCurrentUser,
    settings,
    setSettings,
    isMultiplayer: session?.mode === 'online',
    isHost: session?.mode === 'online' ? (session.host_id === currentUser?.id) : true,
    connectionStatus,
    updateOnlineSessionSettings: async (sessionId, updates) => {
      const { error } = await supabase
        .from('sessions')
        .update(updates)
        .eq('id', sessionId);
      return { error };
    },
    syncMultiplayerState: syncToSupabase,
    resetSession: () => {
      setSession(null);
      setPlayers([]);
      setCurrentPlayerIndex(0);
      setCurrentGameIndex(0);
      setCurrentRound(1);
      setGameState('setup');
      setTurnsTaken(0);
      setJokesSeen(0);
      setSkipsLeft(3);
      setCurrentPrompt(null);
      setCurrentRoastTarget(null);
      // Clear persistence
      const keys = [
        'vibe_vault_session', 'vibe_vault_players', 'vibe_vault_player_idx', 
        'vibe_vault_game_idx', 'vibe_vault_round', 'vibe_vault_state', 
        'vibe_vault_turns', 'vibe_vault_jokes', 'vibe_vault_skips',
        'vibe_vault_current_prompt', 'vibe_vault_roast_target'
      ];
      keys.forEach(k => localStorage.removeItem(k));
    },
    terminateSession: () => {
      setSession(null);
      setPlayers([]);
      setCurrentPlayerIndex(0);
      setCurrentGameIndex(0);
      setCurrentRound(1);
      setGameState('setup');
      setTurnsTaken(0);
      setJokesSeen(0);
      setSkipsLeft(3);
      setCurrentPrompt(null);
      setCurrentRoastTarget(null);
      
      // Clear persistence except user
      const keys = [
        'vibe_vault_session', 'vibe_vault_players', 'vibe_vault_player_idx', 
        'vibe_vault_game_idx', 'vibe_vault_round', 'vibe_vault_state', 
        'vibe_vault_turns', 'vibe_vault_jokes', 'vibe_vault_skips',
        'vibe_vault_current_prompt', 'vibe_vault_roast_target'
      ];
      keys.forEach(k => localStorage.removeItem(k));
    },
    logout: () => {
      setSession(null);
      setPlayers([]);
      setCurrentPlayerIndex(0);
      setCurrentGameIndex(0);
      setCurrentRound(1);
      setGameState('setup');
      setTurnsTaken(0);
      setJokesSeen(0);
      setSkipsLeft(3);
      setCurrentPrompt(null);
      setCurrentRoastTarget(null);
      setCurrentUser(null);
      localStorage.clear();
    }
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}
