<?php

namespace App\Http\Controllers;

use App\Models\Inscription;
use Illuminate\Http\Request;

class InscriptionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json(
            Inscription::with(['eleve', 'groupe'])->paginate(10)
        );
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'eleve_id' => 'required|exists:eleves,id',
            'groupe_id' => 'required|exists:groupes,id',
            'date_inscription' => 'required|date',
            'statut' => ['sometimes' , 'in:active,suspendue,terminee'],
        ]);

        $inscription = Inscription::create($validated);

        return response()->json($inscription, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Inscription $inscription)
    {
        return response()->json(
            $inscription->load(['eleve', 'groupe'])
        );
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Inscription $inscription)
    {
        $validated = $request->validate([
            'eleve_id' => 'sometimes|required|exists:eleves,id',
            'groupe_id' => 'sometimes|required|exists:groupes,id',
            'date_inscription' => 'sometimes|required|date',
            'statut' => ['sometimes' , 'in:active,suspendue,terminee'],
        ]);

        $inscription->update($validated);

        return response()->json($inscription);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Inscription $inscription)
    {
        $inscription->delete();

        return response()->json([
            'message' => 'Inscription supprimée avec succès'
        ]);
    }
}
