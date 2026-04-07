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
        Schema::table('courses', function (Blueprint $table) {
            $table->foreignId('surah_id')->nullable()->after('category_id')->constrained('surahs')->onDelete('set null');
            $table->index('surah_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->dropForeign(['surah_id']);
            $table->dropIndex(['surah_id']);
            $table->dropColumn('surah_id');
        });
    }
};
