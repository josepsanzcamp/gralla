<?php

declare(strict_types=1);

// phpcs:disable PSR1.Files.SideEffects

/**
 * Data of the website
 *
 * Usage: php data.min.php, scans ../files and writes ../lib/data.min.js with the collections, the
 * songs (info from the LilyPond header, files, pages) and the latest additions, the date
 * of each song is the first commit that added its folder, or the date of the folder if it
 * is not committed yet
 */

require __DIR__ . '/metadata.php';

chdir(dirname(__DIR__));

// Words kept in lowercase inside the names, except as the first word
const SMALL = ['de', 'del', 'dels', 'la', 'les', 'el', 'els', 'i', 'per', 'a', 'al', 'als', 'amb', 'en', 'd', 'l', 'y', 'para'];

// Names that the folder can not express
const NAMES = [];

// Folder name to display name: underscores to spaces, each word capitalized
function pretty(string $name): string
{
    if (isset(NAMES[$name])) {
        return NAMES[$name];
    }
    $words = explode(' ', str_replace('_', ' ', $name));
    foreach ($words as $i => $word) {
        $words[$i] = $i && in_array(mb_strtolower($word), SMALL) ? mb_strtolower($word) : mb_strtoupper(mb_substr($word, 0, 1)) . mb_substr($word, 1);
    }
    return implode(' ', $words);
}

$cats = [];
$songs = [];
foreach (glob('files/*') as $dir) {
    $hash = basename($dir);
    $temp = explode('-', $hash);
    if (count($temp) != 2) {
        fwrite(STDERR, "Error amb el hash $hash\n");
        continue;
    }
    [$cat, $song] = $temp;
    if (!isset($cats[$cat])) {
        $cats[$cat] = ['id' => $cat, 'name' => pretty($cat), 'songs' => []];
    }
    $cats[$cat]['songs'][] = $hash;
    $files = array_merge(
        glob("files/$hash/$hash.enc"),
        glob("files/$hash/$hash.ly"),
        glob("files/$hash/$hash.mscz"),
        glob("files/$hash/$hash.mxl"),
        glob("files/$hash/$hash.xml"),
        glob("files/$hash/$hash.pdf"),
        glob("files/$hash/$hash.midi"),
        glob("files/$hash/$hash-*.midi"),
        glob("files/$hash/$hash.mp3"),
        glob("files/$hash/$hash-*.mp3"),
    );
    $list = [];
    foreach ($files as $file) {
        // The LilyPond files that only contain the header section are not listed
        if (pathinfo($file, PATHINFO_EXTENSION) == 'ly' && count(file($file)) <= 20) {
            continue;
        }
        $list[] = ['last' => substr($file, strlen("files/$hash/$hash")), 'size' => filesize($file)];
    }
    $pages = [];
    foreach (glob("files/$hash/$hash-*.png") as $file) {
        [$width, $height] = getimagesize($file);
        $pages[] = ['last' => substr($file, strlen("files/$hash/$hash")), 'width' => $width, 'height' => $height];
    }
    $songs[$hash] = [
        'name' => pretty($song),
        'info' => implode(' - ', metadata("files/$hash/$hash.ly")),
        'files' => $list,
        'pages' => $pages,
    ];
}

// Latest additions: the first commit that added each song folder
$added = [];
$time = 0;
exec("git -c core.quotepath=off log --diff-filter=A --format=@%at --name-only -- files/", $history, $status);
if ($status !== 0) {
    throw new RuntimeException('Cannot read song history');
}
foreach ($history as $line) {
    if (str_starts_with($line, '@')) {
        $time = (int)substr($line, 1);
    } elseif (str_starts_with($line, 'files/')) {
        $hash = explode('/', $line)[1];
        if (isset($songs[$hash]) && !isset($added[$hash])) {
            $added[$hash] = $time;
        }
    }
}
// Songs not committed yet are the newest ones, with the date of their folder
foreach (array_keys($songs) as $hash) {
    if (!isset($added[$hash])) {
        $added[$hash] = filemtime("files/$hash");
    }
}
arsort($added);
$latest = [];
foreach (array_slice($added, 0, 10, true) as $hash => $time) {
    $latest[] = ['hash' => $hash, 'date' => date('Y-m-d', $time)];
}

$data = ['cats' => array_values($cats), 'songs' => $songs, 'latest' => $latest];
$json = json_encode($data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
file_put_contents("lib/data.min.js", "const DATA=$json;\n");
echo count($songs) . ' songs, ' . count($cats) . " collections\n";
