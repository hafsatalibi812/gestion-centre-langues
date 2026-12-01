<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Professeur extends Model
{
    protected $fillable = [
        'nom_complet',
        'telephone',
        'statut'
    ];
    public function groupes()
    {
        return $this->hasMany(Groupe::class);
    }

    public function formations()
    {
        return $this->belongsToMany(
            Formation::class,
            'professeur_formation',
            'professeur_id',
            'formation_id'
        )->withTimestamps();
    }

    public function seances()
    {
        return $this->hasMany(Seance::class);
    }

    public function disponibilites()
    {
        return $this->hasMany(Dispo_prof::class);
    }
}
