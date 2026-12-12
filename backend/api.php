<?php
/**
 * GHOSTWIRE // PROTOCOL v4.0 — Hardened Daily Seed & Global Leaderboard API
 *
 * Security controls:
 *  - SQLite database & HMAC secret stored strictly OUTSIDE public_html
 *    (domains/blackfish-defended.com/ghostwire_data/, mode 0700/0600)
 *  - 100% parameterized PDO prepared statements (zero SQLi surface)
 *  - Strict input validation (handles /^[A-Z0-9_-]{3,12}$/, allowlisted op_ids)
 *  - Privacy-preserving per-IP rate limiting (stores only SHA-256(ip + server_salt))
 *  - HMAC-signed short-lived run tokens + clear-time/score physics anti-cheat
 *  - Bounded table pruning so disk cannot be exhausted
 *  - Strict CORS allowlist (blackfish-defended.com + ghostwire.local APK origin)
 */

declare(strict_types=1);

// ── Security Headers & Strict CORS ──────────────────────────────────────────
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Cache-Control: no-store, max-age=0');

$allowedOrigins = [
    'https://blackfish-defended.com',
    'https://www.blackfish-defended.com',
    'https://ghostwire.local',
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ── Storage Outside Webroot ─────────────────────────────────────────────────
$dataDir = dirname(__DIR__, 3) . '/ghostwire_data';
if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0700, true);
}
$secretFile = $dataDir . '/hmac_secret.key';
if (!file_exists($secretFile)) {
    file_put_contents($secretFile, bin2hex(random_bytes(32)));
    @chmod($secretFile, 0600);
}
$SECRET = trim((string)file_get_contents($secretFile));
$dbPath = $dataDir . '/leaderboard.sqlite';

function respond(int $code, array $payload): void {
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

try {
    $pdo = new PDO('sqlite:' . $dbPath, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $pdo->exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=4000;');
    $pdo->exec('
        CREATE TABLE IF NOT EXISTS scores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ts INTEGER NOT NULL,
            op_id TEXT NOT NULL,
            op_code TEXT NOT NULL,
            handle TEXT NOT NULL,
            score INTEGER NOT NULL,
            elapsed_ms INTEGER NOT NULL,
            ghost INTEGER NOT NULL,
            relays_burned INTEGER NOT NULL,
            crew_used INTEGER NOT NULL,
            ip_hash TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_scores_op_score ON scores(op_id, score DESC, elapsed_ms ASC);
        CREATE INDEX IF NOT EXISTS idx_scores_ts ON scores(ts DESC);
        CREATE TABLE IF NOT EXISTS rate_limits (
            ip_hash TEXT NOT NULL,
            bucket TEXT NOT NULL,
            ts INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_rl_lookup ON rate_limits(ip_hash, bucket, ts);
        CREATE TABLE IF NOT EXISTS used_nonces (
            nonce TEXT PRIMARY KEY,
            ts INTEGER NOT NULL
        );
    ');
} catch (Throwable $e) {
    respond(500, ['ok' => false, 'error' => 'db_unavailable']);
}

$clientIp = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
$ipHash = hash('sha256', $clientIp . '|' . $SECRET);
$now = time();

function checkRateLimit(PDO $pdo, string $ipHash, string $bucket, int $windowSec, int $maxReq, int $now): void {
    $cutoff = $now - $windowSec;
    $del = $pdo->prepare('DELETE FROM rate_limits WHERE ts < ?');
    $del->execute([$now - 3600]);

    $cntStmt = $pdo->prepare('SELECT COUNT(*) FROM rate_limits WHERE ip_hash = ? AND bucket = ? AND ts >= ?');
    $cntStmt->execute([$ipHash, $bucket, $cutoff]);
    if ((int)$cntStmt->fetchColumn() >= $maxReq) {
        respond(429, ['ok' => false, 'error' => 'rate_limited']);
    }
    $ins = $pdo->prepare('INSERT INTO rate_limits (ip_hash, bucket, ts) VALUES (?, ?, ?)');
    $ins->execute([$ipHash, $bucket, $now]);
}

function dailySeedInfo(): array {
    $ymd = gmdate('Ymd');
    $seedHex = strtoupper(substr(hash('sha256', 'GHOSTWIRE_DAILY_V3_' . $ymd), 0, 8));
    $tier = 2 + (hexdec(substr($seedHex, 0, 2)) % 3); // Tier 2..4
    return [
        'date_utc' => gmdate('Y-m-d'),
        'op_id' => 'daily_' . $ymd,
        'seed' => 'BF-' . substr($seedHex, 0, 4) . '-' . substr($seedHex, 4, 4),
        'seed_hex' => $seedHex,
        'tier' => $tier,
    ];
}

function validOpId(string $opId): bool {
    return (bool)preg_match('/^(op0[1-8]|daily_\d{8}|seed_[A-F0-9]{8}|endless_t\d{1,2})$/', $opId);
}

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// ── GET ?action=daily : Today's deterministic Daily Challenge + Top 10 + Ticker
if ($method === 'GET' && ($action === 'daily' || $action === 'leaderboard' || $action === '')) {
    checkRateLimit($pdo, $ipHash, 'read', 60, 90, $now);
    $daily = dailySeedInfo();
    $opFilter = $_GET['op_id'] ?? $daily['op_id'];
    if (!validOpId($opFilter)) {
        $opFilter = $daily['op_id'];
    }

    $topStmt = $pdo->prepare('
        SELECT handle, score, elapsed_ms, ghost, relays_burned, ts
        FROM scores
        WHERE op_id = ?
        ORDER BY score DESC, elapsed_ms ASC
        LIMIT 15
    ');
    $topStmt->execute([$opFilter]);
    $top = $topStmt->fetchAll();

    $tickStmt = $pdo->query('
        SELECT handle, op_id, op_code, score, elapsed_ms, ghost, relays_burned, ts
        FROM scores
        ORDER BY ts DESC
        LIMIT 12
    ');
    $ticker = $tickStmt->fetchAll();

    $totalStmt = $pdo->query('SELECT COUNT(*) FROM scores');
    $totalRuns = (int)$totalStmt->fetchColumn();

    respond(200, [
        'ok' => true,
        'daily' => $daily,
        'op_id' => $opFilter,
        'leaderboard' => $top,
        'ticker' => $ticker,
        'total_clears' => $totalRuns,
    ]);
}

// ── POST ?action=start : Issue short-lived HMAC-signed run nonce
if ($method === 'POST' && $action === 'start') {
    checkRateLimit($pdo, $ipHash, 'start', 3600, 60, $now);
    $raw = file_get_contents('php://input', false, null, 0, 2048);
    $body = json_decode($raw ?: '{}', true);
    if (!is_array($body)) respond(400, ['ok' => false, 'error' => 'invalid_json']);

    $opId = (string)($body['op_id'] ?? '');
    if (!validOpId($opId)) respond(400, ['ok' => false, 'error' => 'invalid_op_id']);

    $nonce = bin2hex(random_bytes(12));
    $payload = $nonce . '|' . $opId . '|' . $now . '|' . substr($ipHash, 0, 16);
    $sig = hash_hmac('sha256', $payload, $SECRET);
    respond(200, ['ok' => true, 'token' => base64_encode($payload . '|' . $sig)]);
}

// ── POST ?action=submit : Verified clear submission with physics anti-cheat
if ($method === 'POST' && $action === 'submit') {
    checkRateLimit($pdo, $ipHash, 'submit', 3600, 20, $now);
    $raw = file_get_contents('php://input', false, null, 0, 2048);
    $body = json_decode($raw ?: '{}', true);
    if (!is_array($body)) respond(400, ['ok' => false, 'error' => 'invalid_json']);

    $handle = strtoupper(trim((string)($body['handle'] ?? '')));
    if (!preg_match('/^[A-Z0-9_-]{3,12}$/', $handle)) {
        respond(400, ['ok' => false, 'error' => 'handle must be 3-12 chars (A-Z, 0-9, _, -)']);
    }
    $banned = ['NIGG', 'FAGG', 'KIK3', 'CHINK', 'HITLER', 'NAZI', 'ADMIN', 'MOD'];
    foreach ($banned as $bad) {
        if (strpos($handle, $bad) !== false) {
            respond(400, ['ok' => false, 'error' => 'handle_not_allowed']);
        }
    }

    $opId = (string)($body['op_id'] ?? '');
    $opCode = preg_replace('/[^A-Z0-9 \/\-_]/', '', strtoupper(substr((string)($body['op_code'] ?? $opId), 0, 36)));
    if (!validOpId($opId)) respond(400, ['ok' => false, 'error' => 'invalid_op_id']);

    $elapsedMs = (int)($body['elapsed_ms'] ?? 0);
    $score = (int)($body['score'] ?? 0);
    $ghost = !empty($body['ghost']) ? 1 : 0;
    $relaysBurned = max(0, min(4, (int)($body['relays_burned'] ?? 0)));
    $crewUsed = max(0, min(20, (int)($body['crew_used'] ?? 0)));

    // Anti-cheat physics sanity checks
    if ($elapsedMs < 6000 || $elapsedMs > 1800000) {
        respond(400, ['ok' => false, 'error' => 'elapsed_out_of_bounds']);
    }
    if ($score < 100 || $score > 25000) {
        respond(400, ['ok' => false, 'error' => 'score_out_of_bounds']);
    }

    // Verify HMAC run token (single-use, max 45m old)
    $tokenB64 = (string)($body['token'] ?? '');
    $decoded = base64_decode($tokenB64, true);
    if (!$decoded) respond(403, ['ok' => false, 'error' => 'missing_run_token']);
    $parts = explode('|', $decoded);
    if (count($parts) !== 5) respond(403, ['ok' => false, 'error' => 'malformed_run_token']);
    [$nonce, $tokOp, $tokTsStr, $tokIpPrefix, $tokSig] = $parts;
    $tokTs = (int)$tokTsStr;
    $expectedSig = hash_hmac('sha256', "$nonce|$tokOp|$tokTsStr|$tokIpPrefix", $SECRET);
    if (!hash_equals($expectedSig, $tokSig)) respond(403, ['ok' => false, 'error' => 'bad_token_sig']);
    if ($tokOp !== $opId) respond(403, ['ok' => false, 'error' => 'token_op_mismatch']);
    if ($tokIpPrefix !== substr($ipHash, 0, 16)) respond(403, ['ok' => false, 'error' => 'token_origin_mismatch']);
    if ($now - $tokTs > 2700 || $now - $tokTs < 4) respond(403, ['ok' => false, 'error' => 'token_timing_invalid']);

    // Replay protection
    $pdo->prepare('DELETE FROM used_nonces WHERE ts < ?')->execute([$now - 3600]);
    try {
        $pdo->prepare('INSERT INTO used_nonces (nonce, ts) VALUES (?, ?)')->execute([$nonce, $now]);
    } catch (Throwable $e) {
        respond(409, ['ok' => false, 'error' => 'token_already_used']);
    }

    // Insert verified score
    $ins = $pdo->prepare('
        INSERT INTO scores (ts, op_id, op_code, handle, score, elapsed_ms, ghost, relays_burned, crew_used, ip_hash)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ');
    $ins->execute([$now, $opId, $opCode, $handle, $score, $elapsedMs, $ghost, $relaysBurned, $crewUsed, $ipHash]);

    // Keep DB cleanly bounded (max 5,000 most recent rows)
    $pdo->exec('DELETE FROM scores WHERE id NOT IN (SELECT id FROM scores ORDER BY ts DESC LIMIT 5000)');

    // Compute rank on this op
    $rkStmt = $pdo->prepare('SELECT COUNT(*) + 1 FROM scores WHERE op_id = ? AND (score > ? OR (score = ? AND elapsed_ms < ?))');
    $rkStmt->execute([$opId, $score, $score, $elapsedMs]);
    $rank = (int)$rkStmt->fetchColumn();

    respond(200, ['ok' => true, 'rank' => $rank, 'op_id' => $opId, 'score' => $score]);
}

respond(404, ['ok' => false, 'error' => 'unknown_action']);
