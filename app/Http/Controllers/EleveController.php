<?php

namespace App\Http\Controllers;

use App\Models\Eleve;
use Illuminate\Http\Request;

class EleveController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    // Afficher la liste des élèves
    public function index()
    {
        return response()->json(
            Eleve::paginate(10)
        );
    }

    /**
     * Store a newly created resource in storage.
     */
    // Ajouter un élève
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom_complet' => 'required|string|max:255',
            'niveau' => 'nullable|string|max:100',
            'telephone' => 'nullable|string|max:20',
            'telephone_parent' => 'nullable|string|max:20',
            'status' => ['sometimes' , 'in:actif,inactif'],
        ]);
        $eleve = Eleve::create($validated);

        return response()->json($eleve, 201);
    }

    /**
     * Display the specified resource.
     */
    // Afficher un élève
    public function show(Eleve $eleve)
    {
        return response()->json($eleve);
    }

    /**
     * Update the specified resource in storage.
     */
    // Modifier un élève
    public function update(Request $request, Eleve $eleve)
    {
        $validated = $request->validate([
            'nom_complet' => 'sometimes|required|string|max:255',
            'niveau' => 'sometimes|nullable|string|max:100',
            'telephone' => 'sometimes|nullable|string|max:20',
            'telephone_parent' => 'sometimes|nullable|string|max:20',
            'status' => ['sometimes' , 'in:actif,inactif'],
        ]);

        $eleve->update($validated);

        return response()->json($eleve);
    }

    /**
     * Remove the specified resource from storage.
     */
     // Supprimer un élève
    public function destroy(Eleve $eleve)
    {
        $eleve->delete();

        return response()->json([
            'message' => 'Élève supprimé avec succès'
        ]);
    }
}
