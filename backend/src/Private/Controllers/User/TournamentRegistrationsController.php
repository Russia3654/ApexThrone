<?php

declare(strict_types=1);

namespace App\Private\Controllers\User;

use App\Public\Core\Config;
use App\Public\Core\Database;
use App\Public\Core\Response;
use App\Private\Core\UserGuard;

final class TournamentRegistrationsController
{
    public function __construct(private Config $config) {}

    public function register(): void
    {
        $userID = (new UserGuard())->require($this->config);
        if ($userID === null) {
            return;
        }
        $data = json_decode(file_get_contents('php://input'), true);
        if (!is_array($data)) {
            Response::error('Invalid JSON', 400);
            return;
        }

        $tournamentID = $data['tournament_ID'] ?? null;
        $teamID = $data['team_ID'] ?? null;
        if (
            !is_int($tournamentID) || $tournamentID < 1 ||
            !is_int($teamID) || $teamID < 1
        ) {
            Response::error('Invalid data', 400);
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $mysqli->begin_transaction();
        try {
            $query_search = $mysqli->prepare('SELECT status, game_ID, start_date, max_teams FROM tournaments WHERE ID = ? FOR UPDATE');
            $query_search->bind_param('i', $tournamentID);
            $query_search->execute();
            $tournament = $query_search->get_result()->fetch_assoc();
            if ($tournament === null || $tournament['status'] !== 'published') {
                $mysqli->rollback();
                Response::error('Tournament not found', 404);
                return;
            }
            if ($tournament['start_date'] <= date('Y-m-d')) {
                $mysqli->rollback();
                Response::error('Registration closed', 409);
                return;
            }
            $query_search_team = $mysqli->prepare('SELECT game_ID, status FROM teams WHERE ID = ?');
            $query_search_team->bind_param('i', $teamID);
            $query_search_team->execute();
            $team = $query_search_team->get_result()->fetch_assoc();
            if ($team === null) {
                $mysqli->rollback();
                Response::error('Team not found', 404);
                return;
            }
            $query_search_captain = $mysqli->prepare("SELECT user_ID FROM team_members WHERE team_ID = ? AND user_ID = ? AND role = 'captain'");
            $query_search_captain->bind_param("ii", $teamID, $userID);
            $query_search_captain->execute();
            $captain = $query_search_captain->get_result()->fetch_assoc();
            if ($captain === null) {
                $mysqli->rollback();
                Response::error('Not the captain', 403);
                return;
            }
            if ($team['status'] !== 'approved') {
                $mysqli->rollback();
                Response::error('Team is not approved', 409);
                return;
            }
            if ((int) $team['game_ID'] !== (int) $tournament['game_ID']) {
                $mysqli->rollback();
                Response::error('Wrong game', 409);
                return;
            }
            $query_search_duplicate = $mysqli->prepare('SELECT ID FROM tournament_registrations WHERE tournament_ID = ? AND team_ID = ?');
            $query_search_duplicate->bind_param('ii', $tournamentID, $teamID);
            $query_search_duplicate->execute();
            $duplicate = $query_search_duplicate->get_result()->fetch_assoc();
            if ($duplicate !== null) {
                $mysqli->rollback();
                Response::error('Already registered', 409);
                return;
            }
            $query_search_max_teams = $mysqli->prepare('SELECT COUNT(*) AS total FROM tournament_registrations WHERE tournament_ID = ?');
            $query_search_max_teams->bind_param('i', $tournamentID);
            $query_search_max_teams->execute();
            $max = $query_search_max_teams->get_result()->fetch_assoc();
            if ((int) $max['total'] >= (int) $tournament['max_teams']) {
                $mysqli->rollback();
                Response::error('Tournament is full', 409);
                return;
            }
            $query_insert = $mysqli->prepare('INSERT INTO tournament_registrations (tournament_ID, team_ID) VALUES (?, ?)');
            $query_insert->bind_param('ii', $tournamentID, $teamID);
            $query_insert->execute();
            $mysqli->commit();
            Response::json(['ok' => true], 201);
        } catch (\Throwable $e) {
            $mysqli->rollback();
            throw $e;
        }
    }

    public function mine(): void 
    {
        $userID = (new UserGuard())->require($this->config);
        if ($userID === null) {
            return;
        }
        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->prepare("SELECT t.ID AS tournament_id, t.name AS tournament_name, g.name AS game_name, t.start_date, te.ID AS team_id, te.name AS team_name FROM team_members tm JOIN teams te ON te.ID = tm.team_ID JOIN tournament_registrations tr ON tr.team_ID = te.ID JOIN tournaments t ON t.ID = tr.tournament_ID JOIN games g ON g.ID = t.game_ID WHERE tm.user_ID = ? AND t.status = 'published' ORDER BY t.start_date, te.name");
        $query_search->bind_param('i', $userID);
        $query_search->execute();
        $registrations = $query_search->get_result()->fetch_all(MYSQLI_ASSOC);
        foreach ($registrations as $i => $value) {
            $registrations[$i]['tournament_id'] = (int) $value['tournament_id'];
            $registrations[$i]['team_id'] = (int) $value['team_id'];
        }

        Response::json(['registrations' => $registrations]);
    }
}
