import { ArrowRight, CheckCircle2, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

export default function VerifyOtpForgotForm({ email }: { email: string }) {
    const [cooldown, setCooldown] = useState(0);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    return <div>
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
            Vérifiez votre boîte de réception
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Si un compte est associé à{' '}
            <strong className="font-semibold text-slate-900">{email}</strong>, un lien
            de réinitialisation valable 15 minutes vient d&apos;être généré.
        </p>

        <div className="mt-6 space-y-3">
            <a
                href="/reset-password"
                className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
            >
                <span>Ouvrir la page de réinitialisation</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
                type="button"
                disabled={cooldown > 0}
                onClick={() => setCooldown(30)}
                className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                    {cooldown > 0
                        ? `Renvoyer le lien dans ${cooldown} s`
                        : "Renvoyer l'e-mail de réinitialisation"}
                </span>
            </button>
        </div>
    </div>;
}