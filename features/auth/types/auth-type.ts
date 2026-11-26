interface AuthUser {
    id: number;
    username: string;
    email?: string;
}

interface AuthState {
    user: AuthUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}