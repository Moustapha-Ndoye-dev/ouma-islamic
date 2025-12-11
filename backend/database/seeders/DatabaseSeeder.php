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
            CourseSeeder::class,
        ]);

        $this->command->info('✅ Base de données peuplée avec succès!');
        $this->command->info('📧 Compte admin: admin@ouma.islamic / password');
        $this->command->info('👨‍🏫 Comptes professeurs: ahmed@ouma.islamic, fatima@ouma.islamic, omar@ouma.islamic / password');
    }
}
