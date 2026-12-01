<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Inscription extends Model
{

    protected $fillable = [
        'eleve_id',
        'groupe_id',
        'date_inscription',
        'statut'
    ];
    public function eleve()
    {
        return $this->belongsTo(Eleve::class);
    }

    public function groupe()
    {
        return $this->belongsTo(Groupe::class);
    }
}
