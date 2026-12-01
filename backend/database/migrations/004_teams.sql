DROP TABLE IF EXISTS invitations;

DROP TABLE IF EXISTS team_members;

DROP TABLE IF EXISTS teams;

DROP TABLE IF EXISTS games;

DROP TABLE IF EXISTS users;

CREATE TABLE
    users (
        ID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT null UNIQUE,
        password VARCHAR(255) NOT null,
        created_at TIMESTAMP NOT null DEFAULT CURRENT_TIMESTAMP
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE
    games (
        ID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT null UNIQUE,
        team_size INT NOT null
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE
    teams (
        ID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT null UNIQUE,
        game_ID INT UNSIGNED NOT null,
        owner_ID INT UNSIGNED NOT null,
        status VARCHAR(20) NOT null DEFAULT 'pending',
        created_at TIMESTAMP NOT null DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_teams_game FOREIGN KEY (game_ID) REFERENCES games (ID) ON DELETE RESTRICT,
        CONSTRAINT fk_teams_owner FOREIGN KEY (owner_ID) REFERENCES users (ID) ON DELETE RESTRICT
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE
    team_members (
        ID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        team_ID INT UNSIGNED NOT null,
        user_ID INT UNSIGNED NOT null,
        role VARCHAR(20) NOT null DEFAULT 'player',
        joined_at TIMESTAMP NOT null DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY idx_team_members_team_user (team_ID, user_ID),
        CONSTRAINT fk_team_members_team FOREIGN KEY (team_ID) REFERENCES teams (ID) ON DELETE CASCADE,
        CONSTRAINT fk_team_members_user FOREIGN KEY (user_ID) REFERENCES users (ID) ON DELETE CASCADE
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE
    invitations (
        ID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        team_ID INT UNSIGNED NOT null,
        label VARCHAR(100) NOT null,
        token_hash CHAR(64) NOT null UNIQUE,
        expires_at DATETIME NOT null,
        used_at DATETIME NULL,
        created_at TIMESTAMP NOT null DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_invitations_team FOREIGN KEY (team_ID) REFERENCES teams (ID) ON DELETE CASCADE
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;