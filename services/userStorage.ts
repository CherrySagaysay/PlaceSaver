
import AsyncStorage from "@react-native-async-storage/async-storage";

export type StoredUser = {
    id: number;
    name: string;
    email: string;
};

const getUserKey = (userId: number) => `placesaver_user_${userId}`;
const ACTIVE_USER_KEY = "placesaver_active_user";

export async function saveUser(user: StoredUser): Promise<void> {
    await AsyncStorage.setItem(
        getUserKey(user.id),
        JSON.stringify(user)
    );

    await AsyncStorage.setItem(
        ACTIVE_USER_KEY,
        String(user.id)
    );
}

export async function getSavedUser(): Promise<StoredUser | null> {
    try {
        const userId = await AsyncStorage.getItem(ACTIVE_USER_KEY);

        if (!userId) return null;

        const storedUser = await AsyncStorage.getItem(
            getUserKey(Number(userId))
        );

        return storedUser ? JSON.parse(storedUser) as StoredUser : null;
    } catch (error) {
        console.error("Failed to retrieve saved user:", error);
        return null;
    }
}

export async function clearSavedUser(): Promise<void> {
    const userId = await AsyncStorage.getItem(ACTIVE_USER_KEY);

    if (userId) {
        await AsyncStorage.removeItem(getUserKey(Number(userId)));
    }

    await AsyncStorage.removeItem(ACTIVE_USER_KEY);
}
