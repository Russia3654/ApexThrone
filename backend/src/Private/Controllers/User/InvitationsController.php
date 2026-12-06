<?php

declare(strict_types=1);

namespace App\Private\Controllers\User;

use App\Public\Core\Config;
use App\Public\Core\Database;
use App\Public\Core\Response;
use App\Private\Core\TeamMembers;
use App\Private\Core\UserGuard;

final class InvitationsController
{
    public function __construct(private Config $config) {}

    public function create(): void
    {
        $userID = (new UserGuard())->require($this->config);
        if ($userID === null) {
            return;
        }
        $data = $this->readBody();
        if ($data === null) {
            return;
        }

        $teamID = $data['team_ID'] ?? null;
        $label  = $data['label'] ?? null;
        if (
            !is_int($teamID) || $teamID < 1 ||
            !is_string($label) || trim($label) !== $label ||
            strlen($label) < 1 || strlen($label) > 100
        ) {
            Response::error('Invalid data', 400);
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $query_team = $mysqli->prepare("SELECT t.status FROM teams t JOIN team_members m ON m.team_ID = t.ID WHERE t.ID = ? AND m.user_ID = ? AND m.role = 'captain'");
        $query_team->bind_param('ii', $teamID, $userID);
        $query_team->execute();
        $team = $query_team->get_result()->fetch_assoc();
        if ($team === null) {
            Response::error('Team not found', 404);
            return;
        }
        if ($team['status'] !== 'approved') {
            Response::error('Team not approved', 409);
            return;
        }

        $token   = bin2hex(random_bytes(32));
        $hash    = hash('sha256', $token);
        $expires = gmdate('Y-m-d H:i:s', time() + 7 * 24 * 3600);

        $query_insert = $mysqli->prepare('INSERT INTO invitations(team_ID, label, token_hash, expires_at) VALUES (?, ?, ?, ?)');
        $query_insert->bind_param('isss', $teamID, $label, $hash, $expires);
        $query_insert->execute();

        Response::json(['invitation' => [
            'id'         => $mysqli->insert_id,
            'label'      => $label,
            'expires_at' => $expires,
            'token'      => $token,
        ]], 201);
    }

    public function show(): void
    {
        $token = $_GET['token'] ?? null;
        if (!$this->isToken($token)) {
            Response::error('Invalid data', 400);
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $invitation = $this->find($mysqli, $token);
        if ($invitation === null) {
            Response::error('Invitation not found', 404);
            return;
        }

        Response::json(['invitation' => [
            'team_name'  => $invitation['team_name'],
            'game_name'  => $invitation['game_name'],
            'label'      => $invitation['label'],
            'expires_at' => $invitation['expires_at'],
        ]]);
    }

    public function accept(): void
    {
        $userID = (new UserGuard())->require($this->config);
        if ($userID === null) {
            return;
        }
        $data = $this->readBody();
        if ($data === null) {
            return;
        }
        $token = $data['token'] ?? null;
        if (!$this->isToken($token)) {
            Response::error('Invalid data', 400);
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $invitation = $this->find($mysqli, $token);
        if ($invitation === null) {
            Response::error('Invitation not found', 404);
            return;
        }

        $mysqli->begin_transaction();
        try {
            $query_use = $mysqli->prepare('UPDATE invitations SET used_at = UTC_TIMESTAMP() WHERE ID = ? AND used_at IS NULL');
            $query_use->bind_param('i', $invitation['id']);
            $query_use->execute();
            if ($query_use->affected_rows !== 1) {
                $mysqli->rollback();
                Response::error('Invitation not found', 404);
                return;
            }
            if (!TeamMembers::add($mysqli, (int) $invitation['team_ID'], $userID, 'player', $invitation['label'])) {
                $mysqli->rollback();
                Response::error('Team is full', 409);
                return;
            }
            $mysqli->commit();
        } catch (\mysqli_sql_exception $e) {
            $mysqli->rollback();
            if ($e->getCode() === 1062) {
                Response::error('Already a member', 409);
                return;
            }
            throw $e;
        }

        Response::json(['team' => [
            'id'   => (int) $invitation['team_ID'],
            'name' => $invitation['team_name'],
        ]]);
    }

    private function find(\mysqli $mysqli, string $token): ?array
    {
        $hash = hash('sha256', $token);
        $query = $mysqli->prepare("SELECT i.ID AS id, i.team_ID, i.label, i.expires_at, t.name AS team_name, g.name AS game_name FROM invitations i JOIN teams t ON t.ID = i.team_ID JOIN games g ON g.ID = t.game_ID WHERE i.token_hash = ? AND i.used_at IS NULL AND i.expires_at > UTC_TIMESTAMP() AND t.status = 'approved'");
        $query->bind_param('s', $hash);
        $query->execute();
        return $query->get_result()->fetch_assoc();
    }

    private function isToken(mixed $token): bool
    {
        return is_string($token) && preg_match('/^[0-9a-f]{64}$/D', $token) === 1;
    }

    private function readBody(): ?array
    {
        $data = json_decode(file_get_contents('php://input'), true);
        if (!is_array($data)) {
            Response::error('Invalid JSON', 400);
            return null;
        }
        return $data;
    }
}
