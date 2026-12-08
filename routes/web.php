<?php

use Illuminate\Support\Facades\Route;

// Route::statamic('example', 'example-view', [
//    'title' => 'Example'
// ]);

// GitHub Pages serves this site from a subfolder (APP_URL ends in /-lystr-/).
// The static site generator only writes its 404 page when the site sits at
// the domain root, so for subfolder builds we render the error template at
// "<subfolder>/404" with a 200 status. The deploy workflow then moves it to
// 404.html, which GitHub Pages serves for any missing URL.
$subfolder = trim((string) parse_url(config('app.url'), PHP_URL_PATH), '/');

if ($subfolder !== '') {
    Route::statamic('{subfolder}/404', 'errors.404', [
        'title' => 'Page not found',
    ])->where('subfolder', preg_quote($subfolder, '/'));
}
