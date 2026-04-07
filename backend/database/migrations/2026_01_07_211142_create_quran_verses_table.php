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
        Schema::create('quran_verses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('surah_id')->constrained('surahs')->onDelete('cascade');
            $table->unsignedInteger('verse_number')->comment('Numéro du verset dans la sourate');
            $table->text('text')->comment('Texte en arabe');
            $table->text('translation')->comment('Traduction');
            $table->timestamps();
            
            $table->unique(['surah_id', 'verse_number']);
            $table->index('surah_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('quran_verses');
    }
};
