
import { apiRequest } from "./api";
import * as SecureStore from "expo-secure-store";

type AuthResponse = {
    message: string;
    user: {
        id: number;
        name: string;
        email: string;
    };
    token: string;
};

export async function register(
    name: string,
    email: string,
    password: string,
    password_confirmation: string
) {
    const data: AuthResponse = await apiRequest("/register", {
        method: "POST",
        body: JSON.stringify({
            name,
            email,
            password,
            password_confirmation,
        }),
    });

    await SecureStore.setItemAsync("auth_token", data.token);

    return data;
}

export async function login(email: string, password: string) {
    const data: AuthResponse = await apiRequest("/login", {
        method: "POST",
        body: JSON.stringify({
            email,
            password,
        }),
    });

    await SecureStore.setItemAsync("auth_token", data.token);

    return data;
}

export async function logout() {
    try {
        await apiRequest("/logout", {
            method: "POST",
        });
    } finally {
        await SecureStore.deleteItemAsync("auth_token");
    }
}
