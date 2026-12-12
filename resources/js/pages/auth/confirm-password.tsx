import AuthShell, { botao, campo, Erro, rotulo } from '@/components/auth-shell';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({ password: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Confirmar senha" />
            <AuthShell titulo="Confirme a sua senha" descricao="Esta é uma área segura. Confirme a senha antes de continuar.">
                <form onSubmit={submit} className="space-y-4">
                    <label className={rotulo}>
                        Senha
                        <input type="password" name="password" required autoFocus autoComplete="current-password" placeholder="Senha" className={campo} value={data.password} onChange={(e) => setData('password', e.target.value)} />
                        <Erro msg={errors.password} />
                    </label>
                    <button disabled={processing} className={botao}>
                        {processing ? 'A confirmar…' : 'Confirmar senha'}
                    </button>
                </form>
            </AuthShell>
        </>
    );
}
