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
        Schema::create('inscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('eleve_id')
                ->constrained('eleves')
                ->restrictOnDelete();
            $table->foreignId('groupe_id')
                ->constrained('groupes')
                ->restrictOnDelete();
            $table->date('date_inscription');
            $table->enum('statut', ['active', 'suspendue', 'terminee'])
                ->default('active');
            $table->timestamps();
            $table->unique(['eleve_id', 'groupe_id']);

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('inscriptions');
    }
};
