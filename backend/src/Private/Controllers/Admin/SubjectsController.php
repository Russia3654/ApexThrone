<?php

declare(strict_types=1);

namespace App\Private\Controllers\Admin;

use App\Private\Core\AdminGuard;
use App\Public\Core\Config;
use App\Public\Core\Database;
use App\Public\Core\Response;

final class SubjectsController
{
    private array $haystack = ['draft', 'published', 'archived'];

    public function __construct(private Config $config) {}

    public function create(): void
    {
        if ((new AdminGuard())->require($this->config) === null) {
            return;
        }
        $body = $this->readBody();
        if ($body === null) {
            return;
        }
        $subject = $this->validate($body);
        if ($subject === null) {
            return;
        }

        $mysqli = (new Database($this->config))->connection();

        if (!$this->pageHasRoom($mysqli, $subject['page_ID'])) {
            return;
        }

        $query_insert = $mysqli->prepare('INSERT INTO subjects(page_ID, menu_name, `position`, visible, content, status) VALUES (?, ?, ?, ?, ?, ?)');
        $query_insert->bind_param(
            'isiiss',
            $subject['page_ID'],
            $subject['menu_name'],
            $subject['position'],
            $subject['visible'],
            $subject['content'],
            $subject['status'],
        );
        $query_insert->execute();

        $newID = $mysqli->insert_id;
        $match_row = $this->findSubject($mysqli, $newID);
        Response::json(['subject' => $this->format($match_row)], 201);
    }

    public function list(): void
    {
        if ((new AdminGuard())->require($this->config) === null) {
            return;
        }
        $mysqli = (new Database($this->config))->connection();
        if (!isset($_GET['page_ID'])) {
            $query_search = $mysqli->query('SELECT ID, page_ID, menu_name, `position`, visible, content, status, image_ID, created_at, updated_at FROM subjects ORDER BY page_ID, `position`, ID');
        } else {
            $id = $this->readId('page_ID');
            if ($id === null) {
                return;
            }
            $query_search = $mysqli->prepare('SELECT ID, page_ID, menu_name, `position`, visible, content, status, image_ID, created_at, updated_at FROM subjects WHERE page_ID = ? ORDER BY page_ID, `position`, ID');
            $query_search->bind_param('i', $id);
            $query_search->execute();
            $query_search = $query_search->get_result();
        }
        $rows_founds = $query_search->fetch_all(MYSQLI_ASSOC);
        $subjects = array_map([$this, 'format'], $rows_founds);
        Response::json(['subjects' => $subjects]);
    }

    public function show(): void
    {
        if ((new AdminGuard())->require($this->config) === null) {
            return;
        }
        $id = $this->readId();
        if ($id === null) {
            return;
        }
        $mysqli = (new Database($this->config))->connection();
        $match_row = $this->findSubject($mysqli, $id);
        if ($match_row === null) {
            Response::error('Subject not found', 404);
            return;
        }
        Response::json(['subject' => $this->format($match_row)]);
    }

    public function update(): void
    {
        if ((new AdminGuard())->require($this->config) === null) {
            return;
        }
        $id = $this->readId();
        if ($id === null) {
            return;
        }
        $body = $this->readBody();
        if ($body === null) {
            return;
        }
        $subject = $this->validate($body);
        if ($subject === null) {
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $existing_row = $this->findSubject($mysqli, $id);
        if ($existing_row === null) {
            Response::error('Subject not found', 404);
            return;
        }
        if ($subject['page_ID'] !== (int) $existing_row['page_ID']) {
            if (!$this->pageHasRoom($mysqli, $subject['page_ID'])) {
                return;
            }
        }

        $query_update = $mysqli->prepare('UPDATE subjects SET page_ID = ?, menu_name = ?, `position` = ?, visible = ?, content = ?, status = ? WHERE ID = ?');
        $query_update->bind_param(
            'isiissi',
            $subject['page_ID'],
            $subject['menu_name'],
            $subject['position'],
            $subject['visible'],
            $subject['content'],
            $subject['status'],
            $id,
        );
        $query_update->execute();
        Response::json(['subject' => $this->format($this->findSubject($mysqli, $id))]);
    }

    public function delete(): void
    {
        if ((new AdminGuard())->require($this->config) === null) {
            return;
        }
        $id = $this->readId();
        if ($id === null) {
            return;
        }

        $mysqli = (new Database($this->config))->connection();
        $query_delete = $mysqli->prepare('DELETE FROM subjects WHERE ID = ?');
        $query_delete->bind_param('i', $id);
        $query_delete->execute();
        if ($query_delete->affected_rows === 0) {
            Response::error('Subject not found', 404);
            return;
        }
        Response::json(['ok' => true]);
    }

    private function readBody(): ?array
    {
        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);
        if (!is_array($data)) {
            Response::error('Invalid JSON', 400);
            return null;
        }
        return $data;
    }

    private function validate(array $data): ?array
    {
        $page_ID = $data['page_ID'] ?? null;
        $menu_name  = $data['menu_name'] ?? null;
        $position = $data['position'] ?? null;
        $visible = $data['visible'] ?? null;
        $content = $data['content'] ?? null;
        $status = $data['status'] ?? null;

        if (
            !is_int($page_ID) || !is_string($menu_name) ||
            !is_int($position) || !is_int($visible) ||
            !in_array($status, $this->haystack, true) ||
            !is_string($content) || $page_ID < 1 || $menu_name === '' ||
            $position < 1 || !in_array($visible, [0, 1], true) ||
            strlen($menu_name) > 100 || strlen($content) > 20000
        ) {
            Response::error('Invalid data', 400);
            return null;
        }
        return [
            'page_ID' => $page_ID,
            'menu_name' => $menu_name,
            'position' => $position,
            'visible' => $visible,
            'content' => $content,
            'status' => $status,
        ];
    }

    private function format(array $row): array
    {
        return [
            'id' => (int) $row['ID'],
            'page_ID' => (int) $row['page_ID'],
            'menu_name' => $row['menu_name'],
            'position' => (int) $row['position'],
            'visible' => (bool) $row['visible'],
            'content' => $row['content'],
            'status' => $row['status'],
            'created_at' => $row['created_at'],
            'updated_at' => $row['updated_at'],
        ];
    }

    private function readId(string $key = 'id'): ?int
    {
        $id = $_GET[$key] ?? null;
        if (filter_var($id, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]) === false) {
            Response::error('Invalid ' . $key, 400);
            return null;
        }
        return (int) $id;
    }

    private function findSubject(\mysqli $mysqli, int $id): ?array
    {
        $query_search = $mysqli->prepare('SELECT ID, page_ID, menu_name, `position`, visible, content, status, image_ID, created_at, updated_at FROM subjects WHERE ID = ?');
        $query_search->bind_param('i', $id);
        $query_search->execute();
        return $query_search->get_result()->fetch_assoc();
    }

    private function pageHasRoom(\mysqli $mysqli, int $pageID): bool
    {
        $query_search = $mysqli->prepare('SELECT max_element FROM pages WHERE ID = ?');
        $query_search->bind_param('i', $pageID);
        $query_search->execute();

        $row_found = $query_search->get_result()->fetch_row();
        if ($row_found === null) {
            Response::error('Page not found', 404);
            return false;
        }
        $max = (int) $row_found[0];

        // Accepted limit: two requests arriving at the same moment could both pass this
        // count check and exceed max_element by one. A single admin edits this CMS, so
        // no lock is used. A transaction with SELECT ... FOR UPDATE would close the gap.
        $query_search = $mysqli->prepare('SELECT COUNT(*) FROM subjects WHERE page_ID = ?');
        $query_search->bind_param('i', $pageID);
        $query_search->execute();

        $row_found = $query_search->get_result()->fetch_row();
        $count = (int) $row_found[0];
        if ($count >= $max) {
            Response::error('Page is full', 409);
            return false;
        }
        return true;
    }
}
