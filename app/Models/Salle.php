<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Salle extends Model
{
    protected $fillable = [
        'numero',
        'capacite',
        'description',
        'statut'
    ];
    public function seances()
    {
        return $this->hasMany(Seance::class);
    }
}
