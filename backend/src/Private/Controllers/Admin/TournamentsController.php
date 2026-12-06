<?php

declare(strict_types=1);

namespace App\Private\Controllers\Admin;

use App\Private\Core\AdminGuard;
use App\Public\Core\Config;
use App\Public\Core\Database;
use App\Public\Core\Response;

final class TournamentsController
{
    public function __construct(private Config $config) {}

    public function create(): void
    {
        if ((new AdminGuard())->require($this->config) === null) {
            return;
        }

        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);
        if (!is_array($data)) {
            Response::error('Invalid JSON', 400);
            return;
        }

        $input = $this->readInput($data);
        if ($input === null) {
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->prepare("SELECT ID FROM games WHERE ID = ?");
        $query_search->bind_param('i', $input['game_ID']);
        $query_search->execute();
        if ($query_search->get_result()->fetch_assoc() === null) {
            Response::error('Game not found', 404);
            return;
        }
        $query_insert = $mysqli->prepare('INSERT INTO tournaments (name, game_ID, description, start_date, max_teams, status) VALUES (?, ?, ?, ?, ?, ?)');
        $query_insert->bind_param(
            'sissis',
            $input['name'],
            $input['game_ID'],
            $input['description'],
            $input['start_date'],
            $input['max_teams'],
            $input['status']
        );
        $query_insert->execute();

        Response::json(['tournament' => [
            'id' => $mysqli->insert_id,
            'name' => $input['name'],
            'game_ID' => $input['game_ID'],
            'description' => $input['description'],
            'start_date' => $input['start_date'],
            'max_teams' => $input['max_teams'],
            'status' => $input['status']
        ]], 201);
    }

    public function adminList(): void
    {
        if ((new AdminGuard())->require($this->config) === null) {
            return;
        }
        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->query('SELECT t.ID AS id, t.name, g.name AS game_name, t.start_date, t.max_teams, t.status, (SELECT COUNT(*) FROM tournament_registrations r WHERE r.tournament_ID = t.ID) AS registered_count FROM tournaments t JOIN games g ON g.ID = t.game_ID ORDER BY t.start_date DESC, t.ID DESC');
        $tournaments = $query_search->fetch_all(MYSQLI_ASSOC);
        foreach ($tournaments as $i => $value) {
            $tournaments[$i]['id'] = (int) $value['id'];
            $tournaments[$i]['max_teams'] = (int) $value['max_teams'];
            $tournaments[$i]['registered_count'] = (int) $value['registered_count'];
        }
        Response::json(['tournaments' => $tournaments]);
    }

    public function get(): void
    {
        if ((new AdminGuard())->require($this->config) === null) {
            return;
        }
        $id = $this->readId();
        if ($id === null) {
            return;
        }
        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->prepare('SELECT ID AS id, name, game_ID, description, start_date, max_teams, status FROM tournaments WHERE ID = ?');
        $query_search->bind_param('i', $id);
        $query_search->execute();
        $row = $query_search->get_result()->fetch_assoc();
        if ($row === null) {
            Response::error('Tournament not found', 404);
            return;
        }
        $row['id'] = (int) $row['id'];
        $row['game_ID'] = (int) $row['game_ID'];
        $row['max_teams'] = (int) $row['max_teams'];

        Response::json(['tournament' => $row]);
    }

    public function update(): void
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
        $input = $this->readInput($data);
        if ($input === null) {
            return;
        }
        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->prepare('SELECT ID, game_ID FROM tournaments WHERE ID = ?');
        $query_search->bind_param('i', $id);
        $query_search->execute();
        $tournament = $query_search->get_result()->fetch_assoc();
        if ($tournament === null) {
            Response::error('Tournament not found', 404);
            return;
        }

        $query_search = $mysqli->prepare('SELECT ID FROM games WHERE ID = ?');
        $query_search->bind_param('i', $input['game_ID']);
        $query_search->execute();
        $game = $query_search->get_result()->fetch_assoc();
        if ($game === null) {
            Response::error('Game not found', 404);
            return;
        }

        $query_search = $mysqli->prepare('SELECT COUNT(*) AS total FROM tournament_registrations WHERE tournament_ID = ?');
        $query_search->bind_param('i', $id);
        $query_search->execute();
        $count = $query_search->get_result()->fetch_assoc();
        if ($input['max_teams'] < (int) $count['total']) {
            Response::error('Fewer places than registered teams', 409);
            return;
        }
        if ($input['game_ID'] !== (int) $tournament['game_ID'] && (int) $count['total'] > 0) {
            Response::error('Game cannot change while teams are registered', 409);
            return;
        }
        $query_update = $mysqli->prepare('UPDATE tournaments SET name=?, game_ID=?, description=?, start_date=?, max_teams=?, status=? WHERE ID=?');
        $query_update->bind_param(
            'sissisi',
            $input['name'],
            $input['game_ID'],
            $input['description'],
            $input['start_date'],
            $input['max_teams'],
            $input['status'],
            $id
        );
        $query_update->execute();

        Response::json(['tournament' => [
            'id' => $id,
            'name' => $input['name'],
            'game_ID' => $input['game_ID'],
            'description' => $input['description'],
            'start_date' => $input['start_date'],
            'max_teams' => $input['max_teams'],
            'status' => $input['status']
        ]]);
    }

    public function delete(): void
    {
        if ((new AdminGuard())->require($this->config) === null) {
            return;
        }
        $id = $this->readId();
        if ($id === null) {
            return;
        }
        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->prepare('SELECT ID FROM tournaments WHERE ID = ?');
        $query_search->bind_param('i', $id);
        $query_search->execute();
        $tournament = $query_search->get_result()->fetch_assoc();
        if ($tournament === null) {
            Response::error('Tournament not found', 404);
            return;
        }
        $query_delete = $mysqli->prepare('DELETE FROM tournaments WHERE ID = ?');
        $query_delete->bind_param('i', $id);
        $query_delete->execute();

        Response::json(['ok' => true]);
    }

    private function isDate(string $date): bool
    {
        $d = \DateTime::createFromFormat('Y-m-d', $date);
        return $d && $d->format('Y-m-d') === $date;
    }

    private function readInput(array $data): ?array
    {
        $name = $data['name'] ?? null;
        $gameID = $data['game_ID'] ?? null;
        $description = $data['description'] ?? null;
        $start_date = $data['start_date'] ?? null;
        $max_teams = $data['max_teams'] ?? null;
        $status = $data['status'] ?? null;

        if (
            !is_string($name) || !is_int($gameID) ||
            !is_string($description) || !is_string($start_date) ||
            !is_int($max_teams) || !is_string($status) ||
            $name === '' || trim($name) !== $name ||
            strlen($name) < 3 || strlen($name) > 100 ||
            strlen($description) > 2000 || $max_teams < 2 ||
            $max_teams > 64 || $gameID < 1 ||
            in_array($status, ['draft', 'published', 'finished'], true) === false || !$this->isDate($start_date)
        ) {
            Response::error('Invalid data', 400);
            return null;
        }
        return [
            'name' => $name,
            'game_ID' => $gameID,
            'description' => $description,
            'start_date' => $start_date,
            'max_teams' => $max_teams,
            'status' => $status
        ];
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
