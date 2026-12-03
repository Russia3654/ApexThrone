-- Checks for 005_tournaments.sql.
-- Run from the project root: mysql -u root -p --table apexthrone < backend/tests/sql/005_tournaments_check.sql
-- Test rows are rolled back at the end. Every row of the final table must say PASS (9 rows).
-- The IGNORE statements are meant to be refused by the database: warnings are expected.

DROP TEMPORARY TABLE IF EXISTS check_results;
CREATE TEMPORARY TABLE check_results (
  name   VARCHAR(80) NOT NULL,
  result VARCHAR(4)  NOT NULL
) ENGINE=MEMORY; -- not transactional, so ROLLBACK cannot erase the results

START TRANSACTION;

-- test data: one owner, one game, two teams, two tournaments, one registration
INSERT INTO users (username, password) VALUES ('check_owner', 'x');
SET @owner = LAST_INSERT_ID();
INSERT INTO games (name, team_size) VALUES ('check game', 5);
SET @game = LAST_INSERT_ID();
INSERT INTO teams (name, game_ID, owner_ID) VALUES ('check team one', @game, @owner);
SET @team1 = LAST_INSERT_ID();
INSERT INTO teams (name, game_ID, owner_ID) VALUES ('check team two', @game, @owner);
SET @team2 = LAST_INSERT_ID();
INSERT INTO tournaments (name, game_ID, description, start_date, max_teams)
VALUES ('check cup one', @game, 'first', '2030-01-01', 8);
SET @cup1 = LAST_INSERT_ID();
INSERT INTO tournaments (name, game_ID, description, start_date, max_teams)
VALUES ('check cup two', @game, 'second', '2030-02-01', 8);
SET @cup2 = LAST_INSERT_ID();
INSERT INTO tournament_registrations (tournament_ID, team_ID) VALUES (@cup1, @team1);

-- 1. defaults
INSERT INTO check_results
SELECT 'defaults: a new tournament is a draft and has a creation time',
       IF((SELECT `status` FROM tournaments WHERE ID = @cup1) = 'draft'
          AND (SELECT created_at FROM tournaments WHERE ID = @cup1) IS NOT NULL, 'PASS', 'FAIL');

-- 2. a tournament needs an existing game
INSERT IGNORE INTO tournaments (name, game_ID, description, start_date, max_teams)
VALUES ('check ghost cup', 999999999, 'x', '2030-03-01', 8);
INSERT INTO check_results
SELECT 'a tournament needs an existing game', IF(COUNT(*) = 0, 'PASS', 'FAIL')
FROM tournaments WHERE name = 'check ghost cup';

-- 3. a game with tournaments cannot be deleted
DELETE IGNORE FROM games WHERE ID = @game;
INSERT INTO check_results
SELECT 'a game that has tournaments cannot be deleted', IF(COUNT(*) = 1, 'PASS', 'FAIL')
FROM games WHERE ID = @game;

-- 4. once per tournament
INSERT IGNORE INTO tournament_registrations (tournament_ID, team_ID) VALUES (@cup1, @team1);
INSERT INTO check_results
SELECT 'a team cannot register twice for the same tournament', IF(COUNT(*) = 1, 'PASS', 'FAIL')
FROM tournament_registrations WHERE tournament_ID = @cup1 AND team_ID = @team1;

-- 5. several tournaments, several teams
INSERT IGNORE INTO tournament_registrations (tournament_ID, team_ID) VALUES (@cup2, @team1);
INSERT IGNORE INTO tournament_registrations (tournament_ID, team_ID) VALUES (@cup1, @team2);
INSERT INTO check_results
SELECT 'a team can enter several tournaments and a tournament holds several teams',
       IF(COUNT(*) = 3, 'PASS', 'FAIL')
FROM tournament_registrations WHERE tournament_ID IN (@cup1, @cup2);

-- 6. a registration needs an existing tournament and an existing team
INSERT IGNORE INTO tournament_registrations (tournament_ID, team_ID) VALUES (999999999, @team1);
INSERT IGNORE INTO tournament_registrations (tournament_ID, team_ID) VALUES (@cup2, 999999999);
INSERT INTO check_results
SELECT 'a registration needs an existing tournament and an existing team',
       IF(COUNT(*) = 3, 'PASS', 'FAIL')
FROM tournament_registrations WHERE tournament_ID IN (@cup1, @cup2);

-- 7. deleting a tournament deletes its registrations
DELETE FROM tournaments WHERE ID = @cup2;
INSERT INTO check_results
SELECT 'deleting a tournament deletes its registrations', IF(COUNT(*) = 0, 'PASS', 'FAIL')
FROM tournament_registrations WHERE tournament_ID = @cup2;

-- 8. deleting a team deletes its registrations
DELETE FROM teams WHERE ID = @team2;
INSERT INTO check_results
SELECT 'deleting a team deletes its registrations', IF(COUNT(*) = 0, 'PASS', 'FAIL')
FROM tournament_registrations WHERE team_ID = @team2;

-- 9. every column is required (no NULL), so PHP has to send every value
INSERT INTO check_results
SELECT 'no column of the two new tables accepts NULL', IF(COUNT(*) = 0, 'PASS', 'FAIL')
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME IN ('tournaments', 'tournament_registrations')
  AND IS_NULLABLE = 'YES';

ROLLBACK;

SELECT * FROM check_results;
