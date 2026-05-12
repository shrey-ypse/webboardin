TRUNCATE TABLE prompts CASCADE;

INSERT INTO prompts (game, context, intensity, language, prompt_text, type) VALUES
-- TRUTH OR DARE (English)
('truth_or_dare', 'all', 'chill', 'english', 'What is the most useful thing you own?', 'truth'),
('truth_or_dare', 'all', 'chill', 'english', 'Which celebrity would you want to be friends with?', 'truth'),
('truth_or_dare', 'all', 'chill', 'english', 'Do your best impression of a famous person.', 'dare'),
('truth_or_dare', 'all', 'chill', 'english', 'Give someone in the room a high-five.', 'dare'),
('truth_or_dare', 'all', 'fun', 'english', 'What is the weirdest dream you’ve ever had?', 'truth'),
('truth_or_dare', 'all', 'fun', 'english', 'If you could swap lives with someone here for a day, who would it be?', 'truth'),
('truth_or_dare', 'all', 'fun', 'english', 'Show the group the last thing you searched for on your phone.', 'dare'),
('truth_or_dare', 'all', 'fun', 'english', 'Let someone else send a text to any of your contacts.', 'dare'),
('truth_or_dare', 'all', 'spicy', 'english', 'Who was your first crush and why did you like them?', 'truth'),
('truth_or_dare', 'all', 'spicy', 'english', 'What is your biggest "guilty pleasure" in a relationship?', 'truth'),
('truth_or_dare', 'all', 'spicy', 'english', 'Whisper a secret about yourself to the person on your right.', 'dare'),
('truth_or_dare', 'all', 'spicy', 'english', 'Post a selfie on your story with the caption "Feeling cute."', 'dare'),

-- NEVER HAVE I EVER (English)
('never_have_i_ever', 'all', 'chill', 'english', 'Never have I ever stayed up for 24 hours straight.', NULL),
('never_have_i_ever', 'all', 'chill', 'english', 'Never have I ever broken a bone.', NULL),
('never_have_i_ever', 'all', 'fun', 'english', 'Never have I ever lied to get out of a date.', NULL),
('never_have_i_ever', 'all', 'fun', 'english', 'Never have I ever snooped through someone’s phone.', NULL),
('never_have_i_ever', 'all', 'spicy', 'english', 'Never have I ever had a crush on a friend’s sibling.', NULL),
('never_have_i_ever', 'all', 'spicy', 'english', 'Never have I ever sent a risky text and regretted it immediately.', NULL),

-- WOULD YOU RATHER (English)
('would_you_rather', 'all', 'chill', 'english', 'Would you rather always have to sing instead of speaking or dance instead of walking?', NULL),
('would_you_rather', 'all', 'chill', 'english', 'Would you rather be able to talk to animals or speak every human language?', NULL),
('would_you_rather', 'all', 'fun', 'english', 'Would you rather lose your phone for a week or your wallet for a week?', NULL),
('would_you_rather', 'all', 'fun', 'english', 'Would you rather never be able to eat pizza again or never be able to eat burgers again?', NULL),

-- ROAST ROULETTE (English)
('roast_roulette', 'all', 'chill', 'english', '[Player] looks like the type of person who asks the teacher for extra homework.', NULL),
('roast_roulette', 'all', 'fun', 'english', '[Player]’s fashion sense is like a hardware store—lots of tools but nothing works together.', NULL),
('roast_roulette', 'all', 'spicy', 'english', 'If being "basic" was a crime, [Player] would be serving a life sentence.', NULL),

-- CONFESSION BOX (English)
('confession_box', 'all', 'chill', 'english', 'Confess: What is a movie that everyone loves but you actually hate?', NULL),
('confession_box', 'all', 'fun', 'english', 'Confess: Have you ever faked being sick to avoid going to a social event?', NULL),
('confession_box', 'all', 'spicy', 'english', 'Confess: Who is the most attractive person you’ve ever met through an app?', NULL),

-- MOST LIKELY TO (English)
('most_likely_to', 'all', 'chill', 'english', 'Who is most likely to win a reality TV show?', NULL),
('most_likely_to', 'all', 'fun', 'english', 'Who is most likely to spend all their money on something stupid?', NULL),
('most_likely_to', 'all', 'spicy', 'english', 'Who is most likely to have a secret second family?', NULL),

-- HINGLISH EXAMPLES (Natural Phrasing)
('truth_or_dare', 'all', 'fun', 'hinglish', 'Sabse ajeeb habit kya hai tumhari?', 'truth'),
('truth_or_dare', 'all', 'fun', 'hinglish', 'Kisi ko call karke "Happy Birthday" gao, chahe unka birthday na ho.', 'dare'),
('never_have_i_ever', 'all', 'spicy', 'hinglish', 'Maine kabhi apne ex ko drunk call nahi kiya.', NULL),
('most_likely_to', 'all', 'fun', 'hinglish', 'Kaun sabse pehle jail jayega?', NULL),

-- TELGUISH EXAMPLES (Natural Phrasing)
('truth_or_dare', 'all', 'fun', 'telguish', 'Nee weirdest habit enti?', 'truth'),
('most_likely_to', 'all', 'fun', 'telguish', 'Evaru mundu thirigi pelli cheskuntaru?', NULL);
