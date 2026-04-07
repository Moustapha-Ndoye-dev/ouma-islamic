<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Admin account for login
        User::create([
            'first_name' => 'Admin',
            'last_name' => 'Ouma',
            'email' => 'admin@ouma.islamic',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        // Students
        User::factory(20)->student()->create();
    }
}
