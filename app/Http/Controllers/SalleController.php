<?php

namespace App\Http\Controllers;

use App\Models\Salle;
use Illuminate\Http\Request;

class SalleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json(Salle::paginate(10));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'capacite' => 'required|integer|min:1',
            'type' => 'nullable|string|max:100',
            'equipements' => 'nullable|string',
            'statut' => 'sometimes|string|max:20',
        ]);

        $salle = Salle::create($validated);

        return response()->json($salle, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Salle $salle)
    {
        return response()->json($salle);
    }

    /**
     * Update the specified resource in storage.
     */
     public function update(Request $request, Salle $salle)
    {
        $validated = $request->validate([
            'nom' => 'sometimes|required|string|max:255',
            'capacite' => 'sometimes|required|integer|min:1',
            'type' => 'sometimes|nullable|string|max:100',
            'equipements' => 'sometimes|nullable|string',
            'statut' => 'sometimes|string|max:20',
        ]);

        $salle->update($validated);

        return response()->json($salle);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Salle $salle)
    {
        $salle->delete();

        return response()->json([
            'message' => 'Salle supprimée avec succès'
        ]);
    }
}
