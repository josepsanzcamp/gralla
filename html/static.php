<?php

declare(strict_types=1);

// phpcs:disable PSR1.Files.SideEffects

/**
 * Static pages
 *
 * Usage: php static.php, writes ../static/<song>.<lang>.html, the page of each song for the
 * search engines: the application of the language with the metadata of the song, the page is
 * built and minified once per language and the placeholders are filled for each song
 */

require __DIR__ . '/metadata.php';

chdir(__DIR__);
$root = dirname(__DIR__);
$songs = array_map('basename', glob("$root/files/*", GLOB_ONLYDIR));
array_map('unlink', glob("$root/static/*.html"));

$h = fn($text) => htmlspecialchars($text, ENT_QUOTES | ENT_HTML5);
foreach (['ca', 'es', 'en'] as $lang) {
    $texts = yaml_parse_file(__DIR__ . "/lang/$lang.yaml")['site'];
    $title = str_replace('__COUNT__', (string)count($songs), $texts['title']);
    $html = shell_exec("php template.php $lang static | php sha384.php | php md5img.php | minify --html");
    foreach (['__TITLE__ __TITLE__', '__DESCRIPTION__ __DESCRIPTION__', '__KEYWORDS__ __KEYWORDS__', '__SONG__ __SONG__'] as $mark) {
        if (!str_contains((string)$html, $mark)) {
            fwrite(STDERR, "Placeholder $mark not found for $lang\n");
            exit(1);
        }
    }
    foreach ($songs as $song) {
        $info = metadata("$root/files/$song/$song.ly");
        file_put_contents("$root/static/$song.$lang.html", str_replace([
            '__TITLE__ __TITLE__',
            '__DESCRIPTION__ __DESCRIPTION__',
            '__KEYWORDS__ __KEYWORDS__',
            '__SONG__ __SONG__',
        ], [
            $h(implode(' - ', $info) . ' - ' . $title),
            $h(mb_substr(implode(', ', $info) . ', ' . $texts['description'], 0, 160)),
            $h(mb_strtolower(implode(', ', $info)) . ', ' . $texts['keywords']),
            $h($song),
        ], $html));
    }
}
echo count($songs) * 3 . " static pages\n";
