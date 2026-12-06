-- Checks for the demo data in seed_md5.sql (the graded copy).
-- Run from the project root: mysql -u root -p --table apexthrone < backend/tests/sql/seed_check.sql
-- It only reads. Every row of the final table must say PASS (14 rows).

DROP TEMPORARY TABLE IF EXISTS check_results;
CREATE TEMPORARY TABLE check_results (
  name   VARCHAR(90) NOT NULL,
  result VARCHAR(4)  NOT NULL
) ENGINE=MEMORY;

-- 1. the rubric: one admin, five pages, at least five subjects
INSERT INTO check_results
SELECT 'one admin', IF((SELECT COUNT(*) FROM admins) = 1, 'PASS', 'FAIL');
INSERT INTO check_results
SELECT 'five pages: three core and two subpages',
       IF((SELECT COUNT(*) FROM pages) = 5 AND (SELECT COUNT(*) FROM pages WHERE parent_ID IS NULL) = 3, 'PASS', 'FAIL');
INSERT INTO check_results
SELECT 'at least five subjects', IF((SELECT COUNT(*) FROM subjects) >= 5, 'PASS', 'FAIL');

-- 2. content rules
INSERT INTO check_results
SELECT 'every subpage hangs under a core page (one level only)',
       IF((SELECT COUNT(*) FROM pages c JOIN pages p ON p.ID = c.parent_ID WHERE p.parent_ID IS NOT NULL) = 0, 'PASS', 'FAIL');
INSERT INTO check_results
SELECT 'no page holds more subjects than its max_element',
       IF((SELECT COUNT(*) FROM (
             SELECT p.ID FROM pages p JOIN subjects s ON s.page_ID = p.ID
             GROUP BY p.ID, p.max_element HAVING COUNT(*) > p.max_element) over_full) = 0, 'PASS', 'FAIL');
INSERT INTO check_results
SELECT 'the contact page has exactly two subjects (mail and pin icons)',
       IF((SELECT COUNT(*) FROM subjects s JOIN pages p ON p.ID = s.page_ID WHERE p.slug = 'contact') = 2, 'PASS', 'FAIL');

-- 3. teams and members
INSERT INTO check_results
SELECT 'teams: three approved, one pending, one rejected',
       IF((SELECT COUNT(*) FROM teams WHERE status = 'approved') = 3
          AND (SELECT COUNT(*) FROM teams WHERE status = 'pending') = 1
          AND (SELECT COUNT(*) FROM teams WHERE status = 'rejected') = 1, 'PASS', 'FAIL');
INSERT INTO check_results
SELECT 'every team has exactly one captain, and it is the owner',
       IF((SELECT COUNT(*) FROM teams t
           WHERE (SELECT COUNT(*) FROM team_members m WHERE m.team_ID = t.ID AND m.role = 'captain') <> 1
              OR NOT EXISTS (SELECT 1 FROM team_members m WHERE m.team_ID = t.ID AND m.role = 'captain' AND m.user_ID = t.owner_ID)) = 0,
          'PASS', 'FAIL');
INSERT INTO check_results
SELECT 'no team has more members than its game allows',
       IF((SELECT COUNT(*) FROM teams t JOIN games g ON g.ID = t.game_ID
           WHERE (SELECT COUNT(*) FROM team_members m WHERE m.team_ID = t.ID) > g.team_size) = 0, 'PASS', 'FAIL');
INSERT INTO check_results
SELECT 'captains have no label and invited players have one',
       IF((SELECT COUNT(*) FROM team_members WHERE role = 'captain' AND label IS NOT NULL) = 0
          AND (SELECT COUNT(*) FROM team_members WHERE role = 'player' AND label IS NULL) = 0, 'PASS', 'FAIL');

-- 4. tournaments and registrations
INSERT INTO check_results
SELECT 'tournaments: three upcoming, one past, one draft',
       IF((SELECT COUNT(*) FROM tournaments WHERE status = 'published' AND start_date >= CURDATE()) = 3
          AND (SELECT COUNT(*) FROM tournaments WHERE status = 'published' AND start_date < CURDATE()) = 1
          AND (SELECT COUNT(*) FROM tournaments WHERE status = 'draft') = 1, 'PASS', 'FAIL');
INSERT INTO check_results
SELECT 'only approved teams of the tournament''s game are registered',
       IF((SELECT COUNT(*) FROM tournament_registrations r
           JOIN teams t ON t.ID = r.team_ID JOIN tournaments x ON x.ID = r.tournament_ID
           WHERE t.status <> 'approved' OR t.game_ID <> x.game_ID) = 0, 'PASS', 'FAIL');
INSERT INTO check_results
SELECT 'no tournament has more teams than max_teams',
       IF((SELECT COUNT(*) FROM tournaments x
           WHERE (SELECT COUNT(*) FROM tournament_registrations r WHERE r.tournament_ID = x.ID) > x.max_teams) = 0, 'PASS', 'FAIL');

-- 5. the md5 copy: every stored password is 32 hexadecimal characters
INSERT INTO check_results
SELECT 'every password is an md5 hash (32 hex characters)',
       IF((SELECT COUNT(*) FROM (SELECT password FROM admins UNION ALL SELECT password FROM users) a
           WHERE a.password NOT REGEXP '^[0-9a-f]{32}$') = 0, 'PASS', 'FAIL');

SELECT * FROM check_results;
