import InputError from '@/components/input-error';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowLeftRight, CircleUser, ClipboardCheck, Eye, EyeOff, HandCoins, Landmark, LayoutDashboard, LogOut, Menu, PiggyBank, ReceiptText, TrendingDown, UserPlus, Users, Wallet, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';

const box = 'w-full rounded-xl border bg-white px-3 py-3 text-base';
const btn = 'w-full rounded-xl bg-blue-600 py-3 font-semibold text-white active:scale-95';
const kz = (v: any) => Number(v).toLocaleString('pt-PT') + ' Kz';
const money = ['investido', 'lucro', 'perdas', 'levantado', 'total', 'valor'];

type Field = [string, string, (string | [any, string][])?];

function F({ accao, fields, label }: { accao: string; fields: Field[]; label: string }) {
    function send(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = e.currentTarget;
        router.post(`/painel/${accao}`, new FormData(form), { preserveScroll: true, onSuccess: () => form.reset() });
    }
    return (
        <form onSubmit={send} className="grid gap-3 rounded-3xl border bg-white p-4 shadow-sm">
            {fields.map(([name, text, type = 'text']) => (
                <label key={name} className="grid gap-1 text-sm">
                    {text}
                    {Array.isArray(type) ? ( 
                        <select name={name} className={box}>
                            {type.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                        </select>
                    ) : (
                        <input name={name} type={type} step="0.01" className={box} />
                    )}
                </label>
            ))}
            <button className={btn}>{label}</button>
        </form>
    );
}

const nomes: Record<string, string> = { approved: 'Aprovado', pending: 'Pendente', rejected: 'Rejeitado', investor: 'Investidor', employee: 'Funcionário', super_admin: 'Super Adm' };
const show = (c: string, v: any) => c === 'active' ? (v ? 'Activo' : 'Inactivo') : money.includes(c) ? kz(v) : (nomes[v] ?? String(v ?? '—'));

function T({ title, rows, action }: { title: string; rows: any[]; action?: (r: any) => ReactNode }) {
    return (
        <section className="space-y-2">
            <h2 className="font-semibold">{title}</h2>
            {!rows.length && <p className="text-sm text-slate-500">Ainda sem registos.</p>}
            {rows.map((r, i) => (
                <article key={i} className="rounded-2xl border bg-white p-4 text-sm shadow-sm">
                    {Object.keys(r).filter((c) => c !== 'id').map((c) => (
                        <p key={c} className="flex justify-between gap-3 py-0.5">
                            <span className="text-slate-500 capitalize">{c.replace('_', ' ')}</span>
                            <span className="text-right font-medium break-all">{show(c, r[c])}</span>
                        </p>
                    ))}
                    {action && <div className="mt-2 text-blue-600">{action(r)}</div>}
                </article>
            ))}
        </section>
    );
}

const go = (accao: string, data: Record<string, any>) => router.post(`/painel/${accao}`, data, { preserveScroll: true });
const B = ({ t, on }: { t: string; on: () => void }) => <button className="mr-2 underline" onClick={on}>{t}</button>;

function EditarNome({ user }: { user: any }) {
    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({ name: user.name as string, email: user.email as string });
    function guardar(e: FormEvent) {
        e.preventDefault();
        patch(route('profile.update'), { preserveScroll: true });
    }
    return (
        <form onSubmit={guardar} className="grid gap-3 rounded-3xl border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Editar nome</h2>
            <label className="grid gap-1 text-sm">
                Nome
                <input className={box} value={data.name} onChange={(e) => setData('name', e.target.value)} required autoComplete="name" />
                <InputError message={errors.name} />
            </label>
            <label className="grid gap-1 text-sm">
                Email
                <input type="email" className={box} value={data.email} onChange={(e) => setData('email', e.target.value)} required autoComplete="username" />
                <InputError message={errors.email} />
            </label>
            <button className={btn} disabled={processing}>Guardar nome</button>
            {recentlySuccessful && <p className="text-sm text-green-600">Guardado.</p>}
        </form>
    );
}

function AlterarSenha() {
    const { data, setData, put, errors, reset, processing, recentlySuccessful } = useForm({ current_password: '', password: '', password_confirmation: '' });
    function guardar(e: FormEvent) {
        e.preventDefault();
        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (erros) => {
                if (erros.password) reset('password', 'password_confirmation');
                if (erros.current_password) reset('current_password');
            },
        });
    }
    const campos = [
        ['current_password', 'Senha actual', 'current-password'],
        ['password', 'Nova senha', 'new-password'],
        ['password_confirmation', 'Confirmar senha', 'new-password'],
    ] as const;
    return (
        <form onSubmit={guardar} className="grid gap-3 rounded-3xl border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Alterar Senha</h2>
            {campos.map(([campo, texto, auto]) => (
                <label key={campo} className="grid gap-1 text-sm">
                    {texto}
                    <input type="password" className={box} value={data[campo]} onChange={(e) => setData(campo, e.target.value)} required autoComplete={auto} />
                    <InputError message={errors[campo]} />
                </label>
            ))}
            <button className={btn} disabled={processing}>Guardar Senha</button>
            {recentlySuccessful && <p className="text-sm text-green-600">Senha alterada.</p>}
        </form>
    );
}

export default function Painel(p: any) {
    const [tela, setTela] = useState('inicio');
    const [menu, setMenu] = useState(false);
    const [ver, setVer] = useState(true);
    const [todos, setTodos] = useState(false);
    const page = usePage().props as any;
    const errors = Object.values(page.errors ?? {}) as string[];
    const adm = p.eu.role === 'super_admin';
    const emp = p.eu.role === 'employee';
    const funds: [any, string][] = p.funds.map((f: any) => [f.id, f.name]);
    const of = (role: string): [any, string][] => p.users.filter((u: any) => u.role === role).map((u: any) => [u.id, u.name]);
    const fundo: Field = ['fund_id', 'Fundo', funds];
    const data: Field = ['date', 'Data', 'date'];
    const valor: Field = ['amount', 'Valor (Kz)', 'number'];
    const soma = (k: string) => p.resumo.reduce((a: number, r: any) => a + r[k], 0);
    const nome = p.users.find((u: any) => u.id === p.eu.id)?.name ?? page.auth.user.name;
    const esconde = (v: any) => (ver ? kz(v) : '•••••• Kz');

    // [chave, nome, ícone, pode ver]
    const todas: [string, string, any, boolean][] = [
        ['inicio', 'Início', LayoutDashboard, true],
        ['investir', adm ? 'Aumentar investimento' : 'Investir', PiggyBank, !emp],
        ['venda', 'Venda USDT', ArrowLeftRight, adm],
        ['perda', 'Registar perda', TrendingDown, adm],
        ['movimento', 'Movimentos', Wallet, adm],
        ['dividas', 'Dívidas', ReceiptText, !emp],
        ['salarios', adm ? 'Pagar salário' : 'Salários', HandCoins, true],
        ['tarefas', 'Tarefas', ClipboardCheck, true],
        ['fundos', 'Criar fundo', Landmark, adm],
        ['criar', 'Criar utilizador', UserPlus, adm],
        ['users', 'Utilizadores', Users, adm],
        ['perfil', 'Perfil', CircleUser, true],
    ];
    const telas = todas.filter((t) => t[3]);
    const abrir = (k: string) => { setTela(k); setMenu(false); };

    const cartoes: [string, number][] = emp
        ? [['Último salário', p.salarios[0]?.valor ?? 0]]
        : [['Saldo total', soma('total')], ['Capital investido', soma('investido')], ['Lucro acumulado', soma('lucro')]];

    const movimentos = [
        ...p.investimentos.map((i: any) => ({ titulo: `Investimento - ${i.nome}`, sub: `${i.fundo} · ${nomes[i.estado]}`, valor: i.valor, data: i.data, entra: true })),
        ...p.salarios.map((x: any) => ({ titulo: `Salário - ${x.funcionario}`, sub: 'Pagamento', valor: x.valor, data: x.pago_em ?? x.mes, entra: emp })),
    ].sort((a, b) => String(b.data).localeCompare(String(a.data)));
    const atalhos = (adm ? ['investir', 'venda', 'salarios', 'tarefas'] : emp ? ['salarios', 'tarefas', 'perfil'] : ['investir', 'dividas', 'salarios', 'tarefas'])
        .map((k) => telas.find((t) => t[0] === k)!);
    const curto: Record<string, string> = { investir: 'Investir', venda: 'Vender USDT', salarios: 'Salários' };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-white text-slate-900">
            <Head title="Painel" />
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 text-white">
                <div className="absolute -top-16 -right-20 h-56 w-96 -rotate-12 rounded-[50%] bg-sky-400/25 blur-2xl" />
                <div className="absolute top-32 -left-24 h-40 w-[28rem] rotate-12 rounded-[50%] bg-blue-400/30 blur-2xl" />
                <div className={`relative mx-auto max-w-md p-5 ${tela === 'inicio' ? 'pb-24' : 'pb-6'}`}>
                    <header className="flex items-center gap-3">
                        {p.eu.foto ? <img src={p.eu.foto} referrerPolicy="no-referrer" alt="" className="size-12 rounded-xl object-cover" /> : <div className="flex size-12 items-center justify-center rounded-xl bg-white/20 font-bold">{nome.slice(0, 2).toUpperCase()}</div>}
                        <p className="flex-1 text-lg">Olá <b className="uppercase">{nome}</b></p>
                        <span className="text-3xl font-black tracking-tighter text-sky-300">IF</span>
                    </header>
                    {tela === 'inicio' ? (
                        <div className="mt-7 grid grid-cols-4 gap-3">
                            {atalhos.map(([k, t, Icon]) => (
                                <button key={k} onClick={() => abrir(k)} className="flex flex-col items-center gap-2 text-sm active:scale-95">
                                    <span className="flex aspect-square w-full items-center justify-center rounded-2xl bg-white text-blue-700 shadow-lg"><Icon className="size-8" strokeWidth={1.7} /></span>
                                    {curto[k] ?? t}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <button onClick={() => abrir('inicio')} className="mt-5 flex items-center gap-2 text-xl font-bold"><ArrowLeft />{telas.find((t) => t[0] === tela)?.[1]}</button>
                    )}
                </div>
            </div>
            <main className="relative mx-auto max-w-md space-y-5 p-4 pb-32">
                {errors.map((e) => <p key={e} className="rounded-xl bg-red-600 p-3 text-sm text-white">{e}</p>)}

                {tela === 'inicio' && (
                    <>
                        <div className="-mt-24 overflow-hidden rounded-[2.5rem] bg-white shadow-xl shadow-blue-900/15">
                            <p className="p-6 text-sm font-semibold uppercase text-slate-600">{emp ? 'Último salário' : 'Conta Investimento Full AKZ'}</p>
                            <div className="flex justify-between gap-2 bg-blue-100/70 px-6 py-4 text-sm text-slate-600">
                                {emp ? <span>Pagamento mensal</span> : <><span>Investido {esconde(soma('investido'))}</span><span>Lucro {esconde(soma('lucro'))}</span></>}
                            </div>
                            <div className="flex items-center gap-3 p-6">
                                <button aria-label="Mostrar ou ocultar" onClick={() => setVer(!ver)} className="text-blue-700">{ver ? <Eye /> : <EyeOff />}</button>
                                <p className="text-3xl font-extrabold">{esconde(emp ? (p.salarios[0]?.valor ?? 0) : soma('total'))}</p>
                            </div>
                        </div>
                        <section className="rounded-3xl bg-slate-100 p-5">
                            <h2 className="mb-2 text-sm font-semibold uppercase text-slate-400">Últimos movimentos</h2>
                            {!movimentos.length && <p className="text-sm text-slate-500">Ainda sem movimentos.</p>}
                            {movimentos.slice(0, todos ? undefined : 3).map((m, i) => (
                                <div key={i} className="flex items-start gap-3 py-3 text-sm">
                                    <ReceiptText className="size-7 shrink-0 text-blue-700" strokeWidth={1.5} />
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium">{m.titulo}</p>
                                        <p className="text-slate-400">{m.sub} · {String(m.data).slice(0, 10)}</p>
                                    </div>
                                    <p className={`font-semibold whitespace-nowrap ${m.entra ? 'text-blue-600' : 'text-red-600'}`}>{m.entra ? '' : '- '}{esconde(m.valor)}</p>
                                </div>
                            ))}
                            {movimentos.length > 3 && <button onClick={() => setTodos(!todos)} className="w-full pt-3 font-semibold text-blue-700">{todos ? 'Ver menos' : 'Ver mais'}</button>}
                        </section>
                        {!emp && ver && <T title="Capital e lucros" rows={p.resumo} />}
                    </>
                )}

                {tela === 'investir' && (
                    <>
                        <F accao="investir" label={adm ? 'Registar investimento' : 'Enviar para aprovação'} fields={[...(adm ? [['user_id', 'Investidor', of('investor')] as Field] : []), fundo, valor, data]} />
                        <T title="Investimentos" rows={p.investimentos} action={adm ? (r) => r.estado === 'pending' && (
                            <><B t="Aprovar" on={() => go('decidir', { id: r.id, status: 'approved' })} /><B t="Rejeitar" on={() => go('decidir', { id: r.id, status: 'rejected' })} /></>
                        ) : undefined} />
                    </>
                )}
                {tela === 'venda' && <F accao="venda" label="Registar venda" fields={[fundo, ['amount_invested', 'Investido', 'number'], ['amount_received', 'Recebido', 'number'], data]} />}
                {tela === 'perda' && <F accao="perda" label="Registar perda" fields={[fundo, valor, data]} />}
                {tela === 'movimento' && (
                    <>
                        <F accao="movimento" label="Registar movimento" fields={[fundo, ['type', 'Tipo', [['deposit_dp', 'Depósito a prazo'], ['circulation_out', 'Saída'], ['circulation_in', 'Entrada'], ['expense', 'Despesa'], ['withdrawal', 'Levantamento']]], ['user_id', 'Investidor (levantamento)', [['', '—'], ...of('investor')]], valor, data]} />
                        <T title="Movimentos por fundo" rows={p.movimentos} />
                    </>
                )}
                {tela === 'dividas' && (
                    <>
                        {adm && <F accao="divida" label="Registar dívida" fields={[['description', 'Descrição'], ['user_id', 'A quem', [['', 'Outro'], ...of('investor')]], valor]} />}
                        <T title="Dívidas" rows={p.dividas} action={adm ? (r) => !r.pago_em && <B t="Marcar paga" on={() => go('pagar', { id: r.id })} /> : undefined} />
                    </>
                )}
                {tela === 'salarios' && (
                    <>
                        {adm && <F accao="salario" label="Pagar salário" fields={[['employee_id', 'Funcionário', of('employee')], ['month', 'Mês', 'month'], valor]} />}
                        <T title="Salários" rows={p.salarios} />
                    </>
                )}
                {tela === 'tarefas' && (
                    <>
                        {adm && <F accao="tarefa" label="Dar tarefa" fields={[['employee_id', 'Funcionário', of('employee')], ['title', 'Tarefa']]} />}
                        <T title="Tarefas" rows={p.tarefas} action={emp ? (r) => <B t="Concluir este mês" on={() => go('concluir', { id: r.id })} /> : undefined} />
                        <T title="Histórico de tarefas" rows={p.historico} />
                    </>
                )}
                {tela === 'fundos' && <F accao="fundo" label="Criar fundo" fields={[['name', 'Nome do fundo']]} />}
                {tela === 'criar' && <F accao="utilizador" label="Criar utilizador" fields={[['name', 'Nome'], ['email', 'Email', 'email'], ['password', 'Palavra-passe', 'password'], ['role', 'Perfil', [['investor', 'Investidor'], ['employee', 'Funcionário']]]]} />}
                {tela === 'users' && <T title="Contas" rows={p.users} action={(r) => (
                    <><B t={r.active ? 'Desactivar' : 'Activar'} on={() => go('estado', { id: r.id })} /><B t="Excluir" on={() => confirm('Excluir este utilizador?') && go('excluir', { id: r.id })} /></>
                )} />}
                {tela === 'perfil' && (
                    <>
                        <F accao="perfil" label="Guardar" fields={[['photo_url', 'Link da foto (https://...)', 'url']]} />
                        <EditarNome user={page.auth.user} />
                        <AlterarSenha />
                    </>
                )}
            </main>

            {menu && (
                <div className="fixed inset-0 z-10 bg-black/50" onClick={() => setMenu(false)}>
                    <aside className="h-full w-72 overflow-y-auto bg-white p-4" onClick={(e) => e.stopPropagation()}>
                        <div className="mb-4 flex items-center justify-between">
                            <b className="text-blue-600">IF · Investimento Full</b>
                            <button aria-label="Fechar menu" onClick={() => setMenu(false)}><X /></button>
                        </div>
                        {telas.map(([k, t, Icon]) => (
                            <button key={k} onClick={() => abrir(k)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left ${tela === k ? 'bg-blue-50 font-bold text-blue-600' : ''}`}>
                                <Icon className="size-5" />{t}
                            </button>
                        ))}
                        <Link href={route('logout')} method="post" as="button" className="mt-2 flex w-full items-center gap-3 border-t px-3 py-3 text-left text-red-600">
                            <LogOut className="size-5" />Terminar sessão
                        </Link>
                    </aside>
                </div>
            )}

            <button aria-label="Abrir menu" onClick={() => setMenu(true)} className="fixed bottom-6 left-1/2 flex size-16 -translate-x-1/2 items-center justify-center rounded-full bg-blue-900 text-white shadow-xl active:scale-95">
                <Menu className="size-7" />
            </button>
        </div>
    );
}
