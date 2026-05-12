TRUNCATE TABLE prompts CASCADE;

INSERT INTO prompts (game, context, intensity, language, prompt_text, type) VALUES
-- TRUTH OR DARE
('truth_or_dare', 'all', 'chill', 'english', 'What is the most embarrassing thing in your room right now?', 'truth'),
('truth_or_dare', 'all', 'chill', 'english', 'Who was your first celebrity crush?', 'truth'),
('truth_or_dare', 'all', 'chill', 'english', 'Let the person to your left draw a mustache on your face with a pen.', 'dare'),
('truth_or_dare', 'all', 'chill', 'english', 'Do your best impression of a baby being born.', 'dare'),
('truth_or_dare', 'all', 'fun', 'english', 'What is the weirdest dream you have ever had?', 'truth'),
('truth_or_dare', 'all', 'fun', 'english', 'What is the biggest lie you ever told your parents?', 'truth'),
('truth_or_dare', 'all', 'fun', 'english', 'Call a random contact in your phone and sing Happy Birthday.', 'dare'),
('truth_or_dare', 'all', 'fun', 'english', 'Let the group look through your phone gallery for 30 seconds.', 'dare'),
('truth_or_dare', 'all', 'spicy', 'english', 'Who in this room do you think would be the best kisser?', 'truth'),
('truth_or_dare', 'all', 'spicy', 'english', 'What is your biggest turn-on?', 'truth'),
('truth_or_dare', 'all', 'spicy', 'english', 'Give a lap dance to someone of the group''s choosing.', 'dare'),
('truth_or_dare', 'all', 'spicy', 'english', 'Send a risky text to your crush right now.', 'dare'),

-- NEVER HAVE I EVER
('never_have_i_ever', 'all', 'chill', 'english', 'Never have I ever stayed up for 24 hours straight.', NULL),
('never_have_i_ever', 'all', 'chill', 'english', 'Never have I ever pretended to be sick to get out of plans.', NULL),
('never_have_i_ever', 'all', 'chill', 'english', 'Never have I ever dropped my phone in the toilet.', NULL),
('never_have_i_ever', 'all', 'fun', 'english', 'Never have I ever stalked an ex on social media from a fake account.', NULL),
('never_have_i_ever', 'all', 'fun', 'english', 'Never have I ever accidentally sent a text to the person it was about.', NULL),
('never_have_i_ever', 'all', 'fun', 'english', 'Never have I ever stolen something from a hotel.', NULL),
('never_have_i_ever', 'all', 'spicy', 'english', 'Never have I ever had a crush on a friend''s sibling.', NULL),
('never_have_i_ever', 'all', 'spicy', 'english', 'Never have I ever sent a nude photo.', NULL),
('never_have_i_ever', 'all', 'spicy', 'english', 'Never have I ever hooked up with a coworker.', NULL),
('never_have_i_ever', 'all', 'chaos', 'english', 'Never have I ever cheated on a partner.', NULL),
('never_have_i_ever', 'all', 'unhinged', 'english', 'Never have I ever committed a crime and gotten away with it.', NULL),

-- WOULD YOU RATHER
('would_you_rather', 'all', 'chill', 'english', 'Would you rather always have to sing instead of speaking, or dance instead of walking?', NULL),
('would_you_rather', 'all', 'chill', 'english', 'Would you rather be able to talk to animals or speak all human languages?', NULL),
('would_you_rather', 'all', 'fun', 'english', 'Would you rather have a permanently clogged nose or a piece of green food always stuck in your teeth?', NULL),
('would_you_rather', 'all', 'fun', 'english', 'Would you rather lose your keys or your cell phone?', NULL),
('would_you_rather', 'all', 'spicy', 'english', 'Would you rather have your search history made public, or your camera roll made public?', NULL),
('would_you_rather', 'all', 'spicy', 'english', 'Would you rather accidentally say "I love you" to a hookup, or call your partner your ex''s name?', NULL),

-- ROAST ROULETTE
('roast_roulette', 'all', 'chill', 'english', '[Player] looks like they remind the teacher to collect the homework.', NULL),
('roast_roulette', 'all', 'chill', 'english', '[Player] types with their index fingers only.', NULL),
('roast_roulette', 'all', 'fun', 'english', '[Player] looks like their favorite spice is flour.', NULL),
('roast_roulette', 'all', 'fun', 'english', '[Player] is the reason instructions are printed on shampoo bottles.', NULL),
('roast_roulette', 'all', 'spicy', 'english', '[Player] definitely practices kissing on their hand.', NULL),
('roast_roulette', 'all', 'spicy', 'english', '[Player] has the sex appeal of a wet mop.', NULL),

-- CONFESSION BOX
('confession_box', 'all', 'chill', 'english', 'Confess your weirdest childhood fear.', NULL),
('confession_box', 'all', 'chill', 'english', 'Confess a movie you secretly love but pretend to hate.', NULL),
('confession_box', 'all', 'fun', 'english', 'Confess the most ridiculous lie you''ve ever told.', NULL),
('confession_box', 'all', 'fun', 'english', 'Confess the pettiest reason you stopped talking to someone.', NULL),
('confession_box', 'all', 'spicy', 'english', 'Confess the most inappropriate place you''ve ever hooked up.', NULL),
('confession_box', 'all', 'spicy', 'english', 'Confess who in this room you would hook up with if there were no consequences.', NULL),

-- MOST LIKELY TO
('most_likely_to', 'all', 'chill', 'english', 'Who is most likely to win a Nobel Prize?', NULL),
('most_likely_to', 'all', 'chill', 'english', 'Who is most likely to become a crazy cat person?', NULL),
('most_likely_to', 'all', 'fun', 'english', 'Who is most likely to trip over their own feet?', NULL),
('most_likely_to', 'all', 'fun', 'english', 'Who is most likely to survive a zombie apocalypse?', NULL),
('most_likely_to', 'all', 'spicy', 'english', 'Who is most likely to get arrested on a night out?', NULL),
('most_likely_to', 'all', 'spicy', 'english', 'Who is most likely to steal someone''s partner?', NULL),

-- HINGLISH PROMPTS
('never_have_i_ever', 'all', 'chill', 'hinglish', 'Maine kabhi public mein gaana nahi gaya hai.', NULL),
('never_have_i_ever', 'all', 'fun', 'hinglish', 'Maine kabhi apne dost ki bandi pe line nahi mari.', NULL),
('never_have_i_ever', 'all', 'spicy', 'hinglish', 'Maine kabhi ex ko drunk call nahi kiya.', NULL),
('would_you_rather', 'all', 'chill', 'hinglish', 'Tumhe kya pasand hoga: hamesha garmi mein rehna ya hamesha thandi mein?', NULL),
('would_you_rather', 'all', 'fun', 'hinglish', 'Tumhe kya pasand hoga: phone khona ya wallet khona?', NULL),
('would_you_rather', 'all', 'spicy', 'hinglish', 'Tumhe kya pasand hoga: ex ke paas wapas jana ya akele marna?', NULL),
('roast_roulette', 'all', 'fun', 'hinglish', '[Player] ki shakal dekh ke lagta hai isne kabhi nahaya nahi.', NULL),
('most_likely_to', 'all', 'fun', 'hinglish', 'Kaun sabse pehle jail jayega?', NULL),
('truth_or_dare', 'all', 'fun', 'hinglish', 'Sabse ajeeb habit kya hai tumhari?', 'truth'),

-- TELGUISH PROMPTS
('never_have_i_ever', 'all', 'chill', 'telguish', 'Nenu eppudu class lo nidrapoledu.', NULL),
('never_have_i_ever', 'all', 'fun', 'telguish', 'Nenu eppudu na friend crush tho flirt cheyaledu.', NULL),
('never_have_i_ever', 'all', 'spicy', 'telguish', 'Nenu eppudu ex ki thagi call cheyaledu.', NULL),
('would_you_rather', 'all', 'fun', 'telguish', 'Nuvvu em prefer chesthav: phone pogottukovadam leda purse pogottukovadam?', NULL),
('roast_roulette', 'all', 'fun', 'telguish', '[Player] ki dressing sense assalu ledu.', NULL),
('most_likely_to', 'all', 'fun', 'telguish', 'Evaru mundu thirigi pelli cheskuntaru?', NULL),
('truth_or_dare', 'all', 'fun', 'telguish', 'Nee weirdest habit enti?', 'truth'),

-- FAILSAFES FOR UNHINGED/CHAOS TO PREVENT CRASHES
('never_have_i_ever', 'all', 'chaos', 'hinglish', 'Maine kabhi paise nahi churaye.', NULL),
('never_have_i_ever', 'all', 'unhinged', 'hinglish', 'Maine kabhi kisi ko maara nahi.', NULL),
('would_you_rather', 'all', 'chaos', 'hinglish', 'Aag mein jalna ya paani mein doobna?', NULL),
('would_you_rather', 'all', 'unhinged', 'hinglish', 'Zinda dafan hona ya hamesha akele rehna?', NULL),
('roast_roulette', 'all', 'chaos', 'hinglish', '[Player] insaan kam aur jaanwar zyada lagta hai.', NULL),
('roast_roulette', 'all', 'unhinged', 'hinglish', '[Player] ki shakal ek haadsa hai.', NULL),
('confession_box', 'all', 'chaos', 'hinglish', 'Sabse bada paap jo tumne kiya ho?', NULL),
('confession_box', 'all', 'unhinged', 'hinglish', 'Zindagi ka sabse dark secret?', NULL),
('most_likely_to', 'all', 'chaos', 'hinglish', 'Kaun duniya ko destroy karega?', NULL),
('most_likely_to', 'all', 'unhinged', 'hinglish', 'Kaun serial killer banega?', NULL),

('never_have_i_ever', 'all', 'chaos', 'telguish', 'Nenu eppudu dabbu dongalinchaledu.', NULL),
('never_have_i_ever', 'all', 'unhinged', 'telguish', 'Nenu eppudu evarini kottaledu.', NULL),
('would_you_rather', 'all', 'chaos', 'telguish', 'Neetilo munagadam leda nippulo kaladam?', NULL),
('would_you_rather', 'all', 'unhinged', 'telguish', 'Ontariga chavadam leda bathikundagane pathipettabadadam?', NULL),
('roast_roulette', 'all', 'chaos', 'telguish', '[Player] chusthe oka pedda mistake la unnadu.', NULL),
('roast_roulette', 'all', 'unhinged', 'telguish', '[Player] face oka disaster.', NULL),
('confession_box', 'all', 'chaos', 'telguish', 'Nee life lo chesina pedda thappu enti?', NULL),
('confession_box', 'all', 'unhinged', 'telguish', 'Nee dark secret enti?', NULL),
('most_likely_to', 'all', 'chaos', 'telguish', 'Evaru pedda criminal avtharu?', NULL),
('most_likely_to', 'all', 'unhinged', 'telguish', 'Evaru pranalu theestharu?', NULL);
