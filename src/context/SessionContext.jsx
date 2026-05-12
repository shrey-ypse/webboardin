import React, { createContext, useContext, useState, useEffect } from 'react';
import { subscribeToRoom } from '../lib/multiplayer';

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

  useEffect(() => {
    if (currentUser) localStorage.setItem('vibe_vault_user', JSON.stringify(currentUser));
    if (session) localStorage.setItem('vibe_vault_session', JSON.stringify(session));
    else localStorage.removeItem('vibe_vault_session');
    
    if (players && players.length > 0) localStorage.setItem('vibe_vault_players', JSON.stringify(players));
    else localStorage.removeItem('vibe_vault_players');

    if (customPrompts && customPrompts.length > 0) localStorage.setItem('vibe_vault_custom_prompts', JSON.stringify(customPrompts));
    else localStorage.removeItem('vibe_vault_custom_prompts');

    localStorage.setItem('vibe_vault_player_idx', currentPlayerIndex.toString());
    localStorage.setItem('vibe_vault_game_idx', currentGameIndex.toString());
    localStorage.setItem('vibe_vault_round', currentRound.toString());
    localStorage.setItem('vibe_vault_state', gameState);
    localStorage.setItem('vibe_vault_turns', turnsTaken.toString());
    localStorage.setItem('vibe_vault_jokes', jokesSeen.toString());
    localStorage.setItem('vibe_vault_skips', skipsLeft.toString());
    
    if (currentPrompt) localStorage.setItem('vibe_vault_current_prompt', JSON.stringify(currentPrompt));
    else localStorage.removeItem('vibe_vault_current_prompt');
    
    if (currentRoastTarget) localStorage.setItem('vibe_vault_roast_target', JSON.stringify(currentRoastTarget));
    else localStorage.removeItem('vibe_vault_roast_target');

    localStorage.setItem('vibe_vault_settings', JSON.stringify(settings));

  }, [currentUser, session, players, customPrompts, currentPlayerIndex, currentGameIndex, currentRound, gameState, turnsTaken, jokesSeen, skipsLeft, currentPrompt, currentRoastTarget, settings]);

  // Global Realtime Subscription
  useEffect(() => {
    if (!session?.id) return;

    const unsubscribe = subscribeToRoom(session.id, {
      onSessionChange: (newSession) => {
        setSession(prev => ({ ...prev, ...newSession }));
      },
      onPlayersChange: (newPlayers) => {
        setPlayers(newPlayers);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [session?.id]);

  const value = {
    session,
    setSession,
    players,
    setPlayers,
    customPrompts,
    setCustomPrompts,
    currentPlayerIndex,
    setCurrentPlayerIndex,
    currentGameIndex,
    setCurrentGameIndex,
    currentRound,
    setCurrentRound,
    gameState,
    setGameState,
    turnsTaken,
    setTurnsTaken,
    jokesSeen,
    setJokesSeen,
    skipsLeft,
    setSkipsLeft,
    currentPrompt,
    setCurrentPrompt,
    currentRoastTarget,
    setCurrentRoastTarget,
    currentUser,
    setCurrentUser,
    settings,
    setSettings,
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
