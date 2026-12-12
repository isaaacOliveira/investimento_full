import AuthShell, { botao, campo, Erro, rotulo } from '@/components/auth-shell';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface ResetPasswordForm {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
}

export default function ResetPassword({ token, email }: { token: string; email: string }) {
    const { data, setData, post, processing, errors, reset } = useForm<ResetPasswordForm>({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Nova senha" />
            <AuthShell titulo="Nova senha" descricao="Escreva a sua nova senha abaixo">
                <form onSubmit={submit} className="space-y-4">
                    <label className={rotulo}>
                        Email
                        <input type="email" name="email" autoComplete="email" readOnly className={`${campo} opacity-70`} value={data.email} onChange={(e) => setData('email', e.target.value)} />
                        <Erro msg={errors.email} />
                    </label>
                    <label className={rotulo}>
                        Nova senha
                        <input type="password" name="password" required autoFocus autoComplete="new-password" placeholder="Nova senha" className={campo} value={data.password} onChange={(e) => setData('password', e.target.value)} />
                        <Erro msg={errors.password} />
                    </label>
                    <label className={rotulo}>
                        Confirmar senha
                        <input type="password" name="password_confirmation" required autoComplete="new-password" placeholder="Confirmar senha" className={campo} value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} />
                        <Erro msg={errors.password_confirmation} />
                    </label>
                    <button disabled={processing} className={botao}>
                        {processing ? 'A guardar…' : 'Guardar nova senha'}
                    </button>
                </form>
            </AuthShell>
        </>
    );
}
