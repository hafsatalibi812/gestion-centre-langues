<?php

namespace App\Http\Controllers;

use App\Models\Groupe;
use Illuminate\Http\Request;

class GroupeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json(
            Groupe::with(['formation', 'professeur'])->paginate(10)
        );
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'formation_id' => 'required|exists:formations,id',
            'professeur_id' => 'nullable|exists:professeurs,id',
            'capacite' => 'required|integer|min:1',
            'date_debut' => 'nullable|date',
            'date_fin' => 'nullable|date',
            'statut' => ['sometimes' , 'in:actif,inactif'],
        ]);

        $groupe = Groupe::create($validated);

        return response()->json($groupe, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Groupe $groupe)
    {
        return response()->json(
            $groupe->load(['formation', 'professeur', 'eleves', 'seances'])
        );
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Groupe $groupe)
    {
        $validated = $request->validate([
            'nom' => 'sometimes|required|string|max:255',
            'formation_id' => 'sometimes|required|exists:formations,id',
            'professeur_id' => 'sometimes|nullable|exists:professeurs,id',
            'capacite' => 'sometimes|required|integer|min:1',
            'date_debut' => 'sometimes|nullable|date',
            'date_fin' => 'sometimes|nullable|date',
            'statut' => ['sometimes' , 'in:actif,inactif'],
        ]);

        $groupe->update($validated);

        return response()->json($groupe);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Groupe $groupe)
    {
        $groupe->delete();

        return response()->json([
            'message' => 'Groupe supprimé avec succès'
        ]);
    }
}
