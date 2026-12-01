<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Seance extends Model
{

   protected $fillable = [
        'groupe_id',
        'salle_id',
        'professeur_id',
        'date_seance',
        'heure_debut',
        'heure_fin',
        'description',
        'statut'
    ];

    public function groupe()
    {
        return $this->belongsTo(Groupe::class);
    }
    public function salle()
    {
        return $this->belongsTo(Salle::class);
    }

    public function professeur()
    {
        return $this->belongsTo(Professeur::class);
    }
}
