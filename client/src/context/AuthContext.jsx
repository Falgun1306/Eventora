import { createContext, useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import { getCurrentUser, loginUser, registerUser, logoutUser } from "../api/auth.api.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);

    useEffect(() => {
        const controller = new AbortController();

        async function checkSession() {
            try {
                const result = await getCurrentUser({ signal: controller.signal });
                setUser(result?.user ?? null);
            } catch (error) {
                if (axios.isCancel(error) || error?.code === 'ERR_CANCELED') {
                    return;
                }
                setUser(null);
            } finally {
                if (!controller.signal.aborted) {
                    setIsCheckingAuth(false);
                }
            }
        }

        checkSession();

        return () => controller.abort();
    }, []);

    const login = useCallback(async (credentials) => {
        const result = await loginUser(credentials);
        setUser(result?.user ?? null);
        return result;
    }, []);

    const register = useCallback(async (payload) => {
        const result = await registerUser(payload);
        setUser(result?.user ?? null);
        return result;
    }, []);

    const logout = useCallback(async () => {
        try {
            await logoutUser();
        } finally {
            setUser(null);
        }
    }, []);

    const refreshUser = useCallback(async () => {
        try {
            const result = await getCurrentUser();
            const nextUser = result?.user ?? null;
            setUser(nextUser);
            return nextUser;
        } catch {
            setUser(null);
            return null;
        }
    }, []);

    const value = useMemo(
        () => ({
            user,
            isAuthenticated: Boolean(user),
            isCheckingAuth,
            login,
            register,
            logout,
            refreshUser,
        }),
        [user, isCheckingAuth, login, register, logout, refreshUser],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}