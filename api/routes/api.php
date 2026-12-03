<?php

use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\EntryController;
use App\Http\Controllers\Api\SessionController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [SessionController::class, 'login'])->middleware('web');
Route::get('/courses', [CourseController::class, 'index']);
Route::get('/courses/{course}', [CourseController::class, 'show'])->whereNumber('course');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [SessionController::class, 'user']);
    Route::post('/logout', [SessionController::class, 'logout']);
    Route::get('/me/entries', [EntryController::class, 'index']);
    Route::post('/me/entries', [EntryController::class, 'store']);
    Route::delete('/me/entries/{entry}', [EntryController::class, 'destroy'])->whereNumber('entry');
    Route::post('/courses', [CourseController::class, 'store']);
    Route::patch('/courses/{course}', [CourseController::class, 'update'])->whereNumber('course');
});
