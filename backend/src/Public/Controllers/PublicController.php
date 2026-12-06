<?php

declare(strict_types=1);

namespace App\Public\Controllers;

use App\Public\Core\Config;
use App\Public\Core\Database;
use App\Public\Core\Response;

final class PublicController
{
    public function __construct(private Config $config) {}

    public function menu(): void
    {
        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->query("SELECT menu_name, slug FROM pages WHERE parent_ID IS NULL AND visible = 1 AND status = 'published' ORDER BY `position`, ID");
        $rows = $query_search->fetch_all(MYSQLI_ASSOC);
        Response::json(['menu' => $rows]);
    }

    public function page(): void
    {
        $slug = $_GET['slug'] ?? '';
        if (!is_string($slug) || !preg_match('/^[a-z0-9-]+$/D', $slug) || strlen($slug) > 100) {
            Response::error('Invalid slug', 400);
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->prepare("SELECT ID, parent_ID, menu_name, slug FROM pages WHERE slug = ? AND visible = 1 AND status = 'published'");
        $query_search->bind_param('s', $slug);
        $query_search->execute();
        $page = $query_search->get_result()->fetch_assoc();
        if ($page === null) {
            Response::error('Page not found', 404);
            return;
        }
        $parent = null;
        if ($page['parent_ID'] !== null) {
            $query_search = $mysqli->prepare("SELECT ID, menu_name, slug FROM pages WHERE ID = ? AND visible = 1 AND status = 'published'");
            $query_search->bind_param('i', $page['parent_ID']);
            $query_search->execute();
            $parent = $query_search->get_result()->fetch_assoc();
            if ($parent === null) {
                Response::error('Page not found', 404);
                return;
            }
        }

        $query_search = $mysqli->prepare("SELECT ID AS id, menu_name, content FROM subjects WHERE page_ID = ? AND visible = 1 AND status = 'published' ORDER BY `position`, ID");
        $query_search->bind_param('i', $page['ID']);
        $query_search->execute();
        $query_result = $query_search->get_result();
        $subject = $query_result->fetch_all(MYSQLI_ASSOC);

        $query_search = $mysqli->prepare("SELECT menu_name, slug FROM pages WHERE parent_ID = ? AND visible = 1 AND status = 'published' ORDER BY `position`, ID");
        $query_search->bind_param('i', $page['ID']);
        $query_search->execute();
        $subpages = $query_search->get_result()->fetch_all(MYSQLI_ASSOC);

        Response::json(['page' => [
            'menu_name' => $page['menu_name'],
            'slug' => $page['slug'],
            'subjects' => $subject,
            'subpages' => $subpages,
            'parent' => $parent === null ? null : ['menu_name' => $parent['menu_name'], 'slug' => $parent['slug']]
        ]]);
    }

    public function games(): void
    {
        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->query("SELECT ID as id, name, team_size FROM games ORDER BY `name`");
        $rows = $query_search->fetch_all(MYSQLI_ASSOC);
        foreach ($rows as $i => $value) {
            $rows[$i]['id'] = (int) $value['id'];
            $rows[$i]['team_size'] = (int) $value['team_size'];
        }
        Response::json(['games' => $rows]);
    }

    public function tournaments(): void
    {
        $past = false;
        if (isset($_GET['past'])) {
            if ($_GET['past'] !== '1') {
                Response::error('Bad filter', 400);
                return;
            }
            $past = true;
        }

        $dateCondition = $past ? '<' : '>=';
        $direction = $past ? 'DESC' : 'ASC';
        $limit = $past ? 'LIMIT 10' : '';

        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->query("SELECT t.ID AS id, t.name, g.name AS game_name, t.start_date, t.max_teams, (SELECT COUNT(*) FROM tournament_registrations r JOIN teams tm ON tm.ID = r.team_ID WHERE r.tournament_ID = t.ID AND tm.status = 'approved') AS registered_count FROM tournaments t JOIN games g ON g.ID = t.game_ID WHERE t.status = 'published' AND t.start_date $dateCondition CURDATE() ORDER BY t.start_date $direction $limit");
        $rows = $query_search->fetch_all(MYSQLI_ASSOC);
        foreach ($rows as $i => $value) {
            $rows[$i]['id'] = (int) $value['id'];
            $rows[$i]['max_teams'] = (int) $value['max_teams'];
            $rows[$i]['registered_count'] = (int) $value['registered_count'];
        }
        Response::json(['tournaments' => $rows]);
    }

    public function tournament(): void
    {
        $id = $this->readId();
        if ($id === null) {
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $query_search = $mysqli->prepare("SELECT t.ID AS id, t.name, t.game_ID, t.description, t.start_date, t.max_teams, g.name AS game_name, (SELECT COUNT(*) FROM tournament_registrations r JOIN teams tm ON tm.ID = r.team_ID WHERE r.tournament_ID = t.ID AND tm.status = 'approved') AS registered_count FROM tournaments t JOIN games g ON g.ID = t.game_ID WHERE t.ID = ? AND t.status = 'published'");
        $query_search->bind_param('i', $id);
        $query_search->execute();
        $tournament = $query_search->get_result()->fetch_assoc();
        if ($tournament === null) {
            Response::error('Tournament not found', 404);
            return;
        }

        $tournament['id'] = (int) $tournament['id'];
        $tournament['game_ID'] = (int) $tournament['game_ID'];
        $tournament['max_teams'] = (int) $tournament['max_teams'];
        $tournament['registered_count'] = (int) $tournament['registered_count'];

        $query_search = $mysqli->prepare("SELECT t.ID AS id, t.name FROM tournament_registrations r JOIN teams t ON t.ID = r.team_ID WHERE r.tournament_ID = ? AND t.status = 'approved' ORDER BY r.created_at, r.ID");
        $query_search->bind_param('i', $tournament['id']);
        $query_search->execute();
        $teams = $query_search->get_result()->fetch_all(MYSQLI_ASSOC);
        foreach ($teams as $i => $value) {
            $teams[$i]['id'] = (int) $value['id'];
        }

        $tournament['teams'] = $teams;

        Response::json(['tournament' => $tournament]);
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
