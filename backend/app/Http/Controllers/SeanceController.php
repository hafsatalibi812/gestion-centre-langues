<?php

namespace App\Http\Controllers;

use App\Models\Seance;
use Illuminate\Http\Request;

class SeanceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json(
            Seance::with(['groupe', 'salle', 'professeur'])->paginate(10)
        );
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'groupe_id' => 'required|exists:groupes,id',
            'salle_id' => 'required|exists:salles,id',
            'professeur_id' => 'nullable|exists:professeurs,id',
            'date_seance' => 'required|date',
            'heure_debut' => 'required|date_format:H:i',
            'heure_fin' => 'required|date_format:H:i|after:heure_debut',
            'description' => 'nullable|string',
            'statut' => ['sometimes' , 'in:prevue,effectuee,annulee'],
        ]);
        $seance = Seance::create($validated);

        return response()->json($seance, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Seance $seance)
    {
        return response()->json(
            $seance->load(['groupe', 'salle', 'professeur'])
        );
    }

    /**
     * Update the specified resource in storage.
     */
     public function update(Request $request, Seance $seance)
    {
        $validated = $request->validate([
            'groupe_id' => 'sometimes|required|exists:groupes,id',
            'salle_id' => 'sometimes|required|exists:salles,id',
            'professeur_id' => 'sometimes|nullable|exists:professeurs,id',
            'date_seance' => 'sometimes|required|date',
            'heure_debut' => 'sometimes|required|date_format:H:i',
            'heure_fin' => 'sometimes|required|date_format:H:i|after:heure_debut',
            'description' => 'sometimes|nullable|string',
            'statut' => ['sometimes' , 'in:prevue,effectuee,annulee'],
        ]);

        $seance->update($validated);

        return response()->json($seance);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Seance $seance)
    {
        $seance->delete();

        return response()->json([
            'message' => 'Séance supprimée avec succès'
        ]);
    }
}
