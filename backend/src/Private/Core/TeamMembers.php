<?php

declare(strict_types=1);

namespace App\Private\Core;

final class TeamMembers
{
    public static function add(\mysqli $mysqli, int $teamID, int $userID, string $role, ?string $label = null): bool
    {
        $query_search = $mysqli->prepare('SELECT g.team_size FROM teams t JOIN games g ON g.ID = t.game_ID WHERE t.ID = ? FOR UPDATE');
        $query_search->bind_param('i', $teamID);
        $query_search->execute();
        $game = $query_search->get_result()->fetch_assoc();
        if ($game === null) {
            return false;
        }

        $query_search = $mysqli->prepare('SELECT COUNT(*) AS n FROM team_members WHERE team_ID = ?');
        $query_search->bind_param('i', $teamID);
        $query_search->execute();
        $count = $query_search->get_result()->fetch_assoc();
        if ((int) $count['n'] >= (int) $game['team_size']) {
            return false;
        }

        $query_insert = $mysqli->prepare('INSERT INTO team_members(team_ID, user_ID, role, label) VALUES (?, ?, ?, ?)');
        $query_insert->bind_param('iiss', $teamID, $userID, $role, $label);
        $query_insert->execute();
        return true;
    }
}
