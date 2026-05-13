import { supabase } from './supabase'

export async function createLocalSession({
  context,
  intensity,
  language,
  playlist,
  roundsPerGame,
  hostId,
  shuffledGames
}) {
  const sessionCode = generateCode()

  const { data: session, error } = await supabase
    .from('sessions')
    .insert({
      session_code: sessionCode,
      mode: 'local',
      context,
      intensity,
      language,
      playlist: playlist,
      shuffled_games: shuffledGames, // Adding this column
      rounds_per_game: roundsPerGame,
      status: 'active',
      host_id: hostId
    })
    .select()
    .single()

  if (error) throw error
  return session
}

export async function addPlayersToSession(sessionId, playerNames, emojis) {
  const players = playerNames.map((name, index) => ({
    session_id: sessionId,
    name: name.trim(),
    avatar_emoji: emojis[index] || '🎮',
    turn_order: index
  }))

  const { data, error } = await supabase
    .from('players')
    .insert(players)
    .select()

  if (error) throw error
  return data
}

export function getNextPlayerIndex(currentIndex, totalPlayers) {
  return (currentIndex + 1) % totalPlayers
}

export function getCurrentGame(playlist, gameIndex) {
  return playlist[gameIndex] || null
}

export function generateCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export async function updateSessionState(sessionId, updates) {
  const { error } = await supabase
    .from('sessions')
    .update(updates)
    .eq('id', sessionId)

  if (error) throw error
}

export async function completeSession(sessionId) {
  await updateSessionState(sessionId, {
    status: 'completed',
    completed_at: new Date().toISOString()
  })
}
