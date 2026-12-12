import AuthShell, { botao, campo, Erro, rotulo } from '@/components/auth-shell';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface RegisterForm {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
}

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm<RegisterForm>({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Criar conta" />
            <AuthShell titulo="Criar conta" descricao="Preencha os dados abaixo">
                <form onSubmit={submit} className="space-y-4">
                    <label className={rotulo}>
                        Nome
                        <input type="text" required autoFocus autoComplete="name" disabled={processing} placeholder="Nome completo" className={campo} value={data.name} onChange={(e) => setData('name', e.target.value)} />
                        <Erro msg={errors.name} />
                    </label>
                    <label className={rotulo}>
                        Email
                        <input type="email" required autoComplete="email" disabled={processing} placeholder="email@exemplo.com" className={campo} value={data.email} onChange={(e) => setData('email', e.target.value)} />
                        <Erro msg={errors.email} />
                    </label>
                    <label className={rotulo}>
                        Senha
                        <input type="password" required autoComplete="new-password" disabled={processing} placeholder="Senha" className={campo} value={data.password} onChange={(e) => setData('password', e.target.value)} />
                        <Erro msg={errors.password} />
                    </label>
                    <label className={rotulo}>
                        Confirmar senha
                        <input type="password" required autoComplete="new-password" disabled={processing} placeholder="Confirmar senha" className={campo} value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} />
                        <Erro msg={errors.password_confirmation} />
                    </label>
                    <button disabled={processing} className={botao}>
                        {processing ? 'A criar…' : 'Criar conta'}
                    </button>
                </form>
                <p className="mt-6 text-center text-sm text-white/60">
                    Já tem conta?{' '}
                    <Link href={route('login')} className="text-emerald-300 underline">
                        Entrar
                    </Link>
                </p>
            </AuthShell>
        </>
    );
}
