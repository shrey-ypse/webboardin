import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { createRoom as dbCreateRoom, joinRoom as dbJoinRoom } from '../lib/multiplayer';
import { subscribeToMultiplayerRoom } from '../lib/realtimeManager';
import { toast } from 'react-hot-toast';

const MultiplayerContext = createContext();

export function MultiplayerProvider({ children }) {
  const [roomCode, setRoomCode] = useState(null);
  const [onlinePresence, setOnlinePresence] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('DISCONNECTED');
  const [isMultiplayer, setIsMultiplayer] = useState(false);

  const createOnlineRoom = async (currentUser) => {
    try {
      const { session, hostPlayer } = await dbCreateRoom(currentUser);
      
      // Attempt to initialize game_state table row for the new session
      const { error: stateError } = await supabase
        .from('game_state')
        .insert([{
          session_id: session.id,
          current_round: 1,
          prompt_revealed: false,
          state_data: {
            currentPlayerIndex: 0,
            currentGameIndex: 0,
            gameState: 'setup',
            turnsTaken: 0,
            jokesSeen: 0,
            skipsLeft: 3,
            currentPrompt: null,
            currentRoastTarget: null
          }
        }]);

      if (stateError) {
        console.warn("game_state insert error (might be auto-created by database trigger):", stateError.message);
      }

      setRoomCode(session.session_code);
      setIsMultiplayer(true);
      return { session, hostPlayer };
    } catch (err) {
      console.error(err);
      toast.error("Failed to create room.");
      throw err;
    }
  };

  const joinOnlineRoom = async (code, currentUser) => {
    try {
      const { session, player } = await dbJoinRoom(code, currentUser);
      setRoomCode(session.session_code);
      setIsMultiplayer(true);
      return { session, player };
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to join room.");
      throw err;
    }
  };

  const value = {
    roomCode,
    setRoomCode,
    onlinePresence,
    setOnlinePresence,
    connectionStatus,
    setConnectionStatus,
    isMultiplayer,
    setIsMultiplayer,
    createOnlineRoom,
    joinOnlineRoom
  };

  return (
    <MultiplayerContext.Provider value={value}>
      {children}
    </MultiplayerContext.Provider>
  );
}

export function useMultiplayer() {
  const context = useContext(MultiplayerContext);
  if (!context) {
    throw new Error('useMultiplayer must be used within a MultiplayerProvider');
  }
  return context;
}
