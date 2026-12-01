<?php

namespace App\Http\Controllers;

use App\Models\Formation;
use Illuminate\Http\Request;

class FormationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json(Formation::paginate(10));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'description' => 'nullable|string',
            'niveau' => 'nullable|string|max:100',
            'duree' => 'nullable|integer|min:1',
            'prix' => 'required|numeric|min:0',
            'statut' => 'sometimes|string|max:20',
        ]);

        $formation = Formation::create($validated);

        return response()->json($formation, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Formation $formation)
    {
        return response()->json($formation);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Formation $formation)
    {
        $validated = $request->validate([
            'nom' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|nullable|string',
            'niveau' => 'sometimes|nullable|string|max:100',
            'duree' => 'sometimes|nullable|integer|min:1',
            'prix' => 'sometimes|required|numeric|min:0',
            'statut' => 'sometimes|string|max:20',
        ]);

        $formation->update($validated);

        return response()->json($formation);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Formation $formation)
    {
        $formation->delete();

        return response()->json([
            'message' => 'Formation supprimée avec succès'
        ]);
    }

}
