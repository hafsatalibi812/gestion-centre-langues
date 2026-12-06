<?php

namespace App\Http\Controllers;

use App\Models\Professeur;
use Illuminate\Http\Request;

class ProfesseurController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json(Professeur::paginate(10));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom_complet' => 'required|string|max:255',
            'telephone' => 'nullable|string|max:20',
            'status' => ['sometimes' , 'in:actif,inactif'],
        ]);

        $professeur = Professeur::create($validated);

        return response()->json($professeur, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Professeur $professeur)
    {
        return response()->json($professeur);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Professeur $professeur)
    {
        $validated = $request->validate([
            'nom_complet' => 'sometimes|required|string|max:255',
            'telephone' => 'sometimes|nullable|string|max:20',
            'status' => ['sometimes' , 'in:actif,inactif'],
        ]);

        $professeur->update($validated);

        return response()->json($professeur);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Professeur $professeur)
    {
        $professeur->delete();

        return response()->json([
            'message' => 'Professeur supprimé avec succès'
        ]);
    }
}
