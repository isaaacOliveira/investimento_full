import type { ReactNode } from 'react';

export const campo =
    'w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 text-white placeholder:text-white/40 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/40';
export const botao =
    'block w-full rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-300 py-3.5 text-center font-bold text-slate-900 shadow-lg shadow-emerald-500/30 transition hover:brightness-110 active:scale-95 disabled:opacity-60';
export const rotulo = 'grid gap-1.5 text-sm text-white/80';

export const Erro = ({ msg }: { msg?: string }) => (msg ? <p className="text-sm text-red-400">{msg}</p> : null);

export const Aviso = ({ msg }: { msg?: string }) =>
    msg ? <p className="mb-4 rounded-xl bg-emerald-400/15 p-3 text-center text-sm text-emerald-300">{msg}</p> : null;

// Visual único do sistema (o mesmo do welcome)
export default function AuthShell({ titulo, descricao, children }: { titulo?: string; descricao?: string; children: ReactNode }) {
    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-5">
            <div className="absolute -top-32 -left-24 size-96 rounded-full bg-emerald-500/30 blur-3xl" />
            <div className="absolute -right-24 -bottom-32 size-96 rounded-full bg-indigo-600/30 blur-3xl" />

            <main className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-white/5 p-8 text-white shadow-2xl backdrop-blur-xl">
                <div className="mb-8 text-center">
                    <div className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-600 text-3xl font-black text-slate-950 shadow-lg shadow-emerald-500/40">
                        IF
                    </div>
                    <h1 className="mt-4 text-2xl font-extrabold tracking-wide">INVESTIMENTO FULL</h1>
                    {titulo ? (
                        <>
                            <h2 className="mt-3 text-lg font-semibold">{titulo}</h2>
                            {descricao && <p className="mt-1 text-sm text-white/60">{descricao}</p>}
                        </>
                    ) : (
                        <p className="mt-1 text-sm text-white/60">O seu capital, sempre à vista</p>
                    )}
                </div>
                {children}
            </main>
        </div>
    );
}
