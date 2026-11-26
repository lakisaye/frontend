import { AlertCircle, ArrowRight, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { saveAuthDraft } from "../authHelpers";
import { Button } from "@/components/ui/button";

export default function EnterEmailForgotForm() {
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [cooldown, setCooldown] = useState(0);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!email.includes('@') || !email.includes('.')) {
            setError('Veuillez saisir une adresse e-mail valide.');
            return;
        }
        saveAuthDraft({ email: email.trim() });
        setSent(true);
        setCooldown(30);
    };

    return <>
        <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
                Retrouver votre compte
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Indiquez l&apos;adresse e-mail liée à votre profil Sangisa. Nous vous
                enverrons un lien pour définir un nouveau mot de passe.
            </p>
        </div>

        {error && (
            <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
            >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
            </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
                <label
                    htmlFor="forgot-email"
                    className="block text-xs font-semibold text-slate-700"
                >
                    Adresse e-mail du compte
                </label>
                <div className="relative mt-1.5">
                    <Mail
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                    />
                    <input
                        id="forgot-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="vous@domaine.com"
                        className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 focus:outline-none"
                    />
                </div>
            </div>

            <Button type="submit" variant="auth">
                <span>Envoyer le code de vérification</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
        </form>
    </>;
}