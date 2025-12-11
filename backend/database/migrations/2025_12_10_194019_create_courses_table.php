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
        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description');
            $table->foreignId('instructor_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('category_id')->constrained('categories')->onDelete('restrict');
            $table->enum('level', ['Débutant', 'Intermédiaire', 'Avancé'])->default('Débutant');
            $table->string('thumbnail')->nullable();
            $table->string('duration')->nullable(); // Format: "12h 30min"
            $table->integer('lessons_count')->default(0);
            $table->decimal('price', 10, 2)->nullable(); // Prix en FCFA
            $table->decimal('rating', 3, 2)->nullable(); // Note moyenne (0.00 à 5.00)
            $table->integer('students_count')->default(0);
            $table->boolean('featured')->default(false);
            $table->boolean('is_published')->default(false);
            $table->timestamps();
            $table->softDeletes();
            
            $table->index(['is_published', 'featured']);
            $table->index('category_id');
            $table->index('instructor_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('courses');
    }
};
