'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";

import EnterEmailForgotForm from "./enter-email-forgot-form";
import { saveResetDraft } from "./reset-code-storage";
import VerifyOtpForgotForm from "./verify-otp-forgot-form";

/** Mot de passe oublié : 1) e-mail → 2) code reçu → /reset-password. */
export default function ForgotPasswordFlow() {
    const router = useRouter();
    const [email, setEmail] = useState<string | null>(null);

    if (!email) {
        return <EnterEmailForgotForm onSent={setEmail} />;
    }

    return (
        <VerifyOtpForgotForm
            email={email}
            onRestart={() => setEmail(null)}
            onVerified={(code) => {
                saveResetDraft({ email, code });
                router.push("/reset-password");
            }}
        />
    );
}
