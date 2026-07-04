<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$storageDir = dirname(__DIR__, 2) . '/data/designs';
if (!is_dir($storageDir) && !mkdir($storageDir, 0775, true) && !is_dir($storageDir)) {
    http_response_code(500);
    echo json_encode(['error' => 'Folder penyimpanan tidak dapat dibuat.']);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    match ($method) {
        'GET' => handleGet($storageDir),
        'POST' => handlePost($storageDir),
        'DELETE' => handleDelete($storageDir),
        default => sendJson(['error' => 'Metode tidak didukung.'], 405),
    };
} catch (Throwable $exception) {
    sendJson(['error' => $exception->getMessage()], 400);
}

function handleGet(string $storageDir): void
{
    $id = sanitizeId($_GET['id'] ?? '');

    if ($id !== '') {
        $path = designPath($storageDir, $id);
        if (!is_file($path)) {
            sendJson(['error' => 'Desain tidak ditemukan.'], 404);
        }

        $content = file_get_contents($path);
        if ($content === false) {
            sendJson(['error' => 'Desain gagal dibaca.'], 500);
        }

        sendJson(['design' => json_decode($content, true, flags: JSON_THROW_ON_ERROR)]);
    }

    $items = [];
    foreach (glob($storageDir . '/*.json') ?: [] as $file) {
        $content = file_get_contents($file);
        if ($content === false) {
            continue;
        }

        try {
            $design = json_decode($content, true, flags: JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            continue;
        }

        $items[] = [
            'id' => basename($file, '.json'),
            'name' => $design['name'] ?? 'Tanpa Judul',
            'updatedAt' => $design['updatedAt'] ?? null,
        ];
    }

    usort($items, static fn (array $a, array $b): int => strcmp((string) ($b['updatedAt'] ?? ''), (string) ($a['updatedAt'] ?? '')));
    sendJson(['designs' => $items]);
}

function handlePost(string $storageDir): void
{
    $payload = json_decode(file_get_contents('php://input') ?: '{}', true, flags: JSON_THROW_ON_ERROR);
    if (!is_array($payload)) {
        sendJson(['error' => 'Payload harus berupa objek JSON.'], 422);
    }

    $design = validateDesign($payload);
    $design['id'] = sanitizeId($design['id'] ?? '') ?: bin2hex(random_bytes(8));
    $design['updatedAt'] = gmdate(DATE_ATOM);

    $path = designPath($storageDir, $design['id']);
    $encoded = json_encode($design, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if ($encoded === false || file_put_contents($path, $encoded, LOCK_EX) === false) {
        sendJson(['error' => 'Desain gagal disimpan.'], 500);
    }

    sendJson(['design' => $design], 201);
}

function handleDelete(string $storageDir): void
{
    $id = sanitizeId($_GET['id'] ?? '');
    if ($id === '') {
        sendJson(['error' => 'ID desain wajib diisi.'], 422);
    }

    $path = designPath($storageDir, $id);
    if (!is_file($path)) {
        sendJson(['deleted' => false]);
    }

    sendJson(['deleted' => unlink($path)]);
}

function validateDesign(array $payload): array
{
    $name = trim((string) ($payload['name'] ?? 'Desain Baru'));
    $canvas = is_array($payload['canvas'] ?? null) ? $payload['canvas'] : [];
    $elements = is_array($payload['elements'] ?? null) ? array_values($payload['elements']) : [];

    return [
        'id' => sanitizeId($payload['id'] ?? ''),
        'name' => $name !== '' ? substr($name, 0, 120) : 'Desain Baru',
        'canvas' => [
            'width' => clampInt($canvas['width'] ?? 1080, 320, 2400),
            'height' => clampInt($canvas['height'] ?? 1080, 320, 2400),
            'background' => sanitizeColor($canvas['background'] ?? '#ffffff'),
        ],
        'elements' => array_map('sanitizeElement', $elements),
    ];
}

function sanitizeElement(mixed $element): array
{
    if (!is_array($element)) {
        return [];
    }

    $type = in_array($element['type'] ?? '', ['text', 'shape', 'image'], true) ? $element['type'] : 'shape';
    $sanitized = [
        'id' => sanitizeId($element['id'] ?? '') ?: bin2hex(random_bytes(6)),
        'type' => $type,
        'x' => (float) ($element['x'] ?? 0),
        'y' => (float) ($element['y'] ?? 0),
        'width' => max(10, (float) ($element['width'] ?? 120)),
        'height' => max(10, (float) ($element['height'] ?? 120)),
        'rotation' => (float) ($element['rotation'] ?? 0),
        'opacity' => max(0.1, min(1, (float) ($element['opacity'] ?? 1))),
    ];

    if ($type === 'text') {
        $sanitized += [
            'text' => substr((string) ($element['text'] ?? 'Teks Baru'), 0, 2000),
            'fontSize' => clampInt($element['fontSize'] ?? 42, 8, 220),
            'fontFamily' => substr((string) ($element['fontFamily'] ?? 'Inter, Arial, sans-serif'), 0, 120),
            'color' => sanitizeColor($element['color'] ?? '#111827'),
            'fontWeight' => substr((string) ($element['fontWeight'] ?? '700'), 0, 20),
            'textAlign' => in_array($element['textAlign'] ?? '', ['left', 'center', 'right'], true) ? $element['textAlign'] : 'left',
        ];
    }

    if ($type === 'shape') {
        $sanitized += [
            'shape' => in_array($element['shape'] ?? '', ['rect', 'rounded', 'circle'], true) ? $element['shape'] : 'rect',
            'fill' => sanitizeColor($element['fill'] ?? '#38bdf8'),
            'borderColor' => sanitizeColor($element['borderColor'] ?? '#0284c7'),
            'borderWidth' => clampInt($element['borderWidth'] ?? 0, 0, 40),
        ];
    }

    if ($type === 'image') {
        $source = (string) ($element['src'] ?? '');
        $sanitized['src'] = str_starts_with($source, 'data:image/') ? $source : '';
        $sanitized['alt'] = substr((string) ($element['alt'] ?? 'Gambar'), 0, 120);
    }

    return $sanitized;
}

function designPath(string $storageDir, string $id): string
{
    return $storageDir . '/' . sanitizeId($id) . '.json';
}

function sanitizeId(mixed $id): string
{
    return preg_replace('/[^a-zA-Z0-9_-]/', '', (string) $id) ?: '';
}

function sanitizeColor(mixed $color): string
{
    $color = (string) $color;
    return preg_match('/^#[0-9a-fA-F]{6}$/', $color) === 1 ? $color : '#ffffff';
}

function clampInt(mixed $value, int $min, int $max): int
{
    return max($min, min($max, (int) $value));
}

function sendJson(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}
