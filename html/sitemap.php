<?php

declare(strict_types=1);

// phpcs:disable PSR1.Files.SideEffects

/**
 * Sitemaps
 *
 * Usage: php sitemap.php, writes ../sitemap/sitemap.<lang>.xml with the static page of each
 * song and ../sitemap.xml with the index of the three sitemaps
 */

$root = dirname(__DIR__);
$site = 'https://gralla.josepsanz.net';
$langs = ['ca', 'es', 'en'];
$songs = array_map('basename', glob("$root/files/*", GLOB_ONLYDIR));
$xml = '<?xml version="1.0" encoding="UTF-8"?>';
$schema = 'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/';

foreach ($langs as $lang) {
    $urls = '';
    foreach ($songs as $song) {
        $urls .= "<url><loc>$site/static/$song.$lang.html</loc></url>";
    }
    file_put_contents("$root/sitemap/sitemap.$lang.xml", "$xml<urlset {$schema}sitemap.xsd\" xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">$urls</urlset>");
}

$maps = '';
foreach ($langs as $lang) {
    $maps .= "<sitemap><loc>$site/sitemap/sitemap.$lang.xml</loc></sitemap>";
}
file_put_contents("$root/sitemap.xml", "$xml<sitemapindex {$schema}siteindex.xsd\" xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">$maps</sitemapindex>");
