import { supabase } from './supabase'

const FALLBACK_PROMPTS = {
  truth_or_dare: {
    truth: [
      "What's the most embarrassing thing you've done this week?",
      "What's a secret you've never told anyone in this group?",
      "Who here do you secretly find most annoying?",
      "What's the biggest lie you've told your parents?",
      "What's your most embarrassing childhood memory?"
    ],
    dare: [
      "Do your best impression of someone in this group",
      "Let the group go through your camera roll for 30 seconds",
      "Call a random contact and sing Happy Birthday",
      "Speak only in questions for the next 2 rounds",
      "Show the last meme you sent to someone"
    ]
  },
  never_have_i_ever: [
    "Never have I ever lied to get out of plans",
    "Never have I ever stalked someone's profile for more than an hour",
    "Never have I ever sent a text to the wrong person",
    "Never have I ever pretended to be busy to avoid someone",
    "Never have I ever fallen asleep during an exam"
  ],
  would_you_rather: [
    "Would you rather lose your phone or lose your wallet?",
    "Would you rather always be 10 minutes late or 20 minutes early?",
    "Would you rather know when you'll die or how you'll die?",
    "Would you rather have unlimited money but no friends or best friends but no money?",
    "Would you rather only eat your favourite food forever or never eat it again?"
  ],
  roast_roulette: [
    "If [Player] was a meme which one would they be and why?",
    "What would [Player]'s Wikipedia page say in the first sentence?",
    "If [Player] was a food item what would they be and why?",
    "What app best describes [Player]'s entire personality?",
    "Write a one star Amazon review of [Player]"
  ],
  confession_box: [
    "I have a folder of screenshots I should probably delete",
    "I've memorized someone's schedule without meaning to",
    "I've rehearsed conversations in my head that never happened",
    "I've pretended to understand something I completely didn't",
    "I've checked if someone was online then didn't message them"
  ],
  most_likely_to: [
    "Most likely to become famous for something ridiculous",
    "Most likely to accidentally text the wrong person something embarrassing",
    "Most likely to still be awake at 4AM doing nothing",
    "Most likely to start a business that actually works",
    "Most likely to cry at a movie they said they wouldn't"
  ]
}

function getFallbackPrompt(game, type = null) {
  const pool = FALLBACK_PROMPTS[game]
  if (!pool) return { prompt_text: "What's the most interesting thing about you that nobody knows?" }
  if (game === 'truth_or_dare' && type) {
    const prompts = pool[type] || pool.truth
    return { prompt_text: prompts[Math.floor(Math.random() * prompts.length)] }
  }
  const prompts = Array.isArray(pool) ? pool : pool.truth
  return { prompt_text: prompts[Math.floor(Math.random() * prompts.length)] }
}

export async function getNextPrompt({
  sessionId,
  game,
  context,
  intensity,
  language,
  type = null,
  customPrompts = [],
  _retryCount = 0
}) {

  // 1. Chance to pick a custom prompt if provided
  if (customPrompts.length > 0 && Math.random() < 0.20) {
    return {
      id: `custom-${Math.random().toString(36).substr(2, 9)}`,
      prompt_text: customPrompts[Math.floor(Math.random() * customPrompts.length)],
      game: game,
      intensity: intensity,
      language: language,
      is_custom: true
    };
  }

  // Prevent infinite loops
  if (_retryCount > 10) {
    return {
      id: 'fallback-safe',
      prompt_text: "Protocol Error: Prompt database unreachable or exhausted. Take a drink and pass the phone.",
      game: game,
      intensity: 'chill',
      language: 'english'
    };
  }

  try {
    // Step 1: Get ALL used prompt IDs for this session
    const { data: usedData } = await supabase
      .from('used_prompts')
      .select('prompt_id')
      .eq('session_id', sessionId)

    const usedIds = usedData?.map(u => u.prompt_id) || []

    // Step 2: Build query for available prompts
    let query = supabase
      .from('prompts')
      .select('*')
      .eq('game', game)
      .eq('intensity', intensity)
      .eq('language', language)
      .in('context', [context, 'all'])

    // All prompts are now free
    // Filter by type for truth_or_dare
    if (type) {
      query = query.eq('type', type)
    }

    // Exclude used prompts - limit to last 100 to avoid URL length issues
    if (usedIds.length > 0) {
      const idsToExclude = usedIds.slice(-100);
      query = query.not('id', 'in', `(${idsToExclude.join(',')})`)
    }

    const { data: available, error } = await query

    if (error) {
      console.error('Database query error:', error)
      throw error
    }

    // Step 3: If exhausted — Try fallback or reset
    if (!available || available.length === 0) {
      console.warn(`No prompts found for ${game} at ${intensity} in ${language}. Fallback attempt ${_retryCount}...`);
      
      // Fallback 1: Try adjacent intensities
      const allIntensities = ['unhinged', 'chaos', 'spicy', 'fun', 'chill'];
      let currentIndex = allIntensities.indexOf(intensity);
      
      // Try to find ANY intensity that has prompts
      if (currentIndex !== -1) {
        // Fall back "down" first
        if (currentIndex < allIntensities.length - 1) {
          return getNextPrompt({ 
            sessionId, game, context, 
            intensity: allIntensities[currentIndex + 1],
            language, type, customPrompts, _retryCount: _retryCount + 1 
          });
        } 
        // Then try falling back "up" to 'fun' if we hit the bottom
        else if (intensity !== 'fun') {
          return getNextPrompt({ 
            sessionId, game, context, 
            intensity: 'fun',
            language, type, customPrompts, _retryCount: _retryCount + 1 
          });
        }
      }
      
      // Fallback 2: Fallback to English
      if (language !== 'english') {
        return getNextPrompt({ 
          sessionId, game, context, intensity, language: 'english', type, 
          customPrompts, _retryCount: _retryCount + 1 
        });
      }
      
      // Fallback 3: Reset history for this session if still no luck
      if (_retryCount < 8) {
        await supabase
          .from('used_prompts')
          .delete()
          .eq('session_id', sessionId);

        return getNextPrompt({ 
          sessionId, game, context, intensity: 'fun', language: 'english', type, 
          customPrompts, _retryCount: _retryCount + 1 
        });
      }
      
      return getFallbackPrompt(game, type);
    }

    // Step 4: Pick random prompt
    const prompt = available[Math.floor(Math.random() * available.length)]

    // Step 5: Mark as used
    if (prompt.id && !prompt.id.toString().startsWith('custom-')) {
      await supabase
        .from('used_prompts')
        .insert({
          session_id: sessionId,
          prompt_id: prompt.id,
          was_skipped: false
        })

      // Step 6: Increment usage counter
      await supabase
        .from('prompts')
        .update({ times_used: (prompt.times_used || 0) + 1 })
        .eq('id', prompt.id)
    }

    return prompt

  } catch (error) {
    console.error('Prompt engine error:', error)
    return getFallbackPrompt(game, type)
  }
}

export async function skipPrompt({ sessionId, promptId }) {
  if (!promptId || promptId.toString().startsWith('custom-')) return;
  
  await supabase
    .from('used_prompts')
    .update({ was_skipped: true })
    .eq('session_id', sessionId)
    .eq('prompt_id', promptId);

  // Increment skip counter on prompt
  const { data: current } = await supabase.from('prompts').select('times_skipped').eq('id', promptId).single();
  await supabase
    .from('prompts')
    .update({ times_skipped: (current?.times_skipped || 0) + 1 })
    .eq('id', promptId)
}

export function selectRoastTarget(players, currentPlayerIndex) {
  if (!players || players.length < 2) return null;
  const otherPlayers = players.filter((_, index) => index !== currentPlayerIndex)
  return otherPlayers[Math.floor(Math.random() * otherPlayers.length)]
}

export const recordReaction = async ({ sessionId, promptId, playerId, reaction }) => {
  if (!promptId || !playerId || promptId.toString().startsWith('custom-')) return null;
  
  const { data, error } = await supabase
    .from('prompt_reactions')
    .insert([{
      session_id: sessionId,
      prompt_id: promptId,
      player_id: playerId,
      reaction: reaction
    }]);

  if (error) {
    console.error('Error recording reaction:', error);
    return null;
  }
  return data;
};
