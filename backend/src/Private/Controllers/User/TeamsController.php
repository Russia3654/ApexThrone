<?php

declare(strict_types=1);

namespace App\Private\Controllers\User;

use App\Public\Core\Config;
use App\Public\Core\Database;
use App\Public\Core\Response;
use App\Private\Core\UserGuard;
use App\Private\Core\TeamMembers;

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
            TeamMembers::add($mysqli, $teamID, $userID, $ownerRole);
            $mysqli->commit();
        } catch (\mysqli_sql_exception $e) {
            $mysqli->rollback();
            if ($e->getCode() === 1062) {
                Response::error('Team name already used', 409);
                return;
            }
            throw $e;
        }
        Response::json(['team' => [
            'id'      => $teamID,
            'name'    => $name,
            'game_ID' => $gameID,
            'status' => 'pending'
        ]], 201);
    }

    public function mine(): void
    {
        $userID = (new UserGuard())->require($this->config);
        if ($userID === null) {
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $query_insert = $mysqli->prepare('SELECT t.ID AS id, t.name, t.status, t.game_ID, g.name AS game_name, g.team_size, m.role FROM teams t JOIN team_members m ON t.ID = m.team_ID JOIN games g ON g.ID = t.game_ID WHERE m.user_ID = ? ORDER BY t.name');
        $query_insert->bind_param('i', $userID);
        $query_insert->execute();
        $teams = $query_insert->get_result()->fetch_all(MYSQLI_ASSOC);

        foreach ($teams as $i => $value) {
            $teams[$i]['id'] = (int) $value['id'];
            $teams[$i]['game_ID'] = (int) $value['game_ID'];
            $teams[$i]['team_size'] = (int) $value['team_size'];
        }

        Response::json(['teams' => $teams]);
    }

    public function members(): void
    {
        $userID = (new UserGuard())->require($this->config);
        if ($userID === null) {
            return;
        }
        $id = $this->readId();
        if ($id === null) {
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->prepare('SELECT t.ID AS id, t.name, t.status, g.name AS game_name FROM teams t JOIN games g ON g.ID = t.game_ID WHERE t.ID = ?');
        $query_search->bind_param('i', $id);
        $query_search->execute();
        $team = $query_search->get_result()->fetch_assoc();
        if ($team === null) {
            Response::error('Team not found', 404);
            return;
        }
        $team['id'] = (int) $team['id'];

        $query_search = $mysqli->prepare('SELECT ID FROM team_members WHERE team_ID = ? AND user_ID = ?');
        $query_search->bind_param('ii', $id, $userID);
        $query_search->execute();
        $users = $query_search->get_result()->fetch_assoc();
        if ($users === null) {
            Response::error('Not a member of this team', 403);
            return;
        }

        $query_search = $mysqli->prepare("SELECT u.ID AS id, u.username, m.role, m.label FROM team_members m JOIN users u ON u.ID = m.user_ID WHERE m.team_ID = ? ORDER BY m.role = 'captain' DESC, u.username");
        $query_search->bind_param("i", $id);
        $query_search->execute();
        $members = $query_search->get_result()->fetch_all(MYSQLI_ASSOC);
        foreach ($members as $i => $value) {
            $members[$i]['id'] = (int) $value['id'];
        }

        Response::json(['team' => $team, 'members' => $members]);
    }

    private function readId(): ?int
    {
        $id = $_GET['id'] ?? null;
        if (filter_var($id, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]) === false) {
            Response::error('Invalid id', 400);
            return null;
        }
        return (int) $id;
    }
}
