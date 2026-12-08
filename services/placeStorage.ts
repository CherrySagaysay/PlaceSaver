
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Place } from "../types/place";

const getStorageKey = (userId: string) => `placesaver_places_${userId}`;

export async function getLocalPlaces(userId: string): Promise<Place[]> {
    try {
        const storedPlaces = await AsyncStorage.getItem(getStorageKey(userId));

        if (!storedPlaces) {
            return [];
        }

        return JSON.parse(storedPlaces) as Place[];
    } catch (error) {
        console.error("Failed to get local places:", error);
        return [];
    }
}

export async function saveLocalPlaces(
    userId: string,
    places: Place[]
): Promise<void> {
    try {
        await AsyncStorage.setItem(
            getStorageKey(userId),
            JSON.stringify(places)
        );
    } catch (error) {
        console.error("Failed to save local places:", error);
        throw error;
    }
}

export async function clearLocalPlaces(userId: string): Promise<void> {
    try {
        await AsyncStorage.removeItem(getStorageKey(userId));
    } catch (error) {
        console.error("Failed to clear local places:", error);
        throw error;
    }
}
