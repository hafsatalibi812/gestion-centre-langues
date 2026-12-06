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
            'numero' => 'required|string|max:255|unique:salles,numero',
            'capacite' => 'sometimes|required|integer|min:1',
            'description' => 'sometimes|nullable|string|max:100',
            'statut' => ['sometimes' , 'in:disponible,indisponible'],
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
            'numero' => 'sometimes|required|string|max:255|unique:salles,numero,' . $salle->id,
            'capacite' => 'sometimes|required|integer|min:1',
            'description' => 'sometimes|nullable|string|max:100',
            'statut' => ['sometimes' , 'in:disponible,indisponible'],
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
