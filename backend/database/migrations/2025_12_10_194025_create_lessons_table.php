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
        Schema::create('lessons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained('courses')->onDelete('cascade');
            $table->string('title');
            $table->string('slug')->nullable();
            $table->text('description');
            $table->text('content')->nullable(); // Contenu textuel/transcript
            $table->string('video_url')->nullable();
            $table->string('audio_url')->nullable();
            $table->string('duration')->nullable(); // Format: "15:00"
            $table->integer('order')->default(0);
            $table->boolean('is_locked')->default(false);
            $table->timestamps();
            $table->softDeletes();
            
            $table->index(['course_id', 'order']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lessons');
    }
};
