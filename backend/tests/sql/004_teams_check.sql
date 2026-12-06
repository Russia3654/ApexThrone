-- Checks for 004_teams.sql and the games in the seed files.
-- Run from the project root: mysql -u root -p --table apexthrone < backend/tests/sql/004_teams_check.sql
-- Test rows are rolled back at the end. Every row of the final table must say PASS (15 rows).
-- The IGNORE statements are meant to be refused by the database: warnings are expected.

DROP TEMPORARY TABLE IF EXISTS check_results;
CREATE TEMPORARY TABLE check_results (
  name   VARCHAR(80) NOT NULL,
  result VARCHAR(4)  NOT NULL
) ENGINE=MEMORY; -- not transactional, so ROLLBACK cannot erase the results

START TRANSACTION;

-- test data: two users, one game, two teams
INSERT INTO users (username, password) VALUES ('check_owner', 'x');
SET @owner = LAST_INSERT_ID();
INSERT INTO users (username, password) VALUES ('check_player', 'x');
SET @player = LAST_INSERT_ID();
INSERT INTO games (name, team_size) VALUES ('check game', 5);
SET @game = LAST_INSERT_ID();
INSERT INTO teams (name, game_ID, owner_ID) VALUES ('check team one', @game, @owner);
SET @team1 = LAST_INSERT_ID();
INSERT INTO teams (name, game_ID, owner_ID) VALUES ('check team two', @game, @owner);
SET @team2 = LAST_INSERT_ID();
INSERT INTO team_members (team_ID, user_ID) VALUES (@team1, @player);
INSERT INTO invitations (team_ID, label, token_hash, expires_at)
VALUES (@team1, 'check', REPEAT('a', 64), '2030-01-01 00:00:00');

-- 1. defaults
INSERT INTO check_results
SELECT 'defaults: team pending, member is player, invitation unused',
       IF((SELECT `status` FROM teams WHERE ID = @team1) = 'pending'
          AND (SELECT role FROM team_members WHERE team_ID = @team1) = 'player'
          AND (SELECT used_at FROM invitations WHERE team_ID = @team1) IS NULL, 'PASS', 'FAIL');

-- 2. unique username
INSERT IGNORE INTO users (username, password) VALUES ('check_owner', 'y');
INSERT INTO check_results
SELECT 'a username cannot be used twice', IF(COUNT(*) = 1, 'PASS', 'FAIL')
FROM users WHERE username = 'check_owner';

-- 3. unique team name
INSERT IGNORE INTO teams (name, game_ID, owner_ID) VALUES ('check team one', @game, @owner);
INSERT INTO check_results
SELECT 'a team name cannot be used twice', IF(COUNT(*) = 1, 'PASS', 'FAIL')
FROM teams WHERE name = 'check team one';

-- 4. once per team
INSERT IGNORE INTO team_members (team_ID, user_ID) VALUES (@team1, @player);
INSERT INTO check_results
SELECT 'a person cannot join the same team twice', IF(COUNT(*) = 1, 'PASS', 'FAIL')
FROM team_members WHERE team_ID = @team1 AND user_ID = @player;

-- 5. several teams
INSERT IGNORE INTO team_members (team_ID, user_ID) VALUES (@team2, @player);
INSERT INTO check_results
SELECT 'a person can be in several teams', IF(COUNT(*) = 2, 'PASS', 'FAIL')
FROM team_members WHERE user_ID = @player;

-- 6. a team needs an existing game and owner
INSERT IGNORE INTO teams (name, game_ID, owner_ID) VALUES ('check no game', 4294967295, @owner);
INSERT IGNORE INTO teams (name, game_ID, owner_ID) VALUES ('check no owner', @game, 4294967295);
INSERT INTO check_results
SELECT 'a team with an unknown game or owner is refused', IF(COUNT(*) = 0, 'PASS', 'FAIL')
FROM teams WHERE name IN ('check no game', 'check no owner');

-- 7. a game in use stays
DELETE IGNORE FROM games WHERE ID = @game;
INSERT INTO check_results
SELECT 'a game used by a team cannot be deleted', IF(COUNT(*) = 1, 'PASS', 'FAIL')
FROM games WHERE ID = @game;

-- 8. an owner stays
DELETE IGNORE FROM users WHERE ID = @owner;
INSERT INTO check_results
SELECT 'a user who owns a team cannot be deleted', IF(COUNT(*) = 1, 'PASS', 'FAIL')
FROM users WHERE ID = @owner;

-- 9. unique token
INSERT IGNORE INTO invitations (team_ID, label, token_hash, expires_at)
VALUES (@team2, 'check copy', REPEAT('a', 64), '2030-01-01 00:00:00');
INSERT INTO check_results
SELECT 'an invitation token cannot be used twice', IF(COUNT(*) = 1, 'PASS', 'FAIL')
FROM invitations WHERE token_hash = REPEAT('a', 64);

-- 10. deleting a team cleans up after it
DELETE FROM teams WHERE ID = @team1;
INSERT INTO check_results
SELECT 'deleting a team removes its members and invitations',
       IF((SELECT COUNT(*) FROM team_members WHERE team_ID = @team1) = 0
          AND (SELECT COUNT(*) FROM invitations WHERE team_ID = @team1) = 0, 'PASS', 'FAIL');

-- 11. deleting a player removes the memberships
DELETE FROM users WHERE ID = @player;
INSERT INTO check_results
SELECT 'deleting a user removes their memberships', IF(COUNT(*) = 0, 'PASS', 'FAIL')
FROM team_members WHERE user_ID = @player;

ROLLBACK;

-- 12. structure: each foreign key column has exactly the type of the column it points to
INSERT INTO check_results
SELECT 'the 5 foreign keys have matching column types', IF(COUNT(*) = 5, 'PASS', 'FAIL')
FROM information_schema.KEY_COLUMN_USAGE k
JOIN information_schema.COLUMNS child
  ON child.TABLE_SCHEMA = k.TABLE_SCHEMA AND child.TABLE_NAME = k.TABLE_NAME
 AND child.COLUMN_NAME = k.COLUMN_NAME
JOIN information_schema.COLUMNS parent
  ON parent.TABLE_SCHEMA = k.TABLE_SCHEMA AND parent.TABLE_NAME = k.REFERENCED_TABLE_NAME
 AND parent.COLUMN_NAME = k.REFERENCED_COLUMN_NAME
WHERE k.TABLE_SCHEMA = DATABASE()
  AND k.TABLE_NAME IN ('teams', 'team_members', 'invitations')
  AND k.REFERENCED_TABLE_NAME IS NOT NULL
  AND child.COLUMN_TYPE = parent.COLUMN_TYPE;

-- 13. delete rules
INSERT INTO check_results
SELECT 'delete rules: teams RESTRICT, members and invitations CASCADE',
       IF(COUNT(*) = 5, 'PASS', 'FAIL')
FROM information_schema.KEY_COLUMN_USAGE k
JOIN information_schema.REFERENTIAL_CONSTRAINTS r
  ON r.CONSTRAINT_SCHEMA = k.CONSTRAINT_SCHEMA AND r.CONSTRAINT_NAME = k.CONSTRAINT_NAME
WHERE k.TABLE_SCHEMA = DATABASE()
  AND (k.TABLE_NAME, k.COLUMN_NAME, r.DELETE_RULE) IN (
    ('teams', 'game_ID', 'RESTRICT'),
    ('teams', 'owner_ID', 'RESTRICT'),
    ('team_members', 'team_ID', 'CASCADE'),
    ('team_members', 'user_ID', 'CASCADE'),
    ('invitations', 'team_ID', 'CASCADE'));

-- 14. only used_at may be empty
INSERT INTO check_results
SELECT 'only invitations.used_at allows NULL',
       IF(COUNT(*) = 1 AND MAX(TABLE_NAME) = 'invitations' AND MAX(COLUMN_NAME) = 'used_at', 'PASS', 'FAIL')
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME IN ('users', 'games', 'teams', 'team_members', 'invitations')
  AND IS_NULLABLE = 'YES';

-- 15. the games from the seed files
INSERT INTO check_results
SELECT 'at least 5 games, each with a team size of 1 or more',
       IF(COUNT(*) >= 5 AND MIN(team_size) >= 1, 'PASS', 'FAIL')
FROM games;

SELECT * FROM check_results;
