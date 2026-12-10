<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::forceCreate([
            'name' => 'Super Adm',
            'email' => 'admin@full.com',
            'password' => Hash::make('ful123!'),
            'role' => 'super_admin',
            'email_verified_at' => now(),
        ]);
    }
}