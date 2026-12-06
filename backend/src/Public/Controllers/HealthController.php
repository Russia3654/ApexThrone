<?php

declare(strict_types=1);

namespace App\Public\Controllers;

use App\Public\Core\Config;
use App\Public\Core\Database;
use App\Public\Core\Response;

final class HealthController
{
    public function __construct(private Config $config) {}

    public function status(): void
    {
        Response::json(['status' => 'ok', 'time' => gmdate('c')]);
    }

    public function db(): void
    {
        $mysqli = (new Database($this->config))->connection();
        $mysqli->query('SELECT 1');
        Response::json(['db' => 'ok']);
    }
}
