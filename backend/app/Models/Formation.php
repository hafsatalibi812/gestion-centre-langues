<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Formation extends Model
{
    protected $fillable = [
        'nom',
        'description',
        'niveau',
        'prix',
        'statut'
    ];

    public function groupes()
    {
        return $this->hasMany(Groupe::class);
    }

    public function professeurs()
    {
        return $this->belongsToMany(
            Professeur::class,
            'professeur_formation',
            'formation_id',
            'professeur_id'
        )->withTimestamps();
    }
}
