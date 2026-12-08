import Echo from "laravel-echo";
import * as PusherModule from "pusher-js/react-native";
import { Platform } from "react-native";
import { API_URL } from "./api";
import { getToken } from "./tokenStorage";

const Pusher = (PusherModule as any).Pusher;

console.log("Pusher module keys:", Object.keys(PusherModule));
console.log("Pusher constructor type:", typeof Pusher);

const REVERB_APP_KEY = "aqj74vgnvjkp8q8aypnq";

const REVERB_HOST = Platform.select({
    android: "192.168.254.190",
    ios: "127.0.0.1",
    default: "127.0.0.1",
});

export async function createReverbConnection() {
    const token = await getToken();

    if (!token) {
        throw new Error("Authentication token not found.");
    }

    const pusher = new Pusher(REVERB_APP_KEY, {
        wsHost: REVERB_HOST,
        wsPort: 8080,
        wssPort: 8080,
        forceTLS: false,
        enabledTransports: ["ws"],
        cluster: "mt1",
        disableStats: true,
        channelAuthorization: {
            endpoint: `${API_URL}/broadcasting/auth`,
            transport: "ajax",
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
            },
        },
    });

    const echo = new Echo({
        broadcaster: "pusher",
        client: pusher,
    });

    pusher.connection.bind("state_change", (states: any) => {
        console.log("Reverb connection state:", states.current);
    });

    pusher.connection.bind("error", (error: any) => {
        console.error("Reverb WebSocket error:", error);
    });

    echo.connector.pusher.connection.bind("connected", () => {
        console.log("Reverb WebSocket connected successfully.");
    });

    return echo;
}
