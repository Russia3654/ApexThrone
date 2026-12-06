<?php
declare(strict_types=1);

namespace App\Private\Core;

use App\Public\Core\Config;
use App\Public\Core\Session;
use App\Public\Core\Response;

final class UserGuard {
    public function require(Config $config): ?int 
    {
        (new Session())->start($config);

        if (!isset($_SESSION['user_id']) || !is_int($_SESSION['user_id'])){
            Response::error('Not logged in', 401);
            return null;
        }

        $last = $_SESSION['user_last_activity'] ?? 0;
        if (time() - $last > 1800) {
            unset($_SESSION['user_id'], $_SESSION['user_last_activity']);
            Response::error('Session expired', 401);
            return null;
        }

        $_SESSION['user_last_activity'] = time();
        return $_SESSION['user_id'];
    }
}