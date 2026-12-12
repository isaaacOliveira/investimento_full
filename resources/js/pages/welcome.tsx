import AuthShell, { Aviso, botao, campo, Erro } from '@/components/auth-shell';
import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

export default function Welcome({ status, canResetPassword = true }: { status?: string; canResetPassword?: boolean }) {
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
            <AuthShell>
                <Aviso msg={status} />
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
                        <Erro msg={errors.email || errors.password} />
                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center gap-2 text-white/70">
                                <input type="checkbox" className="accent-emerald-400" checked={data.remember} onChange={(e) => setData('remember', e.target.checked)} />
                                Lembrar-me
                            </label>
                            {canResetPassword && (
                                <Link href={route('password.request')} className="text-emerald-300 underline-offset-4 hover:underline">
                                    Esqueci a senha
                                </Link>
                            )}
                        </div>
                        <button disabled={processing} className={botao}>
                            {processing ? 'A entrar…' : 'Entrar'}
                        </button>
                    </form>
                )}
            </AuthShell>
        </>
    );
}
