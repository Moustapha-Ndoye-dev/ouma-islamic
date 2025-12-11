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
        // Admin
        User::create([
            'first_name' => 'Admin',
            'last_name' => 'Ouma',
            'email' => 'admin@ouma.islamic',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        // Teachers
        $teachers = [
            [
                'first_name' => 'Ahmed',
                'last_name' => 'Al-Qurashi',
                'email' => 'ahmed@ouma.islamic',
                'password' => Hash::make('password'),
                'role' => 'teacher',
            ],
            [
                'first_name' => 'Fatima',
                'last_name' => 'Bint Ali',
                'email' => 'fatima@ouma.islamic',
                'password' => Hash::make('password'),
                'role' => 'teacher',
            ],
            [
                'first_name' => 'Omar',
                'last_name' => 'Ibn Khattab',
                'email' => 'omar@ouma.islamic',
                'password' => Hash::make('password'),
                'role' => 'teacher',
            ],
        ];

        foreach ($teachers as $teacher) {
            User::create(array_merge($teacher, [
                'is_active' => true,
                'email_verified_at' => now(),
            ]));
        }

        // Students
        User::factory(20)->student()->create();
    }
}
