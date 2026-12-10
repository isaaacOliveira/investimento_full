<?php
use App\Http\Controllers\PainelController as P;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::get('painel', [P::class, 'index']);
    Route::post('painel/{accao}', [P::class, 'guardar']);
});
