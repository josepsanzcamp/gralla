<?php

declare(strict_types=1);

// phpcs:disable PSR1.Files.SideEffects

$buffer = file_get_contents('php://stdin');
$buffer = explode("\n", $buffer);
foreach ($buffer as $key => $val) {
    if (strpos($val, 'integrity=""') === false) {
        continue;
    }
    $temp = explode(' ', str_replace('"', ' ', $val));
    for ($i = 0; $i < count($temp); $i++) {
        if (in_array($temp[$i], ['src=', 'href='])) {
            $asset = $temp[$i + 1];
            $path = "../$asset";
            $digest = hash_file('sha384', $path, true);
            $hash = md5_file($path);
            if ($digest === false || $hash === false) {
                throw new RuntimeException("Cannot hash $path");
            }
            $sha384 = base64_encode($digest);
            $buffer[$key] = str_replace('integrity=""', "integrity=\"sha384-$sha384\"", $buffer[$key]);
            $buffer[$key] = str_replace($temp[$i + 1], $temp[$i + 1] . '?' . $hash, $buffer[$key]);
        }
    }
}
$buffer = implode("\n", $buffer);
echo $buffer;
