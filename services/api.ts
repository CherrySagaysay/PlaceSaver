
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const API_URL = Platform.select({
    android: "http://10.0.2.2:8000/api",
    ios: "http://127.0.0.1:8000/api",
    default: "http://127.0.0.1:8000/api",
});

export async function apiRequest(
    endpoint: string,
    options: RequestInit = {}
) {
    const token = await SecureStore.getItemAsync("auth_token");

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}
