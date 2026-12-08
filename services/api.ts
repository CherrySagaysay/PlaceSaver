import { Platform } from "react-native";
import { getToken } from "./tokenStorage";

export const API_URL = Platform.select({
    android: "http://192.168.254.190:8000/api",
    ios: "http://127.0.0.1:8000/api",
    default: "http://127.0.0.1:8000/api",
});

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

export async function apiRequest(
    endpoint: string,
    options: RequestInit = {}
) {
    const token = await getToken();

    const isFormData =
        typeof FormData !== "undefined" &&
        options.body instanceof FormData;

    const headers: Record<string, string> = {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(!isFormData ? { "Content-Type": "application/json" } : {}),
        ...(options.headers as Record<string, string> | undefined),
    };

    if (isFormData) {
        delete headers["Content-Type"];
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const responseText = await response.text();

    let data: any = {};

    try {
        data = responseText ? JSON.parse(responseText) : {};
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok) {
        throw new ApiError(
            data.message || "Something went wrong.",
            response.status
        );
    }

    return data;
}
