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
        Schema::create('verses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->constrained('lessons')->onDelete('cascade');
            $table->text('arabic'); // Texte en arabe
            $table->text('translation')->nullable(); // Traduction
            $table->string('audio_url')->nullable(); // Audio de récitation
            $table->integer('verse_number')->nullable(); // Numéro du verset
            $table->integer('order')->default(0);
            $table->timestamps();
            
            $table->index(['lesson_id', 'order']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('verses');
    }
};
