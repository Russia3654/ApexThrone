-- Admin record
INSERT INTO admins (first_name, last_name, email, username, password)
VALUES ('russia', '3654', 'Russia@example.test', 'admin', '$2y$10$qwPov1..X.folnSWjJy4ReRWsDEfmgNqe.QD64UwpwtIIVJprhq3O');

-- Core pages record
INSERT INTO pages (menu_name, slug, `position`, visible, status)
VALUES 
    ('Rules & FAQ', 'rules', 1, 1, 'published'),
    ('About', 'about', 2, 1, 'published'),
    ('Contact Us', 'contact', 3, 1, 'published');

-- Game records
INSERT INTO games (name, team_size)
VALUES
    ('Valorant', 5),
    ('League of Legends', 5),
    ('Counter-Strike 2', 5),
    ('Dota 2', 5),
    ('Fortnite', 4);

-- ---------------------------------------------------------------
-- Demo content. Load on an empty database only: usernames, team names and
-- slugs are unique, so running it twice fails.
-- Order follows the foreign keys: subpages, subjects, users, teams, members,
-- tournaments, registrations.
-- ---------------------------------------------------------------

-- 0. Demo password for the five demo users. Create the hash once, then paste it below:
--    php -r "echo password_hash('your-demo-password', PASSWORD_BCRYPT);"
SET @demo_hash = '$2y$10$x.oT6VCId1k/BpVZFnDhEex5cP0jTlaktdIApR2byXAHAHoXElG5K';


-- 1. Subpages of Rules & FAQ (one level only, so the parent is a core page)
INSERT INTO pages (parent_ID, menu_name, slug, `position`, visible, status)
SELECT ID, 'Code of Conduct', 'code-of-conduct', 1, 1, 'published' FROM pages WHERE slug = 'rules';

INSERT INTO pages (parent_ID, menu_name, slug, `position`, visible, status)
SELECT ID, 'Tournament format', 'tournament-format', 2, 1, 'published' FROM pages WHERE slug = 'rules';


-- 2. Subjects. Text rules: "- " starts a bullet, "1. " a numbered line, a blank line ends a block.
INSERT INTO subjects (page_ID, menu_name, `position`, visible, content, status)
VALUES
    ((SELECT ID FROM pages WHERE slug = 'rules'), 'How do I register a team?', 1, 1,
     '1. Create an account.\n2. Create a team and choose your game.\n3. Wait for an admin to approve the team.\n4. Invite your players with a link.\n\nOnly the captain of an approved team can register for a tournament.',
     'published'),
    ((SELECT ID FROM pages WHERE slug = 'rules'), 'How many players are in a team?', 2, 1,
     'Each game sets the team size: five players for Valorant, League of Legends, Counter-Strike 2 and Dota 2, four for Fortnite. The captain counts as one player.',
     'published'),
    ((SELECT ID FROM pages WHERE slug = 'rules'), 'Can I play in more than one team?', 3, 1,
     'Yes. One account can belong to several teams, for example one team per game.',
     'published'),
    ((SELECT ID FROM pages WHERE slug = 'rules'), 'How do invitations work?', 4, 1,
     'The captain of an approved team creates an invitation link and sends it to the player by hand. The link works once and expires after seven days.\n\nThe player opens it, signs in or creates an account, and joins the team.',
     'published'),
    ((SELECT ID FROM pages WHERE slug = 'about'), 'Who we are', 1, 1,
     'ApexThrone is the university esports league. We organize friendly tournaments for students in five games, from first-year teams to veterans.',
     'published'),
    ((SELECT ID FROM pages WHERE slug = 'about'), 'Our mission', 2, 1,
     '- Give every student a place to compete.\n- Keep tournaments fair, simple and free to enter.\n- Build a community around games, on and off the screen.',
     'published'),
    ((SELECT ID FROM pages WHERE slug = 'contact'), 'Email', 1, 1,
     'Write to esports@university.example. We answer within two working days.',
     'published'),
    ((SELECT ID FROM pages WHERE slug = 'contact'), 'Where to find us', 2, 1,
     'Student center, room 214. Open on weekdays from 12:00 to 14:00.',
     'published'),
    ((SELECT ID FROM pages WHERE slug = 'code-of-conduct'), 'Respect and fair play', 1, 1,
     '- Treat every player, captain and organizer with respect.\n- No cheating, no exploits, no impersonation.\n- Insults and harassment end in a ban from the league.\n- The organizers decide in case of a dispute.',
     'published'),
    ((SELECT ID FROM pages WHERE slug = 'tournament-format'), 'How a tournament runs', 1, 1,
     '1. Registration is open until the day before the start.\n2. Only approved teams of the right game can enter.\n3. The organizers publish the schedule on the tournament page.\n4. Teams play their matches and the best team takes the throne.',
     'published');


-- 3. Demo users (all share the demo password hash from step 0)
INSERT INTO users (username, password)
VALUES
    ('demo_alex', @demo_hash),
    ('demo_sam', @demo_hash),
    ('demo_jordan', @demo_hash),
    ('demo_riley', @demo_hash),
    ('demo_casey', @demo_hash);


-- 4. Teams: three approved, one pending, one rejected, one per game
INSERT INTO teams (name, game_ID, owner_ID, status)
VALUES
    ('Night Owls', (SELECT ID FROM games WHERE name = 'Valorant'),
     (SELECT ID FROM users WHERE username = 'demo_alex'), 'approved'),
    ('Rift Wardens', (SELECT ID FROM games WHERE name = 'League of Legends'),
     (SELECT ID FROM users WHERE username = 'demo_sam'), 'approved'),
    ('Site Takers', (SELECT ID FROM games WHERE name = 'Counter-Strike 2'),
     (SELECT ID FROM users WHERE username = 'demo_jordan'), 'approved'),
    ('Ancient Guard', (SELECT ID FROM games WHERE name = 'Dota 2'),
     (SELECT ID FROM users WHERE username = 'demo_riley'), 'pending'),
    ('Storm Surge', (SELECT ID FROM games WHERE name = 'Fortnite'),
     (SELECT ID FROM users WHERE username = 'demo_casey'), 'rejected');


-- 5. Members: the owner is the captain (no label), invited players carry the invitation label.
-- Team sizes: five players, four for Fortnite. One account sits in several teams on purpose.
INSERT INTO team_members (team_ID, user_ID, role, label)
VALUES
    ((SELECT ID FROM teams WHERE name = 'Night Owls'), (SELECT ID FROM users WHERE username = 'demo_alex'), 'captain', NULL),
    ((SELECT ID FROM teams WHERE name = 'Night Owls'), (SELECT ID FROM users WHERE username = 'demo_sam'), 'player', 'micha'),
    ((SELECT ID FROM teams WHERE name = 'Night Owls'), (SELECT ID FROM users WHERE username = 'demo_jordan'), 'player', 'Jordan'),
    ((SELECT ID FROM teams WHERE name = 'Night Owls'), (SELECT ID FROM users WHERE username = 'demo_riley'), 'player', 'Riley'),
    ((SELECT ID FROM teams WHERE name = 'Rift Wardens'), (SELECT ID FROM users WHERE username = 'demo_sam'), 'captain', NULL),
    ((SELECT ID FROM teams WHERE name = 'Rift Wardens'), (SELECT ID FROM users WHERE username = 'demo_alex'), 'player', 'Alex'),
    ((SELECT ID FROM teams WHERE name = 'Rift Wardens'), (SELECT ID FROM users WHERE username = 'demo_casey'), 'player', 'Casey'),
    ((SELECT ID FROM teams WHERE name = 'Site Takers'), (SELECT ID FROM users WHERE username = 'demo_jordan'), 'captain', NULL),
    ((SELECT ID FROM teams WHERE name = 'Site Takers'), (SELECT ID FROM users WHERE username = 'demo_riley'), 'player', 'Riley'),
    ((SELECT ID FROM teams WHERE name = 'Site Takers'), (SELECT ID FROM users WHERE username = 'demo_casey'), 'player', 'Casey'),
    ((SELECT ID FROM teams WHERE name = 'Ancient Guard'), (SELECT ID FROM users WHERE username = 'demo_riley'), 'captain', NULL),
    ((SELECT ID FROM teams WHERE name = 'Storm Surge'), (SELECT ID FROM users WHERE username = 'demo_casey'), 'captain', NULL);


-- 6. Tournaments: dates are relative to the day the seed is loaded, so they never go stale.
-- Three upcoming, one past (for "Past tournaments"), one draft (visible to admins only).
INSERT INTO tournaments (name, game_ID, description, start_date, max_teams, status)
VALUES
    ('Winter Cup', (SELECT ID FROM games WHERE name = 'Valorant'),
     'The first Valorant cup of the season. Single elimination, best of one.',
     DATE_ADD(CURDATE(), INTERVAL 14 DAY), 8, 'published'),
    ('Rift Clash', (SELECT ID FROM games WHERE name = 'League of Legends'),
     'Five against five on Summoner''s Rift. Bring your full roster.',
     DATE_ADD(CURDATE(), INTERVAL 21 DAY), 8, 'published'),
    ('Counter-Strike Open', (SELECT ID FROM games WHERE name = 'Counter-Strike 2'),
     'An open Counter-Strike 2 tournament for every university team.',
     DATE_ADD(CURDATE(), INTERVAL 30 DAY), 16, 'published'),
    ('Autumn Cup', (SELECT ID FROM games WHERE name = 'Valorant'),
     'The autumn Valorant cup. It is over, the results are with the organizers.',
     DATE_SUB(CURDATE(), INTERVAL 30 DAY), 8, 'published'),
    ('Spring Invitational', (SELECT ID FROM games WHERE name = 'Dota 2'),
     'Planned for next spring. Not announced yet.',
     DATE_ADD(CURDATE(), INTERVAL 60 DAY), 8, 'draft');


-- 7. Registrations: only approved teams, only of the tournament's game, never above max_teams
INSERT INTO tournament_registrations (tournament_ID, team_ID)
VALUES
    ((SELECT ID FROM tournaments WHERE name = 'Winter Cup'), (SELECT ID FROM teams WHERE name = 'Night Owls')),
    ((SELECT ID FROM tournaments WHERE name = 'Autumn Cup'), (SELECT ID FROM teams WHERE name = 'Night Owls')),
    ((SELECT ID FROM tournaments WHERE name = 'Rift Clash'), (SELECT ID FROM teams WHERE name = 'Rift Wardens')),
    ((SELECT ID FROM tournaments WHERE name = 'Counter-Strike Open'), (SELECT ID FROM teams WHERE name = 'Site Takers'));
