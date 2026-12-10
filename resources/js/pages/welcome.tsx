import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

const campo =
    'w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 text-white placeholder:text-white/40 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/40';
const botao =
    'block w-full rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-300 py-3.5 text-center font-bold text-slate-900 shadow-lg shadow-emerald-500/30 transition hover:brightness-110 active:scale-95 disabled:opacity-60';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;
    const [ver, setVer] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({ email: '', password: '', remember: false });

    function entrar(e: FormEvent) {
        e.preventDefault();
        post(route('login'), { onFinish: () => reset('password') });
    }

    return (
        <>
            <Head title="Entrar" />
            <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-5">
                <div className="absolute -top-32 -left-24 size-96 rounded-full bg-emerald-500/30 blur-3xl" />
                <div className="absolute -right-24 -bottom-32 size-96 rounded-full bg-indigo-600/30 blur-3xl" />

                <main className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-white/5 p-8 text-white shadow-2xl backdrop-blur-xl">
                    <div className="mb-8 text-center">
                        <div className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-600 text-3xl font-black text-slate-950 shadow-lg shadow-emerald-500/40">
                            IF
                        </div>
                        <h1 className="mt-4 text-2xl font-extrabold tracking-wide">INVESTIMENTO FULL</h1>
                        <p className="mt-1 text-sm text-white/60">O seu capital, sempre à vista</p>
                    </div>

                    {auth.user ? (
                        <Link href="/painel" className={botao}>
                            Abrir o meu painel
                        </Link>
                    ) : (
                        <form onSubmit={entrar} className="space-y-4">
                            <input type="email" required autoFocus placeholder="Email" className={campo} value={data.email} onChange={(e) => setData('email', e.target.value)} />
                            <div className="relative">
                                <input type={ver ? 'text' : 'password'} required placeholder="Palavra-passe" className={`${campo} pr-20`} value={data.password} onChange={(e) => setData('password', e.target.value)} />
                                <button type="button" onClick={() => setVer(!ver)} className="absolute inset-y-0 right-4 text-sm text-emerald-300">
                                    {ver ? 'Ocultar' : 'Mostrar'}
                                </button>
                            </div>
                            {(errors.email || errors.password) && <p className="text-sm text-red-400">{errors.email || errors.password}</p>}
                            <label className="flex items-center gap-2 text-sm text-white/70">
                                <input type="checkbox" className="accent-emerald-400" checked={data.remember} onChange={(e) => setData('remember', e.target.checked)} />
                                Lembrar-me
                            </label>
                            <button disabled={processing} className={botao}>
                                {processing ? 'A entrar…' : 'Entrar'}
                            </button>
                        </form>
                    )}
                </main>
            </div>
        </>
    );
}
