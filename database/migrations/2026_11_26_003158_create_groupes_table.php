<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('groupes', function (Blueprint $table) {
            $table->id();
            $table->string('nom');

            $table->foreignId('formation_id')
                    ->constrained('formations')
                    ->restrictOnDelete();

            $table->foreignId('professeur_id')->nullable()
                    ->constrained('professeurs')
                    ->nullOnDelete();

            $table->integer('capacite')->nullable();
            $table->date('date_debut')->nullable();
            $table->date('date_fin')->nullable();

            $table->enum('statut', ['actif', 'termine', 'annule'])->default('actif');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('groupes');
    }
};
