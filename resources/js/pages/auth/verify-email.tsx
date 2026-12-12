import AuthShell, { Aviso, botao } from '@/components/auth-shell';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <>
            <Head title="Verificar email" />
            <AuthShell titulo="Verificar email" descricao="Clique no link que enviámos para o seu email para confirmar o endereço.">
                <Aviso msg={status === 'verification-link-sent' ? 'Enviámos um novo link de verificação para o seu email.' : undefined} />
                <form onSubmit={submit} className="space-y-5 text-center">
                    <button disabled={processing} className={botao}>
                        {processing ? 'A enviar…' : 'Reenviar email de verificação'}
                    </button>
                    <Link href={route('logout')} method="post" as="button" className="mx-auto block text-sm text-emerald-300 underline">
                        Terminar sessão
                    </Link>
                </form>
            </AuthShell>
        </>
    );
}
