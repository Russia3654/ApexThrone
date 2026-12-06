<?php

declare(strict_types=1);

namespace App\Private\Controllers\Admin;

use App\Public\Core\Config;
use App\Public\Core\Database;
use App\Public\Core\Response;
use App\Private\Core\AdminGuard;

final class AdminTeamsController
{
    public function __construct(private Config $config) {}

    public function adminList(): void
    {
        if ((new AdminGuard())->require($this->config) === null) {
            return;
        }
        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->query("SELECT t.ID AS id, t.name, t.status, g.name AS game_name, u.username AS owner FROM teams t JOIN games g ON g.ID = t.game_ID JOIN users u ON u.ID = t.owner_ID ORDER BY t.created_at DESC, t.ID DESC");
        $teams = $query_search->fetch_all(MYSQLI_ASSOC);
        foreach ($teams as $i => $value) {
            $teams[$i]['id'] = (int) $value['id'];
        }
        Response::json(['teams' => $teams]);
    }

    public function setStatus(): void
    {
        if ((new AdminGuard())->require($this->config) === null) {
            return;
        }
        $id = $this->readId();
        if ($id === null) {
            return;
        }

        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);
        if (!is_array($data)) {
            Response::error('Invalid JSON', 400);
            return;
        }

        $status = $data['status'] ?? null;
        if (!in_array($status, ['approved', 'rejected'], true)) {
            Response::error('Invalid data', 400);
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $query_team = $mysqli->prepare("SELECT ID, name FROM teams WHERE ID = ?");
        $query_team->bind_param('i', $id);
        $query_team->execute();
        $team = $query_team->get_result()->fetch_assoc();
        if ($team === null) {
            Response::error('Team not found', 404);
            return;
        }

        $query_update = $mysqli->prepare("UPDATE teams SET status = ? WHERE ID = ?");
        $query_update->bind_param('si', $status, $id);
        $query_update->execute();

        Response::json(['team' => [
            'id'     => $id,
            'name'   => $team['name'],
            'status' => $status
        ]]);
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
