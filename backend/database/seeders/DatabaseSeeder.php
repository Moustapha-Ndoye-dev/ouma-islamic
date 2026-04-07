<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            CategorySeeder::class,
            UserSeeder::class,
            QuranSeeder::class, // Doit être avant QuranCourseSeeder
            QuranCourseSeeder::class, // Créer les cours pour chaque sourate
            CourseSeeder::class,
        ]);

        $this->command->info('✅ Base de données peuplée avec succès!');
        $this->command->info('📧 Compte admin: admin@ouma.islamic / password');
    }
}
