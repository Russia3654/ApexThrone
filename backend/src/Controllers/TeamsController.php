<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\UserGuard;
use App\Core\Config;
use App\Core\Database;
use App\Core\Response;

final class TeamsController
{
    public function __construct(private Config $config) {}

    public function create(): void
    {
        $userID = (new UserGuard())->require($this->config);
        if ($userID === null) {
            return;
        }

        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);
        if (!is_array($data)) {
            Response::error('Invalid JSON', 400);
            return;
        }

        $name   = $data['name'] ?? null;
        $gameID = $data['game_ID'] ?? null;

        if (
            !is_string($name) || strlen($name) < 3 ||
            strlen($name) > 50 || trim($name) !== $name ||
            !is_int($gameID) || $gameID < 1
        ) {
            Response::error('Invalid data', 400);
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->prepare("SELECT ID FROM games WHERE ID = ? ");
        $query_search->bind_param('i', $gameID);
        $query_search->execute();

        if ($query_search->get_result()->fetch_assoc() === null) {
            Response::error('Game not found', 404);
            return;
        }

        $ownerRole = 'captain';
        $mysqli->begin_transaction();
        try {
            $query_insert  = $mysqli->prepare("INSERT INTO teams(name, game_ID, owner_ID) VALUES (?, ?, ?)");
            $query_insert->bind_param('sii', $name, $gameID, $userID);
            $query_insert->execute();
            $teamID = $mysqli->insert_id;
            $this->addMember($mysqli, $teamID, $userID, $ownerRole);
            $mysqli->commit();
        } catch (\mysqli_sql_exception $e) {
            $mysqli->rollback();
            if ($e->getCode() === 1062) {
                Response::error('Team name already used',409);
                return;
            }
            throw $e;
        }
        Response::json(['team' => [
            'id'      => $teamID,
            'name'    => $name,
            'game_ID' => $gameID,
            'status'=> 'pending'
        ]], 201);
    }

    public function mine(): void
    {
        $userID = (new UserGuard())->require($this->config);
        if ($userID === null) {
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $query_insert = $mysqli->prepare('SELECT t.ID AS id, t.name, t.status, g.name AS game_name, g.team_size, m.role FROM teams t JOIN team_members m ON t.ID = m.team_ID JOIN games g ON g.ID = t.game_ID WHERE m.user_ID = ? ORDER BY t.name');
        $query_insert->bind_param('i', $userID);
        $query_insert->execute();
        $teams = $query_insert->get_result()->fetch_all(MYSQLI_ASSOC);

        Response::json(['teams' => $teams]);
    }

    private function addMember(\mysqli $mysqli, int $teamID, int $userID, string $role): void
    {
        $query_insert = $mysqli->prepare("INSERT INTO team_members(team_ID, user_ID, role) VALUES (?, ?, ?)");
        $query_insert->bind_param('iis', $teamID, $userID, $role);
        $query_insert->execute();
    }
}
