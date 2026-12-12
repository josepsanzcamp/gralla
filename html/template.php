<?php

declare(strict_types=1);

// phpcs:disable PSR1.Files.SideEffects
// phpcs:disable Generic.Files.LineLength

/**
 * Template of the website
 *
 * Usage: php template.php <lang> [static], prints the application of the language, or with
 * "static" the page used by static.php for the songs (same application with a base pointing
 * to it and doubled placeholders for the metadata of each song, doubled so that the minifier
 * keeps the quotes of the attributes), using the texts of lang/<lang>.yaml
 */

$root = dirname(__DIR__);
$lang = $argv[1] ?? '';
$static = ($argv[2] ?? '') === 'static';
if (!preg_match('/^[a-z]{2}$/', $lang) || !file_exists(__DIR__ . "/lang/$lang.yaml")) {
    fwrite(STDERR, "Usage: php template.php <lang> [static]\n");
    exit(1);
}
$texts = yaml_parse_file(__DIR__ . "/lang/$lang.yaml");
$count = count(glob("$root/files/*", GLOB_ONLYDIR));
// The count of songs goes only in the texts of the site, other __COUNT__ are filled by site.js
array_walk_recursive($texts['site'], function (&$value) use ($count) {
    $value = str_replace('__COUNT__', (string)$count, $value);
});

$codepoints = [];
foreach (file("$root/lib/symbols/codepoints.txt", FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
    [$name, $code] = explode(' ', $line);
    $codepoints[$name] = $code;
}

// Text of a dotted key, the texts are trusted and can contain inline html
function t(string $key): string|array
{
    global $texts;
    $value = $texts;
    foreach (explode('.', $key) as $part) {
        if (!is_array($value) || !isset($value[$part])) {
            fwrite(STDERR, "Text $key not found\n");
            exit(1);
        }
        $value = $value[$part];
    }
    return $value;
}

// Icon of the Material Symbols subset
function icon(string $name, string $class = ''): string
{
    global $codepoints;
    if (!isset($codepoints[$name])) {
        fwrite(STDERR, "Icon $name not found\n");
        exit(1);
    }
    $class = trim("icon $class");
    return "<span class=\"$class\" aria-hidden=\"true\">&#x{$codepoints[$name]};</span>";
}

$h = fn($text) => htmlspecialchars($text, ENT_QUOTES | ENT_HTML5);
$langs = ['ca' => 'Català', 'es' => 'Español', 'en' => 'English'];
$repo = 'https://github.com/josepsanzcamp/gralla';

// Metadata of the page, placeholders filled by static.php in the static pages
$title = $static ? '__TITLE__ __TITLE__' : t('site.title');
$description = $static ? '__DESCRIPTION__ __DESCRIPTION__' : t('site.description');
$keywords = $static ? '__KEYWORDS__ __KEYWORDS__' : t('site.keywords');

// Texts and icons used by site.js
$js = [
    'nav' => t('nav'),
    'home' => t('home'),
    'search' => t('search'),
    'song' => t('song'),
    'player' => t('player'),
    'site' => t('site'),
];

?>
<!doctype html>
<html lang="<?= $lang ?>" data-md-theme="blue" data-md-mode="light" data-mode-choice="auto">
<head>
  <meta charset="utf-8">
<?php if ($static) : ?>
  <base href="../index.<?= $lang ?>.html">
<?php endif; ?>
  <title><?= $h($title) ?></title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="<?= $h($description) ?>">
  <meta name="keywords" content="<?= $h($keywords) ?>">
  <meta name="author" content="Josep Sanz Campderrós">
  <link rel="icon" href="img/favicon.svg" type="image/svg+xml">
  <!--<link href="lib/atkinson/atkinson.css" integrity="" rel="stylesheet">-->
  <!--<link href="lib/symbols/symbols.css" integrity="" rel="stylesheet">-->
  <!--<link href="lib/material/tokens.css" integrity="" rel="stylesheet">-->
  <!--<link href="lib/material/theme.css" integrity="" rel="stylesheet">-->
  <!--<link href="css/site.css" integrity="" rel="stylesheet">-->
  <link href="lib/index.min.css" integrity="" rel="stylesheet">
  <script>
    // Early color mode to avoid a light flash, site.js keeps it updated
    try {
      const mode = localStorage.getItem('gralla.mode');
      const dark = mode ? mode === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-md-mode', dark ? 'dark' : 'light');
      document.documentElement.setAttribute('data-mode-choice', mode || 'auto');
    } catch (e) {}
  </script>
</head>
<body<?= $static ? ' data-song="__SONG__ __SONG__"' : '' ?>>

<header class="bar">
  <button class="icon-btn menu-btn" id="menu-btn" aria-label="<?= t('nav.menu') ?>"><?= icon('menu') ?></button>
  <a class="brand" href="#"><span class="logo"><?= icon('music_note', 'fill') ?></span><span class="txt"><?= t('site.short') ?></span></a>
  <label class="searchbar"><?= icon('search') ?><input id="q" type="search" placeholder="<?= t('nav.search') ?>" aria-label="<?= t('nav.search') ?>" autocomplete="off"></label>
  <button class="lang" id="lang" popovertarget="lang-menu" aria-label="<?= t('nav.language') ?>"><?= strtoupper($lang) ?><?= icon('arrow_drop_down') ?></button>
  <div class="lang-menu" id="lang-menu" popover>
<?php foreach ($langs as $code => $name) : ?>
    <a href="index.<?= $code ?>.html" lang="<?= $code ?>"<?= $code === $lang ? ' aria-current="page"' : '' ?>><?= $name ?></a>
<?php endforeach; ?>
  </div>
  <button class="icon-btn" id="mode" data-auto="<?= t('nav.mode.auto') ?>" data-light="<?= t('nav.mode.light') ?>" data-dark="<?= t('nav.mode.dark') ?>"><?= icon('contrast', 'mode-auto') ?><?= icon('light_mode', 'mode-light') ?><?= icon('dark_mode', 'mode-dark') ?></button>
</header>

<div class="layout">
  <nav class="drawer" id="drawer" aria-label="<?= t('nav.menu') ?>">
    <label class="filter"><?= icon('search') ?><input id="cat-filter" placeholder="<?= t('nav.filter') ?>" aria-label="<?= t('nav.filter') ?>"></label>
    <h3 id="cats-title"></h3>
    <div id="cats"></div>
    <div class="drawer-foot">
<?php foreach ($langs as $code => $name) : ?>
      <a href="index.<?= $code ?>.html" lang="<?= $code ?>"<?= $code === $lang ? ' aria-current="page"' : '' ?>><?= $name ?></a>
<?php endforeach; ?>
      <a href="<?= $repo ?>" target="_blank" rel="noopener"><?= icon('code') ?><?= t('nav.repo') ?></a>
    </div>
  </nav>
  <div class="scrim" id="scrim"></div>
  <main class="main" id="main"></main>
</div>

<div class="player" id="player" hidden>
  <button class="pp" id="pp" aria-label="<?= t('player.play') ?>"><?= icon('play_arrow', 'fill') ?></button>
  <div class="info">
    <b id="p-title"></b><small id="p-track"></small>
    <div class="seek"><span id="p-cur">0:00</span><input type="range" id="p-seek" min="0" max="1000" value="0" aria-label="<?= t('player.play') ?>"><span id="p-dur">0:00</span></div>
  </div>
  <div class="right">
    <button class="icon-btn" id="p-replay" title="<?= t('player.replay') ?>"><?= icon('replay') ?></button>
    <button class="rate" id="p-rate" title="<?= t('player.speed') ?>"><?= icon('speed') ?> 100%</button>
    <button class="icon-btn" id="p-close" title="<?= t('player.close') ?>"><?= icon('close') ?></button>
  </div>
</div>

<script>
  const T = <?= json_encode($js, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?>;
  const ICONS = <?= json_encode($codepoints) ?>;
</script>
<script src="lib/data.min.js" integrity=""></script>
<!--<script src="js/site.js" integrity=""></script>-->
<script src="lib/index.min.js" integrity=""></script>

</body>
</html>
