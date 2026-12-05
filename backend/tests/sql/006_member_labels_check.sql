-- Checks for 006_member_labels.sql.
-- Run from the project root: mysql -u root -p --table apexthrone < backend/tests/sql/006_member_labels_check.sql
-- Test rows are rolled back at the end. Every row of the final table must say PASS (5 rows).

DROP TEMPORARY TABLE IF EXISTS check_results;
CREATE TEMPORARY TABLE check_results (
  name   VARCHAR(80) NOT NULL,
  result VARCHAR(4)  NOT NULL
) ENGINE=MEMORY; -- not transactional, so ROLLBACK cannot erase the results

START TRANSACTION;

-- test data: one owner, one game, one team, two more users
INSERT INTO users (username, password) VALUES ('check_owner', 'x');
SET @owner = LAST_INSERT_ID();
INSERT INTO users (username, password) VALUES ('check_player', 'x');
SET @player = LAST_INSERT_ID();
INSERT INTO users (username, password) VALUES ('check_other', 'x');
SET @other = LAST_INSERT_ID();
INSERT INTO games (name, team_size) VALUES ('check game', 5);
SET @game = LAST_INSERT_ID();
INSERT INTO teams (name, game_ID, owner_ID) VALUES ('check team', @game, @owner);
SET @team = LAST_INSERT_ID();

-- 1. the column exists
INSERT INTO check_results
SELECT 'team_members has a label column', IF(COUNT(*) = 1, 'PASS', 'FAIL')
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'team_members' AND COLUMN_NAME = 'label';

-- 2. it has the same type as invitations.label, which it is copied from
INSERT INTO check_results
SELECT 'label has the same type as invitations.label',
       IF((SELECT COLUMN_TYPE FROM information_schema.COLUMNS
           WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'team_members' AND COLUMN_NAME = 'label')
          = (SELECT COLUMN_TYPE FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'invitations' AND COLUMN_NAME = 'label'),
          'PASS', 'FAIL');

-- 3. it may be empty: the captain, and every old row, have no label
INSERT INTO team_members (team_ID, user_ID, role) VALUES (@team, @owner, 'captain');
INSERT INTO check_results
SELECT 'a member without a label keeps NULL',
       IF((SELECT label FROM team_members WHERE team_ID = @team AND user_ID = @owner) IS NULL, 'PASS', 'FAIL');

-- 4. a label is stored and read back
INSERT INTO team_members (team_ID, user_ID, role, label) VALUES (@team, @player, 'player', 'micha');
INSERT INTO check_results
SELECT 'a label is stored and read back',
       IF((SELECT label FROM team_members WHERE team_ID = @team AND user_ID = @player) = 'micha', 'PASS', 'FAIL');

-- 5. a label of 100 characters fits
INSERT INTO team_members (team_ID, user_ID, role, label) VALUES (@team, @other, 'player', REPEAT('x', 100));
INSERT INTO check_results
SELECT 'a label of 100 characters fits',
       IF((SELECT CHAR_LENGTH(label) FROM team_members WHERE team_ID = @team AND user_ID = @other) = 100, 'PASS', 'FAIL');

ROLLBACK;

SELECT * FROM check_results;
