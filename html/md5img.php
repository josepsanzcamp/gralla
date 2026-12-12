<?php

declare(strict_types=1);

// phpcs:disable PSR1.Files.SideEffects

function ob_passthru($cmd)
{
    ob_start();
    passthru($cmd);
    return trim(ob_get_clean());
}

$buffer = file_get_contents('php://stdin');
$buffer = explode("\n", $buffer);
foreach ($buffer as $key => $val) {
    if (strpos($val, '"img/') === false) {
        continue;
    }
    $temp = explode(' ', str_replace('"', ' ', $val));
    for ($i = 0; $i < count($temp); $i++) {
        if (in_array($temp[$i], ['src=', 'url(', 'data-light=', 'data-dark='])) {
            $hash = md5_file('../' . $temp[$i + 1]);
            $buffer[$key] = str_replace($temp[$i + 1], $temp[$i + 1] . '?' . $hash, $buffer[$key]);
        }
    }
}
$buffer = implode("\n", $buffer);
echo $buffer;
