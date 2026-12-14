<?php

declare(strict_types=1);

use App\Config\Config;
use App\Database\Connection;

require dirname(__DIR__) . '/src/autoload.php';

$dbPath = Config::dbPath();
$dbDir = dirname($dbPath);

if (!is_dir($dbDir) && !mkdir($dbDir, 0775, true) && !is_dir($dbDir)) {
    fwrite(STDERR, sprintf("[init-db] Não foi possível criar o diretório: %s%s", $dbDir, PHP_EOL));
    exit(1);
}

$schema = file_get_contents(dirname(__DIR__) . '/database/schema.sql');

if ($schema === false) {
    fwrite(STDERR, "[init-db] Arquivo database/schema.sql não encontrado." . PHP_EOL);
    exit(1);
}

$pdo = Connection::create($dbPath);
$pdo->exec($schema);

// Cadastros de exemplo: só entram se a tabela estiver vazia (primeira vez).
// Assim, reiniciar o container não duplica nem apaga o que o usuário cadastrou.
$total = (int) $pdo->query('SELECT COUNT(*) FROM pessoas')->fetchColumn();

if ($total === 0) {
    $seed = file_get_contents(dirname(__DIR__) . '/database/seed.sql');

    if ($seed !== false) {
        $pdo->exec($seed);
        fwrite(STDOUT, "[init-db] Cadastros de exemplo inseridos." . PHP_EOL);
    }
}

fwrite(STDOUT, sprintf("[init-db] Banco pronto em %s%s", $dbPath, PHP_EOL));
