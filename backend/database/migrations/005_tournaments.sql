CREATE TABLE
    tournaments (
        ID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        game_ID INT UNSIGNED NOT NULL,
        description TEXT NOT NULL,
        start_date DATE NOT NULL,
        max_teams INT UNSIGNED NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'draft',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT fk_tournaments_game FOREIGN KEY (game_ID) REFERENCES games (ID) ON DELETE RESTRICT
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE
    tournament_registrations (
        ID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        tournament_ID INT UNSIGNED NOT NULL,
        team_ID INT UNSIGNED NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

        UNIQUE KEY idx_tournament_registrations_tournament_team (tournament_ID, team_ID),
        CONSTRAINT fk_tournament_registrations_tournament FOREIGN KEY (tournament_ID) REFERENCES tournaments (ID) ON DELETE CASCADE,
        CONSTRAINT fk_tournament_registrations_team FOREIGN KEY (team_ID) REFERENCES teams (ID) ON DELETE CASCADE
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;