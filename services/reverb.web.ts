import Echo from "laravel-echo";
import Pusher from "pusher-js";
import { API_URL } from "./api";
import { getToken } from "./tokenStorage";

const REVERB_APP_KEY = "aqj74vgnvjkp8q8aypnq";

const REVERB_HOST = "127.0.0.1";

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

    return echo;
}
