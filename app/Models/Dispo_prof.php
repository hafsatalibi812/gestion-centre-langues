<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Dispo_prof extends Model
{
    protected $table = 'dispo_prof';

    public function professeur()
    {
        return $this->belongsTo(Professeur::class);
    }
}
