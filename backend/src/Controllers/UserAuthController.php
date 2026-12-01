<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Config;
use App\Core\Database;
use App\Core\Password;
use App\Core\Response;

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
        Response::json(['user' =>[
            'id' => $mysqli->insert_id,
            'username' => $username
        ]], 201);
    }
}
