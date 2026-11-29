<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\LaporanController;

// LOGIN
Route::post('/login', [AuthController::class, 'login']);

// ROUTE YANG WAJIB LOGIN
Route::middleware('auth:sanctum')->group(function () {

    // LOGOUT
    Route::post('/logout', [AuthController::class, 'logout']);

    // DATA LAPORAN
    Route::get('/laporan', [LaporanController::class, 'index']);
    Route::post('/laporan', [LaporanController::class, 'store']);

    // VERIFIKASI LAPORAN
    Route::patch(
        '/laporan/{id}/status',
        [LaporanController::class, 'updateStatus']
    );

});
