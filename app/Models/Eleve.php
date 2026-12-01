<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;


class Eleve extends Model
{
    protected $fillable = [
        'nom_complet',
        'niveau',
        'telephone	',
        'telephone_parent',
        'status'
    ];

    public function groupes(): BelongsToMany
    {
        return $this->belongsToMany(
            Groupe::class,
            'inscriptions',
            'eleve_id',
            'groupe_id'
        )->withPivot('date_inscription', 'statut')
        ->withTimestamps();
    }
}
