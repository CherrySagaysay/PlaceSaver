import {
    createContext,
    useContext,
    useState,
    useEffect,
    ReactNode,
} from "react";

import { getToken, removeToken } from "../services/tokenStorage";
import { apiRequest, ApiError } from "../services/api";
import * as AuthService from "../services/authService";
import {
    saveUser,
    getSavedUser,
    clearSavedUser,
    StoredUser,
} from "../services/userStorage";

type User = StoredUser;

type AuthContextType = {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (
        name: string,
        email: string,
        password: string,
        password_confirmation: string
    ) => Promise<void>;
    logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const token = await getToken();

                if (!token) {
                    setUser(null);
                    return;
                }

                try {
                    const data = await apiRequest("/user");
                    const currentUser = data as User;

                    setUser(currentUser);
                    await saveUser(currentUser);
                } catch (error) {
                    if (error instanceof ApiError && error.status === 401) {
                        await removeToken();
                        await clearSavedUser();
                        setUser(null);
                        return;
                    }

                    // Network/server error: try the locally saved user.
                    const savedUser = await getSavedUser();

                    if (savedUser) {
                        setUser(savedUser);
                    } else {
                        setUser(null);
                    }
                }
            } catch (error) {
                console.error("Authentication check failed:", error);
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        };

        checkAuth();
    }, []);

    const login = async (email: string, password: string) => {
        const data = await AuthService.login(email, password);

        await saveUser(data.user);
        setUser(data.user);
    };

    const register = async (
        name: string,
        email: string,
        password: string,
        password_confirmation: string
    ) => {
        const data = await AuthService.register(
            name,
            email,
            password,
            password_confirmation
        );

        await saveUser(data.user);
        setUser(data.user);
    };

    const logout = async () => {
        try {
            await AuthService.logout();
        } finally {
            await removeToken();
            await clearSavedUser();
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated: !!user,
                login,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}
