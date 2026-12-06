<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Groupe extends Model
{
    protected $fillable = [
        'nom',
        'formation_id',
        'professeur_id',
        'capacite',
        'date_debut',
        'date_fin',
        'statut'
    ];

    public function eleves(): BelongsToMany
    {
        return $this->belongsToMany(
            Eleve::class,
            'inscriptions',
            'groupe_id',
            'eleve_id'
        )->withPivot('date_inscription', 'statut')
        ->withTimestamps();
    }

    public function formation()
    {
        return $this->belongsTo(Formation::class);
    }

    public function professeur()
    {
        return $this->belongsTo(Professeur::class);
    }

    public function seances()
    {
        return $this->hasMany(Seance::class);
    }
}
