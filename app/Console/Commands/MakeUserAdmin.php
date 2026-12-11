<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

class MakeUserAdmin extends Command
{
    protected $signature = 'user:make-admin {email} {password} {--role=super_admin}';
    protected $description = 'Cria ou atualiza o utilizador administrador e ativa a conta';

    public function handle(): int
    {
        $email = $this->argument('email');
        $password = $this->argument('password');
        $role = $this->option('role');

        $user = User::firstOrNew(['email' => $email]);

        $attributes = [
            'name' => $user->name ?: 'Super Adm',
            'password' => Hash::make($password),
            'role' => $role,
            'email_verified_at' => now(),
        ];

        if (Schema::hasColumn('users', 'is_active')) {
            $attributes['is_active'] = true;
        }

        $user->forceFill($attributes)->save();

        $this->info("Pronto! Conta {$user->email} guardada com role '{$role}'.");
        return self::SUCCESS;
    }
}