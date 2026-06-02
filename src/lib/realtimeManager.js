import { supabase } from './supabase';

/**
 * Robust manager for Supabase Realtime Channels.
 * Handles Postgres changes, Presence (online status), and Broadcasts (ephemeral events).
 */
export function subscribeToMultiplayerRoom(sessionId, user, callbacks) {
  const {
    onSessionChange,
    onPlayersChange,
    onGameStateChange,
    onPresenceChange,
    onReaction,
    onStatusChange
  } = callbacks;

  const channelName = `room_${sessionId}`;
  const channel = supabase.channel(channelName, {
    config: {
      presence: {
        key: user.id || user.name
      }
    }
  });

  // 1. Listen for sessions changes (e.g. status setups, host re-assignment)
  channel.on(
    'postgres_changes',
    { event: '*', schema: 'public', table: 'sessions', filter: `id=eq.${sessionId}` },
    (payload) => {
      if (onSessionChange && payload.new) {
        onSessionChange(payload.new);
      }
    }
  );

  // 2. Listen for players changes (e.g. scores, new joins)
  channel.on(
    'postgres_changes',
    { event: '*', schema: 'public', table: 'players', filter: `session_id=eq.${sessionId}` },
    async () => {
      if (onPlayersChange) {
        // Fetch full player roster to keep order deterministic
        const { data, error } = await supabase
          .from('players')
          .select('*')
          .eq('session_id', sessionId)
          .order('turn_order', { ascending: true });

        if (!error && data) {
          onPlayersChange(data);
        }
      }
    }
  );

  // 3. Listen for game_state updates (e.g. active prompt changes, choice updates)
  channel.on(
    'postgres_changes',
    { event: '*', schema: 'public', table: 'game_state', filter: `session_id=eq.${sessionId}` },
    (payload) => {
      if (onGameStateChange && payload.new) {
        onGameStateChange(payload.new);
      }
    }
  );

  // 4. Presence Syncing (for tracking who is actively connected on the page)
  channel.on('presence', { event: 'sync' }, () => {
    const state = channel.presenceState();
    const activePlayers = [];
    Object.keys(state).forEach((key) => {
      const presences = state[key];
      if (presences && presences.length > 0) {
        activePlayers.push(presences[0]); // Take the latest presence metadata
      }
    });
    if (onPresenceChange) {
      onPresenceChange(activePlayers);
    }
  });

  // 5. Real-time Ephemeral Reactions Broadcast
  channel.on('broadcast', { event: 'REACTION' }, (payload) => {
    if (onReaction && payload.payload) {
      onReaction(payload.payload);
    }
  });

  // 6. Listen for connection status changes
  channel.subscribe(async (status) => {
    if (onStatusChange) {
      onStatusChange(status);
    }

    if (status === 'SUBSCRIBED') {
      // Track our own presence details on subscribe
      await channel.track({
        id: user.id || user.name,
        name: user.name,
        avatar_emoji: user.avatar_emoji || '🎮',
        online_at: new Date().toISOString()
      });
    }
  });

  // Returns strict cleanup function to prevent memory leaks and zombie socket loops
  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Broadcasts a reaction to all players in the room.
 */
export async function broadcastReaction(sessionId, reactionData) {
  const channel = supabase.channel(`room_${sessionId}`);
  await channel.send({
    type: 'broadcast',
    event: 'REACTION',
    payload: reactionData
  });
}
