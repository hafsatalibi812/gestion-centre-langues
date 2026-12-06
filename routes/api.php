<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\EleveController;
use App\Http\Controllers\ProfesseurController;
use App\Http\Controllers\FormationController;
use App\Http\Controllers\GroupeController;
use App\Http\Controllers\SalleController;
use App\Http\Controllers\SeanceController;
use App\Http\Controllers\InscriptionController;



Route::apiResource('eleves', EleveController::class)
        ->parameters(['eleves' => 'eleve']);
Route::apiResource('professeurs', ProfesseurController::class);
Route::apiResource('formations', FormationController::class);
Route::apiResource('groupes', GroupeController::class);
Route::apiResource('salles', SalleController::class);
Route::apiResource('seances', SeanceController::class);
Route::apiResource('inscriptions', InscriptionController::class);

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
