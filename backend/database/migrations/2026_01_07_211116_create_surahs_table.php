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
        Schema::create('surahs', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('number')->unique()->comment('Numéro de la sourate (1-114)');
            $table->string('name')->comment('Nom en arabe');
            $table->string('transliteration')->comment('Transcription en latin');
            $table->string('translation')->comment('Traduction');
            $table->enum('type', ['meccan', 'medinan'])->comment('Type: Mecquoise ou Médinoise');
            $table->unsignedInteger('total_verses')->comment('Nombre total de versets');
            $table->timestamps();
            
            $table->index('number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('surahs');
    }
};
