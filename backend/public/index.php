<?php

declare(strict_types=1);

use App\Public\Core\Config;
use App\Public\Core\Router;
use App\Public\Core\Response;
use App\Public\Core\ErrorHandler;
use App\Public\Core\OriginCheck;
use App\Public\Controllers\HealthController;
use App\Public\Controllers\PublicController;
use App\Private\Controllers\Admin\AdminAuthController;
use App\Private\Controllers\Admin\PagesController;
use App\Private\Controllers\Admin\SubjectsController;
use App\Private\Controllers\Admin\TournamentsController;
use App\Private\Controllers\Admin\AdminTeamsController;
use App\Private\Controllers\User\UserAuthController;
use App\Private\Controllers\User\TeamsController;
use App\Private\Controllers\User\InvitationsController;
use App\Private\Controllers\User\TournamentRegistrationsController;

// require dirname(__DIR__) . '/vendor/autoload.php';
require_once dirname(__DIR__) . '/src/Public/Core/Config.php';
require_once dirname(__DIR__) . '/src/Public/Core/Database.php';
require_once dirname(__DIR__) . '/src/Public/Core/ErrorHandler.php';
require_once dirname(__DIR__) . '/src/Public/Core/OriginCheck.php';
require_once dirname(__DIR__) . '/src/Public/Core/Password.php';
require_once dirname(__DIR__) . '/src/Public/Core/Response.php';
require_once dirname(__DIR__) . '/src/Public/Core/Router.php';
require_once dirname(__DIR__) . '/src/Public/Core/Session.php';
require_once dirname(__DIR__) . '/src/Private/Core/AdminGuard.php';
require_once dirname(__DIR__) . '/src/Private/Core/TeamMembers.php';
require_once dirname(__DIR__) . '/src/Private/Core/UserGuard.php';
require_once dirname(__DIR__) . '/src/Public/Controllers/HealthController.php';
require_once dirname(__DIR__) . '/src/Public/Controllers/PublicController.php';
require_once dirname(__DIR__) . '/src/Private/Controllers/Admin/AdminAuthController.php';
require_once dirname(__DIR__) . '/src/Private/Controllers/Admin/PagesController.php';
require_once dirname(__DIR__) . '/src/Private/Controllers/Admin/SubjectsController.php';
require_once dirname(__DIR__) . '/src/Private/Controllers/Admin/TournamentsController.php';
require_once dirname(__DIR__) . '/src/Private/Controllers/Admin/AdminTeamsController.php';
require_once dirname(__DIR__) . '/src/Private/Controllers/User/UserAuthController.php';
require_once dirname(__DIR__) . '/src/Private/Controllers/User/TeamsController.php';
require_once dirname(__DIR__) . '/src/Private/Controllers/User/InvitationsController.php';
require_once dirname(__DIR__) . '/src/Private/Controllers/User/TournamentRegistrationsController.php';

ErrorHandler::register();
$config = new Config(dirname(__DIR__) . '/config/config.php');
$router = new Router();
$health = new HealthController($config);
$auth = new AdminAuthController($config);
$pages = new PagesController($config);
$subjects = new SubjectsController($config);
$public = new PublicController($config);
$user_auth = new UserAuthController($config);
$teams = new TeamsController($config);
$admin_teams = new AdminTeamsController($config);
$invitations = new InvitationsController($config);
$tournaments = new TournamentsController($config);
$registrations = new TournamentRegistrationsController($config);

// Health Check API
$router->add('GET', '/health', [$health, 'status']);
$router->add('GET', '/health/db', [$health, 'db']);
// Login / Logout API
$router->add('POST', '/admin/login', [$auth, 'login']);
$router->add('GET', '/admin/me', [$auth, 'me']);
$router->add('POST', '/admin/logout', [$auth, 'logout']);
// Pages API
$router->add('POST', '/admin/pages', [$pages, 'create']);
$router->add('GET',  '/admin/pages', [$pages, 'list']);
$router->add('GET', '/admin/page', [$pages, 'show']);
$router->add('POST', '/admin/page/update', [$pages, 'update']);
$router->add('POST', '/admin/page/delete', [$pages, 'delete']);
// Subjects API
$router->add('POST', '/admin/subjects', [$subjects, 'create']);
$router->add('GET', '/admin/subjects', [$subjects, 'list']);
$router->add('GET', '/admin/subject', [$subjects, 'show']);
$router->add('POST', '/admin/subject/update', [$subjects, 'update']);
$router->add('POST', '/admin/subject/delete', [$subjects, 'delete']);
// Public API
$router->add('GET', '/menu', [$public, 'menu']);
$router->add('GET', '/page', [$public, 'page']);
$router->add('GET', '/games', [$public, 'games']);
$router->add('GET', '/tournaments', [$public, 'tournaments']);
$router->add('GET', '/tournament', [$public, 'tournament']);
// User Registration API
$router->add('POST', '/user/register', [$user_auth, 'register']);
$router->add('POST', '/user/login', [$user_auth, 'login']);
$router->add('GET', '/user/me', [$user_auth, 'me']);
$router->add('POST', '/user/logout', [$user_auth, 'logout']);
// Team API
$router->add('POST', '/user/teams', [$teams, 'create']);
$router->add('GET', '/user/teams', [$teams, 'mine']);
$router->add('GET', '/user/team', [$teams, 'members']);
// Admin Team API
$router->add('POST', '/admin/team/status', [$admin_teams, 'setStatus']);
$router->add('GET', '/admin/teams', [$admin_teams, 'adminList']);
// Invitation API
$router->add('GET', '/invitations', [$invitations, 'show']);
$router->add('POST', '/user/invitations', [$invitations, 'create']);
$router->add('POST', '/user/invitations/accept', [$invitations, 'accept']);
// Tournament API
$router->add('POST', '/admin/tournaments', [$tournaments, 'create']);
$router->add('GET', '/admin/tournaments', [$tournaments, 'adminList']);
$router->add('GET', '/admin/tournament', [$tournaments, 'get']);
$router->add('POST', '/admin/tournament/update', [$tournaments, 'update']);
$router->add('POST', '/admin/tournament/delete', [$tournaments, 'delete']);
// Tournament Registration API
$router->add('POST', '/user/tournament/register', [$registrations, 'register']);
$router->add('GET', '/user/tournaments', [$registrations, 'mine']);

if ($_SERVER['REQUEST_METHOD'] === 'POST' && !(new OriginCheck())->check()) {
    Response::error('Forbidden', 403);
    exit;
}
$router->dispatch($_SERVER['REQUEST_METHOD'], $_SERVER['REQUEST_URI']);
