<?php

declare(strict_types=1);

namespace App\Private\Controllers\User;

use App\Private\Core\UserGuard;
use App\Public\Core\Config;
use App\Public\Core\Database;
use App\Public\Core\Password;
use App\Public\Core\Response;
use App\Public\Core\Session;

final class UserAuthController
{
    private const MAX_ATTEMPTS = 5;
    public function __construct(private Config $config) {}

    public function register(): void
    {
        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);
        if (!is_array($data)) {
            Response::error('Invalid JSON', 400);
            return;
        }
        $username = $data['username'] ?? null;
        $password = $data['password'] ?? null;
        if (
            !is_string($username) || !is_string($password) ||
            !preg_match('/^[A-Za-z0-9_]+$/D', $username) ||
            strlen($username) < 3 || strlen($username) > 30 ||
            strlen($password) < 8 || strlen($password) > 72
        ) {
            Response::error('Invalid data', 400);
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $identifier = 'register:';
        $ip = $_SERVER['REMOTE_ADDR'] ?? '';
        $query_search_attempts  = $mysqli->prepare('SELECT COUNT(*) FROM login_attempts WHERE identifier = ? AND ip_address = ? AND attempted_at > (NOW() - INTERVAL 15 MINUTE)');
        $query_search_attempts->bind_param('ss', $identifier, $ip);
        $query_search_attempts->execute();
        $attempts = (int) $query_search_attempts->get_result()->fetch_row()[0];

        if ($attempts >= self::MAX_ATTEMPTS) {
            header('Retry-After: 900');
            Response::error('Too many attempts, try again later', 429);
            return;
        }

        $query_insert = $mysqli->prepare('INSERT INTO login_attempts (identifier, ip_address) VALUES (?, ?)');
        $query_insert->bind_param('ss', $identifier, $ip);
        $query_insert->execute();

        $password_hashing = new Password($this->config);
        $password_hash = $password_hashing->hash($password);

        $query_insert_user = $mysqli->prepare('INSERT INTO users (username, password) VALUES (?, ?)');
        $query_insert_user->bind_param('ss', $username, $password_hash);
        try {
            $query_insert_user->execute();
        } catch (\mysqli_sql_exception $e) {
            if ($e->getCode() === 1062) {
                Response::error('Username already used', 409);
                return;
            }
            throw $e;
        }
        Response::json(['user' => [
            'id' => $mysqli->insert_id,
            'username' => $username
        ]], 201);
    }

    public function login(): void
    {
        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);
        if (!is_array($data)) {
            Response::error('Invalid JSON', 400);
            return;
        }

        $username = $data['username'] ?? null;
        $password = $data['password'] ?? null;
        if (
            !is_string($username) || !is_string($password) ||
            $username === '' || $password === '' ||
            strlen($username) > 30 || strlen($password) > 72
        ) {
            Response::error('Invalid data', 400);
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $identifier = 'user:' . $username;
        $query_search_attempts  = $mysqli->prepare('SELECT COUNT(*) FROM login_attempts WHERE identifier = ? AND attempted_at > (NOW() - INTERVAL 15 MINUTE)');
        $query_search_attempts->bind_param('s', $identifier);
        $query_search_attempts->execute();
        $attempts = (int) $query_search_attempts->get_result()->fetch_row()[0];

        if ($attempts >= self::MAX_ATTEMPTS) {
            header('Retry-After: 900');
            Response::error('Too many attempts, try again later', 429);
            return;
        }

        $query_search = $mysqli->prepare('SELECT ID, username, password FROM users WHERE username = ?');
        $query_search->bind_param('s', $username);
        $query_search->execute();
        $match_row = $query_search->get_result()->fetch_assoc();



        $password_checker = new Password($this->config);
        if ($match_row === null || !$password_checker->verify($password, $match_row['password'])) {
            $ip = $_SERVER['REMOTE_ADDR'] ?? '';
            $query_insert = $mysqli->prepare('INSERT INTO login_attempts (identifier, ip_address) VALUES (?, ?)');
            $query_insert->bind_param('ss', $identifier, $ip);
            $query_insert->execute();
            Response::error('Invalid credentials', 401);
            return;
        }

        $query_delete = $mysqli->prepare('DELETE FROM login_attempts WHERE identifier = ?');
        $query_delete->bind_param('s', $identifier);
        $query_delete->execute();

        (new Session())->start($this->config);
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $match_row['ID'];
        $_SESSION['user_last_activity'] = time();
        Response::json(['user' => [
            'id'         => (int) $match_row['ID'],
            'username'   => $match_row['username'],
        ]]);
    }

    public function me(): void
    {
        $id = (new UserGuard())->require($this->config);
        if ($id === null) {
            return;
        }
        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->prepare('SELECT ID, username FROM users WHERE ID = ?');
        $query_search->bind_param('i', $id);
        $query_search->execute();
        $match_row = $query_search->get_result()->fetch_assoc();
        if ($match_row === null) {
            unset($_SESSION['user_id'], $_SESSION['user_last_activity']);
            Response::error('Not logged in', 401);
            return;
        }
        Response::json(['user' => [
            'id'         => (int) $match_row['ID'],
            'username'   => $match_row['username'],
        ]]);
    }

    public function logout(): void
    {
        (new Session())->start($this->config);
        unset($_SESSION['user_id'], $_SESSION['user_last_activity']);
        Response::json(['ok' => true]);
    }
}
