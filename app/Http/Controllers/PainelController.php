<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class PainelController extends Controller
{
    private function me()
    {
        $u = auth()->user();
        abort_unless($u->active || $u->role === 'super_admin', 403, 'Conta por activar.');
        return $u;
    }

    public function index()
    {
        $u = $this->me();
        $adm = $u->role === 'super_admin';
        $emp = $u->role === 'employee';
        $own = fn ($q, $col) => $adm ? $q : $q->where($col, $u->id);
        $sum = fn ($table, $id) => (float) DB::table($table)->where('user_id', $id)->sum('amount');

        $resumo = DB::table('users')->where('role', 'investor')
            ->when(!$adm, fn ($q) => $q->where('id', $emp ? 0 : $u->id))->get(['id', 'name'])
            ->map(function ($i) use ($sum) {
                $inv = (float) DB::table('investments')->where('user_id', $i->id)->where('status', 'approved')->sum('amount');
                $luc = $sum('profit_shares', $i->id);
                $per = $sum('loss_shares', $i->id);
                $lev = (float) DB::table('transactions')->where('user_id', $i->id)->where('type', 'withdrawal')->sum('amount');
                return ['nome' => $i->name, 'investido' => $inv, 'lucro' => $luc, 'perdas' => $per, 'levantado' => $lev, 'total' => $inv + $luc - $per - $lev];
            });

        return Inertia::render('painel', [
            'eu' => ['id' => $u->id, 'role' => $u->role, 'foto' => $u->photo ? '/storage/'.$u->photo : null],
            'contactos' => DB::table('contacts')->where('user_id', $u->id)->get(['type', 'value']),
            'users' => $adm ? DB::table('users')->get(['id', 'name', 'email', 'role', 'active']) : [],
            'funds' => DB::table('funds')->get(['id', 'name']),
            'resumo' => $resumo,
            'investimentos' => $emp ? [] : $own(DB::table('investments as i')->join('users', 'users.id', 'i.user_id')->join('funds', 'funds.id', 'i.fund_id'), 'i.user_id')
                ->latest('i.id')->get(['i.id', 'funds.name as fundo', 'users.name as nome', 'i.amount as valor', 'i.date as data', 'i.status as estado']),
            'movimentos' => $adm ? DB::table('transactions as t')->join('funds', 'funds.id', 't.fund_id')
                ->groupBy('funds.name', 't.type')->selectRaw('funds.name as fundo, t.type as tipo, sum(t.amount) as total')->get() : [],
            'dividas' => $emp ? [] : $own(DB::table('debts'), 'user_id')->get(['id', 'description as descricao', 'amount as valor', 'paid_at as pago_em']),
            'tarefas' => DB::table('tasks')->join('users', 'users.id', 'employee_id')->where('tasks.active', true)
                ->when($emp, fn ($q) => $q->where('employee_id', $u->id))
                ->get(['tasks.id', 'title as tarefa', 'users.name as funcionario']),
            'historico' => DB::table('task_completions as c')->join('tasks', 'tasks.id', 'c.task_id')->join('users', 'users.id', 'tasks.employee_id')
                ->when($emp, fn ($q) => $q->where('employee_id', $u->id))->latest('completed_at')
                ->get(['title as tarefa', 'users.name as funcionario', 'month as mes', 'completed_at as feita_em']),
            'salarios' => DB::table('salaries')->join('users', 'users.id', 'employee_id')
                ->when($emp, fn ($q) => $q->where('employee_id', $u->id))->latest('month')
                ->get(['users.name as funcionario', 'month as mes', 'amount as valor', 'paid_at as pago_em']),
        ]);
    }

    public function guardar(Request $r, string $accao)
    {
        $u = $this->me();
        $adm = $u->role === 'super_admin';
        $livre = ['perfil' => true, 'investir' => $u->role !== 'employee', 'concluir' => $u->role === 'employee'];
        abort_unless($adm || ($livre[$accao] ?? false), 403);

        $money = 'required|numeric|min:0.01';
        $fund = 'required|exists:funds,id';
        $investor = 'required|exists:users,id,role,investor';
        $employee = 'required|exists:users,id,role,employee';
        $now = ['created_at' => now(), 'updated_at' => now()];
        $add = fn ($table, $data) => DB::table($table)->insertGetId($data + $now);

        // divide em partes iguais, sem perder cêntimos
        $dividir = function ($table, $key, $id, $fundId, $total) use ($add) {
            $ids = DB::table('investments')->where('fund_id', $fundId)->where('status', 'approved')->distinct()->pluck('user_id');
            abort_if($ids->isEmpty(), 422, 'Este fundo não tem investimentos aprovados.');
            $c = (int) round($total * 100);
            $n = $ids->count();
            foreach ($ids as $k => $userId) {
                $parte = intdiv($c, $n) + ($k < abs($c % $n) ? ($c <=> 0) : 0);
                $add($table, [$key => $id, 'user_id' => $userId, 'amount' => $parte / 100]);
            }
        };

        DB::transaction(function () use ($r, $accao, $u, $adm, $money, $fund, $investor, $employee, $add, $dividir) {
            switch ($accao) {
                case 'utilizador':
                    $d = $r->validate(['name' => 'required', 'email' => 'required|email|unique:users', 'password' => 'required|min:8', 'role' => 'required|in:investor,employee']);
                    $d['password'] = Hash::make($d['password']);
                    $add('users', $d + ['active' => true, 'email_verified_at' => now()]);
                    break;
                case 'estado':
                    DB::table('users')->where('id', $r->id)->where('role', '!=', 'super_admin')->update(['active' => DB::raw('NOT active')]);
                    break;
                case 'excluir':
                    // com histórico financeiro não se apaga: desactiva
                    $usado = DB::table('investments')->where('user_id', $r->id)->exists()
                        || DB::table('salaries')->where('employee_id', $r->id)->exists()
                        || DB::table('tasks')->where('employee_id', $r->id)->exists()
                        || DB::table('debts')->where('user_id', $r->id)->exists()
                        || DB::table('transactions')->where('user_id', $r->id)->exists();
                    $q = DB::table('users')->where('id', $r->id)->where('role', '!=', 'super_admin');
                    $usado ? $q->update(['active' => false]) : $q->delete();
                    break;
                case 'fundo':
                    $add('funds', $r->validate(['name' => 'required']));
                    break;
                case 'investir':
                    $d = $r->validate(['fund_id' => $fund, 'amount' => $money, 'date' => 'required|date', 'user_id' => $adm ? $investor : 'nullable']);
                    if (!$adm) $d['user_id'] = $u->id;
                    $add('investments', $d + ($adm ? ['status' => 'approved', 'approved_by' => $u->id, 'approved_at' => now()] : []));
                    break;
                case 'decidir':
                    $d = $r->validate(['id' => 'required', 'status' => 'required|in:approved,rejected']);
                    DB::table('investments')->where('id', $d['id'])->where('status', 'pending')
                        ->update(['status' => $d['status'], 'approved_by' => $u->id, 'approved_at' => now()]);
                    break;
                case 'venda':
                    $d = $r->validate(['fund_id' => $fund, 'amount_invested' => $money, 'amount_received' => $money, 'date' => 'required|date']);
                    $d['profit'] = round($d['amount_received'] - $d['amount_invested'], 2);
                    abort_if($d['profit'] < 0, 422, 'Venda com prejuízo: registe como perda.');
                    $dividir('profit_shares', 'sale_id', $add('sales', $d), $d['fund_id'], $d['profit']);
                    break;
                case 'perda':
                    $d = $r->validate(['fund_id' => $fund, 'amount' => $money, 'date' => 'required|date']);
                    $dividir('loss_shares', 'loss_id', $add('losses', $d), $d['fund_id'], $d['amount']);
                    break;
                case 'movimento':
                    $add('transactions', $r->validate(['fund_id' => $fund, 'amount' => $money, 'date' => 'required|date',
                        'type' => 'required|in:deposit_dp,circulation_out,circulation_in,expense,withdrawal',
                        'user_id' => 'nullable|required_if:type,withdrawal|exists:users,id']));
                    break;
                case 'divida':
                    $add('debts', $r->validate(['description' => 'required', 'amount' => $money, 'user_id' => 'nullable|exists:users,id']));
                    break;
                case 'pagar':
                    DB::table('debts')->where('id', $r->id)->update(['paid_at' => now()]);
                    break;
                case 'tarefa':
                    $add('tasks', $r->validate(['employee_id' => $employee, 'title' => 'required']));
                    break;
                case 'concluir':
                    abort_unless(DB::table('tasks')->where('id', $r->id)->where('employee_id', $u->id)->exists(), 403);
                    DB::table('task_completions')->insertOrIgnore(['task_id' => $r->id, 'month' => now()->startOfMonth()->toDateString(), 'completed_at' => now()] + ['created_at' => now(), 'updated_at' => now()]);
                    break;
                case 'salario':
                    $d = $r->validate(['employee_id' => $employee, 'amount' => $money, 'month' => 'required|date_format:Y-m']);
                    DB::table('salaries')->updateOrInsert(['employee_id' => $d['employee_id'], 'month' => $d['month'].'-01'],
                        ['amount' => $d['amount'], 'paid_at' => now(), 'created_at' => now(), 'updated_at' => now()]);
                    break;
                case 'perfil':
                    $d = $r->validate(['photo' => 'nullable|image|max:2048', 'type' => 'nullable|required_with:value', 'value' => 'nullable']);
                    if ($r->hasFile('photo')) DB::table('users')->where('id', $u->id)->update(['photo' => $r->file('photo')->store('fotos', 'public')]);
                    if (!empty($d['value'])) $add('contacts', ['user_id' => $u->id, 'type' => $d['type'], 'value' => $d['value']]);
                    break;
                default:
                    abort(404);
            }
        });

        return back();
    }
}
