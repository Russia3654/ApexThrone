<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\AdminGuard;
use App\Core\Config;
use App\Core\Database;
use App\Core\Response;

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
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->prepare("SELECT ID FROM games WHERE ID = ?");
        $query_search->bind_param('i', $gameID);
        $query_search->execute();
        if ($query_search->get_result()->fetch_assoc() === null) {
            Response::error('Game not found', 404);
            return;
        }
        $query_insert = $mysqli->prepare('INSERT INTO tournaments (name, game_ID, description, start_date, max_teams, status) VALUES (?, ?, ?, ?, ?, ?)');
        $query_insert->bind_param(
            'sissis',
            $name,
            $gameID,
            $description,
            $start_date,
            $max_teams,
            $status
        ); 
        $query_insert->execute();

        Response::json(['tournament' => [
            'id' => $mysqli->insert_id,
            'name' => $name,
            'game_ID' => $gameID,
            'description' => $description,
            'start_date' => $start_date,
            'max_teams' => $max_teams,
            'status' => $status
        ]], 201);
    }

    public function adminList(): void
    {
        if ((new AdminGuard())->require($this->config) === null){
            return;
        }
        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->query('SELECT t.ID AS id, t.name, g.name AS game_name, t.start_date, t.max_teams, t.status, (SELECT COUNT(*) FROM tournament_registrations r WHERE r.tournament_ID = t.ID) AS registered_count FROM tournaments t JOIN games g ON g.ID = t.game_ID ORDER BY t.start_date DESC, t.ID DESC');
        $tournaments = $query_search->fetch_all(MYSQLI_ASSOC);
        foreach ( $tournaments as $i => $value) {
            $tournaments[$i]['id'] = (int) $value['id'];
            $tournaments[$i]['max_teams'] = (int) $value['max_teams'];
            $tournaments[$i]['registered_count'] = (int) $value['registered_count'];
        }
        Response::json(['tournaments' => $tournaments]);
    }

    private function isDate(string $date): bool
    {
        $d = \DateTime::createFromFormat('Y-m-d', $date);
        return $d && $d->format('Y-m-d') === $date;
    }
}