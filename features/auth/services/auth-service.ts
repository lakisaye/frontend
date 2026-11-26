import { apiFetch } from "@/lib/api/client";

export async function loginService(data: Record<string, unknown>) {

    const response = await apiFetch(
        "/_allauth/browser/v1/auth/login",
        {
            method: "POST",
            body: JSON.stringify(data),
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw {
            status: response.status,
            data: result
        };
    }

    return result;
}

export async function registerService(data: Record<string, unknown>) {

    const response = await apiFetch(
        "/_allauth/browser/v1/auth/signup",
        {
            method: "POST",
            body: JSON.stringify(data),
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw {
            status: response.status,
            data: result
        };
    }

    return result;
}


export async function getAuthSession() {
    const response = await apiFetch(
        `/_allauth/browser/v1/auth/session`,
        {
            method: "GET",
            credentials: "include",
        }
    );

    if (!response.ok) {
        return null;
    }

    return response.json();
}


export async function resendVerificationEmail() {
    const response = await apiFetch(
        `/_allauth/browser/v1/auth/email/verify/resend`,
        {
            method: "POST",
        }
    );

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        throw {
            status: response.status,
            data: result,
        };
    }

    return result;
}

export async function verifyEmailCode(code: string) {
    const response = await apiFetch(
        `/_allauth/browser/v1/auth/email/verify`,
        {
            method: "POST",
            body: JSON.stringify({ key: code }),
        }
    );

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        throw {
            status: response.status,
            data: result,
        };
    }

    return result;
}
