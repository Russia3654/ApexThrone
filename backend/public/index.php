<?php

declare(strict_types=1);

use App\Core\Router;
use App\Core\Config;
use App\Core\ErrorHandler;
use App\Controllers\HealthController;
use App\Controllers\AdminAuthController;
use App\Controllers\PagesController;
use App\Controllers\SubjectsController;
use App\Controllers\PublicController;
use App\Controllers\UserAuthController;
use App\Controllers\TeamsController;
use App\Controllers\InvitationsController;
use App\Controllers\TournamentsController;
use App\Controllers\TournamentRegistrationsController;
use App\Core\OriginCheck;
use App\Core\Response;

require dirname(__DIR__) . '/vendor/autoload.php';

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
$router->add('GET', '/page', [$public,'page']);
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
$router->add('GET', '/admin/teams', [$teams, 'adminList']);
$router->add('POST', '/admin/team/status', [$teams, 'setStatus']);
$router->add('GET', '/user/team', [$teams, 'members']);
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
