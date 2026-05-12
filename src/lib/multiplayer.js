import { supabase } from './supabase';

/**
 * Generates a random 6-character alphanumeric room code.
 */
function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Creates a new multiplayer room in the database.
 * The absolute source of truth starts here.
 */
export async function createRoom(hostUser) {
  const code = generateRoomCode();
  
  const payload = {
    session_code: code,
    mode: 'online',
    status: 'setup',
    context: 'mixed',
    intensity: 'fun',
    language: 'english'
  };
  
  if (hostUser?.id) {
    payload.host_id = hostUser.id;
  }

  // 1. Create the Session
  const { data: sessionData, error: sessionError } = await supabase
    .from('sessions')
    .insert([payload])
    .select()
    .single();

  if (sessionError) throw new Error(sessionError.message);

  // 2. Add the Host as the first Player
  const { data: playerData, error: playerError } = await supabase
    .from('players')
    .insert([{
      session_id: sessionData.id,
      name: hostUser.name,
      avatar_emoji: hostUser.avatar_emoji,
      is_online: true,
      turn_order: 0
    }])
    .select()
    .single();

  if (playerError) throw new Error(playerError.message);

  return { session: sessionData, hostPlayer: playerData };
}

/**
 * Validates the room code and joins the room if it's in the lobby state.
 */
export async function joinRoom(sessionCode, user) {
  // 1. Find the session
  const { data: sessionData, error: findError } = await supabase
    .from('sessions')
    .select('*')
    .eq('session_code', sessionCode.toUpperCase())
    .single();

  if (findError || !sessionData) {
    throw new Error('Room not found. Check the code and try again.');
  }

  if (sessionData.status !== 'setup') {
    throw new Error('Game is already in progress! Ask the host to return to the lobby.');
  }

  // 2. Count existing players to determine turn_order
  const { count, error: countError } = await supabase
    .from('players')
    .select('*', { count: 'exact', head: true })
    .eq('session_id', sessionData.id);

  if (countError) throw new Error('Failed to join room.');
  if (count >= 8) throw new Error('Room is full (Max 8 players).');

  // 3. Add this player to the room
  const { data: playerData, error: joinError } = await supabase
    .from('players')
    .insert([{
      session_id: sessionData.id,
      name: user.name,
      avatar_emoji: user.avatar_emoji,
      is_online: true,
      turn_order: count
    }])
    .select()
    .single();

  if (joinError) throw new Error(joinError.message);

  return { session: sessionData, player: playerData };
}

/**
 * The "One Hub" Subscription
 * This is the ONLY place in the entire app where we subscribe to Supabase Realtime.
 * It strictly returns a cleanup function to prevent memory leaks and zombie WebSockets.
 */
export function subscribeToRoom(sessionId, callbacks) {
  const { onSessionChange, onPlayersChange, onSyncState } = callbacks;

  const channel = supabase.channel(`room_${sessionId}`)
    // Listen for changes to the Session itself (turn changes, game state)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'sessions', filter: `id=eq.${sessionId}` },
      (payload) => {
        onSessionChange(payload.new);
      }
    )
    // Listen for changes to Players in this session (joining, leaving, scoring)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'players', filter: `session_id=eq.${sessionId}` },
      async () => {
        // When a player changes, we just fetch the whole sorted list to be safe and deterministic
        const { data } = await supabase
          .from('players')
          .select('*')
          .eq('session_id', sessionId)
          .order('turn_order', { ascending: true });
        
        if (data) onPlayersChange(data);
      }
    )
    // Listen for ephemeral game state updates (Broadcast)
    .on('broadcast', { event: 'SYNC_STATE' }, (payload) => {
      if (onSyncState) onSyncState(payload.payload);
    })
    .subscribe();

  // Return the strict Cleanup Function
  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Pushes an atomic update to the session state (The Bouncer)
 */
export async function updateRoomState(sessionId, updates) {
  const { error } = await supabase
    .from('sessions')
    .update(updates)
    .eq('id', sessionId);
    
  if (error) {
    console.error("Update failed:", error);
    throw new Error('Failed to sync game state.');
  }
}

/**
 * Broadcasts ephemeral game state (turns, prompts) without hitting the database.
 * Extremely fast, zero-cost scaling.
 */
export async function broadcastState(sessionId, statePayload) {
  const channel = supabase.channel(`room_${sessionId}`);
  await channel.send({
    type: 'broadcast',
    event: 'SYNC_STATE',
    payload: statePayload
  });
}
