import AuthShell, { Aviso, botao, campo, Erro, rotulo } from '@/components/auth-shell';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <>
            <Head title="Esqueci a senha" />
            <AuthShell titulo="Esqueci a senha" descricao="Escreva o seu email para receber o link de recuperação">
                <Aviso msg={status} />
                <form onSubmit={submit} className="space-y-4">
                    <label className={rotulo}>
                        Email
                        <input type="email" name="email" required autoFocus autoComplete="off" placeholder="email@exemplo.com" className={campo} value={data.email} onChange={(e) => setData('email', e.target.value)} />
                        <Erro msg={errors.email} />
                    </label>
                    <button disabled={processing} className={botao}>
                        {processing ? 'A enviar…' : 'Enviar link de recuperação'}
                    </button>
                </form>
                <p className="mt-6 text-center text-sm text-white/60">
                    Ou volte para{' '}
                    <Link href={route('login')} className="text-emerald-300 underline">
                        entrar
                    </Link>
                </p>
            </AuthShell>
        </>
    );
}
