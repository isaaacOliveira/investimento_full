<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $t) {
            $t->string('role')->default('investor'); // super_admin, investor, employee
            $t->string('photo')->nullable();
            $t->boolean('active')->default(true);
        });

        Schema::create('contacts', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('type');
            $t->string('value');
            $t->timestamps();
        });

        Schema::create('funds', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->text('notes')->nullable();
            $t->boolean('active')->default(true);
            $t->timestamps();
        });

        Schema::create('investments', function (Blueprint $t) {
            $t->id();
            $t->foreignId('fund_id')->constrained();
            $t->foreignId('user_id')->constrained();
            $t->decimal('amount', 15, 2);
            $t->date('date');
            $t->string('status')->default('pending'); // pending, approved, rejected
            $t->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamp('approved_at')->nullable();
            $t->timestamps();
        });

        Schema::create('sales', function (Blueprint $t) {
            $t->id();
            $t->foreignId('fund_id')->constrained();
            $t->decimal('usdt_amount', 15, 2)->nullable();
            $t->decimal('amount_invested', 15, 2);
            $t->decimal('amount_received', 15, 2);
            $t->decimal('profit', 15, 2);
            $t->date('date');
            $t->timestamps();
        });

        Schema::create('profit_shares', function (Blueprint $t) {
            $t->id();
            $t->foreignId('sale_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained();
            $t->decimal('amount', 15, 2);
            $t->timestamps();
        });

        Schema::create('losses', function (Blueprint $t) {
            $t->id();
            $t->foreignId('fund_id')->constrained();
            $t->decimal('amount', 15, 2);
            $t->string('description')->nullable();
            $t->date('date');
            $t->timestamps();
        });

        Schema::create('loss_shares', function (Blueprint $t) {
            $t->id();
            $t->foreignId('loss_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained();
            $t->decimal('amount', 15, 2);
            $t->timestamps();
        });

        Schema::create('transactions', function (Blueprint $t) {
            $t->id();
            $t->foreignId('fund_id')->constrained();
            $t->foreignId('user_id')->nullable()->constrained();
            $t->string('type'); // deposit_dp, circulation_out, circulation_in, withdrawal, expense
            $t->decimal('amount', 15, 2);
            $t->string('description')->nullable();
            $t->date('date');
            $t->timestamps();
        });

        Schema::create('debts', function (Blueprint $t) {
            $t->id();
            $t->foreignId('fund_id')->nullable()->constrained();
            $t->foreignId('user_id')->nullable()->constrained(); // a quem se deve
            $t->string('description');
            $t->decimal('amount', 15, 2);
            $t->date('paid_at')->nullable();
            $t->timestamps();
        });

        Schema::create('salaries', function (Blueprint $t) {
            $t->id();
            $t->foreignId('employee_id')->constrained('users');
            $t->date('month'); // sempre o dia 1
            $t->decimal('amount', 15, 2);
            $t->date('paid_at')->nullable();
            $t->timestamps();
            $t->unique(['employee_id', 'month']);
        });

        Schema::create('tasks', function (Blueprint $t) {
            $t->id();
            $t->foreignId('employee_id')->constrained('users');
            $t->string('title');
            $t->text('description')->nullable();
            $t->boolean('active')->default(true);
            $t->timestamps();
        });

        Schema::create('task_completions', function (Blueprint $t) {
            $t->id();
            $t->foreignId('task_id')->constrained()->cascadeOnDelete();
            $t->date('month'); // sempre o dia 1
            $t->dateTime('completed_at');
            $t->text('notes')->nullable();
            $t->timestamps();
            $t->unique(['task_id', 'month']); // uma vez por mês
        });
    }

    public function down(): void
    {
        foreach (['task_completions', 'tasks', 'salaries', 'debts', 'transactions', 'loss_shares', 'losses', 'profit_shares', 'sales', 'investments', 'funds', 'contacts'] as $table) {
            Schema::dropIfExists($table);
        }

        Schema::table('users', function (Blueprint $t) {
            $t->dropColumn(['role', 'photo', 'active']);
        });
    }
};
